import type { CSSProperties } from 'react'

export type RevealType = 'horizontal' | 'vertical' | 'circular' | 'diagonal' | 'text'
export type RevealDirection = 'forward' | 'reverse'
export type RevealEdge = 'hard' | 'soft'

const FEATHER = 18 // percent of the gradient length, soft edges only

const pct = (n: number) => `${n.toFixed(2)}%`

/**
 * The clip-path (hard edge) or mask-image (soft edge) that shows `progress` (0–1, already eased)
 * of an element. Pure function — also used to generate the documentation code.
 */
export function revealStyle(type: Exclude<RevealType, 'text'>, direction: RevealDirection, edge: RevealEdge, progress: number): CSSProperties {
  const e = Math.max(0, Math.min(1, progress))
  const reverse = direction === 'reverse'
  if (e >= 1) return {}
  if (edge === 'hard') {
    switch (type) {
      case 'horizontal':
        return { clipPath: reverse ? `inset(0 0 0 ${pct((1 - e) * 100)})` : `inset(0 ${pct((1 - e) * 100)} 0 0)` }
      case 'vertical':
        return { clipPath: reverse ? `inset(${pct((1 - e) * 100)} 0 0 0)` : `inset(0 0 ${pct((1 - e) * 100)} 0)` }
      case 'circular':
        return { clipPath: reverse ? `circle(${pct(e * 142)} at 0% 0%)` : `circle(${pct(e * 72)} at 50% 50%)` }
      case 'diagonal': {
        const s = e * 200
        return {
          clipPath: reverse
            ? `polygon(100% 100%, ${pct(100 - s)} 100%, 100% ${pct(100 - s)})`
            : `polygon(0% 0%, ${pct(s)} 0%, 0% ${pct(s)})`,
        }
      }
    }
  }
  // Soft edge: a gradient mask whose transition band moves across the element.
  const pos = e * (100 + FEATHER)
  const band = `#000 ${pct(pos - FEATHER)}, transparent ${pct(pos)}`
  let image: string
  switch (type) {
    case 'horizontal':
      image = `linear-gradient(${reverse ? 'to left' : 'to right'}, ${band})`
      break
    case 'vertical':
      image = `linear-gradient(${reverse ? 'to top' : 'to bottom'}, ${band})`
      break
    case 'circular':
      image = `radial-gradient(circle farthest-corner at ${reverse ? '0% 0%' : '50% 50%'}, ${band})`
      break
    case 'diagonal':
      image = `linear-gradient(${reverse ? '315deg' : '135deg'}, ${band})`
      break
  }
  return { maskImage: image, WebkitMaskImage: image }
}

/** Number of text lines revealed one after another in the Text type. */
export const LINE_COUNT = 3

export function totalDuration(type: RevealType, duration: number, lineStagger: number) {
  return type === 'text' ? duration + (LINE_COUNT - 1) * lineStagger : duration
}
