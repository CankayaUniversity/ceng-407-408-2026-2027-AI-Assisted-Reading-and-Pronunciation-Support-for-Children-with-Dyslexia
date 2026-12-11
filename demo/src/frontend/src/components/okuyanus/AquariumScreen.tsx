import { useState } from 'react'
import { SCREEN_IMAGES, SHOP_FISH, type GameState } from '../../data/okuyanus'
import { ProgressModal } from './OkuyanusModals'
import { SceneStage } from './SceneStage'

interface AquariumScreenProps {
  state: GameState
  onGoHome: () => void
  onOpenActivities: () => void
  onOpenShop: () => void
  onFeedFish: () => boolean
}

interface FeedBurst {
  id: number
}

const FEED_PELLETS = [
  { left: '32%', delay: '0s' },
  { left: '41%', delay: '0.12s' },
  { left: '50%', delay: '0.06s' },
  { left: '58%', delay: '0.18s' },
  { left: '66%', delay: '0.09s' },
  { left: '46%', delay: '0.24s' },
]

export function AquariumScreen({
  state,
  onGoHome,
  onOpenActivities,
  onOpenShop,
  onFeedFish,
}: AquariumScreenProps) {
  const [toast, setToast] = useState<string | null>(null)
  const [progressOpen, setProgressOpen] = useState(false)
  const [activeFishId, setActiveFishId] = useState<string | null>(null)
  const [bursts, setBursts] = useState<FeedBurst[]>([])

  function showToast(msg: string) {
    setToast(msg)
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr))
    }, 2600)
  }

  function handleFeed() {
    const ok = onFeedFish()
    if (!ok) {
      showToast('Yem kalmadı! Mağaza’dan yeni yem alabilirsin.')
      return
    }
    const id = Date.now()
    setBursts((prev) => [...prev, { id }])
    showToast('🐟 Balıklar çok sevindi! Afiyet olsun!')
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== id))
    }, 1800)
  }

  const activeFish = SHOP_FISH.find((f) => f.id === activeFishId) ?? null

  return (
    <SceneStage
      background={SCREEN_IMAGES.aquarium}
      alt="Okuyanus akvaryum sayfası"
      hud={{ variant: 'aquarium', stars: state.stars, food: state.food }}
      stageClassName="stage-fade-in"
      toast={toast}
    >
      {/* Top-left logo -> Ana Sayfa */}
      <button
        type="button"
        className="hotspot hotspot-subtle"
        aria-label="Ana sayfaya dön"
        onClick={onGoHome}
        style={{ left: '1.8%', top: '1.8%', width: '24.5%', height: '8.5%' }}
      />

      {/* Left wooden sign: Mağaza ▶ */}
      <button
        type="button"
        className="hotspot hotspot-pill hotspot-shop-sign"
        aria-label="Balık Mağazası"
        onClick={onOpenShop}
        style={{ left: '1.8%', top: '60.4%', width: '13.8%', height: '9.4%' }}
      />

      {/* Right feed button: Besle */}
      <button
        type="button"
        className="hotspot hotspot-pill hotspot-feed-btn"
        aria-label="Balıkları Besle"
        onClick={handleFeed}
        style={{ left: '82.6%', top: '60.8%', width: '13.8%', height: '8.4%' }}
      />

      {/* Interactive fish hotspots inside the aquarium */}
      {SHOP_FISH.map((fish) => (
        <button
          key={fish.id}
          type="button"
          className="hotspot hotspot-fish"
          aria-label={fish.name}
          onClick={() => {
            setActiveFishId(fish.id)
            window.setTimeout(() => {
              setActiveFishId((curr) => (curr === fish.id ? null : curr))
            }, 3000)
          }}
          style={{
            left: `${fish.tankSpot.left}%`,
            top: `${fish.tankSpot.top}%`,
            width: `${fish.tankSpot.width}%`,
            height: `${fish.tankSpot.height}%`,
          }}
        />
      ))}

      {/* Fish speech bubble when tapped */}
      {activeFish && (
        <div
          className="fish-speech"
          style={{
            left: `${Math.min(68, Math.max(24, activeFish.tankSpot.left + activeFish.tankSpot.width / 2))}%`,
            top: `${Math.max(22, activeFish.tankSpot.top - 7)}%`,
          }}
        >
          <strong>{activeFish.name}:</strong> {activeFish.greeting}
        </div>
      )}

      {/* Animated falling food pellets & floating hearts when Besle is clicked */}
      {bursts.map((burst) => (
        <div key={burst.id} className="feed-animation-layer" aria-hidden="true">
          {FEED_PELLETS.map((p, i) => (
            <span
              key={`p-${i}`}
              className="feed-pellet"
              style={{ left: p.left, animationDelay: p.delay }}
            />
          ))}
          <span className="feed-heart" style={{ left: '39%', top: '46%', animationDelay: '0.25s' }}>
            ♥
          </span>
          <span className="feed-heart" style={{ left: '51%', top: '34%', animationDelay: '0.35s' }}>
            ♥
          </span>
          <span className="feed-heart" style={{ left: '67%', top: '36%', animationDelay: '0.45s' }}>
            ♥
          </span>
        </div>
      ))}

      {/* Bottom Dock: Ana Sayfa | İlerlemem | Akvaryumum */}
      <button
        type="button"
        className="hotspot hotspot-dock"
        aria-label="Ana Sayfa"
        onClick={onGoHome}
        style={{ left: '23.8%', top: '85.3%', width: '16.0%', height: '9.8%' }}
      />
      <button
        type="button"
        className="hotspot hotspot-dock"
        aria-label="İlerlemem"
        onClick={() => setProgressOpen(true)}
        style={{ left: '41.0%', top: '85.3%', width: '16.5%', height: '9.8%' }}
      />
      <button
        type="button"
        className="hotspot hotspot-dock"
        aria-label="Akvaryumum"
        aria-current="page"
        onClick={() => showToast('🐠 Akvaryumundasın! Balıklara dokunup onları besleyebilirsin.')}
        style={{ left: '58.4%', top: '85.3%', width: '18.2%', height: '9.8%' }}
      />

      {progressOpen && (
        <ProgressModal
          state={state}
          onClose={() => setProgressOpen(false)}
          onOpenActivities={onOpenActivities}
        />
      )}
    </SceneStage>
  )
}
