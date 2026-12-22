/**
 * What the browser and the local assistant server agree on. Shared by both sides, so it must not import
 * anything: no browser APIs, no Node APIs, no path aliases.
 */
export const API_BASE = '/api/assistant'
/** Every request carries this header: a page on another origin cannot send it without a CORS preflight. */
export const CLIENT_HEADER = 'x-assistant-client'
export const CLIENT_ID = 'ui-live-dictionary'
/** Test mode only: names the usage ledger of one test, so that tests running side by side do not see each other's requests. */
export const LEDGER_HEADER = 'x-assistant-ledger'
/**
 * The name a chat request gives itself in the desktop application, where the page has to say that it gave a
 * request up (desktop/bridge.ts). A random id; the endpoints do not read it.
 */
export const REQUEST_HEADER = 'x-assistant-request'
export const REQUEST_ID_PATTERN = /^[a-z0-9][a-z0-9-]{7,63}$/i

/** USD per million tokens. They only feed the cost estimate (the invoice is authoritative). */
export interface ModelPrice {
  input: number
  output: number
  cacheRead: number
  /** Writing the 5-minute cache, the only one the application uses. */
  cacheWrite: number
}

/** A model the assistant can ask. */
export interface ModelInfo {
  /** The id the API knows it by. */
  id: string
  name: string
  /** Server-side fallback after a safety refusal is available for this model. */
  fallback: boolean
  /** null: no complete prices are known. Answers show token counts only, and the statistics have no estimate. */
  price: ModelPrice | null
  /** Earlier ids this entry took the place of: somebody who had chosen one of them gets this model. */
  replaces?: readonly string[]
}

/**
 * The built-in list of models, in the order of the pickers. The user can keep a list of their own instead
 * (Settings → AI assistant → Models, server/assistant/models.ts); the endpoints ask no model that is not on the
 * list in use. Prices are from Anthropic's price list as of `PRICES_AS_OF`.
 */
export const PRICES_AS_OF = '2026-12'
export const WEB_SEARCH_USD_PER_1000 = 10

export const MODELS: readonly ModelInfo[] = [
  { id: 'claude-fable-5-2', name: 'Claude Fable 5.2', fallback: true, price: { input: 8, output: 40, cacheRead: 0.2, cacheWrite: 10 } },
  { id: 'claude-opus-5-6', name: 'Claude Opus 5.6', fallback: true, price: { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 }, replaces: ['claude-opus-5-5'] },
  { id: 'claude-sonnet-5-6', name: 'Claude Sonnet 5.6', fallback: true, price: { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 }, replaces: ['claude-sonnet-5-5'] },
  // Its price depends on the length of the prompt (two price lists): no single price would be right.
  { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', fallback: false, price: null },
]
export const DEFAULT_MODEL = 'claude-fable-5-2'

/** Lower-case words of letters and digits with single separators between them, as the API names its models. */
const MODEL_ID_PATTERN = /^[a-z0-9]+(?:[._-][a-z0-9]+)*$/
export const isModelId = (value: unknown): value is string => typeof value === 'string' && value.length <= LIMITS.modelIdChars && MODEL_ID_PATTERN.test(value)

/** The name of a model as it is kept: one line without control or formatting characters; null when nothing is left or it is too long. */
export function cleanModelName(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const name = value.replace(/\s+/g, ' ').trim()
  return name && name.length <= LIMITS.modelNameChars && !/\p{C}/u.test(name) ? name : null
}

const isPriceValue = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= LIMITS.modelPrice

/**
 * A list of models, checked: it comes from a file that can be edited by hand, and from the page. Returns null for
 * anything that is not a complete list. Every entry is rebuilt from its known fields.
 */
export function parseModels(value: unknown): ModelInfo[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > LIMITS.models) return null
  const ids = new Set<string>()
  const models: ModelInfo[] = []
  for (const entry of value as unknown[]) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null
    const { id, name, fallback, price, replaces } = entry as Record<string, unknown>
    const clean = cleanModelName(name)
    if (!isModelId(id) || ids.has(id) || clean === null || typeof fallback !== 'boolean') return null
    let prices: ModelPrice | null = null
    if (price !== null) {
      if (!price || typeof price !== 'object') return null
      const { input, output, cacheRead, cacheWrite } = price as Record<string, unknown>
      if (!isPriceValue(input) || !isPriceValue(output) || !isPriceValue(cacheRead) || !isPriceValue(cacheWrite)) return null
      prices = { input, output, cacheRead, cacheWrite }
    }
    if (replaces !== undefined && (!Array.isArray(replaces) || !replaces.every(isModelId))) return null
    const earlier = [...new Set((replaces as string[] | undefined) ?? [])].filter((other) => other !== id).slice(-LIMITS.modelReplaces)
    ids.add(id)
    models.push({ id, name: clean, fallback, price: prices, ...(earlier.length ? { replaces: earlier } : {}) })
  }
  return models
}

