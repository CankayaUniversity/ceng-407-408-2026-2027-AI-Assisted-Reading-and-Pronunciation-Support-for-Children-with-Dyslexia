import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { GameState } from '../../data/okuyanus'
import { CheckIcon, ChevronDownIcon, LockIcon, PlayIcon } from './Icons'
import {
  BoatArt,
  CoralTubesArt,
  FishSprite,
  JellyfishArt,
  PearlClamArt,
  SandcastleArt,
  SeabedBackdrop,
  TreasureChestArt,
  WhaleArt,
} from './MarineArt'
import { BottomDock, OkuyanusHeader } from './OkuyanusChrome'
import { InfoModal } from './OkuyanusModals'

interface OceanDiveWorldProps {
  submerged: boolean
  state: GameState
  onDiveDown: () => void
  onSurfaceUp: () => void
  onOpenActivities: () => void
  onOpenAquarium: () => void
  onStartDailyReading: () => void
}

const RISING_BUBBLES = [
  { left: '9%', size: 12, delay: '0s', dur: '6.5s' },
  { left: '19%', size: 8, delay: '1.2s', dur: '5.8s' },
  { left: '31%', size: 15, delay: '2.4s', dur: '7.2s' },
  { left: '48%', size: 10, delay: '0.7s', dur: '6.0s' },
  { left: '64%', size: 14, delay: '1.8s', dur: '6.8s' },
  { left: '78%', size: 9, delay: '0.4s', dur: '5.5s' },
  { left: '89%', size: 13, delay: '2.9s', dur: '7.0s' },
]

/**
 * Continuous 200vh vertical ocean world inspired by Krillion:
 * - Upper 100vh: sunlit sky, bobbing boat, waves, and "Okuyanus" hero surface.
 * - Lower 100vh: sunlit deep-sea Daily Adventure map.
 * Clicking "Oyuna Başla" (or scrolling down) smoothly descends straight through
 * the ocean surface into the underwater reef with real depth parallax.
 */
