import type { ReadingText } from '../types'

/**
 * Short demo texts, each built around a letter group that children with
 * dyslexia often confuse:
 * - mirror letters b/d, with the minimal pair dal/bal,
 * - p/b and m/n (similar shape and sound),
 * - dotted vowels ö/o, ü/u, ı/i and the reversal ev/ve.
 * The id also names the optional simulation audio in public/sample-audio/.
 */
export const READING_TEXTS: ReadingText[] = [
  {
    id: 'bal',
    title: 'Dal ile Bal',
    focus: 'b – d',
    body: 'Bora ile Defne bahçede bir dal buldu. Dalda duran arı onlara bal getirdi.',
  },
  {
    id: 'pazar',
    title: 'Pınar Pazarda',
    focus: 'p – b, m – n',
    body: 'Pınar pazardan bir paket mavi boya aldı. Annesi mutfakta nane ve muz yıkadı.',
  },
  {
    id: 'ordek',
    title: 'Ördek Eve Dönüyor',
    focus: 'ö – o, ü – u, ı – i',
    body: 'Ördek gölde yüzdü, sonra eve döndü. Kuzu ve köpek onu kapıda sevinçle bekledi.',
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
