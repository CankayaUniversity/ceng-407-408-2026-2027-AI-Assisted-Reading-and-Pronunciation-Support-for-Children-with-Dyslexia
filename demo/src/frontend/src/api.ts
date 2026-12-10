import type { SegmentResult, SyllabifiedWord } from './types'

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/$/, '')

/** Error with a child-friendly Turkish message that can be shown as-is. */
export class ApiError extends Error {}

async function request(path: string, init: RequestInit): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, init)
  } catch {
    throw new ApiError('Şu an bağlantı kuramadım. Birazdan tekrar deneyelim.')
  }
  if (response.status === 503) {
    throw new ApiError('Hazırlanıyorum, birkaç saniye sonra tekrar deneyelim.')
  }
  if (!response.ok) {
    throw new ApiError('Bir şeyler ters gitti. Bir kez daha deneyelim mi?')
  }
  return response
}

/** Split a reading text into words + syllables (canonical word list). */
export async function syllabify(text: string): Promise<SyllabifiedWord[]> {
  const response = await request('/api/syllabify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })
  return ((await response.json()) as { words: SyllabifiedWord[] }).words
}

/** Check one spoken segment against the upcoming words. */
export async function checkSegment(audio: Blob, expectedText: string): Promise<SegmentResult> {
  const form = new FormData()
  form.append('audio', audio, 'parca.wav')
  form.append('expected_text', expectedText)
  const response = await request('/api/check', { method: 'POST', body: form })
  return (await response.json()) as SegmentResult
}
