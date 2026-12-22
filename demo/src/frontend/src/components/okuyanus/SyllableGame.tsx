import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import {
  pickSyllableWords,
  scrambleSyllables,
  type SyllableWord,
} from '../../data/activities'
import type { GameState } from '../../data/okuyanus'
import {
  isNaturalVoice,
  speakSlowly,
  speakSyllable,
  useTurkishVoice,
} from '../../hooks/useTurkishVoice'
import { ActivityFeedback, ActivityFinish, ActivityShell } from './ActivityShell'
import { FoodJarIcon, StarIcon } from './Icons'
import { SeaPictureArt } from './MarineArt'

const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Tile slides into a box. */
const MOVE_MS = reducedMotion ? 0 : 260
/** A wrong tile waits in the box this long before going back. */
const WRONG_HOLD_MS = 650
/** Slow, calm slide back to the syllable pool. */
const RETURN_MS = reducedMotion ? 0 : 750
/** Pointer travel before a press counts as a drag rather than a tap. */
const DRAG_THRESHOLD_PX = 6
/** Drop tolerance around a box, so a near miss still lands. */
const SLOT_HIT_PAD_PX = 18

type Reward = { stars: number; food: number }

interface SyllableGameProps {
  state: GameState
  onBack: () => void
  onHome: () => void
  /** Called once per solved word; returns what was given. */
  onReward: () => Reward
}

/**
 * Heceleri Birleştir: empty boxes on top (one per syllable), shuffled
 * syllable cards below. The child drags (or taps) cards into the boxes in
 * order. A wrong card slides slowly back to the pool. Each solved word gives
 * stars + food; 3 words per game.
 */
export function SyllableGame({ state, onBack, onHome, onReward }: SyllableGameProps) {
  const [gameId, setGameId] = useState(0)
  const [words, setWords] = useState<SyllableWord[]>(() => pickSyllableWords())
  const [index, setIndex] = useState(0)
  const [wordReward, setWordReward] = useState<Reward | null>(null)
  const [total, setTotal] = useState<Reward>({ stars: 0, food: 0 })
  const [finished, setFinished] = useState(false)
  const voice = useTurkishVoice()
  // Only speak with a natural (neural / Google) voice; the old offline
  // system voices sound robotic, so without one the game stays silent.
  const canSpeak = isNaturalVoice(voice)

  useEffect(() => () => window.speechSynthesis?.cancel(), [])

  const word = words[index]
  const isLast = index === words.length - 1

  /** "Tekrar Dinle": every syllable, then the whole word. */
  function speakWord() {
    if (voice && canSpeak) void speakSlowly(voice, word.syllables, word.word)
  }

  /** A syllable just landed in its box: say it, and the word once it is complete. */
  function handlePlaced(syllable: string, wordComplete: boolean) {
    if (voice && canSpeak) void speakSyllable(voice, syllable, wordComplete ? word.word : undefined)
  }

  function handleSolved() {
    const given = onReward()
    setWordReward(given)
    setTotal((t) => ({ stars: t.stars + given.stars, food: t.food + given.food }))
  }

  function handleNext() {
    window.speechSynthesis?.cancel()
    if (isLast) {
      setFinished(true)
      return
    }
    setIndex(index + 1)
    setWordReward(null)
  }

  function playAgain() {
    setWords(pickSyllableWords())
    setIndex(0)
    setWordReward(null)
    setTotal({ stars: 0, food: 0 })
    setFinished(false)
    setGameId((g) => g + 1)
  }

  if (finished) {
    return (
      <ActivityShell
        state={state}
        title="Heceleri Birleştir"
        backLabel="Kelime Etkinlikleri"
        onBack={onBack}
        onHome={onHome}
      >
        <ActivityFinish
          message="Bütün kelimeleri hecelerden kurdun!"
          reward={total}
          onPlayAgain={playAgain}
          onBack={onBack}
          backLabel="Kelime Etkinlikleri"
        />
      </ActivityShell>
    )
  }

  return (
    <ActivityShell
      state={state}
      title="Heceleri Birleştir"
      backLabel="Kelime Etkinlikleri"
      onBack={onBack}
      onHome={onHome}
      instruction="Heceleri kutulara doğru sırayla yerleştir."
      progress={{ current: index + 1, total: words.length }}
    >
      <SyllableRound
        key={`${gameId}-${index}`}
        word={word}
        onPlaced={handlePlaced}
        onSolved={handleSolved}
      />

      {wordReward && (
        <div className="syl-solved">
          <p className="syl-solved-word" aria-label={word.word}>
            <span aria-hidden="true">
              {word.syllables.map((syllable, i) => (
                <span key={i} className={`syl-${i % 4}`}>
                  {syllable}
                </span>
              ))}
            </span>
          </p>
          <div className="game-finish-rewards" role="status">
            <span className="game-reward-chip">
              <StarIcon className="oku-icon-md" />+{wordReward.stars} Yıldız
            </span>
            <span className="game-reward-chip">
              <FoodJarIcon className="oku-icon-md" />+{wordReward.food} Balık Yemi
            </span>
          </div>
          <div className="game-actions">
            {canSpeak && (
              <button type="button" className="oku-btn oku-btn-secondary" onClick={speakWord}>
                Tekrar Dinle
              </button>
            )}
            <button type="button" className="oku-btn oku-btn-primary" onClick={handleNext}>
              {isLast ? 'Bitir' : 'Sonraki Kelime'}
            </button>
          </div>
        </div>
      )}
    </ActivityShell>
  )
}

