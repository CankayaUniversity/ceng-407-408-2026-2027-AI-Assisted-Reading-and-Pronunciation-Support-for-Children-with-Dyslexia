import { useState } from 'react'
import { SCREEN_IMAGES, type GameState } from '../../data/okuyanus'
import { InfoModal } from './OkuyanusModals'
import { SceneStage } from './SceneStage'

interface DailyScreenProps {
  state: GameState
  justDived: boolean
  onBackToStart: () => void
  onOpenActivities: () => void
  onOpenAquarium: () => void
  onStartDailyReading: () => void
}

export function DailyScreen({
  state,
  justDived,
  onBackToStart,
  onOpenActivities,
  onOpenAquarium,
  onStartDailyReading,
}: DailyScreenProps) {
  const [toast, setToast] = useState<string | null>(null)
  const [day1Open, setDay1Open] = useState(false)

  const day2Done = state.completedDays.includes(2)

  function showToast(msg: string) {
    setToast(msg)
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr))
    }, 2600)
  }

  return (
    <SceneStage
      background={SCREEN_IMAGES.daily}
      alt="Okuyanus günlük görevler haritası"
      hud={{ variant: 'daily', stars: state.stars, food: state.food }}
      stageClassName={justDived ? 'stage-dived-in' : 'stage-fade-in'}
      toast={toast}
    >
      {/* Top-left Okuyanus logo -> back to surface */}
      <button
        type="button"
        className="hotspot hotspot-subtle"
        aria-label="Okuyanus giriş ekranına dön"
        onClick={onBackToStart}
        style={{ left: '1.8%', top: '1.8%', width: '24.5%', height: '8.5%' }}
      />

      {/* 1. Gün — Completed island */}
      <button
        type="button"
        className="hotspot hotspot-island"
        aria-label="1. Gün tamamlandı"
        onClick={() => setDay1Open(true)}
        style={{ left: '5.0%', top: '29.0%', width: '19.5%', height: '27.5%' }}
      />

      {/* 2. Gün — Today's active island with Play button */}
      <button
        type="button"
        className="hotspot hotspot-island hotspot-island-active"
        aria-label="2. Gün görevine başla"
        onClick={onStartDailyReading}
        style={{ left: '26.5%', top: '38.5%', width: '21.0%', height: '31.0%' }}
      >
        {day2Done && (
          <span className="day-done-badge" title="Tamamlandı!">
            ✓
          </span>
        )}
      </button>

      {/* 3. Gün — Treasure chest island */}
      <button
        type="button"
        className="hotspot hotspot-island"
        aria-label={day2Done ? '3. Gün görevine başla' : '3. Gün kilitli'}
        onClick={() => {
          if (day2Done) {
            onStartDailyReading()
          } else {
            showToast('🔒 Önce 2. Gün görevini tamamla!')
          }
        }}
        style={{ left: '51.2%', top: '47.5%', width: '18.5%', height: '26.5%' }}
      />

      {/* 4. Gün — Sandcastle island */}
      <button
        type="button"
        className="hotspot hotspot-island"
        aria-label="4. Gün kilitli"
        onClick={() => showToast('🔒 Bu ada yakında açılacak! Önceki günleri tamamla.')}
        style={{ left: '75.0%', top: '39.5%', width: '19.5%', height: '33.5%' }}
      />

      {/* Bottom Dock: Ana Sayfa | Etkinlikler | Akvaryumum */}
      <button
        type="button"
        className="hotspot hotspot-dock"
        aria-label="Ana Sayfa"
        aria-current="page"
        onClick={() => showToast('🏠 Günlük macera haritasındasın!')}
        style={{ left: '22.0%', top: '85.2%', width: '16.5%', height: '9.4%' }}
      />
      <button
        type="button"
        className="hotspot hotspot-dock"
        aria-label="Etkinliklerim"
        onClick={onOpenActivities}
        style={{ left: '39.6%', top: '85.2%', width: '18.5%', height: '9.4%' }}
      />
      <button
        type="button"
        className="hotspot hotspot-dock"
        aria-label="Akvaryumum"
        onClick={onOpenAquarium}
        style={{ left: '59.2%', top: '85.2%', width: '19.8%', height: '9.4%' }}
      />

      {day1Open && (
        <InfoModal
          title="1. Gün Tamamlandı! 🌟"
          description="İnci istiridye görevini başarıyla bitirdin. İstersen tekrar okuma alıştırması yapabilir ya da 2. Gün macerasına devam edebilirsin!"
          ctaLabel="📖 Okuma Yap"
          onCta={onStartDailyReading}
          onClose={() => setDay1Open(false)}
        />
      )}
    </SceneStage>
  )
}
