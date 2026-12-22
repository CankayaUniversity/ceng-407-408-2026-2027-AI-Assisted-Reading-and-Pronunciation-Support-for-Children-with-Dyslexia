import { useEffect, useState } from 'react'

/**
 * How natural a voice sounds, best first:
 * 3 = Edge neural voices ("Microsoft Emel Online (Natural)"),
 * 2 = Chrome's "Google Türkçe", 1 = other online voices,
 * 0 = old offline system voices (robotic).
 */
function voiceQuality(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase()
  if (name.includes('natural')) return 3
  if (name.includes('google')) return 2
  if (!voice.localService) return 1
  return 0
}

/** True for the neural / Google voices that sound like a person. */
export function isNaturalVoice(voice: SpeechSynthesisVoice | null): boolean {
  return voice !== null && voiceQuality(voice) >= 2
}

function findTurkishVoice(): SpeechSynthesisVoice | null {
  const turkish = window.speechSynthesis
    .getVoices()
    .filter((voice) => voice.lang.replace('_', '-').toLowerCase().startsWith('tr'))
  if (turkish.length === 0) return null
  // Best quality first; between equals, prefer the softer female voice (Emel).
  return [...turkish].sort(
    (a, b) =>
      voiceQuality(b) - voiceQuality(a) ||
      Number(b.name.toLowerCase().includes('emel')) - Number(a.name.toLowerCase().includes('emel')),
  )[0]
}

/**
 * Returns an installed Turkish speech synthesis voice, or null.
 * Voices load asynchronously in most browsers, so this listens for
 * the voiceschanged event as well.
 */
export function useTurkishVoice(): SpeechSynthesisVoice | null {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(() =>
    supported ? findTurkishVoice() : null,
  )

  useEffect(() => {
    if (!supported) return
    const update = () => setVoice(findTurkishVoice())
    update()
    window.speechSynthesis.addEventListener('voiceschanged', update)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', update)
  }, [supported])

  return voice
}

// Syllables slow and clear; the full word a bit closer to normal speed.
// Neural voices already speak clearly and sound stretched when slowed down,
// so they stay close to their natural pace.
function syllableRate(voice: SpeechSynthesisVoice): number {
  return isNaturalVoice(voice) ? 1 : 0.55
}

function wordRate(voice: SpeechSynthesisVoice): number {
  return isNaturalVoice(voice) ? 1.05 : 0.75
}

/**
 * Speak short texts one after another, cutting off anything still playing.
 * Resolves when the last one ends.
 */
function speakSequence(
  voice: SpeechSynthesisVoice,
  items: { text: string; rate: number }[],
): Promise<void> {
  const synth = window.speechSynthesis
  synth.cancel()
  return new Promise((resolve) => {
    items.forEach(({ text, rate }, index) => {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.voice = voice
      utterance.lang = voice.lang
      utterance.rate = rate
      if (index === items.length - 1) {
        utterance.onend = () => resolve()
        utterance.onerror = () => resolve()
      }
      synth.speak(utterance)
    })
  })
}

const lower = (text: string) => text.toLocaleLowerCase('tr-TR')

/** Read syllables slowly, then the whole word. Resolves when speaking ends. */
export function speakSlowly(
  voice: SpeechSynthesisVoice,
  syllables: string[],
  word: string,
): Promise<void> {
  return speakSequence(voice, [
    ...syllables.map((s) => ({ text: lower(s), rate: syllableRate(voice) })),
    { text: word, rate: wordRate(voice) },
  ])
}

/** Say one syllable; if a word is given, say it right after (word completed). */
export function speakSyllable(
  voice: SpeechSynthesisVoice,
  syllable: string,
  thenWord?: string,
): Promise<void> {
  return speakSequence(voice, [
    { text: lower(syllable), rate: syllableRate(voice) },
    ...(thenWord ? [{ text: thenWord, rate: wordRate(voice) }] : []),
  ])
}

/** Say a whole word once, without splitting it into syllables. */
export function speakWord(voice: SpeechSynthesisVoice, word: string): Promise<void> {
  return speakSequence(voice, [{ text: word, rate: wordRate(voice) }])
}
