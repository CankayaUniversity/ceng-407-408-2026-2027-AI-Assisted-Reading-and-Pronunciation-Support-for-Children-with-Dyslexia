import { useState } from 'react'
import type { GameState } from '../../data/okuyanus'
import type { AnalysisResult, ReadingText } from '../../types'
import { GuidedReadingScreen } from '../GuidedReadingScreen'
import { ResultScreen } from '../ResultScreen'
import { TextSelect } from '../TextSelect'

type ReadingView =
  | { name: 'select' }
  | { name: 'read'; text: ReadingText; attempt: number }
  | {
      name: 'result'
      text: ReadingText
      result: AnalysisResult
      practice: string[]
      attempt: number
      rewarded: { stars: number; food: number }
    }

interface ReadingHubScreenProps {
  state: GameState
  returnTarget: 'activities' | 'daily'
  onExit: () => void
  onOpenAquarium: () => void
  onReadingCompleted: (summary: {
    textTitle: string
    accuracy: number
    correct: number
    total: number
  }) => { stars: number; food: number }
}

export function ReadingHubScreen({
  state,
  returnTarget,
  onExit,
  onOpenAquarium,
  onReadingCompleted,
}: ReadingHubScreenProps) {
  const [view, setView] = useState<ReadingView>({ name: 'select' })
  const backToSelect = () => setView({ name: 'select' })

  return (
    <div className="okuyanus-reading-shell">
      <div className="okuyanus-reading-rays" aria-hidden="true" />

      <div className="okuyanus-reading-inner">
        <header className="okuyanus-reading-topbar">
          <div className="okuyanus-reading-brand">
            <button
              type="button"
              className="okuyanus-back-pill"
              onClick={view.name === 'select' ? onExit : backToSelect}
            >
              <span aria-hidden="true">←</span>
              <span>
                {view.name === 'select'
                  ? returnTarget === 'daily'
                    ? 'Ana Sayfa'
                    : 'Etkinlikler'
                  : 'Hikâyeler'}
              </span>
            </button>
            <div className="okuyanus-brand-title">
              <span className="okuyanus-shell-icon" aria-hidden="true">
                🐚
              </span>
              <h1>Okuyanus</h1>
            </div>
          </div>

          <div className="okuyanus-reading-hud">
            <span className="okuyanus-hud-pill" aria-label={`${state.stars} yıldız`}>
              <span aria-hidden="true">⭐</span> {state.stars}
            </span>
            <span className="okuyanus-hud-pill" aria-label={`${state.food} yem`}>
              <span aria-hidden="true">🐟</span> {state.food}
            </span>
            <button type="button" className="okuyanus-hud-pill okuyanus-hud-link" onClick={onOpenAquarium}>
              Akvaryumum
            </button>
          </div>
        </header>

        <main className="okuyanus-reading-content">
          {view.name === 'select' && (
            <TextSelect onSelect={(text) => setView({ name: 'read', text, attempt: 0 })} />
          )}

          {view.name === 'read' && (
            <GuidedReadingScreen
              // a new key restarts the session cleanly on "Tekrar Dene"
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
              <div className="okuyanus-reward-banner" role="status">
                <span>
                  🌟 Harika okudun! <strong>+{view.rewarded.stars} Yıldız</strong> ve{' '}
                  <strong>+{view.rewarded.food} Balık Yemi</strong> kazandın!
                </span>
                <button
                  type="button"
                  className="okuyanus-pill-btn okuyanus-pill-primary okuyanus-pill-sm"
                  onClick={onOpenAquarium}
                >
                  🐠 Akvaryuma Git
                </button>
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
    </div>
  )
}
