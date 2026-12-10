import { useState } from 'react'
import { ReadingScreen } from './components/ReadingScreen'
import { ResultScreen } from './components/ResultScreen'
import { TextSelect } from './components/TextSelect'
import type { AnalysisResult, ReadingText } from './types'

type Screen =
  | { name: 'select' }
  | { name: 'read'; text: ReadingText }
  | { name: 'result'; text: ReadingText; result: AnalysisResult }

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'select' })
  const backToSelect = () => setScreen({ name: 'select' })

  return (
    <main className="app">
      <header className="app-header">
        <img src="/favicon.svg" alt="" />
        <h1 className="app-title">Okuma Dostum</h1>
      </header>

      {screen.name === 'select' && (
        <TextSelect onSelect={(text) => setScreen({ name: 'read', text })} />
      )}

      {screen.name === 'read' && (
        <ReadingScreen
          key={screen.text.id}
          text={screen.text}
          onResult={(result) => setScreen({ name: 'result', text: screen.text, result })}
          onBack={backToSelect}
        />
      )}

      {screen.name === 'result' && (
        <ResultScreen
          text={screen.text}
          result={screen.result}
          onRetry={() => setScreen({ name: 'read', text: screen.text })}
          onBack={backToSelect}
        />
      )}
    </main>
  )
}
