import { loadDocs } from '@/components/preview/demo-module'
import { searchPatterns } from '@/features/search/search'
import { bundleOf } from '@/i18n/core'
import { getLanguage } from '@/i18n/language'
import { ownValue } from '@/lib/storage'
import { CATEGORY_IDS, getCategory } from '@/registry/categories'
import { patternsFor } from '@/registry/localize'
import { PATTERNS, getPattern } from '@/registry/patterns'
import { checkDuplicate, slugOf } from './duplicates'
import { DEFAULT_WEB_SEARCH_MAX, LIMITS, SLUG_PATTERN, WEB_SEARCH_TOOL, WEB_SEARCH_TYPE } from './protocol'
import type { Activity, ApiBlock, Part, Proposal } from './types'

/**
 * The tools the model can call and what the application does for each. They run in the browser, against the
 * same registry, search and documentation the rest of the application uses.
 *
 * The definitions are sent with every request of a conversation and must not change during it (see
 * history.ts), so a conversation keeps the list it started with.
 */
const text = (description: string, extra: Record<string, unknown> = {}) => ({ type: 'string', description, ...extra })
const list = (description: string, extra: Record<string, unknown> = {}) => ({ type: 'array', items: { type: 'string' }, description, ...extra })

const CLIENT_TOOLS = [
  {
    name: 'search_library',
    description:
      'Search the pattern library of UI Live Dictionary by words. Returns the best matches with slug, name, other names, category and a one-line summary, and any open request to add a pattern with a similar name. The search matches words (names, other names, descriptions, tags, phrases people use) and tolerates typos, but it does not understand meaning: pass the different names and synonyms the thing could be filed under. Use it to verify before you say that the library has or does not have something.',
    input_schema: {
      type: 'object',
      properties: {
        queries: list('One to six search phrases: the name you would give the pattern, alternative names and synonyms.', { minItems: 1, maxItems: 6 }),
        limit: { type: 'integer', description: 'How many patterns to return at most, 1 to 15. Default 8.' },
      },
      required: ['queries'],
    },
  },
  {
    name: 'get_pattern',
    description:
      "Read one library pattern in full: what it is and how it works, when to use it and when not, behaviour, accessibility and performance notes, parameters, related patterns, references, and the library's own implementation prompt. Call it before you describe a library pattern in detail, compare patterns or write a prompt based on one, instead of relying on the one-line summary.",
    input_schema: { type: 'object', properties: { slug: text('The slug of the pattern, as in the catalogue or in search results.') }, required: ['slug'] },
  },
  {
    name: 'show_patterns',
    description:
      'Show library patterns to the user as live, playable cards inside the conversation; a card opens the pattern. Use it whenever you point the user to patterns the library has: the answer to "do we have this?", suggestions for an idea, the candidates of a comparison. Choose the relevant ones (at most six per call) and say in your text why each fits. Only slugs of the library work.',
    input_schema: { type: 'object', properties: { slugs: list('Slugs of the patterns to show, most relevant first.', { minItems: 1, maxItems: 6 }) }, required: ['slugs'] },
  },
  {
    name: 'propose_pattern',
    description:
      'Propose a pattern the library does not have, so that the user can decide to add it. Call it only after you searched the library and the user wants the pattern added (or asks for a proposal). The application checks the proposal against every pattern and every open request by slug and by all names in English and German: an exact duplicate is rejected and you get the existing entry back; otherwise the user sees the proposal next to the closest existing patterns on a card that only they can confirm. Confirming saves a request with a build prompt for Claude Code; it does not create the pattern, so never tell the user that the pattern was added.',
    input_schema: {
      type: 'object',
      properties: {
        name: text('The name in English, in title case. Use the established term if there is one.'),
        name_status: { type: 'string', enum: ['established', 'descriptive'], description: 'established: the name is a term in common use for this pattern. descriptive: there is no established term and you chose a descriptive name.' },
        slug: text('Lower-case words joined by hyphens, derived from the name.'),
        category: { type: 'string', enum: CATEGORY_IDS, description: 'The category it belongs to.' },
        summary: text('One sentence of at most 160 characters: what it is.'),
        description: text('Two to five sentences: what it is, how it behaves and why it is used.'),
        behaviour: list('The observable behaviour as short statements, in the order a demonstration would show them.', { minItems: 2, maxItems: 10 }),
        use_cases: list('Typical places where it is used.', { minItems: 1, maxItems: 6 }),
        aliases: list('Other names people use for it. May be empty.', { maxItems: 8 }),
        closest: list('Slugs of the library patterns that are closest to it. May be empty.', { maxItems: 5 }),
        difference: text('How it differs from the closest library patterns, in one or two sentences: why it is not a duplicate.'),
      },
      required: ['name', 'name_status', 'slug', 'category', 'summary', 'description', 'behaviour', 'use_cases', 'aliases', 'closest', 'difference'],
    },
  },
  {
    name: 'deliver_prompt',
    description:
      'Hand the user a finished prompt for Claude Code (or another coding assistant) as a card with a copy button. Use it when the user asks for a prompt to implement what you worked out together. Write the whole prompt yourself: self-contained (the coding assistant sees nothing of this conversation), concrete about behaviour, states, keyboard use, accessibility, reduced motion and how to check the result, and following the instructions the user gave for it. For a library pattern, start from the implementation prompt that get_pattern returns and adapt it to the user\'s application. The card shows the prompt; do not repeat it in your text.',
    input_schema: {
      type: 'object',
      properties: {
        title: text('A short title for the card, in the language of the prompt.'),
        language: { type: 'string', enum: ['en', 'de'], description: 'The language the prompt is written in: the one the user asked for, otherwise the application language.' },
        prompt: text('The complete prompt as plain text or Markdown.'),
        patterns: list('Slugs of the library patterns the prompt is based on. May be empty.', { maxItems: 8 }),
      },
      required: ['title', 'language', 'prompt'],
    },
  },
] as const

