import type { ReactNode } from 'react'
import type { GameState } from '../../data/okuyanus'
import {
  AbcBlocksArt,
  BrainArt,
  FishSprite,
  JellyfishArt,
  MagnifierArt,
  MemoryCardsArt,
  OpenBookArt,
  PearlClamArt,
  SeabedBackdrop,
  SyllableBlocksArt,
  SyllableCountArt,
  SyllableSplitArt,
  TurtleArt,
} from './MarineArt'
import { BottomDock, OkuyanusHeader } from './OkuyanusChrome'

interface ActivitiesScreenProps {
  state: GameState
  /** 'main' lists the three categories; 'attention' / 'word' list their games. */
  view: 'main' | 'attention' | 'word'
  onBack: () => void
  onGoHome: () => void
  onOpenAquarium: () => void
  onOpenReading: () => void
  onOpenAttention: () => void
  onOpenWord: () => void
  onOpenSyllables: () => void
  onOpenSyllableCount: () => void
  onOpenSyllableSplit: () => void
  onOpenMemory: () => void
  onOpenOddOne: () => void
}

export function ActivitiesScreen({
  state,
  view,
  onBack,
  onGoHome,
  onOpenAquarium,
  onOpenReading,
  onOpenAttention,
  onOpenWord,
  onOpenSyllables,
  onOpenSyllableCount,
  onOpenSyllableSplit,
  onOpenMemory,
  onOpenOddOne,
}: ActivitiesScreenProps) {
  const isSubList = view !== 'main'
  const title =
    view === 'attention' ? 'Dikkat Etkinlikleri' : view === 'word' ? 'Kelime Etkinlikleri' : 'Etkinlikler'

  return (
    <div className="oku-screen oku-ocean-bg">
      <div className="ocean-surface-caustic" aria-hidden="true" />
      <div className="ocean-sunrays ocean-sunrays-deep" aria-hidden="true" />

      <JellyfishArt className="decor-creature act-jelly" />
      <FishSprite kind="clownfish" className="decor-creature act-clownfish" />
      <TurtleArt className="decor-creature act-turtle" />
      <PearlClamArt className="decor-creature act-clam" />

      <OkuyanusHeader
        state={state}
        backLabel={isSubList ? 'Etkinlikler' : 'Ana Sayfa'}
        onBack={onBack}
        onBrandClick={onGoHome}
      />

      <main className="oku-main act-main">
        <div className="oku-title-banner">
          <span className="banner-wave" aria-hidden="true">
            〜
          </span>
          <h1>{title}</h1>
          <span className="banner-wave" aria-hidden="true">
            〜
          </span>
        </div>

        {view === 'word' && (
          <div className="act-grid">
            <ActivityCard label="Heceleri Birleştir" onClick={onOpenSyllables}>
              <SyllableBlocksArt className="act-art-svg" />
            </ActivityCard>
            <ActivityCard label="Hece Sayma" onClick={onOpenSyllableCount}>
              <SyllableCountArt className="act-art-svg" />
            </ActivityCard>
            <ActivityCard label="Heceleri Ayır" onClick={onOpenSyllableSplit}>
              <SyllableSplitArt className="act-art-svg" />
            </ActivityCard>
          </div>
        )}

        {view === 'attention' && (
          <div className="act-grid act-grid-two">
            <ActivityCard label="Hafıza Kartları" onClick={onOpenMemory}>
              <MemoryCardsArt className="act-art-svg" />
            </ActivityCard>
            <ActivityCard label="Farklı Olanı Bul" onClick={onOpenOddOne}>
              <MagnifierArt className="act-art-svg" />
            </ActivityCard>
          </div>
        )}

        {view === 'main' && (
          <div className="act-grid">
            <ActivityCard label="Okuma Etkinlikleri" featured onClick={onOpenReading}>
              <OpenBookArt className="act-art-svg" />
            </ActivityCard>
            <ActivityCard label="Kelime Etkinlikleri" onClick={onOpenWord}>
              <AbcBlocksArt className="act-art-svg" />
            </ActivityCard>
            <ActivityCard label="Dikkat Etkinlikleri" onClick={onOpenAttention}>
              <BrainArt className="act-art-svg" />
            </ActivityCard>
          </div>
        )}
      </main>

      <SeabedBackdrop />

      <BottomDock
        active="activities"
        onGoDaily={onGoHome}
        onGoActivities={isSubList ? onBack : () => {}}
        onGoAquarium={onOpenAquarium}
      />
    </div>
  )
}

function ActivityCard({
  label,
  featured = false,
  onClick,
  children,
}: {
  label: string
  featured?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      className={`act-island-card ${featured ? 'act-island-featured' : ''}`}
      onClick={onClick}
    >
      <div className="act-island-art">{children}</div>
      <div className="act-reef-shelf" aria-hidden="true" />
      <span className="oku-btn oku-btn-surface act-card-pill">{label}</span>
    </button>
  )
}
