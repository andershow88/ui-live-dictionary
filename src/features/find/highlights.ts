/** The CSS Custom Highlight API registry, behind two functions so a test can stub it. */

export const MATCH_HIGHLIGHT = 'uld-find'
export const CURRENT_HIGHLIGHT = 'uld-find-current'

function registry(): HighlightRegistry | null {
  if (typeof CSS === 'undefined' || !CSS.highlights || typeof Highlight === 'undefined') return null
  return CSS.highlights
}

/** True where the page can colour ranges (the find bar then works; elsewhere it only counts and scrolls). */
export function highlightsSupported() {
  return registry() !== null
}

/** Highlights every range, and the current one on top of it. */
export function setHighlights(ranges: readonly Range[], current: Range | null) {
  const highlights = registry()
  if (!highlights) return
  if (ranges.length === 0) {
    highlights.delete(MATCH_HIGHLIGHT)
    highlights.delete(CURRENT_HIGHLIGHT)
    return
  }
  highlights.set(MATCH_HIGHLIGHT, new Highlight(...ranges))
  if (current) {
    const top = new Highlight(current)
    top.priority = 1
    highlights.set(CURRENT_HIGHLIGHT, top)
  } else highlights.delete(CURRENT_HIGHLIGHT)
}

export function clearHighlights() {
  const highlights = registry()
  highlights?.delete(MATCH_HIGHLIGHT)
  highlights?.delete(CURRENT_HIGHLIGHT)
}
