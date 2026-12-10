import { useEffect, useState } from 'react'

function findTurkishVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices()
  return voices.find((voice) => voice.lang.replace('_', '-').toLowerCase().startsWith('tr')) ?? null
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

/** Read syllables slowly, then the whole word. Resolves when speaking ends. */
export function speakSlowly(
  voice: SpeechSynthesisVoice,
  syllables: string[],
  word: string,
): Promise<void> {
  const synth = window.speechSynthesis
  synth.cancel()
  const parts = [...syllables.map((s) => s.toLocaleLowerCase('tr-TR')), word]
  return new Promise((resolve) => {
    parts.forEach((text, index) => {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.voice = voice
      utterance.lang = voice.lang
      // Syllables slow and clear; the full word a bit closer to normal speed.
      utterance.rate = index < syllables.length ? 0.55 : 0.75
      if (index === parts.length - 1) {
        utterance.onend = () => resolve()
        utterance.onerror = () => resolve()
      }
      synth.speak(utterance)
    })
  })
}
