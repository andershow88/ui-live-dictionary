import type { AnyPattern } from '@/registry/types'
import { getCategory } from '@/registry/categories'
import { DIFFICULTIES, ENVIRONMENTS, MOTION_TYPES, PATTERN_TYPES, PLATFORMS, TRIGGERS } from '@/registry/taxonomy'

/**
 * Local, dependency-free search (spec §12). Matches names, aliases, original names, keywords,
 * techniques, CSS properties, JS APIs and descriptions with prefix matching, light stemming,
 * synonym expansion and typo tolerance (Damerau–Levenshtein). Deterministic and fast enough to
 * run on every keystroke for hundreds of entries.
 */

export type SearchField =
  | 'name'
  | 'alias'
  | 'originalName'
  | 'keyword'
  | 'tag'
  | 'technique'
  | 'css'
  | 'api'
  | 'category'
  | 'classification'
  | 'description'

const FIELD_WEIGHTS: Record<SearchField, number> = {
  name: 10,
  alias: 8,
  originalName: 8,
  keyword: 7,
  tag: 5,
  technique: 4.5,
  css: 4.5,
  api: 4,
  category: 3,
  classification: 2.5,
  description: 1.6,
}

export const FIELD_LABELS: Record<SearchField, string> = {
  name: 'Name',
  alias: 'Alias',
  originalName: 'Original name',
  keyword: 'Keyword',
  tag: 'Tag',
  technique: 'Technique',
  css: 'CSS property',
  api: 'JavaScript API',
  category: 'Category',
  classification: 'Classification',
  description: 'Description',
}

/** Words that carry no meaning for matching natural-language queries. */
const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'into', 'onto', 'by', 'at', 'from',
  'how', 'do', 'does', 'i', 'my', 'me', 'make', 'when', 'that', 'this', 'is', 'are', 'it', 'its', 'as', 'be',
  'effect', 'ui', 'something', 'thing', 'which', 'what', 'where', 'some',
])

/**
 * Synonym groups for natural-language queries. Every word in a group expands to the others
 * (with a reduced score), so "button follows mouse" also matches "pointer" and "cursor".
 */
const SYNONYM_GROUPS: string[][] = [
  ['mouse', 'pointer', 'cursor'],
  ['follow', 'follows', 'track', 'tracks', 'attract', 'attracts', 'magnetic', 'chase'],
  ['number', 'numbers', 'digit', 'digits', 'counter', 'count', 'numeric', 'odometer'],
  ['roll', 'rolling', 'rolls', 'spin', 'odometer', 'ticker'],
  ['delete', 'remove', 'removal', 'dismiss', 'trash'],
  ['collapse', 'collapses', 'shrink', 'close'],
  ['circle', 'circular', 'radial', 'round'],
  ['dark', 'theme', 'night'],
  ['light', 'glow', 'spotlight', 'highlight', 'shine'],
  ['expand', 'expands', 'expandable', 'expansion', 'grow', 'open', 'morph', 'zoom'],
  ['card', 'tile', 'item'],
  ['page', 'detail', 'details', 'view', 'screen'],
  ['loading', 'load', 'loader', 'skeleton', 'placeholder', 'shimmer', 'spinner', 'progress'],
  ['decode', 'decrypt', 'scramble', 'glitch', 'hacker', 'shuffle'],
  ['text', 'type', 'typography', 'letters', 'characters', 'words'],
  ['wipe', 'reveal', 'mask', 'clip', 'unveil'],
  ['pill', 'indicator', 'tab', 'tabs', 'segmented', 'underline'],
  ['glide', 'slide', 'slides', 'sliding', 'move'],
  ['tap', 'click', 'press', 'select'],
  ['toast', 'toasts', 'notification', 'notifications', 'snackbar', 'alert'],
  ['menu', 'dropdown', 'popover', 'popup'],
  ['search', 'find', 'filter', 'lookup'],
  ['drag', 'dragging', 'grab', 'reorder', 'lift'],
  ['swipe', 'swiping', 'flick', 'gesture'],
  ['scroll', 'scrolling', 'scrolled'],
  ['hover', 'mouseover', 'rollover'],
  ['tilt', 'lean', 'rotate', 'perspective', '3d'],
  ['like', 'heart', 'favorite', 'favourite', 'love'],
  ['check', 'checkmark', 'tick', 'success', 'done', 'complete'],
  ['hold', 'long', 'press'],
  ['bounce', 'bouncy', 'elastic', 'spring', 'rubber', 'springy'],
  ['carousel', 'slider', 'gallery', 'coverflow'],
  ['avatar', 'avatars', 'facepile', 'people', 'users'],
  ['sticky', 'fixed', 'pinned', 'header', 'navbar'],
  ['top', 'up', 'back'],
  ['icon', 'icons', 'glyph'],
  ['fade', 'crossfade', 'dissolve', 'opacity'],
  ['blur', 'blurred', 'frosted'],
  ['button', 'cta', 'control'],
  ['switch', 'toggle'],
  ['confirm', 'confirmation', 'acknowledge'],
  ['pulse', 'ping', 'ripple', 'beat'],
  ['law', 'principle', 'rule'],
  ['time', 'latency', 'delay', 'response', 'speed', 'fast', 'slow'],
  ['choice', 'choices', 'options', 'decision'],
  ['target', 'size', 'distance'],
]

