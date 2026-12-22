import { createPortal } from 'react-dom'

interface InfoModalProps {
  title: string
  description: string
  ctaLabel?: string
  onCta?: () => void
  onClose: () => void
}

/**
 * Rendered into <body> through a portal: a transformed ancestor (the daily
 * ocean track) would otherwise turn position: fixed into "fixed to that
 * ancestor" and push the dialog off-centre.
 */
export function InfoModal({ title, description, ctaLabel, onCta, onClose }: InfoModalProps) {
  return createPortal(
    <div
      className="oku-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
    >
      <div className="oku-modal">
        <div className="oku-modal-header">
          <h2 id="info-modal-title">{title}</h2>
          <button
            type="button"
            className="oku-modal-close"
            onClick={onClose}
            aria-label="Kapat"
          >
            ✕
          </button>
        </div>
        <p className="oku-modal-note">{description}</p>
        <div className="oku-modal-actions">
          {ctaLabel && onCta && (
            <button
              type="button"
              className="oku-btn oku-btn-primary oku-btn-sm"
              onClick={() => {
                onClose()
                onCta()
              }}
            >
              {ctaLabel}
            </button>
          )}
          <button
            type="button"
            className="oku-btn oku-btn-secondary oku-btn-sm"
            onClick={onClose}
          >
            Tamam
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
