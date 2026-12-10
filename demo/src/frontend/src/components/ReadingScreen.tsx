import { useEffect, useState } from 'react'
import { AnalyzeError, analyzeAudio, extensionFor } from '../api'
import { findSampleAudio } from '../data/texts'
import { useMicrophones } from '../hooks/useMicrophones'
import { useRecorder } from '../hooks/useRecorder'
import type { AnalysisResult, ReadingText } from '../types'

interface Props {
  text: ReadingText
  onResult: (result: AnalysisResult, audio: Blob) => void
  onBack: () => void
}

export function ReadingScreen({ text, onResult, onBack }: Props) {
  // At the time limit the hook stops by itself and hands over the audio.
  const recorder = useRecorder({ onAutoStop: (blob) => void handleRecording(blob) })
  const mics = useMicrophones()
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzeError, setAnalyzeError] = useState<string | null>(null)
  const [sampleUrl, setSampleUrl] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    findSampleAudio(text.id).then((url) => {
      if (active) setSampleUrl(url)
    })
    return () => {
      active = false
    }
  }, [text.id])

  const recording = recorder.status === 'recording'
  const silentTooLong = recording && recorder.seconds >= 3 && !recorder.heardSound
  const busy = analyzing || recorder.status !== 'idle'

  async function send(audio: Blob, filename: string) {
    setAnalyzing(true)
    setAnalyzeError(null)
    try {
      onResult(await analyzeAudio(audio, filename, text.body), audio)
    } catch (err) {
      setAnalyzeError(
        err instanceof AnalyzeError ? err.message : 'Bir şeyler ters gitti. Tekrar deneyelim.',
      )
      setAnalyzing(false)
    }
  }

  async function handleRecording(blob: Blob) {
    if (blob.size === 0) {
      setAnalyzeError('Hiç ses duyamadım. Mikrofona biraz daha yakın okuyalım.')
      return
    }
    await send(blob, `okuma${extensionFor(blob.type)}`)
  }

  async function toggleRecording() {
    if (recording) {
      await handleRecording(await recorder.stop())
      return
    }
    setAnalyzeError(null)
    await recorder.start(mics.selectedId || undefined)
    void mics.refresh() // device names become visible after permission
  }

  async function simulate() {
    if (!sampleUrl) return
    setAnalyzeError(null)
    try {
      const response = await fetch(sampleUrl)
      const blob = await response.blob()
      await send(blob, sampleUrl.split('/').pop() ?? 'ornek.wav')
    } catch {
      setAnalyzeError('Örnek kaydı açamadım.')
    }
  }

  return (
    <section className="screen" aria-labelledby="reading-title">
      {sampleUrl && (
        <button
          type="button"
          className="btn btn-secondary btn-small simulate"
          onClick={simulate}
          disabled={busy}
        >
          Örnek Okuma Simüle Et
        </button>
      )}

      <h2 id="reading-title" className="screen-title">
        {text.title}
      </h2>
      <p className="screen-lead">Hazır olunca butona bas ve metni sesli oku.</p>

      <p className="reading-text">{text.body}</p>

      <div aria-live="polite">
        {recording && (
          <div className="recording">
            <span className="recording-dot" aria-hidden="true" />
            <span>
              Seni dinliyorum… <span aria-hidden="true">{recorder.seconds} sn</span>
            </span>
            <span className="level" aria-hidden="true">
              <span className="level-fill" style={{ width: `${Math.round(recorder.level * 100)}%` }} />
            </span>
          </div>
        )}
        {silentTooLong && (
          <div className="notice" role="status">
            <p>Sesini duyamıyorum. Mikrofona yakın okuyalım ya da aşağıdan başka bir mikrofon seçelim.</p>
          </div>
        )}
        {analyzing && (
          <div className="waiting">
            <span className="spinner" aria-hidden="true" />
            <span>Harika! Okumanı inceliyorum…</span>
          </div>
        )}
        {(recorder.error || analyzeError) && (
          <div className="notice" role="status">
            <p>{recorder.error ?? analyzeError}</p>
          </div>
        )}
      </div>

      <div className="actions">
        <button
          type="button"
          className="btn btn-primary"
          onClick={toggleRecording}
          disabled={analyzing || recorder.status === 'requesting'}
          aria-pressed={recording}
        >
          <span aria-hidden="true">{recording ? '■' : '●'}</span>
          {recording ? 'Bitir' : 'Okumaya Başla'}
        </button>
        <button type="button" className="btn-link" onClick={onBack} disabled={busy}>
          Başka bir hikâye seç
        </button>
      </div>

      {mics.devices.length > 1 && (
        <label className="mic-select">
          <span>Mikrofon:</span>
          <select
            value={mics.selectedId}
            onChange={(e) => mics.select(e.target.value)}
            disabled={busy}
          >
            <option value="">Varsayılan</option>
            {mics.devices.map((d) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label}
              </option>
            ))}
          </select>
        </label>
      )}
    </section>
  )
}
