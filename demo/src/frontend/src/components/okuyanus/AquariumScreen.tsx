import { useState } from 'react'
import { SHOP_FISH, type GameState } from '../../data/okuyanus'
import { FoodJarIcon, PlayIcon, ShopNavIcon } from './Icons'
import {
  CoralTubesArt,
  DecorArt,
  FishSprite,
  PearlClamArt,
  TreasureChestArt,
} from './MarineArt'
import { BottomDock, OkuyanusHeader } from './OkuyanusChrome'

interface AquariumScreenProps {
  state: GameState
  onGoHome: () => void
  onOpenActivities: () => void
  onOpenShop: () => void
  onFeedFish: () => boolean
}

const FEED_PELLETS = [
  { left: '22%', delay: '0s' },
  { left: '34%', delay: '0.12s' },
  { left: '47%', delay: '0.06s' },
  { left: '60%', delay: '0.18s' },
  { left: '74%', delay: '0.09s' },
  { left: '53%', delay: '0.24s' },
]

export function AquariumScreen({
  state,
  onGoHome,
  onOpenActivities,
  onOpenShop,
  onFeedFish,
}: AquariumScreenProps) {
  const [toast, setToast] = useState<string | null>(null)
  const [activeFishId, setActiveFishId] = useState<string | null>(null)
  const [bursts, setBursts] = useState<number[]>([])

  function showToast(msg: string) {
    setToast(msg)
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr))
    }, 2600)
  }

  function handleFeed() {
    const ok = onFeedFish()
    if (!ok) {
      showToast('Yem kalmadı! Mağaza’dan yeni yem alabilir veya okuma yapabilirsin.')
      return
    }
    const id = Date.now()
    setBursts((prev) => [...prev, id])
    showToast('Balıklar çok sevindi! Afiyet olsun!')
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b !== id))
    }, 1800)
  }

  const activeFish = SHOP_FISH.find((f) => f.id === activeFishId) ?? null

  return (
    <div className="oku-screen oku-cabin-bg">
      <OkuyanusHeader state={state} onBrandClick={onGoHome} />

      {toast && (
        <div className="oku-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      <main className="oku-main aqua-main">
        <div className="oku-title-banner">
          <h1>Akvaryumum</h1>
        </div>

        <div className="aqua-workspace">
          {/* Left Cabin Column: Porthole + Mağaza button */}
          <aside className="aqua-left-col">
            <div className="cabin-porthole" aria-hidden="true">
              <div className="porthole-water">
                <span className="porthole-bubble b1" />
                <span className="porthole-bubble b2" />
                <span className="porthole-fish" />
              </div>
            </div>

            <button
              type="button"
              className="oku-btn oku-btn-surface aqua-shop-btn"
              onClick={onOpenShop}
            >
              <ShopNavIcon className="oku-icon-md" />
              <span>Mağaza</span>
              <PlayIcon className="oku-icon-xs" />
            </button>
          </aside>

          {/* Center Glass Aquarium Tank */}
          <section className="aqua-tank-frame" aria-label="Akvaryum">
            <div className="aqua-tank-water">
              <div className="aqua-tank-rays" aria-hidden="true" />
              <div className="aqua-tank-surface" aria-hidden="true" />

              {/* Interactive swimming fish */}
              {SHOP_FISH.map((fish) => (
                <button
                  key={fish.id}
                  type="button"
                  className="tank-fish-btn"
                  aria-label={fish.name}
                  onClick={() => {
                    setActiveFishId(fish.id)
                    window.setTimeout(() => {
                      setActiveFishId((curr) => (curr === fish.id ? null : curr))
                    }, 3000)
                  }}
                  style={{
                    left: `${fish.tankPos.left}%`,
                    top: `${fish.tankPos.top}%`,
                    width: `${fish.tankPos.size}px`,
                    animationDelay: `${fish.tankPos.floatDelay}s`,
                  }}
                >
                  <FishSprite kind={fish.id} className="tank-fish-svg" />
                </button>
              ))}

              {/* Fish tap greeting bubble */}
              {activeFish && (
                <div
                  className="tank-speech"
                  style={{
                    left: `${Math.min(72, Math.max(28, activeFish.tankPos.left + 6))}%`,
                    top: `${Math.max(16, activeFish.tankPos.top - 10)}%`,
                  }}
                >
                  <strong>{activeFish.name}:</strong> {activeFish.greeting}
                </div>
              )}

              {/* Feeding pellets & happy hearts */}
              {bursts.map((id) => (
                <div key={id} className="feed-burst-layer" aria-hidden="true">
                  {FEED_PELLETS.map((p, i) => (
                    <span
                      key={i}
                      className="feed-pellet"
                      style={{ left: p.left, animationDelay: p.delay }}
                    />
                  ))}
                  <span className="feed-heart" style={{ left: '34%', top: '48%', animationDelay: '0.2s' }}>
                    ♥
                  </span>
                  <span className="feed-heart" style={{ left: '53%', top: '28%', animationDelay: '0.32s' }}>
                    ♥
                  </span>
                  <span className="feed-heart" style={{ left: '72%', top: '34%', animationDelay: '0.42s' }}>
                    ♥
                  </span>
                </div>
              ))}

              {/* Tank Floor Props */}
              <div className="aqua-tank-floor" aria-hidden="true">
                <CoralTubesArt className="tank-prop tank-prop-coral" />
                <PearlClamArt className="tank-prop tank-prop-clam" />
                <DecorArt kind="starfish" className="tank-prop tank-prop-star" />
                <TreasureChestArt className="tank-prop tank-prop-chest" />
              </div>
            </div>
          </section>

          {/* Right Feed Card */}
          <aside className="aqua-feed-card">
            <div className="feed-card-preview" aria-hidden="true">
              <div className="feed-preview-fish">
                <FishSprite kind="clownfish" className="feed-mini-fish f1" />
                <FishSprite kind="bluetang" className="feed-mini-fish f2" />
                <FishSprite kind="puffer" className="feed-mini-fish f3" />
              </div>
              <FoodJarIcon className="feed-preview-jar" />
            </div>

            <p className="feed-card-count">
              Kalan yem: <strong>{state.food}</strong>
            </p>

            <button
              type="button"
              className="oku-btn oku-btn-primary aqua-feed-btn"
              onClick={handleFeed}
            >
              <FoodJarIcon className="oku-icon-sm" />
              <span>Besle</span>
            </button>
          </aside>
        </div>
      </main>

      {/* Unified Bottom Dock — NO "İlerlemem"! */}
      <BottomDock
        active="aquarium"
        onGoDaily={onGoHome}
        onGoActivities={onOpenActivities}
        onGoAquarium={() => showToast('Akvaryumundasın! Balıklara dokunup onları besleyebilirsin.')}
      />
    </div>
  )
}
