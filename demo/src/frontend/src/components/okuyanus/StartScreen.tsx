import { useEffect } from 'react'
import { SCREEN_IMAGES } from '../../data/okuyanus'
import { SceneStage } from './SceneStage'

interface StartScreenProps {
  diving: boolean
  onStart: () => void
}

export function StartScreen({ diving, onStart }: StartScreenProps) {
  // Allow wheel scroll down to dive ("Daha Derine İn" mouse icon)
  useEffect(() => {
    if (diving) return
    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY > 28) {
        onStart()
      }
    }
    window.addEventListener('wheel', handleWheel, { passive: true })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [diving, onStart])

  return (
    <SceneStage
      background={SCREEN_IMAGES.start}
      alt="Okuyanus giriş ekranı"
      stageClassName={diving ? 'stage-diving-out' : 'stage-fade-in'}
    >
      {/* Subtle ambient underwater bubbles */}
      <div className="ambient-bubbles" aria-hidden="true">
        <span className="ambient-bubble" style={{ left: '22%', bottom: '28%', animationDelay: '0s' }} />
        <span className="ambient-bubble" style={{ left: '30%', bottom: '12%', animationDelay: '1.4s' }} />
        <span className="ambient-bubble" style={{ left: '73%', bottom: '32%', animationDelay: '0.8s' }} />
        <span className="ambient-bubble" style={{ left: '79%', bottom: '18%', animationDelay: '2.1s' }} />
      </div>

      {/* Main "Oyuna Başla ▶" button */}
      <button
        type="button"
        className="hotspot hotspot-start-btn"
        aria-label="Oyuna Başla"
        disabled={diving}
        onClick={onStart}
        style={{
          left: '37.0%',
          top: '33.0%',
          width: '25.6%',
          height: '10.7%',
        }}
      />

      {/* Bottom "Daha Derine İn" dive button */}
      <button
        type="button"
        className="hotspot hotspot-pill"
        aria-label="Daha Derine İn ve oyuna başla"
        disabled={diving}
        onClick={onStart}
        style={{
          left: '41.2%',
          top: '84.4%',
          width: '17.6%',
          height: '8.4%',
        }}
      />
    </SceneStage>
  )
}