export function OceanDiveWorld({
  submerged,
  state,
  onDiveDown,
  onSurfaceUp,
  onOpenActivities,
  onOpenAquarium,
  onStartDailyReading,
}: OceanDiveWorldProps) {
  const [toast, setToast] = useState<string | null>(null)
  const [day1Modal, setDay1Modal] = useState(false)
  const [depthMeters, setDepthMeters] = useState(submerged ? 30 : 0)
  const [showDepthPill, setShowDepthPill] = useState(false)
  const prevSubmergedRef = useRef(submerged)

  const day2Done = state.completedDays.includes(2)

  // Smooth wheel gesture: scroll down on surface to dive; scroll up underwater to surface
  useEffect(() => {
    let lock = false
    const onWheel = (e: WheelEvent) => {
      if (lock || day1Modal) return
      if (!submerged && e.deltaY > 24) {
        lock = true
        onDiveDown()
        window.setTimeout(() => {
          lock = false
        }, 1200)
      } else if (submerged && e.deltaY < -36) {
        lock = true
        onSurfaceUp()
        window.setTimeout(() => {
          lock = false
        }, 1200)
      }
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => window.removeEventListener('wheel', onWheel)
  }, [submerged, day1Modal, onDiveDown, onSurfaceUp])

  // Krillion-style live depth counter during vertical camera glide
  useEffect(() => {
    if (prevSubmergedRef.current === submerged) return
    prevSubmergedRef.current = submerged

    const startVal = submerged ? 0 : 30
    const endVal = submerged ? 30 : 0
    const duration = 1150
    const started = performance.now()
    let rafId = 0
    let hideTimer = 0

    setShowDepthPill(true)
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / duration)
      // Smooth ease-out curve matching CSS translate3d transition
      const eased = 1 - Math.pow(1 - t, 3)
      setDepthMeters(Math.round(startVal + (endVal - startVal) * eased))
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        hideTimer = window.setTimeout(() => setShowDepthPill(false), 550)
      }
    }
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.clearTimeout(hideTimer)
    }
  }, [submerged])

  function showToast(msg: string) {
    setToast(msg)
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr))
    }, 2600)
  }

  return (
    <div className="ocean-world-viewport">
      {/* Subtle Krillion-style depth indicator during descent/ascent */}
      <div className={`depth-indicator ${showDepthPill ? 'is-visible' : ''}`} aria-hidden="true">
        <span className="depth-dot" />
        <span>{depthMeters} m</span>
      </div>

      {/* Continuous 200vh camera track */}
      <div className={`ocean-world-track ${submerged ? 'is-submerged' : ''}`}>
        {/* ================================================================
            UPPER HALF (0vh – 100vh): SURFACE / START SCREEN
           ================================================================ */}
        <section
          className="ocean-section ocean-surface"
          aria-label="Okuyanus giriş ekranı"
          aria-hidden={submerged}
          inert={submerged}
        >
          {/* Sky Layer */}
          <div className="sky-layer" aria-hidden="true">
            <div className="sun-orb" />
            <svg className="cloud cloud-1" viewBox="0 0 180 66" fill="none">
              <path
                d="M28 54h124c12 0 22-8 22-18s-9-17-20-18C148 7 135 0 119 0c-14 0-26 7-33 17-4-2-9-3-14-3-14 0-25 10-27 23-10 1-17 7-17 17Z"
                fill="#FFFFFF"
                fillOpacity="0.95"
              />
            </svg>
            <svg className="cloud cloud-2" viewBox="0 0 150 56" fill="none">
              <path
                d="M22 46h106c10 0 18-7 18-15s-8-14-17-15C124 6 113 0 99 0c-12 0-22 6-28 14-4-2-8-3-12-3-12 0-21 8-23 19-8 1-14 6-14 16Z"
                fill="#FFFFFF"
                fillOpacity="0.88"
              />
            </svg>
            <svg className="cloud cloud-3" viewBox="0 0 140 50" fill="none">
              <path
                d="M18 42h104c9 0 16-6 16-14s-7-13-16-14C116 5 105 0 92 0 80 0 70 6 65 14c-11-1-22 5-25 16-11 0-22 4-22 12Z"
                fill="#FFFFFF"
                fillOpacity="0.9"
              />
            </svg>
          </div>

          {/* Surface Hero Title + CTA */}
          <div className="surface-hero">
            <h1 className="hero-logo">OKUYANUS</h1>
            <p className="hero-tagline">
              <span className="tagline-wave" aria-hidden="true">
                〜
              </span>
              Okuma · Kelime · Dikkat · Günlük Macera
              <span className="tagline-wave" aria-hidden="true">
                〜
              </span>
            </p>
            <button
              type="button"
              className="oku-btn oku-btn-surface oku-btn-hero"
              onClick={onDiveDown}
            >
              <span>Oyuna Başla</span>
              <PlayIcon className="oku-icon-sm" />
            </button>
          </div>

          {/* Animated Wave Waterline & Bobbing Boat */}
          <div className="waterline-band" aria-hidden="true">
            <BoatArt className="surface-boat" />
            <svg
              className="wave-svg wave-back"
              viewBox="0 0 1440 90"
              preserveAspectRatio="none"
            >
              <path
                d="M0 36 C 180 8, 360 64, 540 36 C 720 8, 900 64, 1080 36 C 1260 8, 1360 52, 1440 34 L 1440 90 L 0 90 Z"
                fill="#29A3E0"
              />
            </svg>
            <svg
              className="wave-svg wave-front"
              viewBox="0 0 1440 90"
              preserveAspectRatio="none"
            >
              <path
                d="M0 44 C 200 72, 380 18, 580 44 C 780 70, 960 18, 1160 44 C 1300 62, 1380 38, 1440 44 L 1440 90 L 0 90 Z"
                fill="#1589CE"
              />
              <path
                d="M0 44 C 200 72, 380 18, 580 44 C 780 70, 960 18, 1160 44 C 1300 62, 1380 38, 1440 44"
                stroke="#B8EEFF"
                strokeWidth="4"
                fill="none"
                strokeOpacity="0.85"
              />
            </svg>
          </div>

          {/* Upper Underwater Preview Zone (52vh – 100vh) */}
          <div className="surface-underwater">
            <div className="ocean-sunrays" aria-hidden="true" />
            <FishSprite kind="clownfish" className="decor-creature surface-fish-left" />
            <JellyfishArt className="decor-creature surface-jelly-right" />

            <div className="dive-prompt">
              <div className="dive-chevrons" aria-hidden="true">
                <ChevronDownIcon className="dive-chevron c1" />
                <ChevronDownIcon className="dive-chevron c2" />
                <ChevronDownIcon className="dive-chevron c3" />
              </div>
              <button
                type="button"
                className="oku-btn oku-btn-glass oku-btn-sm"
                onClick={onDiveDown}
              >
                <span>Daha Derine İn</span>
              </button>
            </div>
          </div>
        </section>

        {/* ================================================================
            LOWER HALF (100vh – 200vh): UNDERWATER DAILY ADVENTURE MAP
           ================================================================ */}
        <section
          className="ocean-section ocean-daily"
          aria-label="Günlük görevler haritası"
          aria-hidden={!submerged}
          inert={!submerged}
        >
          <div
            className={`ocean-surface-caustic ocean-daily-caustic ${submerged ? 'is-visible' : ''}`}
            aria-hidden="true"
          />
          <div className="ocean-sunrays ocean-sunrays-deep" aria-hidden="true" />

          {/* Ambient rising bubbles */}
          <div className="ocean-bubbles" aria-hidden="true">
            {RISING_BUBBLES.map((b, i) => (
              <span
                key={i}
                className="ocean-bubble"
                style={{
                  left: b.left,
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  animationDelay: b.delay,
                  animationDuration: b.dur,
                }}
              />
            ))}
          </div>

          {/* Ambient creatures */}
          <WhaleArt className="decor-creature daily-whale" />
          <JellyfishArt className="decor-creature daily-jelly" />
          <FishSprite kind="clownfish" className="decor-creature daily-clownfish" />

          {/* Unified Top Header */}
          <OkuyanusHeader
            state={state}
            onBrandClick={onSurfaceUp}
            brandTitle="Yüzeye çık"
          />

          {/* Portal: the track's transform would otherwise pin this fixed toast to the track. */}
          {toast &&
            createPortal(
              <div className="oku-toast" role="status" aria-live="polite">
                {toast}
              </div>,
              document.body,
            )}

          {/* Curved Daily Path & 4 Islands */}
          <div className="daily-map-stage">
            <svg
              className="daily-path-svg"
              viewBox="0 0 1200 380"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 155 130 C 280 155, 340 245, 455 240 C 575 235, 650 285, 755 275 C 865 265, 945 245, 1050 230"
                stroke="#9FE8FF"
                strokeWidth="6"
                strokeDasharray="12 16"
                strokeLinecap="round"
                strokeOpacity="0.8"
              />
            </svg>

            <div className="daily-islands-grid">
              {/* 1. Gün — Completed */}
              <div className="island-slot island-slot-1">
                <button
                  type="button"
                  className="island-card island-done"
                  onClick={() => setDay1Modal(true)}
                >
                  <div className="island-art-wrap">
                    <PearlClamArt className="island-art" />
                  </div>
                  <div className="island-reef-base" aria-hidden="true" />
                  <span className="oku-btn oku-btn-surface oku-btn-sm island-label">
                    1. Gün
                  </span>
                  <span className="island-badge island-badge-done" aria-label="Tamamlandı">
                    <CheckIcon className="island-badge-icon" />
                  </span>
                </button>
              </div>

              {/* 2. Gün — Active Today */}
              <div className="island-slot island-slot-2">
                <button
                  type="button"
                  className={`island-card ${day2Done ? 'island-done' : 'island-active'}`}
                  onClick={onStartDailyReading}
                >
                  <div className="island-art-wrap">
                    <CoralTubesArt className="island-art" />
                  </div>
                  <div className="island-reef-base" aria-hidden="true" />
                  <span className="oku-btn oku-btn-surface oku-btn-sm island-label">
                    2. Gün
                  </span>
                  <span
                    className={`island-badge ${day2Done ? 'island-badge-done' : 'island-badge-play'}`}
                    aria-label={day2Done ? 'Tamamlandı' : 'Bugünün görevi'}
                  >
                    {day2Done ? (
                      <CheckIcon className="island-badge-icon" />
                    ) : (
                      <PlayIcon className="island-badge-icon" />
                    )}
                  </span>
                </button>
              </div>

              {/* 3. Gün */}
              <div className="island-slot island-slot-3">
                <button
                  type="button"
                  className={`island-card ${day2Done ? 'island-active' : 'island-locked'}`}
                  onClick={() => {
                    if (day2Done) {
                      onStartDailyReading()
                    } else {
                      showToast('Önce 2. Gün görevini tamamla!')
                    }
                  }}
                >
                  <div className="island-art-wrap">
                    <TreasureChestArt className="island-art" />
                  </div>
                  <div className="island-reef-base" aria-hidden="true" />
                  <span className="oku-btn oku-btn-surface oku-btn-sm island-label">
                    3. Gün
                  </span>
                  <span
                    className={`island-badge ${day2Done ? 'island-badge-play' : 'island-badge-lock'}`}
                    aria-label={day2Done ? 'Açık' : 'Kilitli'}
                  >
                    {day2Done ? (
                      <PlayIcon className="island-badge-icon" />
                    ) : (
                      <LockIcon className="island-badge-icon" />
                    )}
                  </span>
                </button>
              </div>

              {/* 4. Gün */}
              <div className="island-slot island-slot-4">
                <button
                  type="button"
                  className="island-card island-locked"
                  onClick={() => showToast('Bu ada yakında açılacak! Önceki günleri tamamla.')}
                >
                  <div className="island-art-wrap">
                    <SandcastleArt className="island-art" />
                  </div>
                  <div className="island-reef-base" aria-hidden="true" />
                  <span className="oku-btn oku-btn-surface oku-btn-sm island-label">
                    4. Gün
                  </span>
                  <span className="island-badge island-badge-lock" aria-label="Kilitli">
                    <LockIcon className="island-badge-icon" />
                  </span>
                </button>
              </div>
            </div>
          </div>

          <SeabedBackdrop />

          {/* Unified Bottom Dock */}
          <BottomDock
            active="daily"
            onGoDaily={() => showToast('Günlük macera haritasındasın!')}
            onGoActivities={onOpenActivities}
            onGoAquarium={onOpenAquarium}
          />

          {day1Modal && (
            <InfoModal
              title="1. Gün Tamamlandı!"
              description="İnci istiridye görevini başarıyla tamamladın. İstersen tekrar okuma alıştırması yapabilir ya da 2. Gün macerasına devam edebilirsin."
              ctaLabel="Okuma Yap"
              onCta={onStartDailyReading}
              onClose={() => setDay1Modal(false)}
            />
          )}
        </section>
      </div>
    </div>
  )
}
