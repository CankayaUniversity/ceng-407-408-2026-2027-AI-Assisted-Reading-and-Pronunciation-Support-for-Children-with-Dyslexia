import { useEffect, useRef } from 'react'
import { speakSlowly, useTurkishVoice } from '../hooks/useTurkishVoice'
import type { WordResult } from '../types'

interface Props {
  word: WordResult
  onClose: () => void
}

export function HintBox({ word, onClose }: Props) {
  const voice = useTurkishVoice()
  const boxRef = useRef<HTMLDivElement>(null)
  const plainWord = word.syllables.join('')

  useEffect(() => {
    boxRef.current?.focus()
    return () => window.speechSynthesis?.cancel()
  }, [word])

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

      <p className="syllables" aria-label={word.syllables.join(' - ')}>
        {word.syllables.map((syllable, index) => (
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

      {word.status === 'substituted' && word.spoken && (
        <p className="hint-spoken">Ben şöyle duydum: “{word.spoken}”</p>
      )}
      {word.status === 'omitted' && (
        <p className="hint-spoken">Bu kelimeyi birlikte okuyalım.</p>
      )}

      {/* Only offer audio when a Turkish voice is installed; a non-Turkish
          voice would mispronounce the word and confuse the child. */}
      {voice && (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => speakSlowly(voice, word.syllables, plainWord)}
        >
          <span aria-hidden="true">🔊</span> Yavaşça dinle
        </button>
      )}
    </div>
  )
}
