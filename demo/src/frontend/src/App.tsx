import { useEffect, useState } from 'react'
import { ActivitiesScreen } from './components/okuyanus/ActivitiesScreen'
import { AquariumScreen } from './components/okuyanus/AquariumScreen'
import { MemoryGame } from './components/okuyanus/MemoryGame'
import { OceanDiveWorld } from './components/okuyanus/OceanDiveWorld'
import { OddOneOutGame } from './components/okuyanus/OddOneOutGame'
import { ReadingHubScreen } from './components/okuyanus/ReadingHubScreen'
import { ShopScreen } from './components/okuyanus/ShopScreen'
import { SyllableCountGame } from './components/okuyanus/SyllableCountGame'
import { SyllableGame } from './components/okuyanus/SyllableGame'
import { SyllableSplitGame } from './components/okuyanus/SyllableSplitGame'
import { ACTIVITY_REWARD } from './data/activities'
import { canAddDecor, canAddFish } from './data/aquariumLayout'
import {
  INITIAL_GAME_STATE,
  type DecorKind,
  type FishKind,
  type GameState,
  type OkuyanusRoute,
} from './data/okuyanus'

const STORAGE_KEY = 'okuyanus-state-v2'

function loadGameState(): GameState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return INITIAL_GAME_STATE
    const parsed = JSON.parse(raw) as Partial<GameState>
    return {
      streak: typeof parsed.streak === 'number' ? parsed.streak : INITIAL_GAME_STATE.streak,
      stars: typeof parsed.stars === 'number' ? parsed.stars : INITIAL_GAME_STATE.stars,
      food: typeof parsed.food === 'number' ? parsed.food : INITIAL_GAME_STATE.food,
      completedDays: Array.isArray(parsed.completedDays)
        ? parsed.completedDays
        : INITIAL_GAME_STATE.completedDays,
      ownedFishIds: Array.isArray(parsed.ownedFishIds) ? parsed.ownedFishIds : [],
      ownedDecorIds: Array.isArray(parsed.ownedDecorIds) ? parsed.ownedDecorIds : [],
      readings: Array.isArray(parsed.readings) ? parsed.readings : [],
      practicedToday: Boolean(parsed.practicedToday),
    }
  } catch {
    return INITIAL_GAME_STATE
  }
}

export default function App() {
  const [route, setRoute] = useState<OkuyanusRoute>('start')
  const [readingReturnTarget, setReadingReturnTarget] = useState<'activities' | 'daily'>(
    'activities',
  )
  const [gameState, setGameState] = useState<GameState>(loadGameState)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState))
    } catch {
      // ignore storage errors
    }
  }, [gameState])

  function handleFeedFish(): boolean {
    if (gameState.food <= 0) return false
    setGameState((prev) => ({ ...prev, food: Math.max(0, prev.food - 1) }))
    return true
  }

  // The same fish or decoration can be bought again; each purchase goes to a
  // free spot in the aquarium, and the shop says "full" once it no longer fits.
  function handleBuyFish(fishId: FishKind, price: number): 'ok' | 'full' | 'no-stars' {
    if (!canAddFish(gameState.ownedFishIds, fishId)) return 'full'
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

  function handleBuyDecor(decorId: DecorKind, price: number): 'ok' | 'full' | 'no-stars' {
    if (!canAddDecor(gameState.ownedDecorIds, decorId)) return 'full'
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
    const streakIncreased = !gameState.practicedToday

    setGameState((prev) => ({
      ...prev,
      streak: prev.practicedToday ? prev.streak : prev.streak + 1,
      practicedToday: true,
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
    return { stars: rewardStars, food: rewardFood, streakIncreased }
  }

  /** Stars + food for a finished mini activity (or each syllable word). */
  function handleActivityReward() {
    const reward = { ...ACTIVITY_REWARD }
    setGameState((prev) => ({
      ...prev,
      stars: prev.stars + reward.stars,
      food: prev.food + reward.food,
    }))
    return reward
  }

  function openReading(from: 'activities' | 'daily') {
    setReadingReturnTarget(from)
    setRoute('reading')
  }

  // Start & Daily share one continuous 200vh vertical ocean world for a
  // silky-smooth Krillion-style underwater dive transition.
  if (route === 'start' || route === 'daily') {
    return (
      <OceanDiveWorld
        submerged={route === 'daily'}
        state={gameState}
        onDiveDown={() => setRoute('daily')}
        onSurfaceUp={() => setRoute('start')}
        onOpenActivities={() => setRoute('activities')}
        onOpenAquarium={() => setRoute('aquarium')}
        onStartDailyReading={() => openReading('daily')}
      />
    )
  }

  if (route === 'activities' || route === 'attention' || route === 'word-games') {
    return (
      <ActivitiesScreen
        state={gameState}
        view={route === 'attention' ? 'attention' : route === 'word-games' ? 'word' : 'main'}
        onBack={() => setRoute(route === 'activities' ? 'daily' : 'activities')}
        onGoHome={() => setRoute('daily')}
        onOpenAquarium={() => setRoute('aquarium')}
        onOpenReading={() => openReading('activities')}
        onOpenAttention={() => setRoute('attention')}
        onOpenWord={() => setRoute('word-games')}
        onOpenSyllables={() => setRoute('syllables')}
        onOpenSyllableCount={() => setRoute('syllable-count')}
        onOpenSyllableSplit={() => setRoute('syllable-split')}
        onOpenMemory={() => setRoute('memory')}
        onOpenOddOne={() => setRoute('odd-one')}
      />
    )
  }

  if (route === 'memory') {
    return (
      <MemoryGame
        state={gameState}
        onBack={() => setRoute('attention')}
        onHome={() => setRoute('daily')}
        onReward={handleActivityReward}
      />
    )
  }

  if (route === 'odd-one') {
    return (
      <OddOneOutGame
        state={gameState}
        onBack={() => setRoute('attention')}
        onHome={() => setRoute('daily')}
        onReward={handleActivityReward}
      />
    )
  }

  if (route === 'syllables') {
    return (
      <SyllableGame
        state={gameState}
        onBack={() => setRoute('word-games')}
        onHome={() => setRoute('daily')}
        onReward={handleActivityReward}
      />
    )
  }

  if (route === 'syllable-count') {
    return (
      <SyllableCountGame
        state={gameState}
        onBack={() => setRoute('word-games')}
        onHome={() => setRoute('daily')}
        onReward={handleActivityReward}
      />
    )
  }

  if (route === 'syllable-split') {
    return (
      <SyllableSplitGame
        state={gameState}
        onBack={() => setRoute('word-games')}
        onHome={() => setRoute('daily')}
        onReward={handleActivityReward}
      />
    )
  }

  if (route === 'aquarium') {
    return (
      <AquariumScreen
        state={gameState}
        onGoHome={() => setRoute('daily')}
        onOpenActivities={() => setRoute('activities')}
        onOpenShop={() => setRoute('shop')}
        onFeedFish={handleFeedFish}
      />
    )
  }

  if (route === 'shop') {
    return (
      <ShopScreen
        state={gameState}
        onGoHome={() => setRoute('daily')}
        onOpenActivities={() => setRoute('activities')}
        onOpenAquarium={() => setRoute('aquarium')}
        onBuyFish={handleBuyFish}
        onBuyFood={handleBuyFood}
        onBuyDecor={handleBuyDecor}
      />
    )
  }

  return (
    <ReadingHubScreen
      state={gameState}
      returnTarget={readingReturnTarget}
      onExit={() => setRoute(readingReturnTarget)}
      onReadingCompleted={handleReadingCompleted}
    />
  )
}
