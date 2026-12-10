import { useState } from 'react'
import type { AnalysisResult, ReadingText, WordResult, WordStatus } from '../types'
import { HintBox } from './HintBox'

interface Props {
  text: ReadingText
  result: AnalysisResult
  /** Words misread twice during live reading (FR-A03 practice list). */
  practice: string[]
  onRetry: () => void
  onBack: () => void
}

const STATUS_META: Record<WordStatus, { icon: string; label: string }> = {
  correct: { icon: '✓', label: 'okundu' },
  substituted: { icon: '↺', label: 'birlikte bakalım' },
  omitted: { icon: '○', label: 'atlandı' },
}

function headline(accuracy: number): string {
  if (accuracy >= 90) return 'Harika okudun!'
  if (accuracy >= 60) return 'Harika gidiyorsun!'
  return 'Güzel bir başlangıç! Birlikte çalışalım.'
}

function Word({
  word,
  open,
  onToggle,
}: {
  word: WordResult
  open: boolean
  onToggle: () => void
}) {
  const { icon, label } = STATUS_META[word.status]
  const content = (
    <>
      {word.target}
      <span className="word-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="sr-only">({label})</span>
    </>
  )

  if (word.status === 'correct') {
    return <span className="word word-correct">{content}</span>
  }
  return (
    <button
      type="button"
      className={`word word-${word.status}`}
      onClick={onToggle}
      aria-expanded={open}
    >
      {content}
    </button>
  )
}

export function ResultScreen({ text, result, practice, onRetry, onBack }: Props) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const { summary } = result
  const total = result.words.length
  const toPractice = summary.substituted + summary.omitted

  return (
    <section className="screen" aria-labelledby="result-title">
      <h2 id="result-title" className="screen-title">
        {headline(summary.accuracy)}
      </h2>
      <p className="screen-lead">
        {toPractice > 0
          ? 'Renkli kelimelere dokunarak hecelerine bakabilirsin.'
          : `${text.title} metnindeki bütün kelimeleri okudun.`}
      </p>

      <p className="reading-text">
        {result.words.map((word, index) => (
          <span key={index}>
            <Word
              word={word}
              open={openIndex === index}
              onToggle={() => setOpenIndex(openIndex === index ? null : index)}
            />{' '}
          </span>
        ))}
      </p>

      {openIndex !== null && (
        <HintBox
          syllables={result.words[openIndex].syllables}
          spoken={result.words[openIndex].spoken}
          note={
            result.words[openIndex].status === 'omitted'
              ? 'Bu kelimeyi birlikte okuyalım.'
              : undefined
          }
          onClose={() => setOpenIndex(null)}
        />
      )}

      <ul className="legend" aria-label="Renklerin anlamı">
        {(Object.keys(STATUS_META) as WordStatus[]).map((status) => (
          <li key={status}>
            <span className={`word word-${status}`}>
              <span aria-hidden="true">{STATUS_META[status].icon}</span>
            </span>{' '}
            {STATUS_META[status].label}
          </li>
        ))}
      </ul>

      <div className="summary">
        <p className="summary-main">
          {total} kelimeden {summary.correct} tanesini okudun.
        </p>
        <ul className="summary-counts">
          <li>✓ {summary.correct} okundu</li>
          {summary.substituted > 0 && <li>↺ {summary.substituted} birlikte bakalım</li>}
          {summary.omitted > 0 && <li>○ {summary.omitted} atlandı</li>}
        </ul>
        {practice.length > 0 && (
          <p className="practice-words">
            Birlikte çalışacağımız kelimeler: <strong>{practice.join(', ')}</strong>
          </p>
        )}
        {result.inserted.length > 0 && (
          <p className="extra-words">Metinde olmayan, ekstra duyduklarım: {result.inserted.join(', ')}</p>
        )}
        <details className="transcript">
          <summary>Ne duydum?</summary>
          <p>{result.transcript || '(Ses duyamadım.)'}</p>
        </details>
      </div>

      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          <span aria-hidden="true">↻</span> Tekrar Dene
        </button>
        <button type="button" className="btn-link" onClick={onBack}>
          Başka bir hikâye seç
        </button>
      </div>
    </section>
  )
}
