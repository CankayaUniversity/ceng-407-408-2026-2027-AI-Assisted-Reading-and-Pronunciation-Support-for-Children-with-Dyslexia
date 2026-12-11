import type { ReactNode } from 'react'
import { INITIAL_GAME_STATE } from '../../data/okuyanus'

/**
 * Exact pill number overlay regions measured on each 1600x900 reference artwork.
 * When stars/food equal the artwork defaults (24 / 12), the original art shows
 * untouched. When the player earns or spends stars/food, only the number inside
 * the pill updates cleanly using the matched pill fill color.
 */
export type HudVariant = 'daily' | 'activities' | 'aquarium' | 'shop'

const HUD_BOXES: Record<
  HudVariant,
  {
    star: { left: number; top: number; width: number; height: number; bg: string }
    food: { left: number; top: number; width: number; height: number; bg: string }
  }
> = {
  daily: {
    star: { left: 74.6, top: 3.1, width: 4.6, height: 5.0, bg: '#075f9d' },
    food: { left: 86.4, top: 3.1, width: 4.8, height: 5.0, bg: '#074b8b' },
  },
  activities: {
    star: { left: 75.2, top: 3.0, width: 4.6, height: 5.1, bg: '#034e95' },
    food: { left: 86.7, top: 3.0, width: 4.8, height: 5.1, bg: '#034e95' },
  },
  aquarium: {
    star: { left: 78.8, top: 3.1, width: 5.0, height: 5.0, bg: '#1b4b8d' },
    food: { left: 92.0, top: 3.1, width: 5.0, height: 5.0, bg: '#1b4b8d' },
  },
  shop: {
    star: { left: 78.6, top: 3.0, width: 5.0, height: 5.1, bg: '#1a438c' },
    food: { left: 91.9, top: 3.0, width: 5.0, height: 5.1, bg: '#1a438c' },
  },
}

interface SceneStageProps {
  background: string
  alt: string
  hud?: {
    variant: HudVariant
    stars: number
    food: number
  }
  stageClassName?: string
  toast?: string | null
  children: ReactNode
}

export function SceneStage({
  background,
  alt,
  hud,
  stageClassName = '',
  toast,
  children,
}: SceneStageProps) {
  const hudBox = hud ? HUD_BOXES[hud.variant] : null
  const showCustomStar = hud && hud.stars !== INITIAL_GAME_STATE.stars
  const showCustomFood = hud && hud.food !== INITIAL_GAME_STATE.food

  return (
    <div className="okuyanus-viewport">
      <div className={`okuyanus-stage ${stageClassName}`}>
        <img
          src={background}
          alt={alt}
          className="okuyanus-bg"
          draggable={false}
        />

        {hud && hudBox && showCustomStar && (
          <div
            className="hud-value-patch"
            aria-label={`${hud.stars} yıldız`}
            style={{
              left: `${hudBox.star.left}%`,
              top: `${hudBox.star.top}%`,
              width: `${hudBox.star.width}%`,
              height: `${hudBox.star.height}%`,
              backgroundColor: hudBox.star.bg,
            }}
          >
            {hud.stars}
          </div>
        )}

        {hud && hudBox && showCustomFood && (
          <div
            className="hud-value-patch"
            aria-label={`${hud.food} yem`}
            style={{
              left: `${hudBox.food.left}%`,
              top: `${hudBox.food.top}%`,
              width: `${hudBox.food.width}%`,
              height: `${hudBox.food.height}%`,
              backgroundColor: hudBox.food.bg,
            }}
          >
            {hud.food}
          </div>
        )}

        {children}

        {toast && (
          <div className="okuyanus-toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}
      </div>
    </div>
  )
}

const DIVE_BUBBLES = [
  { left: '8%', size: '1.6cqi', delay: '0.02s', duration: '0.72s' },
  { left: '16%', size: '2.3cqi', delay: '0.10s', duration: '0.80s' },
  { left: '24%', size: '1.3cqi', delay: '0.05s', duration: '0.68s' },
  { left: '33%', size: '2.7cqi', delay: '0.14s', duration: '0.76s' },
  { left: '42%', size: '1.8cqi', delay: '0.04s', duration: '0.74s' },
  { left: '50%', size: '3.0cqi', delay: '0.12s', duration: '0.82s' },
  { left: '59%', size: '1.5cqi', delay: '0.06s', duration: '0.70s' },
  { left: '68%', size: '2.4cqi', delay: '0.15s', duration: '0.78s' },
  { left: '77%', size: '1.9cqi', delay: '0.03s', duration: '0.72s' },
  { left: '85%', size: '2.6cqi', delay: '0.11s', duration: '0.80s' },
  { left: '92%', size: '1.4cqi', delay: '0.07s', duration: '0.66s' },
]

export function DiveOverlay({ active }: { active: boolean }) {
  if (!active) return null
  return (
    <div className="dive-overlay" aria-hidden="true">
      <div className="dive-water-veil" />
      <div className="dive-wave-crest" />
      <div className="dive-bubbles">
        {DIVE_BUBBLES.map((b, i) => (
          <span
            key={i}
            className="dive-bubble"
            style={{
              left: b.left,
              width: b.size,
              height: b.size,
              animationDelay: b.delay,
              animationDuration: b.duration,
            }}
          />
        ))}
      </div>
    </div>
  )
}
