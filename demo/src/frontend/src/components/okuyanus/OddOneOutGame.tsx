import { useState } from 'react'
import { buildOddOneSets, type OddOneSet } from '../../data/activities'
import type { GameState } from '../../data/okuyanus'
import { ActivityFeedback, ActivityFinish, ActivityShell } from './ActivityShell'

const MAX_TRIES = 2

type SetStatus = 'playing' | 'correct' | 'revealed'

interface OddOneOutGameProps {
  state: GameState
  onBack: () => void
  onHome: () => void
  onReward: () => { stars: number; food: number }
}

/**
 * Farklı Olanı Bul: 4 options in one row, 3 the same and 1 different
 * (b/d, m/n, ev/ve ...). Two tries per set; after the second miss the right
 * answer gets a soft green outline and the child moves on.
 */
export function OddOneOutGame({ state, onBack, onHome, onReward }: OddOneOutGameProps) {
  const [sets, setSets] = useState<OddOneSet[]>(() => buildOddOneSets())
  const [index, setIndex] = useState(0)
  const [wrongPicks, setWrongPicks] = useState<number[]>([])
  const [status, setStatus] = useState<SetStatus>('playing')
  const [reward, setReward] = useState<{ stars: number; food: number } | null>(null)

  const current = sets[index]
  const isLast = index === sets.length - 1

  function handlePick(option: number) {
    if (status !== 'playing' || wrongPicks.includes(option)) return
    if (option === current.oddIndex) {
      setStatus('correct')
      return
    }
    const nextWrong = [...wrongPicks, option]
    setWrongPicks(nextWrong)
    if (nextWrong.length >= MAX_TRIES) setStatus('revealed')
  }

  function handleNext() {
    if (isLast) {
      setReward(onReward())
      return
    }
    setIndex(index + 1)
    setWrongPicks([])
    setStatus('playing')
  }

  function playAgain() {
    setSets(buildOddOneSets())
    setIndex(0)
    setWrongPicks([])
    setStatus('playing')
    setReward(null)
  }

  if (reward) {
    return (
      <ActivityShell
        state={state}
        title="Farklı Olanı Bul"
        backLabel="Dikkat Etkinlikleri"
        onBack={onBack}
        onHome={onHome}
      >
        <ActivityFinish
          message="Çok dikkatliydin, hepsini tamamladın!"
          reward={reward}
          onPlayAgain={playAgain}
          onBack={onBack}
          backLabel="Dikkat Etkinlikleri"
        />
      </ActivityShell>
    )
  }

  const oddValue = current.options[current.oddIndex]

  return (
    <ActivityShell
      state={state}
      title="Farklı Olanı Bul"
      backLabel="Dikkat Etkinlikleri"
      onBack={onBack}
      onHome={onHome}
      instruction="Hangisi farklı? Ona dokun."
      progress={{ current: index + 1, total: sets.length }}
    >
      <div className="odd-row" role="group" aria-label="Seçenekler">
        {current.options.map((value, i) => {
          const isOdd = i === current.oddIndex
          const isWrong = wrongPicks.includes(i)
          const showRight = isOdd && status !== 'playing'
          return (
            <button
              key={`${index}-${i}`}
              type="button"
              className={`odd-option ${isWrong ? 'is-wrong' : ''} ${showRight ? 'is-right' : ''}`}
              onClick={() => handlePick(i)}
              disabled={status !== 'playing' || isWrong}
              aria-label={`${i + 1}. seçenek: ${value}`}
            >
              {value}
            </button>
          )
        })}
      </div>

      {status === 'playing' && wrongPicks.length === 0 && (
        <ActivityFeedback tone="info">Harflere yavaşça bak.</ActivityFeedback>
      )}
      {status === 'playing' && wrongPicks.length > 0 && (
        <ActivityFeedback tone="retry">Dikkatli bakalım, tekrar deneyelim.</ActivityFeedback>
      )}
      {status === 'correct' && (
        <ActivityFeedback tone="good">Harika! Farklı olanı buldun: “{oddValue}”</ActivityFeedback>
      )}
      {status === 'revealed' && (
        <ActivityFeedback tone="info">Farklı olan buydu: “{oddValue}”. Bir sonrakine geçelim.</ActivityFeedback>
      )}

      {status !== 'playing' && (
        <div className="game-actions">
          <button type="button" className="oku-btn oku-btn-primary" onClick={handleNext}>
            {isLast ? 'Bitir' : 'Devam Et'}
          </button>
        </div>
      )}
    </ActivityShell>
  )
}
