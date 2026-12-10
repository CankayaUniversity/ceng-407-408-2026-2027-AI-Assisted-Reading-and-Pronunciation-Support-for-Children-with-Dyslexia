import { useState } from 'react'
import { ReadingScreen } from './components/ReadingScreen'
import { ResultScreen } from './components/ResultScreen'
import { TextSelect } from './components/TextSelect'
import type { AnalysisResult, ReadingText } from './types'

type Screen =
  | { name: 'select' }
  | { name: 'read'; text: ReadingText }
  | { name: 'result'; text: ReadingText; result: AnalysisResult; audioUrl: string }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'select' })

  // The recording lives only in browser memory as an object URL; release it
  // whenever we leave the result screen so nothing lingers.
  function go(next: Screen) {
    if (screen.name === 'result') URL.revokeObjectURL(screen.audioUrl)
    setScreen(next)
  }
  const backToSelect = () => go({ name: 'select' })

  return (
    <main className="app">
      <header className="app-header">
        <img src="/favicon.svg" alt="" />
        <h1 className="app-title">Okuma Dostum</h1>
      </header>

      {screen.name === 'select' && (
        <TextSelect onSelect={(text) => go({ name: 'read', text })} />
      )}

      {screen.name === 'read' && (
        <ReadingScreen
          key={screen.text.id}
          text={screen.text}
          onResult={(result, audio) =>
            go({ name: 'result', text: screen.text, result, audioUrl: URL.createObjectURL(audio) })
          }
          onBack={backToSelect}
        />
      )}

      {screen.name === 'result' && (
        <ResultScreen
          text={screen.text}
          result={screen.result}
          audioUrl={screen.audioUrl}
          onRetry={() => go({ name: 'read', text: screen.text })}
          onBack={backToSelect}
        />
      )}
    </main>
  )
}
