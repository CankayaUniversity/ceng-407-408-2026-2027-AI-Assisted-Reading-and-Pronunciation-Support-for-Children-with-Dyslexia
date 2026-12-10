/**
 * Live reading session state (report: FR-A01 – FR-A04).
 *
 * The child reads word by word or several words at once. Each spoken
 * segment is checked against the upcoming words and applied here:
 *   - correct      → word turns green, highlight moves on
 *   - omitted      → word is marked as skipped (gray), highlight moves on
 *   - substituted  → 1st time: "Tekrar deneyelim!" and stay on the word
 *                    2nd time: word goes to the practice list, is read
 *                    aloud, and the highlight moves on
 * Pure functions only; React state lives in the screen component.
 */

import type { AnalysisResult, SegmentResult, SyllabifiedWord, WordResult } from '../types'

export type LiveStatus =
  | 'pending' // not reached yet
  | 'correct'
  | 'retry' // misread once, waiting for the second try
  | 'practice' // misread twice: added to the practice list
  | 'omitted' // skipped while reading
  | 'skipped' // skipped with the button

export interface LiveWord {
  target: string
  syllables: string[]
  status: LiveStatus
  attempts: number
  spoken: string | null
  score: number
}

export type Feedback = { kind: 'praise' | 'retry' | 'info'; text: string } | null

export interface SessionState {
  words: LiveWord[]
  index: number
  feedback: Feedback
  transcripts: string[]
  /** Index of a word the app should read aloud now (second miss), with a nonce. */
  announce: { index: number; nonce: number } | null
}

/** How many upcoming words a segment is compared against. */
export const WINDOW_SIZE = 12

const PRAISE = ['Harika gidiyorsun!', 'Çok güzel!', 'Süpersin!', 'Aferin, devam!']

export function createSession(words: SyllabifiedWord[]): SessionState {
  return {
    words: words.map((w) => ({
      target: w.target,
      syllables: w.syllables,
      status: 'pending',
      attempts: 0,
      spoken: null,
      score: 0,
    })),
    index: 0,
    feedback: null,
    transcripts: [],
    announce: null,
  }
}

export function isFinished(state: SessionState): boolean {
  return state.index >= state.words.length
}

/** The words the next segment should be compared with, starting at the current one. */
export function expectedWindow(state: SessionState): string {
  return state.words
    .slice(state.index, state.index + WINDOW_SIZE)
    .map((w) => w.target)
    .join(' ')
}

export function applySegment(
  state: SessionState,
  baseIndex: number,
  result: SegmentResult,
): SessionState {
  // The child pressed "skip" while this segment was being checked: it is stale.
  if (baseIndex !== state.index) return state

  const words = state.words.slice()
  let index = state.index
  let feedback: Feedback = state.feedback
  let announce = state.announce
  let allCorrect = result.words.length > 0

  for (const r of [...result.words].sort((a, b) => a.offset - b.offset)) {
    if (baseIndex + r.offset !== index || index >= words.length) break
    const word = { ...words[index] }

    if (r.status === 'correct') {
      const secondTry = word.attempts > 0
      Object.assign(word, { status: 'correct', spoken: r.spoken, score: r.score })
      words[index] = word
      index += 1
      if (secondTry) feedback = { kind: 'praise', text: 'Harika, bu sefer oldu!' }
      continue
    }

    allCorrect = false
    if (r.status === 'omitted') {
      // Skipping a word that was already misread once still means it needs practice.
      word.status = word.attempts > 0 ? 'practice' : 'omitted'
      words[index] = word
      index += 1
      continue
    }

    // substituted
    word.attempts += 1
    word.spoken = r.spoken
    word.score = r.score
    if (word.attempts === 1) {
      word.status = 'retry'
      words[index] = word
      feedback = { kind: 'retry', text: 'Tekrar deneyelim!' }
    } else {
      word.status = 'practice'
      words[index] = word
      feedback = { kind: 'info', text: 'Bu kelimeyi birlikte dinleyelim, sonra devam edelim.' }
      announce = { index, nonce: (announce?.nonce ?? 0) + 1 }
      index += 1
    }
    break // after a misread, wait for the child before reading further results
  }

  if (allCorrect && index > state.index && feedback?.kind !== 'praise') {
    feedback = { kind: 'praise', text: PRAISE[index % PRAISE.length] }
  }

  return {
    ...state,
    words,
    index,
    feedback,
    announce,
    transcripts: result.transcript ? [...state.transcripts, result.transcript] : state.transcripts,
  }
}

/** "Bu kelimeyi geç" button. */
export function skipCurrent(state: SessionState): SessionState {
  if (isFinished(state)) return state
  const words = state.words.slice()
  const current = words[state.index]
  words[state.index] = { ...current, status: current.attempts > 0 ? 'practice' : 'skipped' }
  return { ...state, words, index: state.index + 1, feedback: null }
}

/** Build the end-of-reading summary in the same shape as the whole-text analysis. */
export function toResult(state: SessionState): { result: AnalysisResult; practice: string[] } {
  const words: WordResult[] = state.words.map((w) => {
    const status =
      w.status === 'correct'
        ? 'correct'
        : w.status === 'retry' || w.status === 'practice'
          ? 'substituted'
          : 'omitted'
    return {
      target: w.target,
      spoken: status === 'omitted' ? null : w.spoken,
      status,
      score: status === 'omitted' ? 0 : w.score,
      syllables: w.syllables,
    }
  })
  const count = (s: WordResult['status']) => words.filter((w) => w.status === s).length
  const correct = count('correct')
  return {
    result: {
      transcript: state.transcripts.join(' '),
      words,
      inserted: [],
      summary: {
        accuracy: words.length ? Math.round((1000 * correct) / words.length) / 10 : 0,
        correct,
        substituted: count('substituted'),
        omitted: count('omitted'),
        inserted: 0,
      },
    },
    practice: state.words.filter((w) => w.status === 'practice').map((w) => w.syllables.join('')),
  }
}