const SYNONYMS = new Map<string, Set<string>>()
for (const group of SYNONYM_GROUPS) {
  for (const word of group) {
    const set = SYNONYMS.get(word) ?? new Set<string>()
    for (const other of group) if (other !== word) set.add(other)
    SYNONYMS.set(word, set)
  }
}

/** Lower-case, strip diacritics and apostrophes, turn punctuation into spaces. */
export function normalize(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[–—]/g, ' ')
    .replace(/[^a-z0-9₀-₉×.+#]+/g, ' ')
    .replace(/(^|\s)\.+|\.+(\s|$)/g, ' ')
    .trim()
}

export function tokenize(text: string): string[] {
  const normalized = normalize(text)
  return normalized ? normalized.split(/\s+/) : []
}

/** Very light English stemmer: enough to equate "rolling"/"roll", "follows"/"follow", "removal"/"remove". */
export function stem(word: string): string {
  if (word.length <= 3) return word
  for (const [suffix, replacement] of [
    ['ations', 'ate'],
    ['ation', 'ate'],
    ['ings', ''],
    ['ing', ''],
    ['ies', 'y'],
    ['ers', ''],
    ['er', ''],
    ['ed', ''],
    ['al', ''],
    ['es', ''],
    ['s', ''],
  ] as const) {
    if (word.endsWith(suffix) && word.length - suffix.length >= 3) {
      let base = word.slice(0, word.length - suffix.length) + replacement
      // "rolling" → "roll", "dragging" → "drag", "removal" → "remov"
      if (/([b-df-hj-np-tv-z])\1$/.test(base) && !base.endsWith('ll') && !base.endsWith('ss')) base = base.slice(0, -1)
      return base.replace(/e$/, '')
    }
  }
  return word.replace(/e$/, '')
}

/** Optimal string alignment distance with an early exit above `max`. */
export function editDistance(a: string, b: string, max = 2): number {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > max) return max + 1
  const rows = a.length + 1
  const cols = b.length + 1
  let prevPrev = new Array<number>(cols).fill(0)
  let prev = Array.from({ length: cols }, (_, j) => j)
  for (let i = 1; i < rows; i++) {
    const current = new Array<number>(cols)
    current[0] = i
    let rowMin = current[0]
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let value = Math.min(prev[j] + 1, current[j - 1] + 1, prev[j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) value = Math.min(value, prevPrev[j - 2] + 1)
      current[j] = value
      if (value < rowMin) rowMin = value
    }
    if (rowMin > max) return max + 1
    prevPrev = prev
    prev = current
  }
  return prev[cols - 1]
}

function typoBudget(length: number) {
  if (length < 4) return 0
  if (length < 8) return 1
  return 2
}

