import { useCallback, useEffect, useRef, useState } from 'react'

export type RecorderStatus = 'idle' | 'requesting' | 'recording'

const MAX_SECONDS = 60
const PREFERRED_TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4']

function pickMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined
  return PREFERRED_TYPES.find((type) => MediaRecorder.isTypeSupported(type))
}

function friendlyMicError(error: unknown): string {
  const name = error instanceof DOMException ? error.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'Mikrofonu kullanmama izin verilmedi. Adres çubuğundaki mikrofon simgesinden izin verip tekrar deneyebilirsin.'
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return 'Bir mikrofon bulamadım. Mikrofonun takılı olduğundan emin olalım.'
  }
  if (name === 'NotReadableError') {
    return 'Mikrofon şu an başka bir uygulamada açık gibi görünüyor. Onu kapatıp tekrar deneyelim.'
  }
  return 'Mikrofonu açamadım. Sayfayı yenileyip tekrar deneyelim.'
}

/**
 * Records microphone audio with MediaRecorder.
 * stop() resolves with the recorded Blob. The stream is released
 * right after recording so the browser's mic indicator turns off.
 */
export function useRecorder({ onAutoStop }: { onAutoStop?: (blob: Blob) => void } = {}) {
  const onAutoStopRef = useRef(onAutoStop)
  useEffect(() => {
    onAutoStopRef.current = onAutoStop
  })

  const [status, setStatus] = useState<RecorderStatus>('idle')
  const [seconds, setSeconds] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<number | null>(null)
  const resolveRef = useRef<((blob: Blob) => void) | null>(null)

  const cleanup = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current)
    timerRef.current = null
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    recorderRef.current = null
  }, [])

  useEffect(() => cleanup, [cleanup])

  const start = useCallback(async () => {
    setError(null)
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Bu tarayıcı ses kaydını desteklemiyor. Chrome, Edge veya Safari ile deneyelim.')
      return
    }

    setStatus('requesting')
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        // Browser noise suppression can smear consonants; Whisper copes better with raw audio.
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true },
      })
    } catch (err) {
      setError(friendlyMicError(err))
      setStatus('idle')
      return
    }

    const mimeType = pickMimeType()
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
    streamRef.current = stream
    recorderRef.current = recorder
    chunksRef.current = []

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunksRef.current.push(event.data)
    }
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || 'audio/webm' })
      chunksRef.current = []
      cleanup()
      setStatus('idle')
      resolveRef.current?.(blob)
      resolveRef.current = null
    }

    recorder.start()
    setSeconds(0)
    setStatus('recording')
    const startedAt = Date.now()
    timerRef.current = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000)
      setSeconds(elapsed)
      if (elapsed >= MAX_SECONDS && recorder.state === 'recording') {
        resolveRef.current = (blob) => onAutoStopRef.current?.(blob)
        recorder.stop()
      }
    }, 1000)
  }, [cleanup])

  /** Stop recording; resolves with the audio once the recorder has flushed. */
  const stop = useCallback((): Promise<Blob> => {
    return new Promise((resolve) => {
      const recorder = recorderRef.current
      if (!recorder || recorder.state === 'inactive') {
        resolve(new Blob())
        return
      }
      resolveRef.current = resolve
      recorder.stop()
    })
  }, [])

  return { status, seconds, error, start, stop, maxSeconds: MAX_SECONDS }
}
