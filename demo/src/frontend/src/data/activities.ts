/**
 * Content for the mini activities (Dikkat + Kelime).
 * Every activity is a short demo: 3 rounds, no timers, no stored stats.
 */

/** Sea creatures we already draw in MarineArt, so word cards can carry a picture. */
export type SeaPicture = 'fish' | 'turtle' | 'jellyfish' | 'whale' | 'clam' | 'seahorse'

/** Reward for finishing a memory / odd-one-out round, or for each syllable word. */
export const ACTIVITY_REWARD = { stars: 5, food: 5 }

export const ROUNDS_PER_ACTIVITY = 3

/** Fisher–Yates shuffle (returns a new array). */
export function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/* ---------------------------------------------------------------------------
 * 1. Hafıza Kartları — word + picture pairs
 * ------------------------------------------------------------------------ */

export interface MemoryPairSource {
  word: string
  picture: SeaPicture
}

export const MEMORY_PAIRS: MemoryPairSource[] = [
  { word: 'balık', picture: 'fish' },
  { word: 'kaplumbağa', picture: 'turtle' },
  { word: 'denizanası', picture: 'jellyfish' },
  { word: 'balina', picture: 'whale' },
  { word: 'istiridye', picture: 'clam' },
  { word: 'denizatı', picture: 'seahorse' },
]

export interface MemoryCard {
  id: string
  pairId: string
  face: { type: 'word'; word: string } | { type: 'picture'; picture: SeaPicture; word: string }
}

export const MEMORY_ROUNDS = 2
export const MEMORY_PAIRS_PER_ROUND = 3

/**
 * One deck per round; each deck is 6 cards = 3 pairs (word card + picture
 * card). Rounds never repeat a pair, so with 6 pairs round 2 shows new animals.
 */
export function buildMemoryRounds(
  rounds = MEMORY_ROUNDS,
  pairsPerRound = MEMORY_PAIRS_PER_ROUND,
): MemoryCard[][] {
  const pairs = shuffle(MEMORY_PAIRS)
  return Array.from({ length: rounds }, (_, r) =>
    buildMemoryDeck(pairs.slice(r * pairsPerRound, (r + 1) * pairsPerRound)),
  )
}

function buildMemoryDeck(pairs: MemoryPairSource[]): MemoryCard[] {
  const cards: MemoryCard[] = pairs.flatMap((pair) => [
    { id: `${pair.word}-w`, pairId: pair.word, face: { type: 'word', word: pair.word } },
    {
      id: `${pair.word}-p`,
      pairId: pair.word,
      face: { type: 'picture', picture: pair.picture, word: pair.word },
    },
  ])
  return shuffle(cards)
}

/* ---------------------------------------------------------------------------
 * 2. Farklı Olanı Bul — letters / short words often confused in dyslexia
 * ------------------------------------------------------------------------ */

const LETTER_PAIRS: [string, string][] = [
  ['b', 'd'],
  ['p', 'b'],
  ['m', 'n'],
  ['u', 'ü'],
  ['o', 'ö'],
]

const WORD_PAIRS: [string, string][] = [
  ['ev', 've'],
  ['al', 'la'],
]

export interface OddOneSet {
  options: string[]
  oddIndex: number
}

function makeOddSet([a, b]: [string, string]): OddOneSet {
  const [same, odd] = Math.random() < 0.5 ? [a, b] : [b, a]
  const oddIndex = Math.floor(Math.random() * 4)
  const options = [same, same, same, same]
  options[oddIndex] = odd
  return { options, oddIndex }
}

/** Two letter sets and one short-word set, in random order. */
export function buildOddOneSets(count = ROUNDS_PER_ACTIVITY): OddOneSet[] {
  const letters = shuffle(LETTER_PAIRS).slice(0, count - 1)
  const word = shuffle(WORD_PAIRS)[0]
  return shuffle([...letters, word]).map(makeOddSet)
}

/* ---------------------------------------------------------------------------
 * 3. Heceleri Birleştir — sea words split into syllables
 * ------------------------------------------------------------------------ */

export interface SyllableWord {
  word: string
  syllables: string[]
  picture: SeaPicture
}

export const SYLLABLE_WORDS: SyllableWord[] = [
  { word: 'kaplumbağa', syllables: ['kap', 'lum', 'ba', 'ğa'], picture: 'turtle' },
  { word: 'denizanası', syllables: ['de', 'ni', 'za', 'na', 'sı'], picture: 'jellyfish' },
  { word: 'balina', syllables: ['ba', 'li', 'na'], picture: 'whale' },
  { word: 'istiridye', syllables: ['is', 'ti', 'rid', 'ye'], picture: 'clam' },
  { word: 'denizatı', syllables: ['de', 'ni', 'za', 'tı'], picture: 'seahorse' },
]

export function pickSyllableWords(count = ROUNDS_PER_ACTIVITY): SyllableWord[] {
  return shuffle(SYLLABLE_WORDS).slice(0, count)
}

/** Shuffled syllable order that is never the already-correct order. */
export function scrambleSyllables(syllables: string[]): number[] {
  const indices = syllables.map((_, i) => i)
  if (indices.length < 2) return indices
  let order = shuffle(indices)
  while (order.every((value, i) => value === i)) order = shuffle(indices)
  return order
}

/* ---------------------------------------------------------------------------
 * 4. Hece Sayma — reuses the picture words above (SYLLABLE_WORDS)
 * 5. Heceleri Ayır — sea words without pictures
 * ------------------------------------------------------------------------ */

/** Answer buttons for Hece Sayma. */
export const SYLLABLE_COUNT_OPTIONS = [1, 2, 3, 4, 5]

const TURKISH_VOWELS = new Set('aeıioöuüAEIİOÖUÜ')

/** In Turkish every syllable has exactly one vowel. */
export function isVowel(letter: string): boolean {
  return TURKISH_VOWELS.has(letter)
}

export interface DivisionWord {
  word: string
  syllables: string[]
}

export const DIVISION_WORDS: DivisionWord[] = [
  { word: 'ahtapot', syllables: ['ah', 'ta', 'pot'] },
  { word: 'yunus', syllables: ['yu', 'nus'] },
  { word: 'istakoz', syllables: ['is', 'ta', 'koz'] },
  { word: 'karides', syllables: ['ka', 'ri', 'des'] },
  { word: 'pelikan', syllables: ['pe', 'li', 'kan'] },
  { word: 'penguen', syllables: ['pen', 'gu', 'en'] },
  { word: 'mercan', syllables: ['mer', 'can'] },
  { word: 'martı', syllables: ['mar', 'tı'] },
  { word: 'yengeç', syllables: ['yen', 'geç'] },
]

export function pickDivisionWords(count = ROUNDS_PER_ACTIVITY): DivisionWord[] {
  return shuffle(DIVISION_WORDS).slice(0, count)
}

/** Letter positions where the word splits: a cut after letter n is stored as n. */
export function syllableBoundaries(syllables: string[]): number[] {
  const cuts: number[] = []
  let pos = 0
  for (const s of syllables.slice(0, -1)) {
    pos += Array.from(s).length
    cuts.push(pos)
  }
  return cuts
}
