import type { AnalysisResult } from './types'

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/$/, '')

/** Error with a child-friendly Turkish message that can be shown as-is. */
export class AnalyzeError extends Error {}

export async function analyzeAudio(
  audio: Blob,
  filename: string,
  targetText: string,
): Promise<AnalysisResult> {
  const form = new FormData()
  form.append('audio', audio, filename)
  form.append('target_text', targetText)

  let response: Response
  try {
    response = await fetch(`${API_URL}/api/analyze`, { method: 'POST', body: form })
  } catch {
    throw new AnalyzeError('Şu an bağlantı kuramadım. Birazdan tekrar deneyelim.')
  }

  if (!response.ok) {
    if (response.status === 503) {
      throw new AnalyzeError('Hazırlanıyorum, birkaç saniye sonra tekrar deneyelim.')
    }
    if (response.status === 413) {
      throw new AnalyzeError('Kayıt biraz uzun oldu. Metni bir kez okuyup bitirelim.')
    }
    throw new AnalyzeError('Kaydını dinleyemedim. Bir kez daha okuyalım mı?')
  }
  return (await response.json()) as AnalysisResult
}

/** Map a recorded Blob's MIME type to a file extension the backend accepts. */
export function extensionFor(mimeType: string): string {
  if (mimeType.includes('webm')) return '.webm'
  if (mimeType.includes('mp4') || mimeType.includes('m4a')) return '.m4a'
  if (mimeType.includes('ogg')) return '.ogg'
  return '.wav'
}
