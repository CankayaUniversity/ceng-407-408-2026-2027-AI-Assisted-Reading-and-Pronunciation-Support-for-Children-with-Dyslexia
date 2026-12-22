import { useLayoutEffect, useRef, useState } from 'react'
import {
  decorWidth,
  fishSize,
  placePurchasedDecor,
  placePurchasedFish,
  rememberTankSize,
} from '../../data/aquariumLayout'
import { SHOP_FISH, type FishItem, type GameState } from '../../data/okuyanus'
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
  const [activeFish, setActiveFish] = useState<{
    key: string
    fish: FishItem
    left: number
    top: number
  } | null>(null)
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

  /** Show a fish's greeting bubble for 3 s. */
  function greet(key: string, fish: FishItem, left: number, top: number) {
    setActiveFish({ key, fish, left, top })
    window.setTimeout(() => {
      setActiveFish((curr) => (curr?.key === key ? null : curr))
    }, 3000)
  }

  // Measure the water so purchased items can be placed in real pixels.
  const waterRef = useRef<HTMLDivElement>(null)
  const [tankSize, setTankSize] = useState<{ w: number; h: number } | null>(null)
  useLayoutEffect(() => {
    const el = waterRef.current
    if (!el) return
    const measure = () => {
      setTankSize({ w: el.clientWidth, h: el.clientHeight })
      rememberTankSize(el.clientWidth, el.clientHeight)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Purchased fish and decorations, spread over free spots with room around
  // them; the starter fish and props never move. An item that does not fit
  // (null spot) is skipped; the shop never sells one in that case.
  const fishKinds = state.ownedFishIds
  const fishSpots = tankSize ? placePurchasedFish(fishKinds, tankSize.w, tankSize.h) : []
  const boughtFish = fishSpots.flatMap((spot, i) => {
    const fish = SHOP_FISH.find((f) => f.id === fishKinds[i])
    return fish && spot ? [{ key: `bought-${i}`, fish, spot }] : []
  })
  const decorKinds = state.ownedDecorIds
  const decorSpots = tankSize ? placePurchasedDecor(decorKinds, tankSize.w) : []
  const boughtDecor = decorSpots.flatMap((spot, i) =>
    spot ? [{ key: `decor-${i}`, id: decorKinds[i], spot }] : [],
  )
  const toPct = (px: number, total: number) => (tankSize ? (px / total) * 100 : 0)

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
            <div className="aqua-tank-water" ref={waterRef}>
              <div className="aqua-tank-rays" aria-hidden="true" />
              <div className="aqua-tank-surface" aria-hidden="true" />

              {/* Interactive swimming fish */}
              {SHOP_FISH.map((fish) => (
                <button
                  key={fish.id}
                  type="button"
                  className="tank-fish-btn"
                  aria-label={fish.name}
                  onClick={() => greet(fish.id, fish, fish.tankPos.left, fish.tankPos.top)}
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

              {/* Purchased fish: farthest free spot, never over the starter fish */}
              {boughtFish.map(({ key, fish, spot }) => (
                <button
                  key={key}
                  type="button"
                  className="tank-fish-btn tank-fish-new"
                  aria-label={fish.name}
                  onClick={() =>
                    greet(key, fish, toPct(spot.left, tankSize?.w ?? 1), toPct(spot.top, tankSize?.h ?? 1))
                  }
                  style={{
                    left: `${spot.left}px`,
                    top: `${spot.top}px`,
                    width: `${fishSize(fish.id)}px`,
                    animationDelay: `0s, ${0.6 + spot.floatDelay}s`,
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
                    left: `${Math.min(72, Math.max(28, activeFish.left + 6))}%`,
                    top: `${Math.max(16, activeFish.top - 10)}%`,
                  }}
                >
                  <strong>{activeFish.fish.name}:</strong> {activeFish.fish.greeting}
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
                {/* Purchased decorations stay inside the sand strip */}
                {boughtDecor.map(({ key, id, spot }) => (
                  <span
                    key={key}
                    className="tank-prop tank-prop-new"
                    style={{
                      left: `${spot.left}px`,
                      bottom: `${spot.bottom}px`,
                      width: `${decorWidth(id)}px`,
                    }}
                  >
                    <DecorArt kind={id} className="tank-prop-new-svg" />
                  </span>
                ))}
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