export type ToolName = (typeof CLIENT_TOOLS)[number]['name']

/**
 * Web search as this application uses it: the model calls the search itself (`allowed_callers: ['direct']`).
 * Left to its default, this version of the tool can only be called from code that the model runs on Anthropic's
 * servers, and a tool like that cannot be offered with a `tool_addition` message: the API rejects the request.
 */
export function webSearchTool(webSearchMax: number = DEFAULT_WEB_SEARCH_MAX) {
  const uses = Math.min(LIMITS.webSearchMaxUses, Math.max(1, Math.round(webSearchMax) || DEFAULT_WEB_SEARCH_MAX))
  return { type: WEB_SEARCH_TYPE, name: WEB_SEARCH_TOOL, max_uses: uses, allowed_callers: ['direct'] }
}

/**
 * `eager_input_streaming`: tool input arrives while it is written instead of after it was buffered. The API
 * then no longer validates it, so `runTool` checks every input itself before acting on it.
 * Web search is declared but not offered (`defer_loading`); history.ts switches it per message.
 * `webSearchMax` is the most searches per request; like the whole list it stays as it was when the conversation began.
 */
export function buildTools(webSearchMax: number = DEFAULT_WEB_SEARCH_MAX): unknown[] {
  return [...CLIENT_TOOLS.map((tool) => ({ ...tool, eager_input_streaming: true })), { ...webSearchTool(webSearchMax), defer_loading: true }]
}

/* ———————————————————— Input validation ———————————————————— */

class InvalidInput extends Error {}

type Input = Record<string, unknown>

function field(input: Input, key: string, max: number, required = true): string {
  const value = input[key]
  if (value === undefined && !required) return ''
  if (typeof value !== 'string' || !value.trim()) throw new InvalidInput(`"${key}" must be a non-empty string.`)
  if (value.length > max) throw new InvalidInput(`"${key}" is longer than ${max} characters.`)
  return value.trim()
}

function fields(input: Input, key: string, { min = 0, max, each = 300 }: { min?: number; max: number; each?: number }): string[] {
  const value = input[key]
  if (value === undefined && min === 0) return []
  if (!Array.isArray(value) || value.some((entry) => typeof entry !== 'string')) throw new InvalidInput(`"${key}" must be a list of strings.`)
  const entries = (value as string[]).map((entry) => entry.trim()).filter(Boolean)
  if (entries.length < min || entries.length > max) throw new InvalidInput(`"${key}" needs ${min} to ${max} entries.`)
  if (entries.some((entry) => entry.length > each)) throw new InvalidInput(`An entry of "${key}" is longer than ${each} characters.`)
  return [...new Set(entries)]
}

