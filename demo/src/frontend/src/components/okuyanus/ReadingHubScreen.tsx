import { useState } from 'react'
import type { GameState } from '../../data/okuyanus'
import type { AnalysisResult, ReadingText } from '../../types'
import { GuidedReadingScreen } from '../GuidedReadingScreen'
import { ResultScreen } from '../ResultScreen'
import { TextSelect } from '../TextSelect'
import { OkuyanusHeader } from './OkuyanusChrome'

type ReadingView =
  | { name: 'select' }
  | { name: 'read'; text: ReadingText; attempt: number }
  | {
      name: 'result'
      text: ReadingText
      result: AnalysisResult
      practice: string[]
      attempt: number
      rewarded: { stars: number; food: number; streakIncreased: boolean }
    }

interface ReadingHubScreenProps {
  state: GameState
  returnTarget: 'activities' | 'daily'
  onExit: () => void
  onReadingCompleted: (summary: {
    textTitle: string
    accuracy: number
    correct: number
    total: number
  }) => { stars: number; food: number; streakIncreased: boolean }
}

/**
 * Focused Live Reading screen inside Okuyanus.
 * Intentionally keeps the child focused on reading (no Aquarium shortcut here)
 * while sharing the exact same OkuyanusHeader (Streak, Yıldız, Yem) and buttons.
 */
export function ReadingHubScreen({
  state,
  returnTarget,
  onExit,
  onReadingCompleted,
}: ReadingHubScreenProps) {
  const [view, setView] = useState<ReadingView>({ name: 'select' })
  const backToSelect = () => setView({ name: 'select' })

  const backLabel =
    view.name === 'select'
      ? returnTarget === 'daily'
        ? 'Ana Sayfa'
        : 'Etkinlikler'
      : 'Hikâyeler'

  return (
    <div className="oku-reading-shell">
      <div className="ocean-surface-caustic" aria-hidden="true" />
      <div className="ocean-sunrays ocean-sunrays-deep" aria-hidden="true" />

      <OkuyanusHeader
        state={state}
        backLabel={backLabel}
        onBack={view.name === 'select' ? onExit : backToSelect}
        onBrandClick={onExit}
      />

      <main className="oku-reading-content">
        {view.name === 'select' && (
          <TextSelect onSelect={(text) => setView({ name: 'read', text, attempt: 0 })} />
        )}

        {view.name === 'read' && (
          <GuidedReadingScreen
            key={`${view.text.id}-${view.attempt}`}
            text={view.text}
            onFinish={({ result, practice }) => {
              const rewarded = onReadingCompleted({
                textTitle: view.text.title,
                accuracy: result.summary.accuracy,
                correct: result.summary.correct,
                total: result.words.length,
              })
              setView({
                ...view,
                name: 'result',
                result,
                practice,
                rewarded,
              })
            }}
            onBack={backToSelect}
          />
        )}

        {view.name === 'result' && (
          <>
            <div className="oku-reward-banner" role="status">
              <span>
                Harika okudun! <strong>+{view.rewarded.stars} Yıldız</strong> ve{' '}
                <strong>+{view.rewarded.food} Balık Yemi</strong> kazandın
                {view.rewarded.streakIncreased ? ' · Günlük serin +1 arttı!' : '!'}
              </span>
            </div>
            <ResultScreen
              text={view.text}
              result={view.result}
              practice={view.practice}
              onRetry={() =>
                setView({ name: 'read', text: view.text, attempt: view.attempt + 1 })
              }
              onBack={backToSelect}
            />
          </>
        )}
      </main>
    </div>
  )
}
