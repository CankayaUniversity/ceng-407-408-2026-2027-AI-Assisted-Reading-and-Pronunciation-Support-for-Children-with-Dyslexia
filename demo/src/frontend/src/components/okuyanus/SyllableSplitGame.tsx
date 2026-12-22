import { useEffect, useRef, useState } from 'react'
import { pickDivisionWords, syllableBoundaries, type DivisionWord } from '../../data/activities'
import type { GameState } from '../../data/okuyanus'
import { isNaturalVoice, speakSlowly, useTurkishVoice } from '../../hooks/useTurkishVoice'
import { ActivityFeedback, ActivityFinish, ActivityShell } from './ActivityShell'

/** How long a wrong divider stays visible before it fades away. */
const WRONG_FLASH_MS = 700
/** Wrong taps (since the last right one) before a soft hint line appears. */
const WRONGS_BEFORE_HINT = 2

interface SyllableSplitGameProps {
  state: GameState
  onBack: () => void
  onHome: () => void
  onReward: () => { stars: number; food: number }
}

/**
 * Heceleri Ayır: a written word; the child taps between letters where the
 * syllables split. Every tap is checked at once: a right cut stays as a
 * divider, a wrong one flashes orange and fades. After two wrong taps a faint
 * green line hints at one of the right places. 3 words, then the reward.
 */
export function SyllableSplitGame({ state, onBack, onHome, onReward }: SyllableSplitGameProps) {
  const voice = useTurkishVoice()
  const canSpeak = isNaturalVoice(voice)

  const [gameId, setGameId] = useState(0)
  const [words, setWords] = useState<DivisionWord[]>(() => pickDivisionWords())
  const [index, setIndex] = useState(0)
  const [solved, setSolved] = useState(false)
  const [reward, setReward] = useState<{ stars: number; food: number } | null>(null)

  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  const word = words[index]
  const isLast = index === words.length - 1

  function handleSolved() {
    setSolved(true)
    if (voice && canSpeak) void speakSlowly(voice, word.syllables, word.word)
  }

  function handleNext() {
    window.speechSynthesis?.cancel()
    if (isLast) {
      setReward(onReward())
      return
    }
    setIndex(index + 1)
    setSolved(false)
  }

  function playAgain() {
    setWords(pickDivisionWords())
    setIndex(0)
    setSolved(false)
    setReward(null)
    setGameId((g) => g + 1)
  }

  const shell = {
    state,
    title: 'Heceleri Ayır',
    backLabel: 'Kelime Etkinlikleri',
    onBack,
    onHome,
  }

  if (reward) {
    return (
      <ActivityShell {...shell}>
        <ActivityFinish
          message="Bütün kelimeleri hecelerine ayırdın!"
          reward={reward}
          onPlayAgain={playAgain}
          onBack={onBack}
          backLabel="Kelime Etkinlikleri"
        />
      </ActivityShell>
    )
  }

  return (
    <ActivityShell
      {...shell}
      instruction="Hecelerin ayrıldığı yere dokun."
      progress={{ current: index + 1, total: words.length }}
    >
      <SplitRound key={`${gameId}-${index}`} word={word} onSolved={handleSolved} />

      {solved && (
        <div className="game-actions">
          {canSpeak && voice && (
            <button
              type="button"
              className="oku-btn oku-btn-secondary"
              onClick={() => void speakSlowly(voice, word.syllables, word.word)}
            >
              Tekrar Dinle
            </button>
          )}
          <button type="button" className="oku-btn oku-btn-primary" onClick={handleNext}>
            {isLast ? 'Bitir' : 'Sonraki Kelime'}
          </button>
        </div>
      )}
    </ActivityShell>
  )
}

function SplitRound({ word, onSolved }: { word: DivisionWord; onSolved: () => void }) {
  const letters = Array.from(word.word)
  const cuts = syllableBoundaries(word.syllables)

  const [placed, setPlaced] = useState<number[]>([])
  const [wrongFlash, setWrongFlash] = useState<number | null>(null)
  const [wrongStreak, setWrongStreak] = useState(0)
  const [message, setMessage] = useState<'start' | 'nice' | 'retry' | 'done'>('start')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const done = placed.length === cuts.length
  // Soft hint: after two wrong taps in a row, the first cut still missing.
  const hintCut = !done && wrongStreak >= WRONGS_BEFORE_HINT ? cuts.find((c) => !placed.includes(c)) : undefined

  function handleGap(pos: number) {
    if (done || placed.includes(pos)) return

    if (cuts.includes(pos)) {
      const next = [...placed, pos]
      setPlaced(next)
      setWrongStreak(0)
      setWrongFlash(null)
      if (next.length === cuts.length) {
        setMessage('done')
        onSolved()
      } else {
        setMessage('nice')
      }
      return
    }

    setWrongStreak((n) => n + 1)
    setMessage('retry')
    setWrongFlash(pos)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setWrongFlash(null), WRONG_FLASH_MS)
  }

  // Which syllable each letter belongs to (used to colour the finished word).
  const syllableOfLetter = letters.map((_, i) => cuts.filter((c) => c <= i).length)

  return (
    <div className="split-round">
      <div className="split-word" role="group" aria-label={`Kelime: ${word.word}`}>
        {letters.map((letter, i) => (
          <span key={i} className="split-unit">
            {i > 0 && (
              <button
                type="button"
                className={`split-gap ${placed.includes(i) ? 'is-placed' : ''} ${
                  wrongFlash === i ? 'is-wrong' : ''
                } ${hintCut === i ? 'is-hint' : ''}`}
                onClick={() => handleGap(i)}
                disabled={done || placed.includes(i)}
                aria-label={`${letters[i - 1]} ile ${letter} arasını ayır`}
                aria-pressed={placed.includes(i)}
              >
                <span className="split-line" aria-hidden="true" />
              </button>
            )}
            <span
              className={`split-letter ${done ? `syl-${syllableOfLetter[i] % 4}` : ''}`}
              aria-hidden="true"
            >
              {letter}
            </span>
          </span>
        ))}
      </div>

      <ActivityFeedback
        tone={message === 'retry' ? 'retry' : message === 'nice' || message === 'done' ? 'good' : 'info'}
      >
        {message === 'retry'
          ? 'Tekrar deneyelim.'
          : message === 'nice'
            ? 'Güzel! Başka bir ayrılma yeri var mı?'
            : message === 'done'
              ? `Harika! ${word.syllables.join(' - ')}`
              : 'Harflerin arasına dokunarak heceleri ayır.'}
      </ActivityFeedback>
    </div>
  )
}
