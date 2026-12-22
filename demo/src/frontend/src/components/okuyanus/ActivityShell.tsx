import type { ReactNode } from 'react'
import type { GameState } from '../../data/okuyanus'
import { FoodJarIcon, StarIcon } from './Icons'
import { SeabedBackdrop } from './MarineArt'
import { OkuyanusHeader } from './OkuyanusChrome'

interface ActivityShellProps {
  state: GameState
  title: string
  backLabel: string
  onBack: () => void
  onHome: () => void
  /** Short instruction shown under the title. */
  instruction?: string
  /** Rounds progress; omit to hide the dots. */
  progress?: { current: number; total: number }
  children: ReactNode
}

/**
 * Focused frame shared by the mini activities: same header, title banner and
 * cream board as the rest of Okuyanus, no bottom dock and no timers.
 */
export function ActivityShell({
  state,
  title,
  backLabel,
  onBack,
  onHome,
  instruction,
  progress,
  children,
}: ActivityShellProps) {
  return (
    <div className="oku-screen oku-ocean-bg">
      <div className="ocean-surface-caustic" aria-hidden="true" />
      <div className="ocean-sunrays ocean-sunrays-deep" aria-hidden="true" />

      <OkuyanusHeader state={state} backLabel={backLabel} onBack={onBack} onBrandClick={onHome} />

      <main className="oku-main game-main">
        <div className="oku-title-banner">
          <span className="banner-wave" aria-hidden="true">
            〜
          </span>
          <h1>{title}</h1>
          <span className="banner-wave" aria-hidden="true">
            〜
          </span>
        </div>

        <section className="game-board">
          {(instruction || progress) && (
            <div className="game-board-top">
              {instruction && <p className="game-instruction">{instruction}</p>}
              {progress && (
                <div
                  className="game-progress"
                  aria-label={`${progress.total} turdan ${progress.current}. tur`}
                >
                  {Array.from({ length: progress.total }, (_, i) => (
                    <span
                      key={i}
                      className={`game-progress-dot ${
                        i < progress.current - 1 ? 'is-done' : i === progress.current - 1 ? 'is-current' : ''
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
          {children}
        </section>
      </main>

      <SeabedBackdrop />
    </div>
  )
}

interface ActivityFeedbackProps {
  tone: 'info' | 'good' | 'retry'
  children: ReactNode
}

/** Gentle one-line message; never red, always paired with wording. */
export function ActivityFeedback({ tone, children }: ActivityFeedbackProps) {
  return (
    <p className={`game-feedback game-feedback-${tone}`} role="status" aria-live="polite">
      {children}
    </p>
  )
}

interface ActivityFinishProps {
  message: string
  reward: { stars: number; food: number }
  onPlayAgain: () => void
  onBack: () => void
  backLabel: string
}

/** End-of-activity panel with the reward and two clear next steps. */
export function ActivityFinish({ message, reward, onPlayAgain, onBack, backLabel }: ActivityFinishProps) {
  return (
    <div className="game-finish">
      <p className="game-finish-title">{message}</p>
      <div className="game-finish-rewards" role="status">
        <span className="game-reward-chip">
          <StarIcon className="oku-icon-md" />+{reward.stars} Yıldız
        </span>
        <span className="game-reward-chip">
          <FoodJarIcon className="oku-icon-md" />+{reward.food} Balık Yemi
        </span>
      </div>
      <div className="game-actions">
        <button type="button" className="oku-btn oku-btn-secondary" onClick={onBack}>
          {backLabel}
        </button>
        <button type="button" className="oku-btn oku-btn-primary" onClick={onPlayAgain}>
          Tekrar Oyna
        </button>
      </div>
    </div>
  )
}
