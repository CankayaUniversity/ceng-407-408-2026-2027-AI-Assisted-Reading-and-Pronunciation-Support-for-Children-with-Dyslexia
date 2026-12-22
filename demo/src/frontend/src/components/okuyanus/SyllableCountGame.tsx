import { useEffect, useState } from 'react'
import {
  SYLLABLE_COUNT_OPTIONS,
  isVowel,
  pickSyllableWords,
  type SyllableWord,
} from '../../data/activities'
import type { GameState } from '../../data/okuyanus'
import {
  isNaturalVoice,
  speakSlowly,
  speakWord,
  useTurkishVoice,
} from '../../hooks/useTurkishVoice'
import { ActivityFeedback, ActivityFinish, ActivityShell } from './ActivityShell'
import { SeaPictureArt } from './MarineArt'

const MAX_TRIES = 2

type Status = 'playing' | 'correct' | 'revealed'
/** Hint steps, given one per press of "İpucu". */
type Hint = 'show-word' | 'vowels' | 'spell'

interface SyllableCountGameProps {
  state: GameState
  onBack: () => void
  onHome: () => void
  onReward: () => { stars: number; food: number }
}

/**
 * Hece Sayma: the word is read aloud (picture on screen, text hidden) and the
 * child picks how many syllables it has. Without a natural voice the word is
 * written from the start. "İpucu" helps step by step: show the word, colour
 * its vowels (one vowel per syllable in Turkish), then read it syllable by
 * syllable. Two tries; after that the answer is shown softly in green.
 */
export function SyllableCountGame({ state, onBack, onHome, onReward }: SyllableCountGameProps) {
  const voice = useTurkishVoice()
  const canSpeak = isNaturalVoice(voice)

  const [words, setWords] = useState<SyllableWord[]>(() => pickSyllableWords())
  const [index, setIndex] = useState(0)
  const [wrongPicks, setWrongPicks] = useState<number[]>([])
  const [status, setStatus] = useState<Status>('playing')
  const [hintsUsed, setHintsUsed] = useState(0)
  const [reward, setReward] = useState<{ stars: number; food: number } | null>(null)

  const word = words[index]
  const answer = word.syllables.length
  const isLast = index === words.length - 1
  const hintSteps: Hint[] = canSpeak ? ['show-word', 'vowels', 'spell'] : ['vowels']
  const used = hintSteps.slice(0, hintsUsed)
  const done = status !== 'playing'
  const showWord = !canSpeak || used.includes('show-word') || done
  const showVowels = used.includes('vowels') && !done

  // Read each new word once when it appears.
  useEffect(() => {
    if (voice && canSpeak && !reward) void speakWord(voice, word.word)
  }, [voice, canSpeak, word, reward])

  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  function listen() {
    if (voice && canSpeak) void speakWord(voice, word.word)
  }

  function giveHint() {
    const next = hintSteps[hintsUsed]
    if (!next) return
    if (next === 'spell' && voice) void speakSlowly(voice, word.syllables, word.word)
    setHintsUsed(hintsUsed + 1)
  }

  function handlePick(n: number) {
    if (done || wrongPicks.includes(n)) return
    // The child has answered: stop any word or syllable reading still playing.
    window.speechSynthesis?.cancel()
    if (n === answer) {
      setStatus('correct')
      return
    }
    const nextWrong = [...wrongPicks, n]
    setWrongPicks(nextWrong)
    if (nextWrong.length >= MAX_TRIES) setStatus('revealed')
  }

  function handleNext() {
    window.speechSynthesis?.cancel()
    if (isLast) {
      setReward(onReward())
      return
    }
    setIndex(index + 1)
    setWrongPicks([])
    setStatus('playing')
    setHintsUsed(0)
  }

  function playAgain() {
    setWords(pickSyllableWords())
    setIndex(0)
    setWrongPicks([])
    setStatus('playing')
    setHintsUsed(0)
    setReward(null)
  }

  const shell = {
    state,
    title: 'Hece Sayma',
    backLabel: 'Kelime Etkinlikleri',
    onBack,
    onHome,
  }

  if (reward) {
    return (
      <ActivityShell {...shell}>
        <ActivityFinish
          message="Harika, bütün hecelerini saydın!"
          reward={reward}
          onPlayAgain={playAgain}
          onBack={onBack}
          backLabel="Kelime Etkinlikleri"
        />
      </ActivityShell>
    )
  }

  const nextHint = hintSteps[hintsUsed]

  return (
    <ActivityShell
      {...shell}
      instruction={canSpeak ? 'Kelimeyi dinle. Kaç hecesi var?' : 'Kelimeye bak. Kaç hecesi var?'}
      progress={{ current: index + 1, total: words.length }}
    >
      <div className="count-stage">
        <SeaPictureArt picture={word.picture} className="count-picture" />

        {showWord && (
          <p className="count-word" aria-label={word.word}>
            {done ? (
              <span aria-hidden="true">
                {word.syllables.map((syllable, i) => (
                  <span key={i}>
                    {i > 0 && <span className="count-sep">·</span>}
                    <span className={`syl-${i % 4}`}>{syllable}</span>
                  </span>
                ))}
              </span>
            ) : (
              <span aria-hidden="true">
                {Array.from(word.word).map((letter, i) => (
                  <span key={i} className={showVowels && isVowel(letter) ? 'count-vowel' : undefined}>
                    {letter}
                  </span>
                ))}
              </span>
            )}
          </p>
        )}

        <div className="game-actions">
          {canSpeak && (
            <button type="button" className="oku-btn oku-btn-secondary" onClick={listen}>
              Dinle
            </button>
          )}
          {!done && nextHint && (
            <button type="button" className="oku-btn oku-btn-surface" onClick={giveHint}>
              İpucu
            </button>
          )}
        </div>
      </div>

      <div className="count-row" role="group" aria-label="Hece sayısı">
        {SYLLABLE_COUNT_OPTIONS.map((n) => {
          const isWrong = wrongPicks.includes(n)
          const isRight = n === answer && done
          return (
            <button
              key={n}
              type="button"
              className={`odd-option count-option ${isWrong ? 'is-wrong' : ''} ${isRight ? 'is-right' : ''}`}
              onClick={() => handlePick(n)}
              disabled={done || isWrong}
              aria-label={`${n} hece`}
            >
              {n}
            </button>
          )
        })}
      </div>

      {status === 'playing' && wrongPicks.length > 0 && (
        <ActivityFeedback tone="retry">Tekrar deneyelim.</ActivityFeedback>
      )}
      {status === 'playing' && wrongPicks.length === 0 && showVowels && (
        <ActivityFeedback tone="info">İpucu: Her hecede bir sesli harf var.</ActivityFeedback>
      )}
      {status === 'correct' && (
        <ActivityFeedback tone="good">
          Harika! “{word.word}” kelimesinde {answer} hece var.
        </ActivityFeedback>
      )}
      {status === 'revealed' && (
        <ActivityFeedback tone="info">
          “{word.word}” kelimesinde {answer} hece var. Birlikte baktık, devam edelim.
        </ActivityFeedback>
      )}

      {done && (
        <div className="game-actions">
          <button type="button" className="oku-btn oku-btn-primary" onClick={handleNext}>
            {isLast ? 'Bitir' : 'Devam Et'}
          </button>
        </div>
      )}
    </ActivityShell>
  )
}