/**
 * The entry a chosen model stands for: itself, the entry that took its place, or, when it is gone from the list,
 * the default model (the first of the list if that is gone too).
 */
export function resolveModel(id: string, models: readonly ModelInfo[]): ModelInfo {
  return models.find((model) => model.id === id) ?? models.find((model) => model.replaces?.includes(id)) ?? models.find((model) => model.id === DEFAULT_MODEL) ?? models[0]
}

/**
 * Whether an answer names the model that was asked. An id without a date can stand for one with a date
 * (`claude-haiku-4-5` answers as `claude-haiku-4-5-20251001`): the same model under its full name.
 */
export const isSameModel = (asked: string, answered: string): boolean => answered === asked || (answered.startsWith(`${asked}-`) && /^\d{8}$/.test(answered.slice(asked.length + 1)))

/** The prices of a model on the list; null when it is not on it or has none. */
export const priceOf = (id: string, models: readonly ModelInfo[]): ModelPrice | null => models.find((model) => isSameModel(model.id, id))?.price ?? null

/** Thinking depth (`output_config.effort`). On these models thinking is always on; this sets how much. */
export const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'] as const
export type Effort = (typeof EFFORTS)[number]
export const DEFAULT_EFFORT: Effort = 'high'

export const MAX_OUTPUT_TOKENS = 64_000
export const WEB_SEARCH_TOOL = 'web_search'
export const WEB_SEARCH_TYPE = 'web_search_20260318'
/** Web searches the model may run in one request, unless the user sets another limit (1 to `LIMITS.webSearchMaxUses`). */
export const DEFAULT_WEB_SEARCH_MAX = 5

export const LIMITS = {
  /** Whole request body (JSON, images as base64): every image of a conversation travels with each request. The API itself accepts 128 MB. */
  bodyBytes: 96 * 1024 * 1024,
  imagesPerMessage: 6,
  /** One image after the browser has resized it (the API accepts 5 MB per image). */
  imageBytes: 4 * 1024 * 1024,
  messages: 600,
  tools: 12,
  systemChars: 300_000,
  requestMarkdownChars: 200_000,
  webSearchMaxUses: 10,
  /** The list of models: entries, the length of an id (as in the usage ledger) and of a name, a price (USD per million tokens), and how many earlier ids an entry remembers. */
  models: 24,
  modelIdChars: 100,
  modelNameChars: 60,
  modelPrice: 10_000,
  modelReplaces: 12,
} as const

export type KeySource = 'settings' | 'environment' | 'file'

export interface AssistantStatus {
  ok: true
  /** The server answers from a script instead of the API (automated tests only). */
  mock: boolean
  key: {
    configured: boolean
    source: KeySource | null
    /** Where the key comes from, for display: a path with the home folder shortened to ~, or a variable name. Never the key. */
    location: string | null
  }
  models: {
    /** The models the endpoints accept, in the order of the pickers. Never empty. */
    list: ModelInfo[]
    /** The user keeps a list of their own; false: the built-in one. */
    custom: boolean
    /** Where the user's list is kept, for display (as `key.location`). null in test mode: in memory only. */
    location: string | null
    /** There is a file for the user's list, but no valid list in it: the built-in one is used. */
    unreadable?: true
  }
}

/** What the application sends with every request or offers in the message field, and a model may not support. */
export const MODEL_NEEDS = ['thinking', 'effort', 'images', 'search'] as const
export type ModelNeed = (typeof MODEL_NEEDS)[number]

/** A model the API offers to the user's key (GET /v1/models), as far as the application needs to know it. */
export interface AvailableModel {
  id: string
  name: string
  /** The family the API puts it in ("opus"); null when it names none. */
  line: string | null
  /** YYYY-MM-DD; null when the API does not say. */
  released: string | null
  /** Headed for retirement. */
  deprecated: boolean
  /** What it does not support. Without 'thinking' or 'effort' no request of the application would be accepted. */
  missing: ModelNeed[]
}

