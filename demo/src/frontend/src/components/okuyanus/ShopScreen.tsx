import { useState } from 'react'
import {
  SHOP_DECORATIONS,
  SHOP_FISH,
  SHOP_FOOD_PACKS,
  type DecorKind,
  type FishKind,
  type GameState,
} from '../../data/okuyanus'
import { CheckIcon, FoodJarIcon, StarIcon } from './Icons'
import { DecorArt, FishSprite } from './MarineArt'
import { BottomDock, OkuyanusHeader } from './OkuyanusChrome'

type ShopTab = 'fish' | 'food' | 'decor'

interface ShopScreenProps {
  state: GameState
  onGoHome: () => void
  onOpenActivities: () => void
  onOpenAquarium: () => void
  onBuyFish: (fishId: FishKind, price: number) => 'ok' | 'owned' | 'no-stars'
  onBuyFood: (amount: number, price: number) => 'ok' | 'no-stars'
  onBuyDecor: (decorId: DecorKind, price: number) => 'ok' | 'owned' | 'no-stars'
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
  const [selectedFishId, setSelectedFishId] = useState<FishKind>(SHOP_FISH[0].id)
  const [selectedFoodId, setSelectedFoodId] = useState<string>(SHOP_FOOD_PACKS[0].id)
  const [selectedDecorId, setSelectedDecorId] = useState<DecorKind>(SHOP_DECORATIONS[0].id)
  const [toast, setToast] = useState<string | null>(null)

  const selectedFish = SHOP_FISH.find((f) => f.id === selectedFishId) ?? SHOP_FISH[0]
  const selectedFood = SHOP_FOOD_PACKS.find((f) => f.id === selectedFoodId) ?? SHOP_FOOD_PACKS[0]
  const selectedDecor =
    SHOP_DECORATIONS.find((d) => d.id === selectedDecorId) ?? SHOP_DECORATIONS[0]

  const fishOwned = state.ownedFishIds.includes(selectedFish.id)
  const decorOwned = state.ownedDecorIds.includes(selectedDecor.id)

