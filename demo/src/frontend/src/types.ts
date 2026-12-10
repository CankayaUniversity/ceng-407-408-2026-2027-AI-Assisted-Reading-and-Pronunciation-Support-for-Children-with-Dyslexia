// Mirrors the JSON returned by POST /api/analyze.

export type WordStatus = 'correct' | 'substituted' | 'omitted'

export interface WordResult {
  target: string
  spoken: string | null
  status: WordStatus
  score: number
  syllables: string[]
}

export interface AnalysisSummary {
  accuracy: number
  correct: number
  substituted: number
  omitted: number
  inserted: number
}

export interface AnalysisResult {
  transcript: string
  words: WordResult[]
  inserted: string[]
  summary: AnalysisSummary
}

export interface ReadingText {
  id: string
  title: string
  body: string
}
