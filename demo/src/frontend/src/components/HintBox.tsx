import { useEffect, useRef } from 'react'
import { speakSlowly, useTurkishVoice } from '../hooks/useTurkishVoice'

interface Props {
  syllables: string[]
  /** What the child said, if it was misread. */
  spoken?: string | null
  /** Extra line under the syllables. */
  note?: string
  onClose: () => void
  /** Lets the reading screen mute the microphone while the app speaks. */
  onSpeakingChange?: (speaking: boolean) => void
}

/** Hint box (FR-A02): the word in colored syllables, plus slow audio if a Turkish voice exists. */
export function HintBox({ syllables, spoken, note, onClose, onSpeakingChange }: Props) {
  const voice = useTurkishVoice()
  const boxRef = useRef<HTMLDivElement>(null)
  const plainWord = syllables.join('')

  useEffect(() => {
    boxRef.current?.focus({ preventScroll: true })
    boxRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [plainWord])

  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  async function listen() {
    if (!voice) return
    onSpeakingChange?.(true)
    await speakSlowly(voice, syllables, plainWord)
    onSpeakingChange?.(false)
  }

  return (
    <div
      ref={boxRef}
      className="hint"
      role="region"
      aria-label={`${plainWord} kelimesi için ipucu`}
      tabIndex={-1}
    >
      <div className="hint-header">
        <p className="hint-title">Hecelerine ayıralım:</p>
        <button type="button" className="hint-close" onClick={onClose} aria-label="İpucunu kapat">
          ×
        </button>
      </div>

      <p className="syllables" aria-label={syllables.join(' - ')}>
        {syllables.map((syllable, index) => (
          <span key={index}>
            {index > 0 && (
              <span className="syllable-sep" aria-hidden="true">
                -
              </span>
            )}
            <span className={`syl-${index % 4}`}>{syllable}</span>
          </span>
        ))}
      </p>

      {spoken && <p className="hint-spoken">Ben şöyle duydum: “{spoken}”</p>}
      {note && <p className="hint-spoken">{note}</p>}

      {/* Only offer audio when a Turkish voice is installed; a non-Turkish
          voice would mispronounce the word and confuse the child. */}
      {voice && (
        <button type="button" className="btn btn-secondary" onClick={listen}>
          <span aria-hidden="true">🔊</span> Yavaşça dinle
        </button>
      )}
    </div>
  )
}
