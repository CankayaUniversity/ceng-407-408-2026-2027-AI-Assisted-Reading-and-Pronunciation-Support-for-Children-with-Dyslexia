// Mirrors the JSON returned by the backend.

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

/** End-of-reading summary (POST /api/analyze, or built from a live session). */
export interface AnalysisResult {
  transcript: string
  words: WordResult[]
  inserted: string[]
  summary: AnalysisSummary
}

/** POST /api/check: one spoken segment against the upcoming words. */
export interface SegmentResult {
  transcript: string
  consumed: number
  words: (WordResult & { offset: number })[]
  inserted: string[]
}

/** POST /api/syllabify */
export interface SyllabifiedWord {
  target: string
  syllables: string[]
}

export interface ReadingText {
  id: string
  title: string
  body: string
  /** The letter group the story practises, shown on the card. */
  focus: string
}
