import type { TextScrambleConfig } from './index'

export const CHARSETS: Record<TextScrambleConfig['charset'], string> = {
  letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
  symbols: '!<>-_\\/[]{}=+*^?#%&@~',
  binary: '01',
  hex: '0123456789ABCDEF',
  blocks: '█▓▒░▌▐▀▄',
}

/** 32-bit integer hash of three integers (deterministic, no state). */
export function hash3(a: number, b: number, c: number) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35) ^ Math.imul(c + 0x165667b1, 0x27d4eb2f)
  h ^= h >>> 15
  h = Math.imul(h, 0x2c1b3c6d)
  h ^= h >>> 12
  h = Math.imul(h, 0x297a2d39)
  h ^= h >>> 15
  return h >>> 0
}

const isSpace = (c: string) => c === ' ' || c === '\n'

/** Order in which characters settle (0 = first). Spaces take no part in the order. */
export function revealRanks(text: string, direction: TextScrambleConfig['direction'], seed: number): number[] {
  const chars = [...text] // by code point, like scrambleFrame: a character outside the basic plane is one position
  const indices = chars.map((_, i) => i).filter((i) => !isSpace(chars[i]))
  const n = indices.length
  const order = new Map<number, number>()
  if (direction === 'left-to-right') indices.forEach((index, rank) => order.set(index, rank))
  else if (direction === 'right-to-left') indices.forEach((index, rank) => order.set(index, n - 1 - rank))
  else if (direction === 'center-out') {
    const mid = (n - 1) / 2
    ;[...indices.keys()]
      .sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b)
      .forEach((position, rank) => order.set(indices[position], rank))
  } else {
    ;[...indices.keys()]
      .sort((a, b) => hash3(seed, a, 1) - hash3(seed, b, 1))
      .forEach((position, rank) => order.set(indices[position], rank))
  }
  return [...text].map((_, i) => order.get(i) ?? 0)
}

export function totalDuration(text: string, config: Pick<TextScrambleConfig, 'duration' | 'stagger'>) {
  const n = [...text].filter((c) => !isSpace(c)).length
  return config.duration + Math.max(0, n - 1) * config.stagger
}

export interface ScrambledChar {
  char: string
  resolved: boolean
}

/** Pure function of (text, time, configuration): the characters to show at `time` ms. */
export function scrambleFrame(text: string, time: number, config: TextScrambleConfig): ScrambledChar[] {
  const ranks = revealRanks(text, config.direction, config.seed)
  const set = CHARSETS[config.charset]
  const frame = Math.floor(Math.max(0, time) / Math.max(1, config.cycle))
  return [...text].map((char, i) => {
    if (isSpace(char)) return { char, resolved: true }
    const settleAt = ranks[i] * config.stagger + config.duration
    if (time >= settleAt) return { char, resolved: true }
    return { char: set[hash3(config.seed, i, frame) % set.length], resolved: false }
  })
}
