import type { ReadingText } from '../types'

/**
 * Short demo texts with words that are often hard for children with
 * dyslexia (b/d and p/b confusion, long words, ğ).
 * The id also names the optional simulation audio in public/sample-audio/.
 */
export const READING_TEXTS: ReadingText[] = [
  {
    id: 'kaplumbaga',
    title: 'Kaplumbağa Tosbik',
    body: 'Kaplumbağa Tosbik bahçede yavaşça yürüdü. Ağacın altında küçük bir kitap buldu.',
  },
  {
    id: 'kalem',
    title: "Ayşe'nin Kalemi",
    body: 'Ayşe kalemine yeni bir silgi taktı. Sonra defterine büyük bir balık çizdi.',
  },
  {
    id: 'dolap',
    title: 'Kedi ile Dolap',
    body: 'Odada mavi bir dolap vardı. Minik kedi dolabın üstüne çıkıp uyudu.',
  },
]

const SAMPLE_EXTENSIONS = ['.wav', '.webm', '.m4a']

/**
 * Find the simulation audio for a text, if one was placed in
 * public/sample-audio/. The dev server answers unknown paths with
 * index.html, so the content type is checked as well.
 */
export async function findSampleAudio(textId: string): Promise<string | null> {
  for (const ext of SAMPLE_EXTENSIONS) {
    const url = `/sample-audio/${textId}${ext}`
    try {
      const res = await fetch(url, { method: 'HEAD' })
      const type = res.headers.get('content-type') ?? ''
      if (res.ok && (type.startsWith('audio/') || type.startsWith('video/'))) {
        return url
      }
    } catch {
      // ignore and try the next extension
    }
  }
  return null
}