function choice<T extends string>(input: Input, key: string, allowed: readonly T[]): T {
  const value = input[key]
  if (typeof value !== 'string' || !(allowed as readonly string[]).includes(value)) throw new InvalidInput(`"${key}" must be one of: ${allowed.join(', ')}.`)
  return value as T
}

/* ———————————————————— Execution ———————————————————— */

export interface ToolCall {
  id: string
  name: string
  input: unknown
}

export interface ToolContext {
  /** Requests that are already noted (from the server), for the duplicate check and the search. */
  requests: () => Promise<Array<{ slug: string; name: string }>>
}

export interface ToolOutcome {
  /** The `tool_result` block for the model. */
  result: ApiBlock
  ok: boolean
  activity: Activity
  /** What the thread shows for this call besides the activity line. */
  parts: Part[]
}

const reply = (call: ToolCall, value: unknown, isError = false): ApiBlock => ({
  type: 'tool_result',
  tool_use_id: call.id,
  content: typeof value === 'string' ? value : JSON.stringify(value),
  ...(isError ? { is_error: true } : {}),
})

const categoryLabel = (id: string) => getCategory(id)?.label ?? id

/** English, plus the application language when that is German: a German speaker's words find German texts. */
function search(queries: string[], limit: number) {
  const hits = new Map<string, { score: number; matched: Set<string> }>()
  const german = getLanguage() === 'de' && !!bundleOf('de')
  for (const query of queries) {
    const found = [...searchPatterns(PATTERNS, query, { limit, language: 'en' }), ...(german ? searchPatterns(patternsFor('de'), query, { limit, language: 'de' }) : [])]
    for (const match of found) {
      const entry = hits.get(match.item.slug) ?? { score: 0, matched: new Set<string>() }
      entry.score = Math.max(entry.score, match.score)
      entry.matched.add(query)
      hits.set(match.item.slug, entry)
    }
  }
  return [...hits.entries()].sort((a, b) => b[1].matched.size - a[1].matched.size || b[1].score - a[1].score || a[0].localeCompare(b[0])).slice(0, limit)
}

async function searchLibrary(call: ToolCall, input: Input, context: ToolContext): Promise<ToolOutcome> {
  const queries = fields(input, 'queries', { min: 1, max: 6, each: 120 })
  const limit = typeof input.limit === 'number' && Number.isInteger(input.limit) ? Math.min(15, Math.max(1, input.limit)) : 8
  const found = search(queries, limit)
  const words = queries.flatMap((query) => query.toLowerCase().split(/\s+/)).filter((word) => word.length > 2)
  const requests = (await context.requests().catch(() => [])).filter((request) => words.some((word) => request.name.toLowerCase().includes(word)))
  const results = found.map(([slug, hit]) => {
    const pattern = getPattern(slug)!
    const germanName = bundleOf('de')?.patterns[slug]?.name
    return {
      slug,
      name: pattern.name,
      ...(germanName && germanName !== pattern.name ? { german_name: germanName } : {}),
      also_known_as: pattern.aliases.slice(0, 4),
      category: categoryLabel(pattern.categories[0]),
      summary: pattern.shortDescription,
      matched_queries: [...hit.matched],
    }
  })
  return {
    result: reply(call, {
      results,
      ...(requests.length ? { open_requests: requests.map(({ slug, name }) => ({ slug, name })) } : {}),
      library_size: PATTERNS.length,
      ...(results.length ? {} : { note: 'No pattern matched these words. That alone does not prove the library lacks the concept: compare with the catalogue before you conclude.' }),
    }),
    ok: true,
    activity: { tool: 'search_library', queries, found: results.length },
    parts: [],
  }
}

