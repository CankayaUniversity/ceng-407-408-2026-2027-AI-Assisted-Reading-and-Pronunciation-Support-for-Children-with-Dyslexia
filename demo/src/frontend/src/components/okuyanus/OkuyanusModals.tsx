import type { GameState } from '../../data/okuyanus'

interface ProgressModalProps {
  state: GameState
  onClose: () => void
  onOpenActivities: () => void
}

export function ProgressModal({ state, onClose, onOpenActivities }: ProgressModalProps) {
  const avgAccuracy =
    state.readings.length > 0
      ? Math.round(
          state.readings.reduce((acc, r) => acc + r.accuracy, 0) / state.readings.length,
        )
      : null

  return (
    <div className="okuyanus-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="progress-modal-title">
      <div className="okuyanus-modal">
        <div className="okuyanus-modal-header">
          <h2 id="progress-modal-title">İlerlemem</h2>
          <button type="button" className="okuyanus-modal-close" onClick={onClose} aria-label="Kapat">
            ✕
          </button>
        </div>

        <div className="progress-stats">
          <div className="progress-stat">
            <span className="progress-stat-num">⭐ {state.stars}</span>
            <span className="progress-stat-label">Yıldızım</span>
          </div>
          <div className="progress-stat">
            <span className="progress-stat-num">🐟 {state.food}</span>
            <span className="progress-stat-label">Balık Yemim</span>
          </div>
          <div className="progress-stat">
            <span className="progress-stat-num">📅 {state.completedDays.length}/4</span>
            <span className="progress-stat-label">Tamamlanan Gün</span>
          </div>
        </div>

        {state.readings.length > 0 ? (
          <div className="progress-recent">
            <h3>Son Okumalarım {avgAccuracy !== null ? `(Ort. %${avgAccuracy})` : ''}</h3>
            <ul>
              {state.readings.slice(0, 4).map((r, i) => (
                <li key={i}>
                  <strong>{r.textTitle}</strong>
                  <span>
                    {r.correct}/{r.total} kelime · %{Math.round(r.accuracy)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="okuyanus-modal-note">
            Henüz bugün bir okuma tamamlamadın. Okuma Etkinlikleri&apos;nden bir hikâye seçip yıldız kazanabilirsin!
          </p>
        )}

        <div className="okuyanus-modal-actions">
          <button
            type="button"
            className="okuyanus-pill-btn okuyanus-pill-primary"
            onClick={() => {
              onClose()
              onOpenActivities()
            }}
          >
            📖 Okuma Etkinliklerine Git
          </button>
          <button type="button" className="okuyanus-pill-btn okuyanus-pill-secondary" onClick={onClose}>
            Kapat
          </button>
        </div>
      </div>
    </div>
  )
}

interface InfoModalProps {
  title: string
  description: string
  ctaLabel?: string
  onCta?: () => void
  onClose: () => void
}

export function InfoModal({ title, description, ctaLabel, onCta, onClose }: InfoModalProps) {
  return (
    <div className="okuyanus-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="info-modal-title">
      <div className="okuyanus-modal">
        <div className="okuyanus-modal-header">
          <h2 id="info-modal-title">{title}</h2>
          <button type="button" className="okuyanus-modal-close" onClick={onClose} aria-label="Kapat">
            ✕
          </button>
        </div>
        <p className="okuyanus-modal-note">{description}</p>
        <div className="okuyanus-modal-actions">
          {ctaLabel && onCta && (
            <button
              type="button"
              className="okuyanus-pill-btn okuyanus-pill-primary"
              onClick={() => {
                onClose()
                onCta()
              }}
            >
              {ctaLabel}
            </button>
          )}
          <button type="button" className="okuyanus-pill-btn okuyanus-pill-secondary" onClick={onClose}>
            Tamam
          </button>
        </div>
      </div>
    </div>
  )
}
