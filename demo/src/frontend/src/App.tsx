import { useState } from 'react'
import { GuidedReadingScreen } from './components/GuidedReadingScreen'
import { ResultScreen } from './components/ResultScreen'
import { TextSelect } from './components/TextSelect'
import type { AnalysisResult, ReadingText } from './types'

type Screen =
  | { name: 'select' }
  | { name: 'read'; text: ReadingText; attempt: number }
  | { name: 'result'; text: ReadingText; result: AnalysisResult; practice: string[]; attempt: number }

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
        <TextSelect onSelect={(text) => setScreen({ name: 'read', text, attempt: 0 })} />
      )}

      {screen.name === 'read' && (
        <GuidedReadingScreen
          // a new key restarts the session cleanly on "Tekrar Dene"
          key={`${screen.text.id}-${screen.attempt}`}
          text={screen.text}
          onFinish={({ result, practice }) =>
            setScreen({ ...screen, name: 'result', result, practice })
          }
          onBack={backToSelect}
        />
      )}

      {screen.name === 'result' && (
        <ResultScreen
          text={screen.text}
          result={screen.result}
          practice={screen.practice}
          onRetry={() =>
            setScreen({ name: 'read', text: screen.text, attempt: screen.attempt + 1 })
          }
          onBack={backToSelect}
        />
      )}
    </main>
  )
}
