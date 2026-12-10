import { useEffect, useRef, useState } from 'react'
import { ApiError, checkSegment, syllabify } from '../api'
import { findSampleAudio } from '../data/texts'
import { segmentAudioFile, useLiveMic } from '../hooks/useLiveMic'
import { useMicrophones } from '../hooks/useMicrophones'
import { speakSlowly, useTurkishVoice } from '../hooks/useTurkishVoice'
import {
  applySegment,
  createSession,
  expectedWindow,
  isFinished,
  skipCurrent,
  toResult,
  type SessionState,
} from '../reading/session'
import type { AnalysisResult, ReadingText } from '../types'
import { HintBox } from './HintBox'

interface Props {
  text: ReadingText
  onFinish: (summary: { result: AnalysisResult; practice: string[] }) => void
  onBack: () => void
}

/** FR-A02: open the hint box when the child is stuck this long on a word. */
const STUCK_MS = 3000

/**
 * Live oral reading (FR-A01 – FR-A04): the current word is highlighted,
 * each spoken segment is checked against the upcoming words, misread words
 * get a second try, and tapping any word opens the hint box.
 */
export function GuidedReadingScreen({ text, onFinish, onBack }: Props) {
  const mics = useMicrophones()
  const voice = useTurkishVoice()

  const [session, setSession] = useState<SessionState | null>(null)
  const sessionRef = useRef<SessionState | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const [hintIndex, setHintIndex] = useState<number | null>(null)
  const [sampleUrl, setSampleUrl] = useState<string | null>(null)
  const [simulating, setSimulating] = useState(false)

  const queueRef = useRef<Blob[]>([])
  const drainRef = useRef<Promise<void> | null>(null)
  const lastProgressAtRef = useRef(0)
  const autoHintRef = useRef<number | null>(null) // hint opened by the app, not the child
  const finishedRef = useRef(false)

  const mic = useLiveMic((wav) => {
    queueRef.current.push(wav)
    void drain()
  })
  const listening = mic.status === 'listening'

  // Load the canonical word list (with syllables) from the backend.
  useEffect(() => {
    let active = true
    syllabify(text.body)
      .then((words) => {
        if (!active) return
        const initial = createSession(words)
        sessionRef.current = initial
        setSession(initial)
      })
      .catch((err) => {
        if (active) setLoadError(err instanceof ApiError ? err.message : 'Metni hazırlayamadım.')
      })
    findSampleAudio(text.id).then((url) => {
      if (active) setSampleUrl(url)
    })
    return () => {
      active = false
    }
  }, [text.body, text.id])

  // FR-A02: open the hint for the current word after a few seconds of silence.
  useEffect(() => {
    if (!listening) return
    const timer = window.setInterval(() => {
      const s = sessionRef.current
      if (!s || isFinished(s) || drainRef.current || queueRef.current.length) return
      const idleSince = Math.max(mic.lastVoiceAtRef.current, lastProgressAtRef.current)
      if (Date.now() - idleSince < STUCK_MS || autoHintRef.current === s.index) return
      autoHintRef.current = s.index
      setHintIndex((open) => open ?? s.index)
    }, 500)
    return () => window.clearInterval(timer)
  }, [listening, mic.lastVoiceAtRef])

  function update(next: SessionState) {
    sessionRef.current = next
    setSession(next)
  }

  function finish(state: SessionState) {
    if (finishedRef.current) return
    finishedRef.current = true
    mic.stop()
    onFinish(toResult(state))
  }

  /** Read a twice-misread word aloud (FR-A03) with the microphone muted. */
  async function announce(index: number) {
    const word = sessionRef.current?.words[index]
    if (!word) return
    autoHintRef.current = index
    setHintIndex(index)
    if (!voice) return
    mic.setPaused(true)
    await speakSlowly(voice, word.syllables, word.syllables.join(''))
    mic.setPaused(false)
  }

  /** Check queued segments one by one, always against the latest position. */
  function drain(): Promise<void> {
    if (drainRef.current) return drainRef.current
    const run = async () => {
      setChecking(true)
      while (queueRef.current.length) {
        const current = sessionRef.current
        if (!current || isFinished(current)) {
          queueRef.current = []
          break
        }
        const wav = queueRef.current.shift()!
        const base = current.index
        try {
          const result = await checkSegment(wav, expectedWindow(current))
          setApiError(null)
          const next = applySegment(sessionRef.current!, base, result)
          const announced = next.announce?.nonce !== sessionRef.current?.announce?.nonce
          // Close a hint the app opened once the child has moved past that word.
          if (autoHintRef.current !== null && next.index > autoHintRef.current && !announced) {
            const closing = autoHintRef.current
            setHintIndex((open) => (open === closing ? null : open))
            autoHintRef.current = null
          }
          if (next.index !== base) lastProgressAtRef.current = Date.now()
          update(next)
          if (announced && next.announce) await announce(next.announce.index)
          lastProgressAtRef.current = Date.now()
        } catch (err) {
          setApiError(err instanceof ApiError ? err.message : 'Bir şeyler ters gitti.')
        }
      }
      setChecking(false)
      const done = sessionRef.current
      if (done && isFinished(done)) finish(done)
    }
    drainRef.current = run().finally(() => {
      drainRef.current = null
      if (queueRef.current.length) void drain()
    })
    return drainRef.current
  }

  function skip() {
    const s = sessionRef.current
    if (!s) return
    const next = skipCurrent(s)
    lastProgressAtRef.current = Date.now()
    setHintIndex((open) => (open === s.index ? null : open))
    update(next)
    if (isFinished(next)) finish(next)
  }

  async function startReading() {
    lastProgressAtRef.current = Date.now()
    await mic.start(mics.selectedId || undefined)
    void mics.refresh() // device names become visible after permission
  }

  async function simulate() {
    if (!sampleUrl) return
    setSimulating(true)
    lastProgressAtRef.current = Date.now()
    try {
      queueRef.current.push(...(await segmentAudioFile(sampleUrl)))
      await drain()
      const s = sessionRef.current
      if (s) finish(s)
    } catch {
      setApiError('Örnek kaydı açamadım.')
    } finally {
      setSimulating(false)
    }
  }

  if (loadError) {
    return (
      <section className="screen">
        <div className="notice" role="status">
          <p>{loadError}</p>
        </div>
        <div className="actions">
          <button type="button" className="btn-link" onClick={onBack}>
            Başka bir hikâye seç
          </button>
        </div>
      </section>
    )
  }

  if (!session) {
    return (
      <section className="screen">
        <div className="waiting">
          <span className="spinner" aria-hidden="true" />
          <span>Metni hazırlıyorum…</span>
        </div>
      </section>
    )
  }

  const active = listening || simulating
  const hintWord = hintIndex !== null ? session.words[hintIndex] : null

  return (
    <section className="screen" aria-labelledby="reading-title">
      {sampleUrl && !active && (
        <button type="button" className="btn btn-secondary btn-small simulate" onClick={simulate}>
          Örnek Okuma Simüle Et
        </button>
      )}

      <h2 id="reading-title" className="screen-title">
        {text.title}
      </h2>
      <p className="screen-lead">
        {active
          ? 'Vurgulanan kelimeden devam et. Takılırsan kelimeye dokunabilirsin.'
          : 'Hazır olunca butona bas ve vurgulanan kelimeden başlayarak sesli oku.'}
      </p>

      <p className="reading-text live-text">
        {session.words.map((word, index) => (
          <span key={index}>
            <button
              type="button"
              className={`lw lw-${word.status}${index === session.index ? ' lw-current' : ''}`}
              aria-current={index === session.index ? 'step' : undefined}
              aria-expanded={hintIndex === index}
              onClick={() => {
                autoHintRef.current = null
                setHintIndex(hintIndex === index ? null : index)
              }}
            >
              {word.target}
            </button>{' '}
          </span>
        ))}
      </p>

      <div className="live-status" aria-live="polite">
        {active && (
          <div className="recording">
            {listening && <span className="recording-dot" aria-hidden="true" />}
            <span>
              {checking
                ? 'Dinledim, bakıyorum…'
                : mic.speaking
                  ? 'Seni dinliyorum…'
                  : 'Hazırım, okuyabilirsin.'}
            </span>
            {listening && (
              <span className="level" aria-hidden="true">
                <span className="level-fill" style={{ width: `${Math.round(mic.level * 100)}%` }} />
              </span>
            )}
          </div>
        )}
        {session.feedback && active && (
          <p className={`feedback feedback-${session.feedback.kind}`}>{session.feedback.text}</p>
        )}
        {(mic.error || apiError) && (
          <div className="notice" role="status">
            <p>{mic.error ?? apiError}</p>
          </div>
        )}
      </div>

      {hintWord && (
        <HintBox
          syllables={hintWord.syllables}
          spoken={hintWord.status === 'retry' || hintWord.status === 'practice' ? hintWord.spoken : null}
          onClose={() => {
            autoHintRef.current = null
            setHintIndex(null)
          }}
          onSpeakingChange={(speaking) => listening && mic.setPaused(speaking)}
        />
      )}

      <div className="actions">
        {!active ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={startReading}
            disabled={mic.status === 'starting'}
          >
            <span aria-hidden="true">●</span> Okumaya Başla
          </button>
        ) : (
          <>
            <button type="button" className="btn btn-secondary" onClick={skip} disabled={simulating}>
              Bu kelimeyi geç <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => sessionRef.current && finish(sessionRef.current)}
              disabled={simulating}
            >
              <span aria-hidden="true">■</span> Bitir
            </button>
          </>
        )}
        {!active && (
          <button type="button" className="btn-link" onClick={onBack}>
            Başka bir hikâye seç
          </button>
        )}
      </div>

      {mics.devices.length > 1 && !active && (
        <label className="mic-select">
          <span>Mikrofon:</span>
          <select value={mics.selectedId} onChange={(e) => mics.select(e.target.value)}>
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
