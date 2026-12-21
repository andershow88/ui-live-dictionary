/**
 * Find on this page: the pure part. Collects the matches of a query below a root element as live `Range`s.
 *
 * What is searched is what a person can read:
 * - Text is folded with `toLowerCase()` (no locale: "İ" and "ß" behave the same everywhere). A fold can change a
 *   string's length, so every folded code unit keeps the position of the character it came from and a match is
 *   mapped back through that table. Letters are not stripped of accents: "ä" finds "ä", not "a".
 * - Runs of whitespace (source line breaks, indentation, non-breaking spaces) count as one space.
 * - A match may span inline elements (`Tool<b>tip</b>`) and never a block boundary (an element whose computed
 *   `display` is not `inline`, and `<br>`): the end of one paragraph and the start of the next are not one text.
 * - Not searched: script, style and similar, form controls, `[hidden]`, the content of a closed `<details>`, and
 *   what is not seen (see `Visibility`). `aria-hidden` alone does not exclude text: sighted people see it.
 * - Not searched either (`[data-find-ignore]`): the find bar, and what the shell shows for a moment only: a
 *   tooltip (it comes and goes with the pointer, also over the bar's own buttons) and a notice. A match there
 *   would change the count while nothing on the page changed, and be gone before anybody could step to it.
 *
 * Documented limits: the value of an input or a text area is not a text node and is not searched, nor is the
 * selected option of a closed select; a text typed in a canvas or an image is no text. Text is not normalised
 * (a letter with a combining mark does not match the same letter written as one character).
 */

/** The most matches collected; the bar says that there are more. */
export const MAX_MATCHES = 1000
/** A match whose rectangle is smaller than this (in pixels) in either direction is not seen. */
export const MIN_VISIBLE_SIZE = 2

/**
 * Attribute that keeps a subtree out of the search: the find bar, tooltips (src/components/ui/tooltip.tsx) and
 * notices (src/app/layout/AppShell.tsx).
 */
export const IGNORE_ATTRIBUTE = 'data-find-ignore'

/**
 * What needs a layout engine, so a test can replace it (jsdom has no layout and no `checkVisibility`).
 * Each function answers for one element or range; the walk applies them from the root down.
 */
export interface Visibility {
  /** The element and everything below it is not shown (display none, a 1px clipped box, `sr-only`…). */
  removed: (element: Element) => boolean
  /** The text directly inside the element is not shown (`visibility: hidden`). */
  textHidden: (element: Element) => boolean
  /** The match has no rectangle a person could see. */
  rangeHidden: (range: Range) => boolean
  /** The element starts a new text: block level, flex item, table cell, `<br>`. */
  breaks: (element: Element) => boolean
}

const SKIPPED_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'HEAD', 'TITLE', 'TEXTAREA', 'SELECT', 'OPTION', 'CANVAS', 'IFRAME', 'OBJECT', 'EMBED', 'AUDIO', 'VIDEO'])
const INLINE_DISPLAYS = new Set(['inline', 'contents', 'ruby', 'ruby-text', 'ruby-base'])

/** The browser's answer. Falls back to "shown" where the engine cannot say (no layout). */
export const domVisibility: Visibility = {
  removed(element) {
    const style = getComputedStyle(element)
    if (style.display === 'none') return true
    if (element.classList.contains('sr-only')) return true
    if (style.contentVisibility === 'hidden') return true
    // A box of a pixel that clips what is in it (the visually hidden text of a screen reader label).
    if (style.overflow !== 'visible' || style.overflowX !== 'visible' || style.overflowY !== 'visible') {
      const box = element.getBoundingClientRect()
      if (element.getClientRects().length > 0 && (box.width < MIN_VISIBLE_SIZE || box.height < MIN_VISIBLE_SIZE)) return true
    }
    return false
  },
  textHidden(element) {
    const { visibility } = getComputedStyle(element)
    return visibility === 'hidden' || visibility === 'collapse'
  },
  rangeHidden(range) {
    if (typeof range.getBoundingClientRect !== 'function') return false
    const box = range.getBoundingClientRect()
    return box.width < MIN_VISIBLE_SIZE || box.height < MIN_VISIBLE_SIZE
  },
  breaks(element) {
    if (element.tagName === 'BR') return true
    return !INLINE_DISPLAYS.has(getComputedStyle(element).display)
  },
}

export interface FindOptions {
  /** Stop after this many matches (default `MAX_MATCHES`). */
  limit?: number
  visibility?: Visibility
}

export interface FindResult {
  ranges: Range[]
  /** There are more matches than `limit`; `ranges` holds the first `limit`. */
  capped: boolean
}

/** One character of a text run: where it came from, in the node it was read from. */
interface Source {
  node: Text
  start: number
  end: number
}

