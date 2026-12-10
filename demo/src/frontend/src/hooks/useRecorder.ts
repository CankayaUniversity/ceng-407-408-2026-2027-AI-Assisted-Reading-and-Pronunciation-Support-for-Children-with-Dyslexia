import { useCallback, useEffect, useRef, useState } from 'react'

export type RecorderStatus = 'idle' | 'requesting' | 'recording'

const MAX_SECONDS = 60
// RMS above this means real sound (speech) reached the mic, not just hiss.
const SOUND_RMS = 0.015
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
  // Live input level 0..1 and whether any real sound arrived since start.
  const [level, setLevel] = useState(0)
  const [heardSound, setHeardSound] = useState(false)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<number | null>(null)
  const resolveRef = useRef<((blob: Blob) => void) | null>(null)
  const audioCtxRef = useRef<AudioContext | null>(null)
  const meterRef = useRef<number | null>(null)

  const cleanup = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current)
    timerRef.current = null
    if (meterRef.current !== null) window.clearInterval(meterRef.current)
    meterRef.current = null
    void audioCtxRef.current?.close()
    audioCtxRef.current = null
    setLevel(0)
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    recorderRef.current = null
  }, [])

  useEffect(() => cleanup, [cleanup])

  const start = useCallback(async (deviceId?: string) => {
    setError(null)
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Bu tarayıcı ses kaydını desteklemiyor. Chrome, Edge veya Safari ile deneyelim.')
      return
    }

    setStatus('requesting')
    // Browser noise suppression can smear consonants; Whisper copes better with raw audio.
    const base = { echoCancellation: false, noiseSuppression: false, autoGainControl: true }
    let stream: MediaStream
    try {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: deviceId ? { ...base, deviceId: { exact: deviceId } } : base,
        })
      } catch (err) {
        // The remembered microphone may have been unplugged: fall back to the default one.
        if (!deviceId || !(err instanceof DOMException) || err.name !== 'OverconstrainedError') throw err
        stream = await navigator.mediaDevices.getUserMedia({ audio: base })
      }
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

    startMeter(stream)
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

  /** Sample the input volume ~10x per second for the on-screen level bar. */
  function startMeter(stream: MediaStream) {
    setHeardSound(false)
    try {
      const ctx = new AudioContext()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      ctx.createMediaStreamSource(stream).connect(analyser)
      audioCtxRef.current = ctx
      const samples = new Float32Array(analyser.fftSize)
      meterRef.current = window.setInterval(() => {
        analyser.getFloatTimeDomainData(samples)
        let sum = 0
        for (const v of samples) sum += v * v
        const rms = Math.sqrt(sum / samples.length)
        setLevel(Math.min(1, Math.sqrt(rms) * 2))
        if (rms > SOUND_RMS) setHeardSound(true)
      }, 100)
    } catch {
      // Metering is a nice-to-have; recording still works without it.
    }
  }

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

  return { status, seconds, error, level, heardSound, start, stop, maxSeconds: MAX_SECONDS }
}