/** How well a query token matches a single text token (0–1). */
export function matchToken(query: string, token: string): number {
  if (token === query) return 1
  if (token.startsWith(query)) return query.length >= 2 ? 0.86 - Math.min(0.2, (token.length - query.length) * 0.015) : 0.5
  const qs = stem(query)
  const ts = stem(token)
  if (qs === ts && qs.length >= 3) return 0.9
  if (query.length >= 4 && token.includes(query)) return 0.62
  const budget = typoBudget(query.length)
  if (budget > 0) {
    const distance = editDistance(query, token, budget)
    if (distance <= budget) return distance === 1 ? 0.7 : 0.56
    // Typo in a prefix, e.g. "magn" vs "magnetic" handled above; "magentic" vs "magnetic" here.
    if (token.length > query.length + 1) {
      const prefixDistance = editDistance(query, token.slice(0, query.length), budget)
      if (prefixDistance <= budget && query.length >= 5) return 0.6
    }
  }
  return 0
}

interface IndexedField {
  field: SearchField
  text: string
  normalized: string
  tokens: string[]
}

export interface IndexedDocument<T> {
  item: T
  id: string
  fields: IndexedField[]
}

export interface SearchMatch<T> {
  item: T
  id: string
  score: number
  /** The strongest-matching field and its text, used to explain why a result matched. */
  matchedField: SearchField
  matchedText: string
}

export function indexDocument<T>(item: T, id: string, entries: Array<[SearchField, string | string[]]>): IndexedDocument<T> {
  const fields: IndexedField[] = []
  for (const [field, value] of entries) {
    for (const text of Array.isArray(value) ? value : [value]) {
      if (!text) continue
      const normalized = normalize(text)
      fields.push({ field, text, normalized, tokens: normalized.split(/\s+/).filter(Boolean) })
      // "clip-path" should also be found as "clippath".
      if (/[-/.]/.test(text) && field !== 'description') {
        const compact = normalize(text.replace(/[-/.]/g, ''))
        if (compact !== normalized) fields.push({ field, text, normalized: compact, tokens: compact.split(/\s+/) })
      }
    }
  }
  return { item, id, fields }
}

export function indexPattern(pattern: AnyPattern): IndexedDocument<AnyPattern> {
  const c = pattern.classification
  return indexDocument(pattern, pattern.slug, [
    ['name', pattern.name],
    ['alias', pattern.aliases],
    ['originalName', pattern.originalName],
    ['keyword', pattern.searchKeywords],
    ['tag', pattern.tags],
    ['technique', pattern.techniques],
    ['css', pattern.cssProperties],
    ['api', pattern.jsApis],
    ['category', pattern.categories.map((id) => getCategory(id)?.label ?? id)],
    [
      'classification',
      [
        pattern.interactionLabel,
        DIFFICULTIES[pattern.difficulty],
        ...c.types.map((t) => PATTERN_TYPES[t]),
        ...c.triggers.map((t) => TRIGGERS[t]),
        ...c.motion.map((t) => MOTION_TYPES[t]),
        ...c.platforms.map((t) => PLATFORMS[t]),
        ...c.environments.map((t) => ENVIRONMENTS[t]),
      ],
    ],
    ['description', [pattern.shortDescription, pattern.description, pattern.trigger]],
  ])
}

interface QueryToken {
  text: string
  variants: Array<{ text: string; factor: number }>
}

function prepareQuery(query: string): { tokens: QueryToken[]; normalized: string; compact: string } {
  const normalized = normalize(query)
  const raw = normalized.split(/\s+/).filter(Boolean)
  const meaningful = raw.filter((token) => !STOPWORDS.has(token))
  const tokens = (meaningful.length ? meaningful : raw).map((text) => {
    const variants = [{ text, factor: 1 }]
    const synonyms = SYNONYMS.get(text) ?? SYNONYMS.get(stem(text))
    if (synonyms) for (const synonym of synonyms) variants.push({ text: synonym, factor: 0.72 })
    return { text, variants }
  })
  return { tokens, normalized, compact: normalized.replace(/\s+/g, '') }
}