/** The folded form of a string: whitespace collapsed to one space, letters lower-cased, one entry per code unit. */
function fold(text: string, sources?: Source[], node?: Text, previousIsSpace = false) {
  let out = ''
  let lastSpace = previousIsSpace
  let index = 0
  for (const char of text) {
    const next = index + char.length
    if (/^\s$/u.test(char)) {
      if (!lastSpace) {
        out += ' '
        if (sources && node) sources.push({ node, start: index, end: next })
      }
      lastSpace = true
    } else {
      const folded = char.toLowerCase()
      out += folded
      if (sources && node) for (let i = 0; i < folded.length; i++) sources.push({ node, start: index, end: next })
      lastSpace = false
    }
    index = next
  }
  return out
}

/** Whether the query has something to look for (an empty or all-white query matches nothing). */
export function foldQuery(query: string) {
  const folded = fold(query)
  return folded.trim() === '' ? '' : folded
}

/** The matches of `query` below `root`, in document order. */
export function findMatches(root: Element, query: string, options: FindOptions = {}): FindResult {
  const needle = foldQuery(query)
  const result: FindResult = { ranges: [], capped: false }
  if (!needle) return result
  const limit = options.limit ?? MAX_MATCHES
  const visibility = options.visibility ?? domVisibility
  const doc = root.ownerDocument

  let text = ''
  let sources: Source[] = []
  let done = false

  /** Searches the text collected so far, then starts a new one. */
  const flush = () => {
    if (!done && text.length >= needle.length) {
      let at = text.indexOf(needle)
      while (at !== -1) {
        const first = sources[at]
        const last = sources[at + needle.length - 1]
        const range = doc.createRange()
        range.setStart(first.node, first.start)
        range.setEnd(last.node, last.end)
        if (!visibility.rangeHidden(range)) {
          if (result.ranges.length >= limit) {
            result.capped = true
            done = true
            break
          }
          result.ranges.push(range)
        }
        at = text.indexOf(needle, at + needle.length)
      }
    }
    text = ''
    sources = []
  }

  const addText = (node: Text) => {
    if (!node.data) return
    // Whitespace at the start of a text is not shown, and neither is a second space in a row.
    const previousIsSpace = text === '' || text.endsWith(' ')
    text += fold(node.data, sources, node, previousIsSpace)
  }

  const visit = (element: Element) => {
    if (done) return
    if (SKIPPED_TAGS.has(element.tagName) || element.hasAttribute(IGNORE_ATTRIBUTE) || element.hasAttribute('hidden')) return
    // Not `svg title`/`desc`: they are not drawn. (`HEAD`/`TITLE` above cover the document's own.)
    if (element.namespaceURI === 'http://www.w3.org/2000/svg' && (element.localName === 'title' || element.localName === 'desc')) return
    if (visibility.removed(element)) return
    const breaks = element.parentElement !== null && visibility.breaks(element)
    if (breaks) flush()
    const closed = element.tagName === 'DETAILS' && !element.hasAttribute('open')
    const textHidden = visibility.textHidden(element)
    let summarySeen = false
    for (let child = element.firstChild; child && !done; child = child.nextSibling) {
      if (child.nodeType === 3) {
        if (closed) continue
        if (textHidden) flush()
        else addText(child as Text)
      } else if (child.nodeType === 1) {
        const childElement = child as Element
        if (closed) {
          // The first summary is what a closed details shows.
          if (summarySeen || childElement.tagName !== 'SUMMARY') continue
          summarySeen = true
        }
        visit(childElement)
      }
    }
    if (breaks) flush()
  }

  visit(root)
  flush()
  return result
}

/** The one-line, at most 200 characters selection to pre-fill the field with, or ''. */
export function selectionQuery(selection: Selection | null) {
  if (!selection || selection.isCollapsed) return ''
  const line = selection.toString().split(/\r?\n/).find((part) => part.trim() !== '') ?? ''
  return line.trim().slice(0, 200)
}

/** Whether two ranges start at the same place (used to keep the current match across a refresh). */
export function sameStart(a: Range, b: Range) {
  return a.startContainer === b.startContainer && a.startOffset === b.startOffset
}

/**
 * Whether two results are the same matches in the same places. A range is live: when the text it lies in is
 * replaced it collapses, so the end is compared as well as the start.
 */
export function sameResult(a: FindResult, b: FindResult) {
  if (a.capped !== b.capped || a.ranges.length !== b.ranges.length) return false
  return a.ranges.every((range, i) => {
    const other = b.ranges[i]
    return sameStart(range, other) && range.endContainer === other.endContainer && range.endOffset === other.endOffset
  })
}