export interface ChatRequest {
  model: string
  effort: Effort
  /** Return summaries of the model's reasoning. */
  showThinking: boolean
  /** Let the API retry on another model when a safety classifier declines (beta). */
  fallback: boolean
  /** The conversation the request belongs to: an id without meaning, kept with the request's numbers in the usage ledger. */
  conversation?: string
  /** Frozen per conversation, like `tools`: thinking blocks are only valid for the prompt they were produced with. */
  system: string
  tools: unknown[]
  messages: unknown[]
}

export type ErrorCode =
  | 'no_key'
  | 'invalid_key'
  | 'forbidden'
  /** The API does not know the model, or not for this key. */
  | 'unknown_model'
  /** The account behind the key cannot pay for the request. */
  | 'billing'
  | 'rate_limited'
  | 'overloaded'
  | 'bad_request'
  | 'too_large'
  | 'not_local'
  | 'conflict'
  | 'not_found'
  | 'network'
  | 'server'
  /** The page is served by something that has no assistant endpoints (a static build). Set by the browser. */
  | 'unavailable'
  /** The stream ended without a complete answer. Set by the browser. */
  | 'interrupted'

export interface ErrorBody {
  error: { code: ErrorCode; message: string; requestId?: string }
}

/** Last line of a chat stream that failed after it had started. */
export interface StreamFailure {
  type: 'assistant_error'
  error: ErrorBody['error']
}

/** A pattern the user decided to add to the library: one Markdown file in pattern-requests/. */
export interface PatternRequest {
  slug: string
  name: string
  /** ISO date. */
  created: string
  language: 'en' | 'de'
  /** The whole file below the front matter: description and the prompt for Claude Code. */
  markdown: string
}

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** An id as the browser gives its conversations (`chat-1a2b3c4d`). */
export const CONVERSATION_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/i

/** The `usage` object of an API message, as far as it is needed here. */
export interface ApiUsage {
  input_tokens?: number | null
  output_tokens?: number | null
  cache_creation_input_tokens?: number | null
  cache_read_input_tokens?: number | null
  server_tool_use?: { web_search_requests?: number | null } | null
  output_tokens_details?: { thinking_tokens?: number | null } | null
  iterations?: Array<{ type?: string }> | null
}

/**
 * A request that a safety filter declined before the model wrote anything is only billed in these categories
 * (Anthropic's documentation, "How refusals are billed", as of `PRICES_AS_OF`). One that was declined after output
 * had started is billed like any other request.
 */
export const BILLED_REFUSAL_CATEGORIES: readonly string[] = ['bio', 'frontier_llm', 'reasoning_extraction']

export interface UsageCounts {
  /** Input tokens that were neither read from the cache nor written to it. */
  input: number
  cacheRead: number
  cacheWrite: number
  output: number
  /** Output tokens the model spent on reasoning, where the API says so. They are part of `output`. */
  thinking: number | null
  searches: number
  /** USD, or null when there is no estimate (see `countUsage`). */
  cost: number | null
}

const tokens = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.round(value) : 0)

/**
 * What one request used, and what it costs by the prices of the model that answered (`priceOf`): input, output,
 * cache writes (5-minute) and reads per million tokens, and web searches per thousand. An estimate; the invoice is
 * authoritative.
 *
 * There is no estimate (null) without a price, and none for an answer that a fallback model took over. `declined`
 * names the category of a request that a safety filter declined.
 */
export function countUsage(usage: ApiUsage | null | undefined, price: ModelPrice | null, declined?: { category: string | null }): UsageCounts {
  const input = tokens(usage?.input_tokens)
  const output = tokens(usage?.output_tokens)
  const cacheRead = tokens(usage?.cache_read_input_tokens)
  const cacheWrite = tokens(usage?.cache_creation_input_tokens)
  const searches = tokens(usage?.server_tool_use?.web_search_requests)
  const reported = usage?.output_tokens_details?.thinking_tokens
  const thinking = typeof reported === 'number' && Number.isFinite(reported) && reported >= 0 ? Math.min(output, Math.round(reported)) : null
  const switched = usage?.iterations?.some((iteration) => iteration.type === 'fallback_message') ?? false
  const unbilled = !!declined && output === 0 && !(declined.category !== null && BILLED_REFUSAL_CATEGORIES.includes(declined.category))
  let cost: number | null = null
  if (!switched && (unbilled || input + output + cacheRead + cacheWrite + searches === 0)) cost = 0
  else if (!switched && price) cost = (input * price.input + output * price.output + cacheRead * price.cacheRead + cacheWrite * price.cacheWrite) / 1_000_000 + (searches * WEB_SEARCH_USD_PER_1000) / 1000
  return { input, cacheRead, cacheWrite, output, thinking, searches, cost }
}