async function readPattern(call: ToolCall, input: Input): Promise<ToolOutcome> {
  const slug = field(input, 'slug', 80)
  const pattern = getPattern(slug)
  if (!pattern) {
    return { result: reply(call, { error: `The library has no pattern with the slug "${slug}". Use a slug from the catalogue or from search_library.` }, true), ok: false, activity: { tool: 'get_pattern', slug, name: null }, parts: [] }
  }
  const docs = await loadDocs(pattern)
  const { documentation } = docs
  // What the application shows when it speaks German: somebody who asks what can be set is told the names on their
  // screen, next to the English ones the documentation uses. The texts themselves stay English, the source.
  const german = getLanguage() === 'de' ? ownValue(bundleOf('de')?.patterns ?? {}, pattern.slug) : undefined
  const details = {
    slug: pattern.slug,
    name: pattern.name,
    ...(german?.name && german.name !== pattern.name ? { german_name: german.name } : {}),
    also_known_as: pattern.aliases,
    name_status: pattern.nameStatus,
    summary: pattern.shortDescription,
    description: pattern.description,
    categories: pattern.categories.map(categoryLabel),
    tags: pattern.tags,
    trigger: pattern.trigger,
    difficulty: pattern.difficulty,
    classification: pattern.classification,
    techniques: pattern.techniques,
    css_properties: pattern.cssProperties,
    js_apis: pattern.jsApis,
    parameters: pattern.parameters.map((parameter) => {
      const label = german?.parameters[parameter.key]?.label
      return {
        key: parameter.key,
        label: parameter.label,
        ...(label && label !== parameter.label ? { german_label: label } : {}),
        type: parameter.type,
        default: pattern.defaults[parameter.key],
        ...(parameter.description ? { description: parameter.description } : {}),
      }
    }),
    presets: pattern.presets.map((preset) => preset.name),
    ...(german ? { german_presets: pattern.presets.map((preset) => german.presets[preset.id]?.name ?? preset.name) } : {}),
    demonstration: { manual: pattern.supports.manual, comparison: pattern.supports.comparison, step_through: pattern.supports.stepThrough, reduced_motion_alternative: pattern.supports.reducedMotionAlternative },
    related: pattern.relatedPatterns.map((related) => ({ slug: related.slug, name: getPattern(related.slug)?.name ?? related.slug, reason: related.reason })),
    documentation: {
      overview: documentation.overview,
      technical: documentation.technical,
      best_practices: documentation.bestPractices,
      use_cases: documentation.useCases,
      ...(documentation.interpretationNote ? { interpretation_note: documentation.interpretationNote } : {}),
      references: documentation.references,
    },
    implementation_prompt: docs.prompt(pattern.defaults),
  }
  return { result: reply(call, details), ok: true, activity: { tool: 'get_pattern', slug, name: pattern.name }, parts: [] }
}

function showPatterns(call: ToolCall, input: Input): ToolOutcome {
  const slugs = fields(input, 'slugs', { min: 1, max: 6, each: 80 })
  const shown = slugs.filter((slug) => getPattern(slug))
  const unknown = slugs.filter((slug) => !getPattern(slug))
  const activity: Activity = { tool: 'show_patterns', shown: shown.length, unknown }
  if (!shown.length) {
    return { result: reply(call, { error: 'None of these slugs is in the library, so nothing was shown.', unknown }, true), ok: false, activity, parts: [] }
  }
  return {
    result: reply(call, { shown: shown.map((slug) => ({ slug, name: getPattern(slug)!.name })), ...(unknown.length ? { unknown_slugs_not_shown: unknown } : {}) }),
    ok: true,
    activity,
    parts: [{ type: 'patterns', id: call.id, slugs: shown }],
  }
}

