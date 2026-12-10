import { READING_TEXTS } from '../data/texts'
import type { ReadingText } from '../types'

interface Props {
  onSelect: (text: ReadingText) => void
}

export function TextSelect({ onSelect }: Props) {
  return (
    <section className="screen" aria-labelledby="select-title">
      <h2 id="select-title" className="screen-title">
        Bugün hangisini okuyalım?
      </h2>
      <p className="screen-lead">Bir hikâye seç, birlikte okuyalım.</p>
      <ul className="text-list">
        {READING_TEXTS.map((text) => (
          <li key={text.id}>
            <button type="button" className="text-card" onClick={() => onSelect(text)}>
              <span className="text-card-title">{text.title}</span>
              <span className="text-card-focus">Çalışılan harfler: {text.focus}</span>
              <span className="text-card-preview">{text.body.split('.')[0]}…</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
