import { useState } from 'react'
import type { GameState } from '../../data/okuyanus'
import {
  AbcBlocksArt,
  BrainArt,
  FishSprite,
  JellyfishArt,
  OpenBookArt,
  PearlClamArt,
  SeabedBackdrop,
  TurtleArt,
} from './MarineArt'
import { BottomDock, OkuyanusHeader } from './OkuyanusChrome'
import { InfoModal } from './OkuyanusModals'

interface ActivitiesScreenProps {
  state: GameState
  onBack: () => void
  onOpenAquarium: () => void
  onOpenReading: () => void
}

export function ActivitiesScreen({
  state,
  onBack,
  onOpenAquarium,
  onOpenReading,
}: ActivitiesScreenProps) {
  const [modal, setModal] = useState<'word' | 'attention' | null>(null)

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
        backLabel="Ana Sayfa"
        onBack={onBack}
        onBrandClick={onBack}
      />

      <main className="oku-main act-main">
        <div className="oku-title-banner">
          <span className="banner-wave" aria-hidden="true">
            〜
          </span>
          <h1>Etkinlikler</h1>
          <span className="banner-wave" aria-hidden="true">
            〜
          </span>
        </div>

        <div className="act-grid">
          <button
            type="button"
            className="act-island-card act-island-featured"
            onClick={onOpenReading}
          >
            <div className="act-island-art">
              <OpenBookArt className="act-art-svg" />
            </div>
            <div className="act-reef-shelf" aria-hidden="true" />
            <span className="oku-btn oku-btn-surface act-card-pill">
              Okuma Etkinlikleri
            </span>
          </button>

          <button
            type="button"
            className="act-island-card"
            onClick={() => setModal('word')}
          >
            <div className="act-island-art">
              <AbcBlocksArt className="act-art-svg" />
            </div>
            <div className="act-reef-shelf" aria-hidden="true" />
            <span className="oku-btn oku-btn-surface act-card-pill">
              Kelime Etkinlikleri
            </span>
          </button>

          <button
            type="button"
            className="act-island-card"
            onClick={() => setModal('attention')}
          >
            <div className="act-island-art">
              <BrainArt className="act-art-svg" />
            </div>
            <div className="act-reef-shelf" aria-hidden="true" />
            <span className="oku-btn oku-btn-surface act-card-pill">
              Dikkat Etkinlikleri
            </span>
          </button>
        </div>
      </main>

      <SeabedBackdrop />

      <BottomDock
        active="activities"
        onGoDaily={onBack}
        onGoActivities={() => {}}
        onGoAquarium={onOpenAquarium}
      />

      {modal === 'word' && (
        <InfoModal
          title="Kelime Etkinlikleri"
          description="Hece eşleştirme ve harf avı oyunları çok yakında Okuyanus'ta olacak! Şimdilik sesli okuma etkinliklerini deneyebilirsin."
          ctaLabel="Okuma Etkinliklerine Git"
          onCta={onOpenReading}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'attention' && (
        <InfoModal
          title="Dikkat Etkinlikleri"
          description="Okyanus hafıza ve odak oyunları hazırlanıyor! Bu arada sesli okuma yaparak yıldız ve balık yemi kazanabilirsin."
          ctaLabel="Okuma Etkinliklerine Git"
          onCta={onOpenReading}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  )
}