/** How a request ended. */
export const USAGE_OUTCOMES = ['ok', 'declined', 'stopped', 'failed'] as const
export type UsageOutcome = (typeof USAGE_OUTCOMES)[number]

/**
 * One request to the API in the usage ledger (Assistant → Statistics). It holds numbers and settings: never a
 * message, an image or the key.
 */
export interface UsageRecord {
  v: 1
  /** Made up by the server; unique in the ledger. */
  id: string
  /** When the request started, in milliseconds since 1970. */
  at: number
  /** How long it took until the answer had ended, in milliseconds. */
  ms: number
  /** The model that was asked. */
  model: string
  /** The model that answered instead, when the API switched to another one. */
  answeredBy?: string
  effort: Effort
  conversation?: string
  input: number
  cacheRead: number
  cacheWrite: number
  output: number
  thinking?: number
  searches: number
  /** USD by the list prices at the time of the request; null without an estimate. */
  cost: number | null
  outcome: UsageOutcome
  /** `stop_reason` of an answer that ended on its own. */
  stop?: string
  /** Why a request failed. */
  error?: ErrorCode
  /**
   * The answer ended before the API reported its final numbers (stopped by the user, or broken off): the output
   * tokens are missing, and with them a part of the cost.
   */
  partial?: true
}

export interface UsageResponse {
  records: UsageRecord[]
  /** The records come from the test mode's own ledger, not from requests to the API. */
  mock: boolean
  /** Where the ledger is kept, for display: a path with the home folder shortened to ~. null in test mode (memory only). */
  location: string | null
}

const ERROR_CODES: readonly string[] = ['no_key', 'invalid_key', 'forbidden', 'unknown_model', 'billing', 'rate_limited', 'overloaded', 'bad_request', 'too_large', 'not_local', 'conflict', 'not_found', 'network', 'server', 'unavailable', 'interrupted'] satisfies ErrorCode[]

/**
 * A line of the ledger, checked: the file can be edited by hand or cut off in the middle of a line, and the
 * statistics must not break on it. Returns null for anything that is not a complete record.
 */
export function parseUsageRecord(value: unknown): UsageRecord | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const r = value as Record<string, unknown>
  const count = (entry: unknown): entry is number => typeof entry === 'number' && Number.isFinite(entry) && entry >= 0
  const text = (entry: unknown, max: number): entry is string => typeof entry === 'string' && entry.length > 0 && entry.length <= max
  // A time beyond what a date can hold (8.64e15 ms) is no time: the statistics could not place it.
  if (r.v !== 1 || !text(r.id, 64) || !count(r.at) || r.at > 8.64e15 || !count(r.ms) || !text(r.model, LIMITS.modelIdChars)) return null
  if (typeof r.effort !== 'string' || !(EFFORTS as readonly string[]).includes(r.effort)) return null
  if (!count(r.input) || !count(r.cacheRead) || !count(r.cacheWrite) || !count(r.output) || !count(r.searches)) return null
  if (r.cost !== null && !count(r.cost)) return null
  if (typeof r.outcome !== 'string' || !(USAGE_OUTCOMES as readonly string[]).includes(r.outcome)) return null
  return {
    v: 1,
    id: r.id,
    at: r.at,
    ms: r.ms,
    model: r.model,
    ...(text(r.answeredBy, 100) && r.answeredBy !== r.model ? { answeredBy: r.answeredBy } : {}),
    effort: r.effort as Effort,
    ...(typeof r.conversation === 'string' && CONVERSATION_ID_PATTERN.test(r.conversation) ? { conversation: r.conversation } : {}),
    input: r.input,
    cacheRead: r.cacheRead,
    cacheWrite: r.cacheWrite,
    output: r.output,
    ...(count(r.thinking) ? { thinking: Math.min(r.thinking, r.output) } : {}),
    searches: r.searches,
    cost: r.cost,
    outcome: r.outcome as UsageOutcome,
    ...(text(r.stop, 64) ? { stop: r.stop } : {}),
    ...(typeof r.error === 'string' && ERROR_CODES.includes(r.error) ? { error: r.error as ErrorCode } : {}),
    ...(r.partial === true ? { partial: true as const } : {}),
  }
}
