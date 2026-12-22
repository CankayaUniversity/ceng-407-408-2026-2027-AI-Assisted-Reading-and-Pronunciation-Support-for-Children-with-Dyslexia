import { useEffect, useRef, useState } from 'react'
import { buildMemoryRounds, type MemoryCard } from '../../data/activities'
import type { GameState } from '../../data/okuyanus'
import { ActivityFeedback, ActivityFinish, ActivityShell } from './ActivityShell'
import { ShellIcon } from './Icons'
import { SeaPictureArt } from './MarineArt'

/** All cards are shown face-up this long at the start of each round. */
const PREVIEW_MS = 3000
const FLIP_BACK_MS = 1500

type Phase = 'preview' | 'play' | 'round-done' | 'finished'

interface MemoryGameProps {
  state: GameState
  onBack: () => void
  onHome: () => void
  onReward: () => { stars: number; food: number }
}

/**
 * Hafıza Kartları: 2 rounds of 6 cards (3 word + picture pairs). Each round
 * starts with every card face-up for 3 s, then they close and the child opens
 * two at a time; matches stay open, others close after 1.5 s. No timer, no
 * move counter: nothing is shown or stored.
 */
export function MemoryGame({ state, onBack, onHome, onReward }: MemoryGameProps) {
  const [rounds, setRounds] = useState<MemoryCard[][]>(() => buildMemoryRounds())
  const [roundIndex, setRoundIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('preview')
  const [open, setOpen] = useState<string[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [locked, setLocked] = useState(false)
  const [lastPair, setLastPair] = useState<'match' | 'miss' | null>(null)
  const [reward, setReward] = useState<{ stars: number; food: number } | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const deck = rounds[roundIndex]
  const pairCount = deck.length / 2
  const isLastRound = roundIndex === rounds.length - 1

  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Close the cards once the preview is over.
  useEffect(() => {
    if (phase !== 'preview') return
    const t = window.setTimeout(() => setPhase('play'), PREVIEW_MS)
    return () => window.clearTimeout(t)
  }, [phase, roundIndex, rounds])

  function resetBoard() {
    window.clearTimeout(timer.current)
    setOpen([])
    setMatched([])
    setLocked(false)
    setLastPair(null)
    setPhase('preview')
  }

  function handleCardClick(card: MemoryCard) {
    if (phase !== 'play' || locked || open.includes(card.id) || matched.includes(card.pairId)) {
      return
    }

    if (open.length === 0) {
      setOpen([card.id])
      setLastPair(null)
      return
    }

    const first = deck.find((c) => c.id === open[0])
    if (!first) return

    if (first.pairId === card.pairId) {
      const nextMatched = [...matched, card.pairId]
      setMatched(nextMatched)
      setOpen([])
      setLastPair('match')
      if (nextMatched.length === pairCount) {
        if (isLastRound) {
          setReward(onReward())
          setPhase('finished')
        } else {
          setPhase('round-done')
        }
      }
      return
    }

    setOpen([first.id, card.id])
    setLastPair('miss')
    setLocked(true)
    timer.current = window.setTimeout(() => {
      setOpen([])
      setLocked(false)
    }, FLIP_BACK_MS)
  }

  function nextRound() {
    setRoundIndex(roundIndex + 1)
    resetBoard()
  }

  function playAgain() {
    setRounds(buildMemoryRounds())
    setRoundIndex(0)
    setReward(null)
    resetBoard()
  }

  return (
    <ActivityShell
      state={state}
      title="Hafıza Kartları"
      backLabel="Dikkat Etkinlikleri"
      onBack={onBack}
      onHome={onHome}
      instruction="İki kart aç. Kelimeyi ve resmini eşleştir."
      progress={{ current: roundIndex + 1, total: rounds.length }}
    >
      <div className="memory-grid">
        {deck.map((card) => {
          const isMatched = matched.includes(card.pairId)
          const isOpen = phase === 'preview' || isMatched || open.includes(card.id)
          const faceLabel =
            card.face.type === 'word' ? card.face.word : `${card.face.word} resmi`
          return (
            <button
              key={card.id}
              type="button"
              className={`memory-card ${isOpen ? 'is-open' : ''} ${isMatched ? 'is-matched' : ''}`}
              onClick={() => handleCardClick(card)}
              aria-label={isOpen ? faceLabel : 'Kapalı kart'}
              aria-pressed={isOpen}
            >
              <span className="memory-card-inner">
                <span className="memory-card-back" aria-hidden="true">
                  <ShellIcon className="memory-back-shell" />
                </span>
                <span className="memory-card-face" aria-hidden="true">
                  {card.face.type === 'word' ? (
                    <span className="memory-word">{card.face.word}</span>
                  ) : (
                    <SeaPictureArt picture={card.face.picture} className="memory-picture" />
                  )}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {phase === 'finished' && reward && (
        <ActivityFinish
          message="Bütün eşleri buldun!"
          reward={reward}
          onPlayAgain={playAgain}
          onBack={onBack}
          backLabel="Dikkat Etkinlikleri"
        />
      )}

      {phase === 'round-done' && (
        <>
          <ActivityFeedback tone="good">Harika, bu turu bitirdin!</ActivityFeedback>
          <div className="game-actions">
            <button type="button" className="oku-btn oku-btn-primary" onClick={nextRound}>
              Sonraki Tur
            </button>
          </div>
        </>
      )}

      {phase === 'preview' && (
        <ActivityFeedback tone="info">Kartlara iyi bak, yerlerini aklında tut!</ActivityFeedback>
      )}

      {phase === 'play' && (
        <ActivityFeedback tone={lastPair === 'match' ? 'good' : 'info'}>
          {lastPair === 'match'
            ? 'Harika, bir eş buldun!'
            : lastPair === 'miss'
              ? 'Bunlar eş değil. Yerlerini aklında tut.'
              : 'Şimdi kartlar kapandı. İki kart seçerek başla.'}
        </ActivityFeedback>
      )}
    </ActivityShell>
  )
}
