import { SHOP_FISH, type DecorKind, type FishKind } from './okuyanus'

/**
 * Where purchased fish and decorations go in the aquarium.
 *
 * The 6 starter fish and 4 starter props never move. Purchases are placed in
 * purchase order, in real pixels of the tank as drawn, each the same size as
 * the starter of its kind:
 * - every spot that keeps a comfortable gap to everything already there is a
 *   candidate, and one is picked by a fixed pseudo-random rule, so items
 *   spread over the whole tank instead of piling up in the emptiest corner;
 * - same inputs give the same spots, so a new purchase never moves old ones;
 * - when no spot keeps even the minimum gap, the item does not fit: the shop
 *   shows "Akvaryum Dolu" and does not sell it.
 */

/** Matches .aqua-tank-floor height in okuyanus.css. */
const FLOOR_HEIGHT = 78
/** fishDrift animation moves a fish up to 12px right and 8px up. */
const DRIFT_X = 12
const DRIFT_Y = 8
/** Keep clear of the glass and the bright surface band. */
const EDGE = 16
const SURFACE_BAND = 0.08
/** Fish stay above the tallest decoration (coral, ~65px + 10px offset). */
const FLOOR_CLEARANCE = 88
const STEP = 6

/** Smallest allowed gap; below this the tank counts as full. */
const FISH_MIN_GAP = 12
/** Spots at least this far from everything are all good candidates. */
const FISH_GOOD_GAP = 18
const DECOR_MIN_GAP = 10
const DECOR_GOOD_GAP = 18
/** Same offset from the sand bottom as the starter props (.tank-prop). */
const DECOR_BOTTOM = 10

/** SVG height / width of each fish drawing (from its viewBox). */
const FISH_ASPECT: Record<FishKind, number> = {
  clownfish: 80 / 120,
  bluetang: 80 / 120,
  puffer: 80 / 120,
  betta: 80 / 120,
  manta: 84 / 130,
  seahorse: 100 / 90,
}

/** Width in px of each decoration, same as the starter props in okuyanus.css. */
const DECOR_WIDTH: Record<DecorKind, number> = {
  coral: 78,
  clam: 72,
  starfish: 48,
  chest: 82,
}

/** A purchased fish is drawn at the size of the starter fish of its kind. */
export function fishSize(kind: FishKind): number {
  return SHOP_FISH.find((f) => f.id === kind)?.tankPos.size ?? 90
}

export function decorWidth(kind: DecorKind): number {
  return DECOR_WIDTH[kind]
}

/* Last measured tank size, so the shop can tell whether an item still fits.
 * The default is the tank on a 1366x800 screen. */
let tankSize = { w: 786, h: 420 }

export function rememberTankSize(w: number, h: number) {
  if (w > 0 && h > 0) tankSize = { w, h }
}

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** Area a fish sweeps while drifting. */
function sweep(x: number, y: number, w: number, h: number): Rect {
  return { x, y: y - DRIFT_Y, w: w + DRIFT_X, h: h + DRIFT_Y }
}

/** Free space between two rectangles (negative when they overlap). */
function gap(a: Rect, b: Rect): number {
  return Math.max(b.x - (a.x + a.w), a.x - (b.x + b.w), b.y - (a.y + a.h), a.y - (b.y + b.h))
}

/** Fixed pseudo-random pick in [0, n), different for each purchase index. */
function pick(index: number, n: number): number {
  const v = Math.sin((index + 1) * 12.9898) * 43758.5453
  return Math.floor((v - Math.floor(v)) * n)
}

export interface FishSpot {
  left: number
  top: number
  floatDelay: number
}

/** Pixel spots (top-left) for purchased fish, in purchase order; null = no room. */
export function placePurchasedFish(
  kinds: FishKind[],
  width: number,
  height: number,
): (FishSpot | null)[] {
  const occupied: Rect[] = SHOP_FISH.map((fish) =>
    sweep(
      (fish.tankPos.left / 100) * width,
      (fish.tankPos.top / 100) * height,
      fish.tankPos.size,
      fish.tankPos.size * FISH_ASPECT[fish.id],
    ),
  )

  return kinds.map((kind, i) => {
    const w = fishSize(kind)
    const h = w * FISH_ASPECT[kind]
    const minY = Math.max(EDGE + DRIFT_Y, height * SURFACE_BAND)
    const maxY = height - FLOOR_CLEARANCE - h
    const maxX = width - EDGE - DRIFT_X - w

    const good: { x: number; y: number }[] = []
    let best = { x: 0, y: 0, score: -Infinity }
    for (let y = minY; y <= maxY; y += STEP) {
      for (let x = EDGE; x <= maxX; x += STEP) {
        const r = sweep(x, y, w, h)
        let score = Infinity
        for (const o of occupied) score = Math.min(score, gap(r, o))
        if (score >= FISH_GOOD_GAP) good.push({ x, y })
        if (score > best.score) best = { x, y, score }
      }
    }

    if (best.score < FISH_MIN_GAP) return null
    const spot = good.length > 0 ? good[pick(i, good.length)] : best
    occupied.push(sweep(spot.x, spot.y, w, h))
    return { left: spot.x, top: spot.y, floatDelay: (i * 0.7) % 3 }
  })
}

export interface DecorSpot {
  left: number
  bottom: number
}

/** Pixel spots on the sand strip for purchased decorations; null = no room. */
export function placePurchasedDecor(kinds: DecorKind[], width: number): (DecorSpot | null)[] {
  // Starter props: left edge and width in px (see .tank-prop-* in okuyanus.css).
  const occupied: { x: number; w: number }[] = [
    { x: width * 0.05, w: DECOR_WIDTH.coral },
    { x: width * 0.24, w: DECOR_WIDTH.clam },
    { x: width * 0.68 - DECOR_WIDTH.starfish, w: DECOR_WIDTH.starfish },
    { x: width * 0.88 - DECOR_WIDTH.chest, w: DECOR_WIDTH.chest },
  ]

  return kinds.map((kind, i) => {
    const w = DECOR_WIDTH[kind]
    const good: number[] = []
    let best = { x: 0, score: -Infinity }
    for (let x = EDGE; x <= width - EDGE - w; x += 2) {
      let score = Infinity
      for (const o of occupied) score = Math.min(score, Math.max(o.x - (x + w), x - (o.x + o.w)))
      if (score >= DECOR_GOOD_GAP) good.push(x)
      if (score > best.score) best = { x, score }
    }

    if (best.score < DECOR_MIN_GAP) return null
    const x = good.length > 0 ? good[pick(i, good.length)] : best.x
    occupied.push({ x, w })
    return { left: x, bottom: Math.min(DECOR_BOTTOM, FLOOR_HEIGHT - w) }
  })
}

/** Would one more fish of this kind still fit next to the ones already bought? */
export function canAddFish(owned: FishKind[], kind: FishKind): boolean {
  return placePurchasedFish([...owned, kind], tankSize.w, tankSize.h).at(-1) != null
}

/** Would one more decoration of this kind still fit on the sand? */
export function canAddDecor(owned: DecorKind[], kind: DecorKind): boolean {
  return placePurchasedDecor([...owned, kind], tankSize.w).at(-1) != null
}
