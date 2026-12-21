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

/**
 * The models offered in the picker. Prices are USD per million tokens from Anthropic's price list as of
 * `PRICES_AS_OF`; they only feed the cost estimate shown under an answer (the invoice is authoritative).
 * A model without complete prices shows token counts only.
 */
export const PRICES_AS_OF = '2026-11'
export const WEB_SEARCH_USD_PER_1000 = 10

export interface ModelInfo {
  id: string
  name: string
  /** Server-side fallback after a safety refusal is available for this model. */
  fallback: boolean
  price: { input: number; output: number; cacheRead: number; cacheWrite: number } | null
}

export const MODELS = [
  { id: 'claude-fable-5-2', name: 'Claude Fable 5.2', fallback: true, price: { input: 8, output: 40, cacheRead: 0.2, cacheWrite: 10 } },
  { id: 'claude-opus-5-5', name: 'Claude Opus 5.5', fallback: true, price: { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 } },
  { id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', fallback: true, price: { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 } },
  { id: 'claude-haiku-5-5', name: 'Claude Haiku 5.5', fallback: false, price: null },
] as const satisfies readonly ModelInfo[]

export type ModelId = (typeof MODELS)[number]['id']
export const MODEL_IDS: readonly ModelId[] = MODELS.map((model) => model.id)
export const DEFAULT_MODEL: ModelId = 'claude-fable-5-2'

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
  /** Whole request body (JSON, images as base64). The API itself accepts 32 MB. */
  bodyBytes: 28 * 1024 * 1024,
  imagesPerMessage: 6,
  /** One image after the browser has resized it (the API accepts 5 MB per image). */
  imageBytes: 4 * 1024 * 1024,
  messages: 600,
  tools: 12,
  systemChars: 300_000,
  requestMarkdownChars: 200_000,
  webSearchMaxUses: 10,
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
}

export interface ChatRequest {
  model: ModelId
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
 * What one request used, and what it costs by the list prices: input, output, cache writes (5-minute) and reads
 * per million tokens, and web searches per thousand. An estimate; the invoice is authoritative.
 *
 * There is no estimate (null) when the model that answered has no price in the table, which includes every answer
 * that a fallback model took over. `declined` names the category of a request that a safety filter declined.
 */
export function countUsage(usage: ApiUsage | null | undefined, model: string, declined?: { category: string | null }): UsageCounts {
  const input = tokens(usage?.input_tokens)
  const output = tokens(usage?.output_tokens)
  const cacheRead = tokens(usage?.cache_read_input_tokens)
  const cacheWrite = tokens(usage?.cache_creation_input_tokens)
  const searches = tokens(usage?.server_tool_use?.web_search_requests)
  const reported = usage?.output_tokens_details?.thinking_tokens
  const thinking = typeof reported === 'number' && Number.isFinite(reported) && reported >= 0 ? Math.min(output, Math.round(reported)) : null
  const price = MODELS.find((entry) => entry.id === model)?.price ?? null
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

const ERROR_CODES: readonly string[] = ['no_key', 'invalid_key', 'forbidden', 'rate_limited', 'overloaded', 'bad_request', 'too_large', 'not_local', 'conflict', 'not_found', 'network', 'server', 'unavailable', 'interrupted'] satisfies ErrorCode[]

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
  if (r.v !== 1 || !text(r.id, 64) || !count(r.at) || r.at > 8.64e15 || !count(r.ms) || !text(r.model, 100)) return null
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
