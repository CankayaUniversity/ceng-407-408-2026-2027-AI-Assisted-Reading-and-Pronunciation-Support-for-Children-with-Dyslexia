import type { GameState } from '../../data/okuyanus'
import {
  AquariumNavIcon,
  ArrowLeftIcon,
  BookNavIcon,
  FoodJarIcon,
  HomeIcon,
  ShellIcon,
  ShopNavIcon,
  StarIcon,
  StreakIcon,
} from './Icons'

interface OkuyanusHeaderProps {
  state: GameState
  backLabel?: string
  onBack?: () => void
  onBrandClick?: () => void
  brandTitle?: string
}

/**
 * Single consistent top bar shared across Daily, Activities, Aquarium, Shop,
 * and Live Reading screens.
 * Always displays "Okuyanus" accurately + unified Streak, Yıldız, and Yem pills.
 */
export function OkuyanusHeader({
  state,
  backLabel,
  onBack,
  onBrandClick,
  brandTitle,
}: OkuyanusHeaderProps) {
  return (
    <header className="oku-header">
      <div className="oku-header-left">
        {backLabel && onBack && (
          <button type="button" className="oku-btn oku-btn-surface oku-btn-sm" onClick={onBack}>
            <ArrowLeftIcon className="oku-icon-sm" />
            <span>{backLabel}</span>
          </button>
        )}

        {onBrandClick ? (
          <button
            type="button"
            className="oku-brand-btn"
            onClick={onBrandClick}
            title={brandTitle ?? 'Okuyanus'}
          >
            <ShellIcon className="oku-brand-shell" />
            <span className="oku-brand-name">Okuyanus</span>
          </button>
        ) : (
          <div className="oku-brand-btn oku-brand-static">
            <ShellIcon className="oku-brand-shell" />
            <span className="oku-brand-name">Okuyanus</span>
          </div>
        )}
      </div>

      <div className="oku-hud" aria-label="Oyuncu durumu">
        <div
          className="oku-hud-pill oku-hud-streak"
          title={`${state.streak} günlük okuma serisi`}
          aria-label={`Seri: ${state.streak} gün`}
        >
          <StreakIcon className="oku-hud-icon" />
          <span className="oku-hud-num">{state.streak}</span>
        </div>

        <div
          className="oku-hud-pill oku-hud-stars"
          title={`${state.stars} yıldız`}
          aria-label={`Yıldız: ${state.stars}`}
        >
          <StarIcon className="oku-hud-icon" />
          <span className="oku-hud-num">{state.stars}</span>
        </div>

        <div
          className="oku-hud-pill oku-hud-food"
          title={`${state.food} balık yemi`}
          aria-label={`Balık yemi: ${state.food}`}
        >
          <FoodJarIcon className="oku-hud-icon" />
          <span className="oku-hud-num">{state.food}</span>
        </div>
      </div>
    </header>
  )
}

interface BottomDockProps {
  active: 'daily' | 'activities' | 'aquarium' | 'shop'
  showShopTab?: boolean
  onGoDaily: () => void
  onGoActivities: () => void
  onGoAquarium: () => void
  onGoShop?: () => void
}

/**
 * Single consistent bottom navigation dock used across Daily, Aquarium, and Shop.
 * Never includes "İlerlemem"; uses identical crisp pill buttons everywhere.
 */
export function BottomDock({
  active,
  showShopTab = false,
  onGoDaily,
  onGoActivities,
  onGoAquarium,
  onGoShop,
}: BottomDockProps) {
  return (
    <nav className="oku-dock" aria-label="Ana gezinme">
      <button
        type="button"
        className={`oku-dock-btn ${active === 'daily' ? 'is-active' : ''}`}
        aria-current={active === 'daily' ? 'page' : undefined}
        onClick={onGoDaily}
      >
        <HomeIcon className="oku-dock-icon" />
        <span>Ana Sayfa</span>
      </button>

      <span className="oku-dock-sep" aria-hidden="true" />

      <button
        type="button"
        className={`oku-dock-btn ${active === 'activities' ? 'is-active' : ''}`}
        aria-current={active === 'activities' ? 'page' : undefined}
        onClick={onGoActivities}
      >
        <BookNavIcon className="oku-dock-icon" />
        <span>Etkinlikler</span>
      </button>

      <span className="oku-dock-sep" aria-hidden="true" />

      <button
        type="button"
        className={`oku-dock-btn ${active === 'aquarium' ? 'is-active' : ''}`}
        aria-current={active === 'aquarium' ? 'page' : undefined}
        onClick={onGoAquarium}
      >
        <AquariumNavIcon className="oku-dock-icon" />
        <span>Akvaryumum</span>
      </button>

      {showShopTab && onGoShop && (
        <>
          <span className="oku-dock-sep" aria-hidden="true" />
          <button
            type="button"
            className={`oku-dock-btn ${active === 'shop' ? 'is-active' : ''}`}
            aria-current={active === 'shop' ? 'page' : undefined}
            onClick={onGoShop}
          >
            <ShopNavIcon className="oku-dock-icon" />
            <span>Mağaza</span>
          </button>
        </>
      )}
    </nav>
  )
}
