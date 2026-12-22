import type { AnyPattern } from '@/registry/types'
import { getCategory } from '@/registry/categories'
import { DIFFICULTIES, ENVIRONMENTS, MOTION_TYPES, PATTERN_TYPES, PLATFORMS, TRIGGERS } from '@/registry/taxonomy'
import { patternFor, sourcePattern } from '@/registry/localize'
import { bundleOf } from '@/i18n/core'
import { msg, translatorFor, type Language } from '@/i18n'

/**
 * Local, dependency-free search (spec §12). Matches names, aliases, original names, keywords,
 * techniques, CSS properties, JS APIs and descriptions with prefix matching, light stemming,
 * synonym expansion and typo tolerance (Damerau–Levenshtein). Deterministic and fast enough to
 * run on every keystroke for hundreds of entries.
 *
 * The index depends on the language. English indexes the English texts. German indexes the German texts of
 * a pattern plus its English name, aliases, tags and search keywords (so "Datumsbereich" and "date range"
 * both find the Date Range Picker), shows category and taxonomy labels in German and treats the spellings of
 * umlauts and ß as equal (see `normalize`).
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

/** English; translated where shown: `t(FIELD_LABELS[field])`. */
export const FIELD_LABELS: Record<SearchField, string> = {
  name: msg('Name'),
  alias: msg('Alias'),
  originalName: msg('Original name'),
  keyword: msg('Keyword'),
  tag: msg('Tag'),
  technique: msg('Technique'),
  css: msg('CSS property'),
  api: msg('JavaScript API'),
  category: msg('Category'),
  classification: msg('Classification'),
  description: msg('Description'),
}

/** Words that carry no meaning for matching natural-language queries. */
const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with', 'into', 'onto', 'by', 'at', 'from',
  'how', 'do', 'does', 'i', 'my', 'me', 'make', 'when', 'that', 'this', 'is', 'are', 'it', 'its', 'as', 'be',
  'effect', 'ui', 'something', 'thing', 'which', 'what', 'where', 'some',
])

/** German queries may mix in English words, so German ignores the English stopwords as well. */
const GERMAN_STOPWORDS = [
  'der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines', 'und', 'oder',
  'mit', 'für', 'von', 'vom', 'zu', 'zum', 'zur', 'im', 'ins', 'am', 'auf', 'aus', 'bei', 'beim', 'nach', 'über',
  'wie', 'was', 'wo', 'wenn', 'ich', 'mein', 'meine', 'mache', 'machen', 'ist', 'sind', 'es', 'sich', 'etwas',
  'effekt', 'welche', 'welcher', 'welches',
]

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

/**
 * Lower-case, strip diacritics and apostrophes, turn punctuation into spaces. German also treats the two
 * spellings of umlauts and ß as equal: ä/ae/a → a, ö/oe/o → o, ü/ue/u → u, ß → ss, so "Größe", "groesse" and
 * "grosse" all become "grosse". The index and the query are normalised the same way.
 */