async function proposePattern(call: ToolCall, input: Input, context: ToolContext): Promise<ToolOutcome> {
  const name = field(input, 'name', 80)
  if (/[\r\n]/.test(name)) throw new InvalidInput('"name" must be one line.')
  const derived = slugOf(name)
  const given = typeof input.slug === 'string' ? input.slug.trim() : ''
  const slug = SLUG_PATTERN.test(given) && given.length <= 64 ? given : derived
  if (!SLUG_PATTERN.test(slug)) throw new InvalidInput('"slug" must be lower-case words joined by hyphens.')
  const proposal: Proposal = {
    name,
    nameStatus: choice(input, 'name_status', ['established', 'descriptive'] as const),
    slug,
    category: choice(input, 'category', CATEGORY_IDS),
    summary: field(input, 'summary', 200),
    description: field(input, 'description', 1600),
    behaviour: fields(input, 'behaviour', { min: 2, max: 10 }),
    useCases: fields(input, 'use_cases', { min: 1, max: 6 }),
    aliases: fields(input, 'aliases', { max: 8, each: 80 }).filter((alias) => alias.toLowerCase() !== name.toLowerCase()),
    closest: fields(input, 'closest', { max: 5, each: 80 }).filter((entry) => getPattern(entry)),
    difference: field(input, 'difference', 800),
  }
  // The list of open requests is part of the check: without it a duplicate request could slip through.
  const requests = await context.requests()
  const check = checkDuplicate(proposal, requests)
  const describe = (entry: string) => ({ slug: entry, name: getPattern(entry)?.name ?? entry, summary: getPattern(entry)?.shortDescription })
  if (check.exact) {
    const existing = check.exact
    return {
      result: reply(call, {
        status: 'duplicate',
        message:
          existing.kind === 'pattern'
            ? `Not proposed: the library already has this as "${existing.name}" (${existing.slug}). Tell the user and show it with show_patterns. If you mean something different, explain the difference to the user first and choose a name that does not collide.`
            : `Not proposed: "${existing.name}" (${existing.slug}) is already noted as a request to add. Tell the user.`,
        existing: existing.kind === 'pattern' ? describe(existing.slug) : { slug: existing.slug, name: existing.name },
      }),
      ok: true,
      activity: { tool: 'propose_pattern', name, outcome: 'duplicate' },
      parts: [{ type: 'proposal', id: call.id, proposal, check, state: 'duplicate' }],
    }
  }
  return {
    result: reply(call, {
      status: 'awaiting_user_decision',
      message: 'The proposal is now shown to the user on a card, next to the closest existing patterns. Only the user can confirm it there. Nothing has been added. Do not repeat the proposal in your text; say briefly what happens when they confirm.',
      ...(check.similar.length ? { closest_existing_patterns_shown_for_comparison: check.similar.map(describe) } : {}),
      ...(check.requested.length ? { similar_open_requests: check.requested } : {}),
    }),
    ok: true,
    activity: { tool: 'propose_pattern', name, outcome: 'shown' },
    parts: [{ type: 'proposal', id: call.id, proposal, check, state: 'open' }],
  }
}

function deliverPrompt(call: ToolCall, input: Input): ToolOutcome {
  const title = field(input, 'title', 120)
  const prompt = field(input, 'prompt', 60_000)
  const language = choice(input, 'language', ['en', 'de'] as const)
  const patterns = fields(input, 'patterns', { max: 8, each: 80 }).filter((slug) => getPattern(slug))
  return {
    result: reply(call, { delivered: true, message: 'The prompt is shown to the user on a card with a copy button.' }),
    ok: true,
    activity: { tool: 'deliver_prompt', title },
    parts: [{ type: 'prompt', id: call.id, title, language, prompt, patterns }],
  }
}

/**
 * Runs one tool call. Never throws: a problem becomes an error result the model can react to. Invalid input is
 * returned to the model as it arrived, so it can correct the call.
 */
export async function runTool(call: ToolCall, context: ToolContext): Promise<ToolOutcome> {
  const name = call.name as ToolName
  const fallback: Activity = name === 'propose_pattern' ? { tool: 'propose_pattern', name: '', outcome: 'invalid' } : { tool: 'other', name: call.name }
  try {
    if (!call.input || typeof call.input !== 'object' || Array.isArray(call.input)) throw new InvalidInput('The input must be an object.')
    const input = call.input as Input
    switch (name) {
      case 'search_library':
        return await searchLibrary(call, input, context)
      case 'get_pattern':
        return await readPattern(call, input)
      case 'show_patterns':
        return showPatterns(call, input)
      case 'propose_pattern':
        return await proposePattern(call, input, context)
      case 'deliver_prompt':
        return deliverPrompt(call, input)
      default:
        return { result: reply(call, { error: `There is no tool named "${call.name}".` }, true), ok: false, activity: fallback, parts: [] }
    }
  } catch (error) {
    if (error instanceof InvalidInput) {
      return { result: reply(call, { INVALID_JSON: JSON.stringify(call.input ?? null).slice(0, 4000), problem: error.message }, true), ok: false, activity: fallback, parts: [] }
    }
    return { result: reply(call, { error: `The tool failed: ${error instanceof Error ? error.message : 'unknown error'}` }, true), ok: false, activity: fallback, parts: [] }
  }
}