interface TilePos {
  x: number
  y: number
  /** Transition length; 0 while following the pointer. */
  ms: number
  wrong: boolean
}

const AT_HOME: TilePos = { x: 0, y: 0, ms: 0, wrong: false }

interface Tile {
  id: string
  /** Index of this syllable in the correct word. */
  syllableIndex: number
  text: string
}

interface SyllableRoundProps {
  word: SyllableWord
  /** A tile landed in the right box. */
  onPlaced: (syllable: string, wordComplete: boolean) => void
  onSolved: () => void
}

function SyllableRound({ word, onPlaced, onSolved }: SyllableRoundProps) {
  const tiles = useMemo<Tile[]>(
    () =>
      scrambleSyllables(word.syllables).map((si) => ({
        id: `t${si}`,
        syllableIndex: si,
        text: word.syllables[si],
      })),
    [word],
  )

  /** For each box, the syllableIndex of the tile placed there. */
  const [placed, setPlaced] = useState<(number | null)[]>(() => word.syllables.map(() => null))
  const [pos, setPos] = useState<Record<string, TilePos>>({})
  // Lock while a tile animates; a ref so a fast double tap sees it at once.
  const busy = useRef(false)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [message, setMessage] = useState<'start' | 'nice' | 'retry' | 'done'>('start')

  const tileEls = useRef<Record<string, HTMLButtonElement | null>>({})
  const slotEls = useRef<(HTMLDivElement | null)[]>([])
  const drag = useRef<{ id: string; startX: number; startY: number; moved: boolean } | null>(null)
  const suppressClick = useRef(false)
  const timers = useRef<number[]>([])

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  const setTile = (id: string, next: TilePos) => setPos((prev) => ({ ...prev, [id]: next }))
  const isPlaced = (tile: Tile) => placed.includes(tile.syllableIndex)
  const solved = placed.every((v) => v !== null)

  /** Slide a tile into a box, then keep it (right) or send it back (wrong). */
  function attempt(tile: Tile, slot: number) {
    const el = tileEls.current[tile.id]
    const slotEl = slotEls.current[slot]
    if (!el || !slotEl) return

    const cur = pos[tile.id] ?? AT_HOME
    const r = el.getBoundingClientRect()
    const s = slotEl.getBoundingClientRect()
    const x = cur.x + (s.left + s.width / 2) - (r.left + r.width / 2)
    const y = cur.y + (s.top + s.height / 2) - (r.top + r.height / 2)

    busy.current = true
    setTile(tile.id, { x, y, ms: MOVE_MS, wrong: false })

    // Compare text, so a repeated syllable fits either of its boxes.
    const correct = word.syllables[tile.syllableIndex] === word.syllables[slot]

    if (correct) {
      later(() => {
        const next = [...placed]
        next[slot] = tile.syllableIndex
        setPlaced(next)
        setTile(tile.id, AT_HOME)
        busy.current = false
        const complete = next.every((v) => v !== null)
        onPlaced(word.syllables[slot], complete)
        if (complete) {
          setMessage('done')
          onSolved()
        } else {
          setMessage('nice')
        }
      }, MOVE_MS)
      return
    }

    setMessage('retry')
    later(() => setTile(tile.id, { x, y, ms: MOVE_MS, wrong: true }), MOVE_MS)
    later(() => setTile(tile.id, { x: 0, y: 0, ms: RETURN_MS, wrong: true }), MOVE_MS + WRONG_HOLD_MS)
    later(() => {
      setTile(tile.id, AT_HOME)
      busy.current = false
    }, MOVE_MS + WRONG_HOLD_MS + RETURN_MS)
  }

  function returnHome(tile: Tile) {
    busy.current = true
    setTile(tile.id, { x: 0, y: 0, ms: RETURN_MS, wrong: false })
    later(() => {
      setTile(tile.id, AT_HOME)
      busy.current = false
    }, RETURN_MS)
  }

  /** Empty box under the pointer, with a little tolerance. */
  function slotAt(clientX: number, clientY: number): number | null {
    for (let i = 0; i < slotEls.current.length; i += 1) {
      const el = slotEls.current[i]
      if (!el || placed[i] !== null) continue
      const r = el.getBoundingClientRect()
      if (
        clientX >= r.left - SLOT_HIT_PAD_PX &&
        clientX <= r.right + SLOT_HIT_PAD_PX &&
        clientY >= r.top - SLOT_HIT_PAD_PX &&
        clientY <= r.bottom + SLOT_HIT_PAD_PX
      ) {
        return i
      }
    }
    return null
  }

  function onPointerDown(e: PointerEvent<HTMLButtonElement>, tile: Tile) {
    suppressClick.current = false
    if (busy.current || solved || isPlaced(tile) || e.button > 0) return
    drag.current = { id: tile.id, startX: e.clientX, startY: e.clientY, moved: false }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function onPointerMove(e: PointerEvent<HTMLButtonElement>, tile: Tile) {
    const d = drag.current
    if (!d || d.id !== tile.id) return
    const x = e.clientX - d.startX
    const y = e.clientY - d.startY
    if (!d.moved && Math.hypot(x, y) < DRAG_THRESHOLD_PX) return
    if (!d.moved) {
      d.moved = true
      setDraggingId(tile.id)
    }
    setTile(tile.id, { x, y, ms: 0, wrong: false })
  }

  function onPointerUp(e: PointerEvent<HTMLButtonElement>, tile: Tile) {
    const d = drag.current
    drag.current = null
    if (!d || d.id !== tile.id || !d.moved) return
    suppressClick.current = true
    setDraggingId(null)
    const slot = slotAt(e.clientX, e.clientY)
    if (slot !== null) attempt(tile, slot)
    else returnHome(tile)
  }

  function onPointerCancel(tile: Tile) {
    if (drag.current?.id !== tile.id) return
    const moved = drag.current.moved
    drag.current = null
    setDraggingId(null)
    if (moved) returnHome(tile)
  }

  /** Tap or keyboard: send the tile to the first empty box. */
  function onTileClick(tile: Tile) {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    if (busy.current || solved || isPlaced(tile)) return
    const slot = placed.findIndex((v) => v === null)
    if (slot >= 0) attempt(tile, slot)
  }

  return (
    <div className="syl-round">
      <SeaPictureArt picture={word.picture} className="syl-picture" />

      <div className="syl-slots" aria-label="Hece kutuları">
        {word.syllables.map((_, i) => {
          const si = placed[i]
          return (
            <div
              key={i}
              ref={(el) => {
                slotEls.current[i] = el
              }}
              className={`syl-slot ${si !== null ? 'is-filled' : ''}`}
              aria-label={si !== null ? `${i + 1}. kutu: ${word.syllables[si]}` : `${i + 1}. kutu boş`}
            >
              {si !== null && <span className={`syl-${si % 4}`}>{word.syllables[si]}</span>}
            </div>
          )
        })}
      </div>

      <div className="syl-pool" aria-label="Hece kartları">
        {tiles.map((tile) => {
          const p = pos[tile.id] ?? AT_HOME
          const hidden = isPlaced(tile)
          return (
            <button
              key={tile.id}
              type="button"
              ref={(el) => {
                tileEls.current[tile.id] = el
              }}
              className={`syl-tile syl-tile-c${tile.syllableIndex % 4} ${
                p.wrong ? 'is-wrong' : ''
              } ${draggingId === tile.id ? 'is-dragging' : ''} ${hidden ? 'is-used' : ''}`}
              style={{
                transform: `translate(${p.x}px, ${p.y}px)`,
                transition: p.ms ? `transform ${p.ms}ms ease-in-out` : 'none',
              }}
              disabled={hidden}
              aria-hidden={hidden}
              aria-label={`Hece: ${tile.text}`}
              onPointerDown={(e) => onPointerDown(e, tile)}
              onPointerMove={(e) => onPointerMove(e, tile)}
              onPointerUp={(e) => onPointerUp(e, tile)}
              onPointerCancel={() => onPointerCancel(tile)}
              onClick={() => onTileClick(tile)}
            >
              <span className={`syl-${tile.syllableIndex % 4}`}>{tile.text}</span>
            </button>
          )
        })}
      </div>

      {message !== 'done' && (
        <ActivityFeedback tone={message === 'retry' ? 'retry' : message === 'nice' ? 'good' : 'info'}>
          {message === 'retry'
            ? 'Bu hece oraya gelmiyor. Tekrar deneyelim.'
            : message === 'nice'
              ? 'Güzel! Sıradaki heceyi bul.'
              : 'Bir heceyi kutuya sürükle ya da ona dokun.'}
        </ActivityFeedback>
      )}
    </div>
  )
}
