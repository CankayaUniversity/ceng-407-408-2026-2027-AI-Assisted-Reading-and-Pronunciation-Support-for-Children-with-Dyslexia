import { useState } from 'react'
import { SCREEN_IMAGES, type GameState } from '../../data/okuyanus'
import { InfoModal } from './OkuyanusModals'
import { SceneStage } from './SceneStage'

interface ActivitiesScreenProps {
  state: GameState
  onBack: () => void
  onOpenReading: () => void
}

export function ActivitiesScreen({ state, onBack, onOpenReading }: ActivitiesScreenProps) {
  const [modal, setModal] = useState<'word' | 'attention' | null>(null)

  return (
    <SceneStage
      background={SCREEN_IMAGES.activities}
      alt="Okuyanus etkinlikler sayfası"
      hud={{ variant: 'activities', stars: state.stars, food: state.food }}
      stageClassName="stage-fade-in"
    >
      {/* Top-left Okuyanus logo -> back to daily */}
      <button
        type="button"
        className="hotspot hotspot-subtle"
        aria-label="Ana sayfaya dön"
        onClick={onBack}
        style={{ left: '1.8%', top: '1.8%', width: '24.5%', height: '8.5%' }}
      />

      {/* Top-left Back arrow button */}
      <button
        type="button"
        className="hotspot hotspot-round"
        aria-label="Günlük görevlere dön"
        onClick={onBack}
        style={{ left: '2.2%', top: '12.3%', width: '5.5%', height: '8.6%' }}
      />

      {/* Island 1: Okuma Etkinlikleri -> opens Demo Live Reading! */}
      <button
        type="button"
        className="hotspot hotspot-island hotspot-island-active"
        aria-label="Okuma Etkinlikleri"
        onClick={onOpenReading}
        style={{ left: '11.2%', top: '36.5%', width: '24.5%', height: '34.5%' }}
      />

      {/* Island 2: Kelime Etkinlikleri */}
      <button
        type="button"
        className="hotspot hotspot-island"
        aria-label="Kelime Etkinlikleri"
        onClick={() => setModal('word')}
        style={{ left: '38.8%', top: '33.5%', width: '23.0%', height: '37.5%' }}
      />

      {/* Island 3: Dikkat Etkinlikleri */}
      <button
        type="button"
        className="hotspot hotspot-island"
        aria-label="Dikkat Etkinlikleri"
        onClick={() => setModal('attention')}
        style={{ left: '66.0%', top: '36.5%', width: '23.8%', height: '34.5%' }}
      />

      {modal === 'word' && (
        <InfoModal
          title="Kelime Etkinlikleri"
          description="Hece eşleştirme ve harf avı oyunları çok yakında Okuyanus'ta olacak! Şimdilik sesli okuma macerasına dalabilirsin."
          ctaLabel="📖 Okuma Etkinliklerini Aç"
          onCta={onOpenReading}
          onClose={() => setModal(null)}
        />
      )}

      {modal === 'attention' && (
        <InfoModal
          title="Dikkat Etkinlikleri"
          description="Okyanus hafıza ve odak oyunları hazırlanıyor! Bu arada sesli okuma yaparak yıldız ve balık yemi kazanabilirsin."
          ctaLabel="📖 Okuma Etkinliklerini Aç"
          onCta={onOpenReading}
          onClose={() => setModal(null)}
        />
      )}
    </SceneStage>
  )
}
