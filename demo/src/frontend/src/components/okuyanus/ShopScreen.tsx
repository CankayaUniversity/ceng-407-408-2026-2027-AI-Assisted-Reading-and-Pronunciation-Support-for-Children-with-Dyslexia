import { useState } from 'react'
import {
  SCREEN_IMAGES,
  SHOP_DECORATIONS,
  SHOP_FISH,
  SHOP_FOOD_PACKS,
  type GameState,
} from '../../data/okuyanus'
import { ProgressModal } from './OkuyanusModals'
import { SceneStage } from './SceneStage'

type ShopTab = 'fish' | 'food' | 'decor'

interface ShopScreenProps {
  state: GameState
  onGoHome: () => void
  onOpenActivities: () => void
  onOpenAquarium: () => void
  onBuyFish: (fishId: string, price: number) => 'ok' | 'owned' | 'no-stars'
  onBuyFood: (amount: number, price: number) => 'ok' | 'no-stars'
  onBuyDecor: (decorId: string, price: number) => 'ok' | 'owned' | 'no-stars'
}

export function ShopScreen({
  state,
  onGoHome,
  onOpenActivities,
  onOpenAquarium,
  onBuyFish,
  onBuyFood,
  onBuyDecor,
}: ShopScreenProps) {
  const [tab, setTab] = useState<ShopTab>('fish')
  const [selectedFishId, setSelectedFishId] = useState<string>(SHOP_FISH[0].id)
  const [selectedFoodId, setSelectedFoodId] = useState<string>(SHOP_FOOD_PACKS[0].id)
  const [selectedDecorId, setSelectedDecorId] = useState<string>(SHOP_DECORATIONS[0].id)
  const [progressOpen, setProgressOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const selectedFish = SHOP_FISH.find((f) => f.id === selectedFishId) ?? SHOP_FISH[0]
  const selectedFood = SHOP_FOOD_PACKS.find((f) => f.id === selectedFoodId) ?? SHOP_FOOD_PACKS[0]
  const selectedDecor =
    SHOP_DECORATIONS.find((d) => d.id === selectedDecorId) ?? SHOP_DECORATIONS[0]

  const isDefaultClownfishView = tab === 'fish' && selectedFish.id === 'clownfish'
  const fishOwned = state.ownedFishIds.includes(selectedFish.id)
  const decorOwned = state.ownedDecorIds.includes(selectedDecor.id)

  function showToast(msg: string) {
    setToast(msg)
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr))
    }, 2600)
  }

  function handleBuySelectedFish() {
    const res = onBuyFish(selectedFish.id, selectedFish.price)
    if (res === 'ok') {
      showToast(`🎉 ${selectedFish.name} akvaryumuna eklendi!`)
    } else if (res === 'owned') {
      showToast(`✓ ${selectedFish.name} zaten akvaryumunda!`)
    } else {
      showToast('⭐ Yeterli yıldızın yok. Okuma yaparak yıldız kazanabilirsin!')
    }
  }

  function handleBuySelectedFood() {
    const res = onBuyFood(selectedFood.amount, selectedFood.price)
    if (res === 'ok') {
      showToast(`🐟 +${selectedFood.amount} yem eklendi!`)
    } else {
      showToast('⭐ Yeterli yıldızın yok. Okuma yaparak yıldız kazanabilirsin!')
    }
  }

  function handleBuySelectedDecor() {
    const res = onBuyDecor(selectedDecor.id, selectedDecor.price)
    if (res === 'ok') {
      showToast(`✨ ${selectedDecor.name} akvaryumuna eklendi!`)
    } else if (res === 'owned') {
      showToast(`✓ ${selectedDecor.name} zaten sende var!`)
    } else {
      showToast('⭐ Yeterli yıldızın yok. Okuma yaparak yıldız kazanabilirsin!')
    }
  }

  return (
    <SceneStage
      background={SCREEN_IMAGES.shop}
      alt="Okuyanus balık mağazası"
      hud={{ variant: 'shop', stars: state.stars, food: state.food }}
      stageClassName="stage-fade-in"
      toast={toast}
    >
      {/* Top-left logo -> Ana Sayfa */}
      <button
        type="button"
        className="hotspot hotspot-subtle"
        aria-label="Ana sayfaya dön"
        onClick={onGoHome}
        style={{ left: '1.8%', top: '1.8%', width: '21.5%', height: '8.5%' }}
      />

      {/* Top 3 Shop Tabs: Balıklar | Yemler | Dekorasyonlar */}
      <button
        type="button"
        className={`hotspot hotspot-tab ${tab === 'fish' ? 'hotspot-tab-active' : ''}`}
        aria-label="Balıklar"
        aria-selected={tab === 'fish'}
        onClick={() => setTab('fish')}
        style={{ left: '21.4%', top: '20.7%', width: '16.0%', height: '8.2%' }}
      />
      <button
        type="button"
        className={`hotspot hotspot-tab ${tab === 'food' ? 'hotspot-tab-active' : ''}`}
        aria-label="Yemler"
        aria-selected={tab === 'food'}
        onClick={() => setTab('food')}
        style={{ left: '37.6%', top: '20.7%', width: '15.8%', height: '8.2%' }}
      />
      <button
        type="button"
        className={`hotspot hotspot-tab ${tab === 'decor' ? 'hotspot-tab-active' : ''}`}
        aria-label="Dekorasyonlar"
        aria-selected={tab === 'decor'}
        onClick={() => setTab('decor')}
        style={{ left: '53.6%', top: '20.7%', width: '17.6%', height: '8.2%' }}
      />

      {/* Active tab pill visual highlight when Yemler or Dekorasyonlar is selected */}
      {tab === 'food' && (
        <div className="shop-tab-cover" style={{ left: '37.6%', top: '20.9%', width: '15.6%', height: '7.5%' }}>
          <span>🥫 Yemler</span>
        </div>
      )}
      {tab === 'decor' && (
        <div className="shop-tab-cover" style={{ left: '53.6%', top: '20.9%', width: '17.4%', height: '7.5%' }}>
          <span>🪸 Dekorasyonlar</span>
        </div>
      )}

      {/* FISH TAB — 100% faithful to shop.jpeg artwork */}
      {tab === 'fish' && (
        <>
          {SHOP_FISH.map((fish) => {
            const isSelected = fish.id === selectedFish.id
            const isOwned = state.ownedFishIds.includes(fish.id)
            return (
              <button
                key={fish.id}
                type="button"
                className={`hotspot hotspot-shop-tile ${
                  isSelected && fish.id !== 'clownfish' ? 'hotspot-shop-tile-selected' : ''
                }`}
                aria-label={`${fish.name}, ${fish.price} yıldız`}
                aria-pressed={isSelected}
                onClick={() => setSelectedFishId(fish.id)}
                style={{
                  left: `${fish.tileRect.left}%`,
                  top: `${fish.tileRect.top}%`,
                  width: `${fish.tileRect.width}%`,
                  height: `${fish.tileRect.height}%`,
                }}
              >
                {isOwned && <span className="tile-owned-badge">✓</span>}
              </button>
            )
          })}

          {/* When default Clownfish is selected, keep shop.jpeg preview pixel-intact;
              only overlay the buy button hotspot (or Owned state). */}
          {isDefaultClownfishView ? (
            <button
              type="button"
              className={`hotspot hotspot-buy-btn ${fishOwned ? 'hotspot-buy-owned' : ''}`}
              aria-label={fishOwned ? 'Akvaryumda' : `${selectedFish.name} satın al`}
              onClick={handleBuySelectedFish}
              style={{ left: '72.9%', top: '68.8%', width: '18.2%', height: '7.0%' }}
            >
              {fishOwned ? <span className="buy-owned-label">✓ Akvaryumda</span> : null}
            </button>
          ) : (
            /* Seamless pixel-matched cream preview overlay for other selected fish */
            <div className="shop-preview-patch">
              <div className="shop-preview-water">
                <img src={selectedFish.image} alt={selectedFish.name} draggable={false} />
              </div>
              <h3 className="shop-preview-title">
                <span className="shop-wave" aria-hidden="true">
                  ~
                </span>{' '}
                {selectedFish.name}{' '}
                <span className="shop-wave" aria-hidden="true">
                  ~
                </span>
              </h3>
              <p className="shop-preview-desc">{selectedFish.description}</p>
              <button
                type="button"
                className={`shop-preview-buy ${fishOwned ? 'shop-preview-buy-owned' : ''}`}
                onClick={handleBuySelectedFish}
              >
                {fishOwned ? '✓ Akvaryumda' : `⭐ Satın Al (${selectedFish.price})`}
              </button>
            </div>
          )}
        </>
      )}

      {/* FOOD TAB — pixel-matched panel inside shop frame */}
      {tab === 'food' && (
        <div className="shop-subpanel">
          <div className="shop-subgrid">
            {SHOP_FOOD_PACKS.map((pack) => (
              <button
                key={pack.id}
                type="button"
                className={`shop-subcard ${pack.id === selectedFood.id ? 'is-selected' : ''}`}
                onClick={() => setSelectedFoodId(pack.id)}
              >
                <span className="shop-subcard-icon" aria-hidden="true">
                  🐟
                </span>
                <span className="shop-subcard-name">{pack.name}</span>
                <span className="shop-subcard-amount">+{pack.amount} Yem</span>
                <span className="shop-subcard-price">⭐ {pack.price}</span>
              </button>
            ))}
          </div>
          <div className="shop-subpreview">
            <div className="shop-subpreview-art" aria-hidden="true">
              🐟
            </div>
            <h3 className="shop-preview-title">{selectedFood.name}</h3>
            <p className="shop-preview-desc">{selectedFood.description}</p>
            <button type="button" className="shop-preview-buy" onClick={handleBuySelectedFood}>
              ⭐ Satın Al ({selectedFood.price})
            </button>
          </div>
        </div>
      )}

      {/* DECORATIONS TAB — pixel-matched panel inside shop frame */}
      {tab === 'decor' && (
        <div className="shop-subpanel">
          <div className="shop-subgrid">
            {SHOP_DECORATIONS.map((item) => {
              const owned = state.ownedDecorIds.includes(item.id)
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`shop-subcard ${item.id === selectedDecor.id ? 'is-selected' : ''}`}
                  onClick={() => setSelectedDecorId(item.id)}
                >
                  {owned && <span className="tile-owned-badge">✓</span>}
                  <span className="shop-subcard-icon" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="shop-subcard-name">{item.name}</span>
                  <span className="shop-subcard-price">⭐ {item.price}</span>
                </button>
              )
            })}
          </div>
          <div className="shop-subpreview">
            <div className="shop-subpreview-art" aria-hidden="true">
              {selectedDecor.icon}
            </div>
            <h3 className="shop-preview-title">{selectedDecor.name}</h3>
            <p className="shop-preview-desc">{selectedDecor.description}</p>
            <button
              type="button"
              className={`shop-preview-buy ${decorOwned ? 'shop-preview-buy-owned' : ''}`}
              onClick={handleBuySelectedDecor}
            >
              {decorOwned ? '✓ Akvaryumda' : `⭐ Satın Al (${selectedDecor.price})`}
            </button>
          </div>
        </div>
      )}

      {/* Bottom Dock: Ana Sayfa | İlerlemem | Akvaryumum | Mağaza */}
      <button
        type="button"
        className="hotspot hotspot-dock"
        aria-label="Ana Sayfa"
        onClick={onGoHome}
        style={{ left: '19.5%', top: '86.0%', width: '15.2%', height: '9.0%' }}
      />
      <button
        type="button"
        className="hotspot hotspot-dock"
        aria-label="İlerlemem"
        onClick={() => setProgressOpen(true)}
        style={{ left: '35.5%', top: '86.0%', width: '15.0%', height: '9.0%' }}
      />
      <button
        type="button"
        className="hotspot hotspot-dock"
        aria-label="Akvaryumum"
        onClick={onOpenAquarium}
        style={{ left: '51.0%', top: '86.0%', width: '16.2%', height: '9.0%' }}
      />
      <button
        type="button"
        className="hotspot hotspot-dock"
        aria-label="Mağaza"
        aria-current="page"
        onClick={() => showToast('🏪 Balık Mağazasındasın! Yıldızlarınla yeni dostlar seç.')}
        style={{ left: '67.8%', top: '86.0%', width: '12.6%', height: '9.0%' }}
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
