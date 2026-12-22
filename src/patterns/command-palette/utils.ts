export type FuzzyResult = { score: number; indices: number[] }

const WORD_START = /[\s\-_/.()]/

/**
 * Subsequence match: every character of `query` must appear in `text` in order (case-insensitive,
 * whitespace in the query is ignored). An exact substring wins over a scattered match. The score rewards
 * contiguous runs, matches at the start of a word and early matches; `indices` are the matched positions
 * in `text`, used to highlight them. Returns null when the query does not match.
 */
export function fuzzyMatch(query: string, text: string): FuzzyResult | null {
  const q = query.toLowerCase().replace(/\s+/g, '')
  if (!q) return { score: 0, indices: [] }
  const t = text.toLowerCase()

  const exact = t.indexOf(q)
  if (exact !== -1) {
    const boundary = exact === 0 || WORD_START.test(t[exact - 1])
    return { score: 100 + q.length * 6 + (boundary ? 20 : 0) - exact * 0.5, indices: Array.from({ length: q.length }, (_, i) => exact + i) }
  }

  // Prefer a word start, but only when the rest of the query still matches after it (backtracking, each dead end is visited once).
  const dead = new Set<number>()
  const pick = (index: number, from: number): number[] | null => {
    if (index === q.length) return []
    const key = index * (t.length + 1) + from
    if (dead.has(key)) return null
    const candidates: number[] = []
    for (let i = from; i < t.length; i++) if (t[i] === q[index]) candidates.push(i)
    const wordStart = candidates.find((i) => i === 0 || WORD_START.test(t[i - 1]))
    const order = [wordStart, candidates[0], ...candidates].filter((value, at, all): value is number => value !== undefined && all.indexOf(value) === at)
    for (const i of order) {
      const rest = pick(index + 1, i + 1)
      if (rest) return [i, ...rest]
    }
    dead.add(key)
    return null
  }
  const indices = pick(0, 0)
  if (!indices) return null
  let score = 0
  let previous = -2
  for (const found of indices) {
    let gain = 1
    if (found === previous + 1) gain += 5
    if (found === 0 || WORD_START.test(t[found - 1])) gain += 4
    score += gain - Math.min(found * 0.04, 1.5)
    previous = found
  }
  return { score: score - t.length * 0.02, indices }
}

/** Splits `text` into alternating plain / matched segments for highlighting. */
export function highlightSegments(text: string, indices: number[]): Array<{ text: string; match: boolean }> {
  if (indices.length === 0) return [{ text, match: false }]
  const matched = new Set(indices)
  const segments: Array<{ text: string; match: boolean }> = []
  for (let i = 0; i < text.length; i++) {
    const match = matched.has(i)
    const last = segments[segments.length - 1]
    if (last && last.match === match) last.text += text[i]
    else segments.push({ text: text[i], match })
  }
  return segments
}