export function normalize(text: string, language: Language = 'en'): string {
  let lower = text.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()
  if (language === 'de') lower = lower.replace(/ß/g, 'ss').replace(/([aou])e/g, '$1')
  return lower
    .replace(/['’`]/g, '')
    .replace(/[–—]/g, ' ')
    .replace(/[^a-z0-9₀-₉×.+#]+/g, ' ')
    .replace(/(^|\s)\.+|\.+(\s|$)/g, ' ')
    .trim()
}

export function tokenize(text: string, language: Language = 'en'): string[] {
  const normalized = normalize(text, language)
  return normalized ? normalized.split(/\s+/) : []
}

interface QueryWords {
  stopwords: ReadonlySet<string>
  synonyms: ReadonlyMap<string, ReadonlySet<string>>
}

const ENGLISH_WORDS: QueryWords = { stopwords: STOPWORDS, synonyms: SYNONYMS }
let germanWords: QueryWords | null = null

/** Stopwords and synonyms in the normalised spelling of the language (German folds "does" to "dos"). */
function queryWords(language: Language): QueryWords {
  if (language === 'en') return ENGLISH_WORDS
  if (!germanWords) {
    const fold = (word: string) => normalize(word, language)
    const synonyms = new Map<string, Set<string>>()
    for (const [word, others] of SYNONYMS) synonyms.set(fold(word), new Set([...others].map(fold)))
    germanWords = { stopwords: new Set([...STOPWORDS, ...GERMAN_STOPWORDS].map(fold)), synonyms }
  }
  return germanWords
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

/* Three reusable rows for editDistance: it runs for many word pairs per keystroke. */
let rowA = new Int32Array(64)
let rowB = new Int32Array(64)
let rowC = new Int32Array(64)

/** Optimal string alignment distance with an early exit above `max`. */
export function editDistance(a: string, b: string, max = 2): number {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > max) return max + 1
  const rows = a.length + 1
  const cols = b.length + 1
  if (rowA.length < cols) {
    rowA = new Int32Array(cols * 2)
    rowB = new Int32Array(cols * 2)
    rowC = new Int32Array(cols * 2)
  }
  let prevPrev = rowA
  let prev = rowB
  let current = rowC
  for (let j = 0; j < cols; j++) {
    prevPrev[j] = 0
    prev[j] = j
  }
  for (let i = 1; i < rows; i++) {
    current[0] = i
    let rowMin = i
    const ai = a.charCodeAt(i - 1)
    const aPrevious = i > 1 ? a.charCodeAt(i - 2) : -1
    for (let j = 1; j < cols; j++) {
      const bj = b.charCodeAt(j - 1)
      const cost = ai === bj ? 0 : 1
      let value = Math.min(prev[j]! + 1, current[j - 1]! + 1, prev[j - 1]! + cost)
      if (i > 1 && j > 1 && ai === b.charCodeAt(j - 2) && aPrevious === bj) value = Math.min(value, prevPrev[j - 2]! + 1)
      current[j] = value
      if (value < rowMin) rowMin = value
    }
    if (rowMin > max) return max + 1
    const recycled = prevPrev
    prevPrev = prev
    prev = current
    current = recycled
  }
  return prev[cols - 1]!
}

function typoBudget(length: number) {
  if (length < 4) return 0
  if (length < 8) return 1
  return 2
}

/** How well a query token matches a single text token (0–1). */
export function matchToken(query: string, token: string): number {
  return matchStemmed(query, undefined, token, undefined)
}

/** matchToken with the stems computed beforehand where they are known. */
function matchStemmed(query: string, queryStem: string | undefined, token: string, tokenStem: string | undefined): number {
  if (token === query) return 1
  if (token.startsWith(query)) return query.length >= 2 ? 0.86 - Math.min(0.2, (token.length - query.length) * 0.015) : 0.5
  const qs = queryStem ?? stem(query)
  const ts = tokenStem ?? stem(token)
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
  /** `normalized` without spaces, for whole-phrase matches such as "clip path" → "clippath". */
  compact: string
  tokens: string[]
  /** The distinct tokens as vocabulary ids (scoring takes the best word of a field, so repeats add nothing). */
  ids: Int32Array
}

/*
 * Every distinct indexed word once, with its stem. A query scores each word at most once per query
 * variant, however many fields and documents contain it.
 */
const vocabularyIds = new Map<string, number>()
const vocabularyWords: string[] = []
const vocabularyStems: string[] = []

function wordId(word: string): number {
  let id = vocabularyIds.get(word)
  if (id === undefined) {
    id = vocabularyWords.length
    vocabularyIds.set(word, id)
    vocabularyWords.push(word)
    vocabularyStems.push(stem(word))
  }
  return id
}

function indexedField(field: SearchField, text: string, normalized: string): IndexedField {
  const tokens = normalized.split(/\s+/).filter(Boolean)
  return { field, text, normalized, compact: normalized.replace(/\s+/g, ''), tokens, ids: Int32Array.from(new Set(tokens), wordId) }
}

export interface IndexedDocument<T> {
  item: T
  id: string
  fields: IndexedField[]
  /** The language the fields were normalised for: queries against this document are normalised the same way. */
  language: Language
}

export interface SearchMatch<T> {
  item: T
  id: string
  score: number
  /** The strongest-matching field and its text, used to explain why a result matched. */
  matchedField: SearchField
  matchedText: string
}

export function indexDocument<T>(item: T, id: string, entries: Array<[SearchField, string | readonly string[]]>, language: Language = 'en'): IndexedDocument<T> {
  const fields: IndexedField[] = []
  for (const [field, value] of entries) {
    for (const text of typeof value === 'string' ? [value] : value) {
      if (!text) continue
      const normalized = normalize(text, language)
      fields.push(indexedField(field, text, normalized))
      // "clip-path" should also be found as "clippath".
      if (/[-/.]/.test(text) && field !== 'description') {
        const compact = normalize(text.replace(/[-/.]/g, ''), language)
        if (compact !== normalized) fields.push(indexedField(field, text, compact))
      }
    }
  }
  return { item, id, fields, language }
}

const unique = (values: readonly string[]) => [...new Set(values)]

/**
 * The search document of a pattern in `language`; `pattern` carries the texts of that language (see
 * `patternFor`). Other languages than English also index the English name, aliases, tags and search keywords.
 */
export function indexPattern(pattern: AnyPattern, language: Language = 'en'): IndexedDocument<AnyPattern> {
  const c = pattern.classification
  const t = translatorFor(language)
  const english = language === 'en' ? undefined : sourcePattern(pattern)
  const withEnglish = (own: readonly string[], source: readonly string[] | undefined) => (source ? unique([...own, ...source]) : own)
  return indexDocument(
    pattern,
    pattern.slug,
    [
      ['name', pattern.name],
      ['alias', english ? unique([...pattern.aliases, english.name, ...english.aliases]).filter((alias) => alias !== pattern.name) : pattern.aliases],
      ['originalName', pattern.originalName ?? []],
      ['keyword', withEnglish(pattern.searchKeywords, english?.searchKeywords)],
      ['tag', withEnglish(pattern.tags, english?.tags)],
      ['technique', pattern.techniques],
      ['css', pattern.cssProperties],
      ['api', pattern.jsApis],
      ['category', pattern.categories.map((id) => t(getCategory(id)?.label ?? id))],
      [
        'classification',
        [
          pattern.interactionLabel,
          t(DIFFICULTIES[pattern.difficulty]),
          ...c.types.map((type) => t(PATTERN_TYPES[type])),
          ...c.triggers.map((trigger) => t(TRIGGERS[trigger])),
          ...c.motion.map((motion) => t(MOTION_TYPES[motion])),
          ...c.platforms.map((platform) => t(PLATFORMS[platform])),
          ...c.environments.map((environment) => t(ENVIRONMENTS[environment])),
        ],
      ],
      ['description', [pattern.shortDescription, pattern.description, pattern.trigger]],
    ],
    language,
  )
}

interface QueryToken {
  text: string
  variants: Array<{ text: string; stem: string; factor: number }>
}

interface PreparedQuery {
  tokens: QueryToken[]
  normalized: string
  compact: string
  /** matchToken results of this query per variant, indexed by vocabulary id (NaN = not computed yet). */
  memo: Map<string, Float64Array>
}

/** Nobody searches for more than this; a page of text that was pasted into the field would keep the window busy for seconds. */
const QUERY_LENGTH = 200

function prepareQuery(query: string, language: Language = 'en'): PreparedQuery {
  const { stopwords, synonyms: synonymMap } = queryWords(language)
  const normalized = normalize(query.slice(0, QUERY_LENGTH), language)
  const raw = normalized.split(/\s+/).filter(Boolean)
  const meaningful = raw.filter((token) => !stopwords.has(token))
  const tokens = (meaningful.length ? meaningful : raw).map((text) => {
    const variants = [{ text, stem: stem(text), factor: 1 }]
    const synonyms = synonymMap.get(text) ?? synonymMap.get(stem(text))
    if (synonyms) for (const synonym of synonyms) variants.push({ text: synonym, stem: stem(synonym), factor: 0.72 })
    return { text, variants }
  })
  return { tokens, normalized, compact: normalized.replace(/\s+/g, ''), memo: new Map() }
}

function memoFor(prepared: PreparedQuery, variant: string) {
  let memo = prepared.memo.get(variant)
  if (!memo || memo.length < vocabularyWords.length) prepared.memo.set(variant, (memo = new Float64Array(vocabularyWords.length).fill(Number.NaN)))
  return memo
}

function scoreDocument<T>(doc: IndexedDocument<T>, prepared: PreparedQuery) {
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
        const memo = memoFor(prepared, variant.text)
        for (const id of field.ids) {
          let match = memo[id]!
          if (match !== match) memo[id] = match = matchStemmed(variant.text, variant.stem, vocabularyWords[id]!, vocabularyStems[id])
          const quality = match * variant.factor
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
      if (field.normalized === normalized || field.compact === prepared.compact) {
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

/** The query is normalised like the documents (`options.language`, otherwise the language they were indexed in). */
export function searchIndex<T>(index: IndexedDocument<T>[], query: string, options: { limit?: number; minScore?: number; language?: Language } = {}): SearchMatch<T>[] {
  const prepared = prepareQuery(query, options.language ?? index[0]?.language ?? 'en')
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

/** The language of a list of patterns: that of its translated entries (`patternsFor`), English for `PATTERNS`. */
function languageOf(patterns: readonly AnyPattern[]): Language {
  for (const pattern of patterns) if (pattern.language && pattern.language !== 'en') return pattern.language
  return 'en'
}

/** A pattern with its texts in `language` (a translated copy is used as it is). */
function inLanguage(pattern: AnyPattern, language: Language): AnyPattern {
  if (language === 'en') return sourcePattern(pattern)
  return pattern.language === language ? pattern : (patternFor(pattern.slug, language) ?? pattern)
}

interface PatternIndex {
  /** The translations the index was built from: a language that loads later needs a new index. */
  bundle: unknown
  index: IndexedDocument<AnyPattern>[]
}

/** Per list of patterns and language; lists are stable (`PATTERNS`, `patternsFor`), so this is built once each. */
const patternIndexes = new WeakMap<readonly AnyPattern[], Map<Language, PatternIndex>>()

/**
 * Searches `patterns` in `options.language` — by default the language the patterns are in, so `PATTERNS`
 * searches English and `usePatterns()` the application language. The matches carry the patterns in the search
 * language: English patterns searched in German come back with their German texts.
 */
export function searchPatterns(patterns: readonly AnyPattern[], query: string, options: { limit?: number; language?: Language } = {}) {
  const language = options.language ?? languageOf(patterns)
  const bundle = language === 'en' ? undefined : bundleOf(language)
  let byLanguage = patternIndexes.get(patterns)
  if (!byLanguage) patternIndexes.set(patterns, (byLanguage = new Map()))
  let cached = byLanguage.get(language)
  if (!cached || cached.bundle !== bundle) {
    cached = { bundle, index: patterns.map((pattern) => indexPattern(inLanguage(pattern, language), language)) }
    byLanguage.set(language, cached)
  }
  return searchIndex(cached.index, query, { limit: options.limit, language })
}

/**
 * Splits `text` into segments, marking words that match the query (prefix, stem or typo), so
 * result lists can highlight why an entry matched.
 */
export function highlightSegments(text: string, query: string, language: Language = 'en'): Array<{ text: string; match: boolean }> {
  const prepared = prepareQuery(query, language)
  if (!prepared.tokens.length || !text) return [{ text, match: false }]
  const segments: Array<{ text: string; match: boolean }> = []
  const wordPattern = /[\p{L}\p{N}'’]+/gu
  let last = 0
  for (const found of text.matchAll(wordPattern)) {
    const word = found[0]
    const start = found.index ?? 0
    const normalizedWord = normalize(word, language)
    if (!normalizedWord) continue
    let matchLength = 0
    for (const token of prepared.tokens) {
      const quality = matchToken(token.text, normalizedWord)
      if (quality >= 0.55) {
        // Highlight the matched prefix for prefix matches, the whole word otherwise.
        matchLength =
          normalizedWord.startsWith(token.text) && token.text.length < normalizedWord.length ? shownPrefixLength(word, token.text.length, language) : word.length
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

/**
 * How many characters of the shown `word` make up its first `length` normalised characters. German spelling
 * folds change the length ("Größe" → "grosse"), so "gross" marks "Größ", not "Größe".
 */
function shownPrefixLength(word: string, length: number, language: Language): number {
  if (language === 'en') return Math.min(word.length, length)
  for (let end = 1; end < word.length; end++) {
    if (normalize(word.slice(0, end), language).length >= length) return end
  }
  return word.length
}
