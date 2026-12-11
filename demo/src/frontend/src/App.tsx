import { useEffect, useRef, useState } from 'react'
import { ActivitiesScreen } from './components/okuyanus/ActivitiesScreen'
import { AquariumScreen } from './components/okuyanus/AquariumScreen'
import { DailyScreen } from './components/okuyanus/DailyScreen'
import { ReadingHubScreen } from './components/okuyanus/ReadingHubScreen'
import { DiveOverlay } from './components/okuyanus/SceneStage'
import { usePreloadScreens } from './hooks/usePreloadScreens'
import { ShopScreen } from './components/okuyanus/ShopScreen'
import { StartScreen } from './components/okuyanus/StartScreen'
import {
  INITIAL_GAME_STATE,
  type GameState,
  type OkuyanusRoute,
} from './data/okuyanus'

const STORAGE_KEY = 'okuyanus-state-v1'

function loadGameState(): GameState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_GAME_STATE
    const parsed = JSON.parse(raw) as Partial<GameState>
    return {
      stars: typeof parsed.stars === 'number' ? parsed.stars : INITIAL_GAME_STATE.stars,
      food: typeof parsed.food === 'number' ? parsed.food : INITIAL_GAME_STATE.food,
      completedDays: Array.isArray(parsed.completedDays)
        ? parsed.completedDays
        : INITIAL_GAME_STATE.completedDays,
      ownedFishIds: Array.isArray(parsed.ownedFishIds) ? parsed.ownedFishIds : [],
      ownedDecorIds: Array.isArray(parsed.ownedDecorIds) ? parsed.ownedDecorIds : [],
      readings: Array.isArray(parsed.readings) ? parsed.readings : [],
    }
  } catch {
    return INITIAL_GAME_STATE
  }
}

export default function App() {
  usePreloadScreens()

  const [route, setRoute] = useState<OkuyanusRoute>('start')
  const [readingReturnTarget, setReadingReturnTarget] = useState<'activities' | 'daily'>('activities')
  const [diving, setDiving] = useState(false)
  const [justDived, setJustDived] = useState(false)
  const [gameState, setGameState] = useState<GameState>(loadGameState)

  const diveTimersRef = useRef<number[]>([])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState))
    } catch {
      // ignore storage errors
    }
  }, [gameState])

  useEffect(() => {
    const timers = diveTimersRef.current
    return () => {
      for (const t of timers) window.clearTimeout(t)
    }
  }, [])

  function handleDiveToDaily() {
    if (diving) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      setRoute('daily')
      return
    }
    setDiving(true)
    const t1 = window.setTimeout(() => {
      setJustDived(true)
      setRoute('daily')
    }, 440)
    const t2 = window.setTimeout(() => {
      setDiving(false)
    }, 940)
    const t3 = window.setTimeout(() => {
      setJustDived(false)
    }, 1100)
    diveTimersRef.current.push(t1, t2, t3)
  }

  function handleFeedFish(): boolean {
    if (gameState.food <= 0) return false
    setGameState((prev) => ({ ...prev, food: Math.max(0, prev.food - 1) }))
    return true
  }

  function handleBuyFish(fishId: string, price: number): 'ok' | 'owned' | 'no-stars' {
    if (gameState.ownedFishIds.includes(fishId)) return 'owned'
    if (gameState.stars < price) return 'no-stars'
    setGameState((prev) => ({
      ...prev,
      stars: prev.stars - price,
      ownedFishIds: [...prev.ownedFishIds, fishId],
    }))
    return 'ok'
  }

  function handleBuyFood(amount: number, price: number): 'ok' | 'no-stars' {
    if (gameState.stars < price) return 'no-stars'
    setGameState((prev) => ({
      ...prev,
      stars: prev.stars - price,
      food: prev.food + amount,
    }))
    return 'ok'
  }

  function handleBuyDecor(decorId: string, price: number): 'ok' | 'owned' | 'no-stars' {
    if (gameState.ownedDecorIds.includes(decorId)) return 'owned'
    if (gameState.stars < price) return 'no-stars'
    setGameState((prev) => ({
      ...prev,
      stars: prev.stars - price,
      ownedDecorIds: [...prev.ownedDecorIds, decorId],
    }))
    return 'ok'
  }

  function handleReadingCompleted(summary: {
    textTitle: string
    accuracy: number
    correct: number
    total: number
  }) {
    const rewardStars = summary.accuracy >= 80 ? 6 : 4
    const rewardFood = 2
    setGameState((prev) => ({
      ...prev,
      stars: prev.stars + rewardStars,
      food: prev.food + rewardFood,
      completedDays: prev.completedDays.includes(2)
        ? prev.completedDays
        : [...prev.completedDays, 2],
      readings: [
        {
          ...summary,
          timestamp: Date.now(),
        },
        ...prev.readings,
      ].slice(0, 12),
    }))
    return { stars: rewardStars, food: rewardFood }
  }

  function openReading(from: 'activities' | 'daily') {
    setReadingReturnTarget(from)
    setRoute('reading')
  }

  return (
    <>
      {route === 'start' && (
        <StartScreen diving={diving} onStart={handleDiveToDaily} />
      )}

      {route === 'daily' && (
        <DailyScreen
          state={gameState}
          justDived={justDived}
          onBackToStart={() => setRoute('start')}
          onOpenActivities={() => setRoute('activities')}
          onOpenAquarium={() => setRoute('aquarium')}
          onStartDailyReading={() => openReading('daily')}
        />
      )}

      {route === 'activities' && (
        <ActivitiesScreen
          state={gameState}
          onBack={() => setRoute('daily')}
          onOpenReading={() => openReading('activities')}
        />
      )}

      {route === 'aquarium' && (
        <AquariumScreen
          state={gameState}
          onGoHome={() => setRoute('daily')}
          onOpenActivities={() => setRoute('activities')}
          onOpenShop={() => setRoute('shop')}
          onFeedFish={handleFeedFish}
        />
      )}

      {route === 'shop' && (
        <ShopScreen
          state={gameState}
          onGoHome={() => setRoute('daily')}
          onOpenActivities={() => setRoute('activities')}
          onOpenAquarium={() => setRoute('aquarium')}
          onBuyFish={handleBuyFish}
          onBuyFood={handleBuyFood}
          onBuyDecor={handleBuyDecor}
        />
      )}

      {route === 'reading' && (
        <ReadingHubScreen
          state={gameState}
          returnTarget={readingReturnTarget}
          onExit={() => setRoute(readingReturnTarget)}
          onOpenAquarium={() => setRoute('aquarium')}
          onReadingCompleted={handleReadingCompleted}
        />
      )}

      <DiveOverlay active={diving} />
    </>
  )
}