  function showToast(msg: string) {
    setToast(msg)
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr))
    }, 2600)
  }

  function handleBuyFish() {
    const res = onBuyFish(selectedFish.id, selectedFish.price)
    if (res === 'ok') showToast(`${selectedFish.name} akvaryumuna eklendi!`)
    else if (res === 'owned') showToast(`${selectedFish.name} zaten akvaryumunda!`)
    else showToast('Yeterli yıldızın yok. Okuma yaparak yıldız kazanabilirsin!')
  }

  function handleBuyFood() {
    const res = onBuyFood(selectedFood.amount, selectedFood.price)
    if (res === 'ok') showToast(`+${selectedFood.amount} balık yemi eklendi!`)
    else showToast('Yeterli yıldızın yok. Okuma yaparak yıldız kazanabilirsin!')
  }

  function handleBuyDecor() {
    const res = onBuyDecor(selectedDecor.id, selectedDecor.price)
    if (res === 'ok') showToast(`${selectedDecor.name} akvaryumuna eklendi!`)
    else if (res === 'owned') showToast(`${selectedDecor.name} zaten sende var!`)
    else showToast('Yeterli yıldızın yok. Okuma yaparak yıldız kazanabilirsin!')
  }

  return (
    <div className="oku-screen oku-cabin-bg">
      <OkuyanusHeader
        state={state}
        backLabel="Akvaryumum"
        onBack={onOpenAquarium}
        onBrandClick={onGoHome}
      />

      {toast && (
        <div className="oku-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      <main className="oku-main shop-main">
        {/* Striped awning + crisp Balık Mağazası title */}
        <div className="shop-sign-wrap">
          <div className="shop-awning" aria-hidden="true" />
          <div className="oku-title-banner shop-title-banner">
            <FishSprite kind="bluetang" className="shop-banner-fish" />
            <h1>Balık Mağazası</h1>
          </div>
        </div>

        {/* Unified Shop Tabs */}
        <div className="shop-tabs" role="tablist" aria-label="Mağaza kategorileri">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'fish'}
            className={`oku-btn oku-btn-sm ${tab === 'fish' ? 'oku-btn-primary' : 'oku-btn-surface'}`}
            onClick={() => setTab('fish')}
          >
            <span>Balıklar</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'food'}
            className={`oku-btn oku-btn-sm ${tab === 'food' ? 'oku-btn-primary' : 'oku-btn-surface'}`}
            onClick={() => setTab('food')}
          >
            <FoodJarIcon className="oku-icon-sm" />
            <span>Yemler</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'decor'}
            className={`oku-btn oku-btn-sm ${tab === 'decor' ? 'oku-btn-primary' : 'oku-btn-surface'}`}
            onClick={() => setTab('decor')}
          >
            <span>Dekorasyonlar</span>
          </button>
        </div>

        {/* Shop Content Panel */}
        <div className="shop-board">
          {/* Left Grid */}
          <div className="shop-grid">
            {tab === 'fish' &&
              SHOP_FISH.map((fish) => {
                const isSelected = fish.id === selectedFish.id
                const isOwned = state.ownedFishIds.includes(fish.id)
                return (
                  <button
                    key={fish.id}
                    type="button"
                    className={`shop-tile ${isSelected ? 'is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedFishId(fish.id)}
                  >
                    {isOwned && (
                      <span className="shop-owned-pill" aria-label="Sahipsin">
                        <CheckIcon className="oku-icon-xs" />
                      </span>
                    )}
                    <div className="shop-tile-art">
                      <FishSprite kind={fish.id} className="shop-tile-svg" />
                    </div>
                    <span className="shop-tile-name">{fish.name}</span>
                    <span className="shop-price-pill">
                      <StarIcon className="oku-icon-xs" />
                      {fish.price}
                    </span>
                  </button>
                )
              })}

            {tab === 'food' &&
              SHOP_FOOD_PACKS.map((pack) => {
                const isSelected = pack.id === selectedFood.id
                return (
                  <button
                    key={pack.id}
                    type="button"
                    className={`shop-tile ${isSelected ? 'is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedFoodId(pack.id)}
                  >
                    <div className="shop-tile-art">
                      <FoodJarIcon className="shop-tile-jar" />
                    </div>
                    <span className="shop-tile-name">{pack.name}</span>
                    <span className="shop-tile-sub">+{pack.amount} Yem</span>
                    <span className="shop-price-pill">
                      <StarIcon className="oku-icon-xs" />
                      {pack.price}
                    </span>
                  </button>
                )
              })}

            {tab === 'decor' &&
              SHOP_DECORATIONS.map((decor) => {
                const isSelected = decor.id === selectedDecor.id
                const isOwned = state.ownedDecorIds.includes(decor.id)
                return (
                  <button
                    key={decor.id}
                    type="button"
                    className={`shop-tile ${isSelected ? 'is-selected' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedDecorId(decor.id)}
                  >
                    {isOwned && (
                      <span className="shop-owned-pill" aria-label="Sahipsin">
                        <CheckIcon className="oku-icon-xs" />
                      </span>
                    )}
                    <div className="shop-tile-art">
                      <DecorArt kind={decor.id} className="shop-tile-svg" />
                    </div>
                    <span className="shop-tile-name">{decor.name}</span>
                    <span className="shop-price-pill">
                      <StarIcon className="oku-icon-xs" />
                      {decor.price}
                    </span>
                  </button>
                )
              })}
          </div>

          {/* Right Preview Card */}
          <aside className="shop-preview-card">
            {tab === 'fish' && (
              <>
                <div className="shop-preview-stage">
                  <FishSprite kind={selectedFish.id} className="shop-preview-svg" />
                </div>
                <h2 className="shop-preview-heading">{selectedFish.name}</h2>
                <p className="shop-preview-desc">{selectedFish.description}</p>
                <button
                  type="button"
                  className={`oku-btn shop-buy-btn ${fishOwned ? 'oku-btn-secondary' : 'oku-btn-primary'}`}
                  onClick={handleBuyFish}
                >
                  {fishOwned ? (
                    <>
                      <CheckIcon className="oku-icon-sm" />
                      <span>Akvaryumda</span>
                    </>
                  ) : (
                    <>
                      <StarIcon className="oku-icon-sm" />
                      <span>Satın Al ({selectedFish.price})</span>
                    </>
                  )}
                </button>
              </>
            )}

            {tab === 'food' && (
              <>
                <div className="shop-preview-stage">
                  <FoodJarIcon className="shop-preview-jar" />
                </div>
                <h2 className="shop-preview-heading">{selectedFood.name}</h2>
                <p className="shop-preview-desc">{selectedFood.description}</p>
                <button
                  type="button"
                  className="oku-btn oku-btn-primary shop-buy-btn"
                  onClick={handleBuyFood}
                >
                  <StarIcon className="oku-icon-sm" />
                  <span>Satın Al ({selectedFood.price})</span>
                </button>
              </>
            )}

            {tab === 'decor' && (
              <>
                <div className="shop-preview-stage">
                  <DecorArt kind={selectedDecor.id} className="shop-preview-svg" />
                </div>
                <h2 className="shop-preview-heading">{selectedDecor.name}</h2>
                <p className="shop-preview-desc">{selectedDecor.description}</p>
                <button
                  type="button"
                  className={`oku-btn shop-buy-btn ${decorOwned ? 'oku-btn-secondary' : 'oku-btn-primary'}`}
                  onClick={handleBuyDecor}
                >
                  {decorOwned ? (
                    <>
                      <CheckIcon className="oku-icon-sm" />
                      <span>Akvaryumda</span>
                    </>
                  ) : (
                    <>
                      <StarIcon className="oku-icon-sm" />
                      <span>Satın Al ({selectedDecor.price})</span>
                    </>
                  )}
                </button>
              </>
            )}
          </aside>
        </div>
      </main>

      {/* Unified Bottom Dock — NO "İlerlemem"! */}
      <BottomDock
        active="shop"
        showShopTab
        onGoDaily={onGoHome}
        onGoActivities={onOpenActivities}
        onGoAquarium={onOpenAquarium}
        onGoShop={() => showToast('Balık Mağazasındasın!')}
      />
    </div>
  )
}