function scoreDocument<T>(doc: IndexedDocument<T>, prepared: ReturnType<typeof prepareQuery>) {
  const { tokens, normalized } = prepared
  let total = 0
  let matchedTokens = 0
  let best: { field: SearchField; text: string; score: number } | null = null

  for (const token of tokens) {
    let tokenBest = 0
    let tokenField: IndexedField | null = null
    for (const field of doc.fields) {
      const weight = FIELD_WEIGHTS[field.field]
      for (const variant of token.variants) {
        if (variant.factor < 1 && variant.text.length < 3) continue
        for (const word of field.tokens) {
          const quality = matchToken(variant.text, word) * variant.factor
          if (quality <= 0) continue
          const value = quality * weight
          if (value > tokenBest) {
            tokenBest = value
            tokenField = field
          }
        }
      }
    }
    if (tokenBest > 0) {
      matchedTokens++
      total += tokenBest
      if (tokenField && (!best || tokenBest > best.score)) best = { field: tokenField.field, text: tokenField.text, score: tokenBest }
    }
  }

  if (!tokens.length || matchedTokens === 0) return null
  const coverage = matchedTokens / tokens.length
  // Natural-language queries may include a word that matches nothing; require most of them.
  if (tokens.length <= 2 ? coverage < 1 : coverage < 0.6) return null

  // Phrase bonus: the whole query appears in a name, alias, original name or keyword.
  let phraseBonus = 0
  if (normalized.length >= 3) {
    for (const field of doc.fields) {
      if (field.field === 'description') {
        if (normalized.length >= 6 && field.normalized.includes(normalized)) phraseBonus = Math.max(phraseBonus, 4)
        continue
      }
      const weight = FIELD_WEIGHTS[field.field]
      if (field.normalized === normalized || field.normalized.replace(/\s+/g, '') === prepared.compact) {
        phraseBonus = Math.max(phraseBonus, weight * 2.2)
        if (!best || weight * 3 > best.score) best = { field: field.field, text: field.text, score: weight * 3 }
      } else if (field.normalized.includes(normalized)) {
        phraseBonus = Math.max(phraseBonus, weight * (field.normalized.startsWith(normalized) ? 1.4 : 1.1))
      }
    }
  }

  const score = (total / tokens.length) * (0.6 + 0.4 * coverage) + phraseBonus
  return { score, best }
}

export function searchIndex<T>(index: IndexedDocument<T>[], query: string, options: { limit?: number; minScore?: number } = {}): SearchMatch<T>[] {
  const prepared = prepareQuery(query)
  if (!prepared.tokens.length) return []
  const results: SearchMatch<T>[] = []
  for (const doc of index) {
    const scored = scoreDocument(doc, prepared)
    if (!scored || scored.score < (options.minScore ?? 2.2)) continue
    results.push({
      item: doc.item,
      id: doc.id,
      score: scored.score,
      matchedField: scored.best?.field ?? 'name',
      matchedText: scored.best?.text ?? '',
    })
  }
  results.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
  return options.limit ? results.slice(0, options.limit) : results
}

let patternIndexCache: { source: readonly AnyPattern[]; index: IndexedDocument<AnyPattern>[] } | null = null

export function searchPatterns(patterns: readonly AnyPattern[], query: string, options?: { limit?: number }) {
  if (!patternIndexCache || patternIndexCache.source !== patterns) {
    patternIndexCache = { source: patterns, index: patterns.map(indexPattern) }
  }
  return searchIndex(patternIndexCache.index, query, options)
}

/**
 * Splits `text` into segments, marking words that match the query (prefix, stem or typo), so
 * result lists can highlight why an entry matched.
 */
export function highlightSegments(text: string, query: string): Array<{ text: string; match: boolean }> {
  const prepared = prepareQuery(query)
  if (!prepared.tokens.length || !text) return [{ text, match: false }]
  const segments: Array<{ text: string; match: boolean }> = []
  const wordPattern = /[\p{L}\p{N}'’]+/gu
  let last = 0
  for (const found of text.matchAll(wordPattern)) {
    const word = found[0]
    const start = found.index ?? 0
    const normalizedWord = normalize(word)
    if (!normalizedWord) continue
    let matchLength = 0
    for (const token of prepared.tokens) {
      const quality = matchToken(token.text, normalizedWord)
      if (quality >= 0.55) {
        // Highlight the matched prefix for prefix matches, the whole word otherwise.
        matchLength = normalizedWord.startsWith(token.text) && token.text.length < normalizedWord.length ? Math.min(word.length, token.text.length) : word.length
        break
      }
    }
    if (!matchLength) continue
    if (start > last) segments.push({ text: text.slice(last, start), match: false })
    segments.push({ text: text.slice(start, start + matchLength), match: true })
    last = start + matchLength
  }
  if (last < text.length) segments.push({ text: text.slice(last), match: false })
  return segments.length ? segments : [{ text, match: false }]
}
