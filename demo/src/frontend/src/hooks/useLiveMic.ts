import { useCallback, useEffect, useRef, useState } from 'react'
import { SpeechSegmenter } from '../audio/segmenter'
import { encodeWav } from '../audio/wav'

export type MicStatus = 'idle' | 'starting' | 'listening'

// Collects raw PCM off the audio thread in ~40 ms batches.
const TAP_WORKLET = `
class PcmTap extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(2048); this.n = 0 }
  process(inputs) {
    const ch = inputs[0] && inputs[0][0]
    if (ch) {
      for (let i = 0; i < ch.length; i++) {
        this.buf[this.n++] = ch[i]
        if (this.n === this.buf.length) { this.port.postMessage(this.buf.slice()); this.n = 0 }
      }
    }
    return true
  }
}
registerProcessor('pcm-tap', PcmTap)
`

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
 * Keeps the microphone open for a whole reading activity and hands over
 * each spoken segment as a small WAV blob. Audio stays in memory only.
 */
export function useLiveMic(onSegment: (wav: Blob) => void) {
  const onSegmentRef = useRef(onSegment)
  useEffect(() => {
    onSegmentRef.current = onSegment
  })

  const [status, setStatus] = useState<MicStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [level, setLevel] = useState(0)
  const [speaking, setSpeaking] = useState(false)
  /** Time of the last detected voice activity (for the "stuck for 3 s" hint). */
  const lastVoiceAtRef = useRef(0)

  const ctxRef = useRef<AudioContext | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const segmenterRef = useRef<SpeechSegmenter | null>(null)
  const pausedRef = useRef(false)

  const stop = useCallback(() => {
    segmenterRef.current?.flush()
    segmenterRef.current = null
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    void ctxRef.current?.close()
    ctxRef.current = null
    setStatus('idle')
    setLevel(0)
    setSpeaking(false)
  }, [])

  useEffect(() => stop, [stop])

  const start = useCallback(
    async (deviceId?: string) => {
      setError(null)
      if (!navigator.mediaDevices?.getUserMedia || typeof AudioWorkletNode === 'undefined') {
        setError('Bu tarayıcı ses kaydını desteklemiyor. Chrome veya Edge ile deneyelim.')
        return
      }
      setStatus('starting')
      // Browser noise suppression can smear consonants; Whisper copes better with raw audio.
      const base = { echoCancellation: false, noiseSuppression: false, autoGainControl: true }
      let stream: MediaStream
      try {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: deviceId ? { ...base, deviceId: { exact: deviceId } } : base,
          })
        } catch (err) {
          // A remembered microphone may have been unplugged: use the default one.
          if (!deviceId || !(err instanceof DOMException) || err.name !== 'OverconstrainedError')
            throw err
          stream = await navigator.mediaDevices.getUserMedia({ audio: base })
        }
      } catch (err) {
        setError(friendlyMicError(err))
        setStatus('idle')
        return
      }

      const ctx = new AudioContext()
      const moduleUrl = URL.createObjectURL(new Blob([TAP_WORKLET], { type: 'text/javascript' }))
      await ctx.audioWorklet.addModule(moduleUrl)
      URL.revokeObjectURL(moduleUrl)

      const source = ctx.createMediaStreamSource(stream)
      const tap = new AudioWorkletNode(ctx, 'pcm-tap')
      const mute = ctx.createGain()
      mute.gain.value = 0 // keep the graph pulling audio without playing it back
      source.connect(tap).connect(mute).connect(ctx.destination)

      const segmenter = new SpeechSegmenter(ctx.sampleRate, (pcm) =>
        onSegmentRef.current(encodeWav(pcm, ctx.sampleRate)),
      )
      let lastUi = 0
      tap.port.onmessage = (event: MessageEvent<Float32Array>) => {
        if (pausedRef.current) return
        const { level: lvl, speaking: isSpeaking } = segmenter.push(event.data)
        if (isSpeaking) lastVoiceAtRef.current = Date.now()
        const now = performance.now()
        if (now - lastUi > 90) {
          lastUi = now
          setLevel(Math.min(1, Math.sqrt(lvl) * 2))
          setSpeaking(isSpeaking)
        }
      }

      ctxRef.current = ctx
      streamRef.current = stream
      segmenterRef.current = segmenter
      lastVoiceAtRef.current = Date.now()
      setStatus('listening')
    },
    [],
  )

  /** Ignore the microphone (e.g. while the app reads a word aloud). */
  const setPaused = useCallback((paused: boolean) => {
    pausedRef.current = paused
    segmenterRef.current?.reset()
    if (!paused) lastVoiceAtRef.current = Date.now()
  }, [])

  return { status, error, level, speaking, lastVoiceAtRef, start, stop, setPaused }
}

/**
 * Cut a pre-recorded file into segments with the same detector as the
 * live microphone, for the "simulate a reading" button.
 */
export async function segmentAudioFile(url: string): Promise<Blob[]> {
  const data = await (await fetch(url)).arrayBuffer()
  const ctx = new AudioContext()
  try {
    const audio = await ctx.decodeAudioData(data)
    const pcm = audio.getChannelData(0)
    const segments: Blob[] = []
    const segmenter = new SpeechSegmenter(audio.sampleRate, (seg) =>
      segments.push(encodeWav(seg, audio.sampleRate)),
    )
    for (let i = 0; i < pcm.length; i += 2048) segmenter.push(pcm.subarray(i, i + 2048))
    segmenter.flush()
    return segments
  } finally {
    void ctx.close()
  }
}
