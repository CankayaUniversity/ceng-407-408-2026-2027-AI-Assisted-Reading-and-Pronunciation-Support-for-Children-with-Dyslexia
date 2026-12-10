/**
 * Energy-based voice activity detection that cuts a continuous audio
 * stream into spoken segments (a word or a few words each).
 *
 * Pure logic, no Web Audio: live microphone chunks and decoded sample
 * files both go through push(), so simulation uses exactly the same code.
 */

export interface SegmenterOptions {
  /** Speech must stay above the start threshold this long to begin a segment. */
  startMs: number
  /** Silence this long ends a segment. */
  endSilenceMs: number
  /** Segments with less speech than this are dropped (clicks, breaths). */
  minSpeechMs: number
  /** Audio kept from just before speech starts, so first consonants are not cut. */
  preRollMs: number
  /** Long segments are cut here so feedback never waits too long. */
  maxSegmentMs: number
}

const DEFAULTS: SegmenterOptions = {
  startMs: 60,
  endSilenceMs: 700,
  minSpeechMs: 180,
  preRollMs: 300,
  maxSegmentMs: 8000,
}

// Absolute floors; the thresholds also adapt to the room's noise level.
const MIN_START_RMS = 0.015
const MIN_END_RMS = 0.009

export function rms(chunk: Float32Array): number {
  let sum = 0
  for (const v of chunk) sum += v * v
  return chunk.length ? Math.sqrt(sum / chunk.length) : 0
}

export class SpeechSegmenter {
  private readonly opts: SegmenterOptions
  private readonly samplesPerMs: number
  private noiseFloor = 0.005
  private preRoll: Float32Array[] = []
  private preRollSamples = 0
  private aboveSamples = 0
  private inSpeech = false
  private segment: Float32Array[] = []
  private segmentSamples = 0
  private speechSamples = 0
  private silenceSamples = 0

  private readonly onSegment: (pcm: Float32Array) => void

  constructor(
    sampleRate: number,
    onSegment: (pcm: Float32Array) => void,
    options: Partial<SegmenterOptions> = {},
  ) {
    this.onSegment = onSegment
    this.opts = { ...DEFAULTS, ...options }
    this.samplesPerMs = sampleRate / 1000
  }

  /** Feed the next chunk; returns its loudness and whether speech is ongoing. */
  push(chunk: Float32Array): { level: number; speaking: boolean } {
    const level = rms(chunk)
    const startRms = Math.max(MIN_START_RMS, this.noiseFloor * 3)
    const endRms = Math.max(MIN_END_RMS, this.noiseFloor * 2)
    const ms = this.samplesPerMs

    if (!this.inSpeech) {
      // Track background noise slowly while nobody speaks.
      this.noiseFloor = this.noiseFloor * 0.95 + level * 0.05
      this.addPreRoll(chunk)
      this.aboveSamples = level > startRms ? this.aboveSamples + chunk.length : 0
      if (this.aboveSamples >= this.opts.startMs * ms) {
        this.inSpeech = true
        this.segment = this.preRoll
        this.segmentSamples = this.preRollSamples
        this.speechSamples = this.aboveSamples
        this.silenceSamples = 0
        this.preRoll = []
        this.preRollSamples = 0
      }
      return { level, speaking: this.inSpeech }
    }

    this.segment.push(chunk)
    this.segmentSamples += chunk.length
    if (level < endRms) {
      this.silenceSamples += chunk.length
    } else {
      this.silenceSamples = 0
      this.speechSamples += chunk.length
    }
    if (
      this.silenceSamples >= this.opts.endSilenceMs * ms ||
      this.segmentSamples >= this.opts.maxSegmentMs * ms
    ) {
      this.finish()
    }
    return { level, speaking: this.inSpeech }
  }

  /** End of input: emit whatever speech is still open. */
  flush() {
    if (this.inSpeech) this.finish()
  }

  /** Drop everything (e.g. while the app itself is speaking). */
  reset() {
    this.inSpeech = false
    this.segment = []
    this.segmentSamples = 0
    this.preRoll = []
    this.preRollSamples = 0
    this.aboveSamples = 0
  }

  private finish() {
    const enough = this.speechSamples >= this.opts.minSpeechMs * this.samplesPerMs
    const pcm = enough ? concat(this.segment, this.segmentSamples) : null
    this.reset()
    if (pcm) this.onSegment(pcm)
  }

  private addPreRoll(chunk: Float32Array) {
    this.preRoll.push(chunk)
    this.preRollSamples += chunk.length
    const max = this.opts.preRollMs * this.samplesPerMs
    while (this.preRoll.length > 1 && this.preRollSamples - this.preRoll[0].length >= max) {
      this.preRollSamples -= this.preRoll.shift()!.length
    }
  }
}

function concat(chunks: Float32Array[], total: number): Float32Array {
  const out = new Float32Array(total)
  let offset = 0
  for (const c of chunks) {
    out.set(c, offset)
    offset += c.length
  }
  return out
}
