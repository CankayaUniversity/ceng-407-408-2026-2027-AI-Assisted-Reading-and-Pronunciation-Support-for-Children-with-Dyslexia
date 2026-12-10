/** Whisper works at 16 kHz mono; sending that keeps uploads small. */
const TARGET_RATE = 16000
const PADDING_SECONDS = 0.25

function downsample(pcm: Float32Array, fromRate: number): Float32Array {
  if (fromRate === TARGET_RATE) return pcm
  const ratio = fromRate / TARGET_RATE
  const out = new Float32Array(Math.floor(pcm.length / ratio))
  for (let i = 0; i < out.length; i++) {
    // Average the source samples that fall into this output sample (simple low-pass).
    const start = Math.floor(i * ratio)
    const end = Math.min(pcm.length, Math.floor((i + 1) * ratio))
    let sum = 0
    for (let j = start; j < end; j++) sum += pcm[j]
    out[i] = end > start ? sum / (end - start) : 0
  }
  return out
}

/** Encode mono float PCM as a 16 kHz, 16-bit WAV file with a little silence around it. */
export function encodeWav(pcm: Float32Array, sampleRate: number): Blob {
  const samples = downsample(pcm, sampleRate)
  const pad = Math.round(PADDING_SECONDS * TARGET_RATE)
  const total = samples.length + 2 * pad
  const buffer = new ArrayBuffer(44 + total * 2)
  const view = new DataView(buffer)
  const writeString = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i))
  }

  writeString(0, 'RIFF')
  view.setUint32(4, 36 + total * 2, true)
  writeString(8, 'WAVE')
  writeString(12, 'fmt ')
  view.setUint32(16, 16, true) // PCM chunk size
  view.setUint16(20, 1, true) // PCM format
  view.setUint16(22, 1, true) // mono
  view.setUint32(24, TARGET_RATE, true)
  view.setUint32(28, TARGET_RATE * 2, true) // byte rate
  view.setUint16(32, 2, true) // block align
  view.setUint16(34, 16, true) // bits per sample
  writeString(36, 'data')
  view.setUint32(40, total * 2, true)

  let offset = 44 + pad * 2 // leading padding stays zero
  for (const s of samples) {
    const clamped = Math.max(-1, Math.min(1, s))
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true)
    offset += 2
  }
  return new Blob([buffer], { type: 'audio/wav' })
}
