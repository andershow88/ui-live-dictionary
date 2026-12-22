import type { Language } from '@/i18n/language'
import type { ErrorCode } from './protocol'

/* ———————————————————— What is sent to the model ———————————————————— */

/** A content block of the Messages API. Assistant blocks are stored exactly as the API returned them. */
export interface ApiBlock {
  type: string
  [key: string]: unknown
}

export interface ApiMessage {
  role: 'user' | 'assistant' | 'system'
  content: ApiBlock[]
}

export type ImageMediaType = 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif'

/** An attached picture. Stored once per conversation; messages refer to it by id (see history.ts `expand`). */
export interface StoredImage {
  id: string
  mediaType: ImageMediaType
  /** Base64 without the data-URL prefix: exactly what the API receives. */
  data: string
  name: string
  width: number
  height: number
}

/* ———————————————————— What the thread shows ———————————————————— */

export interface Source {
  url: string
  title: string
}

/** What a tool call did, as data: the thread words it in the application language. */
export type Activity =
  | { tool: 'search_library'; queries: string[]; found: number }
  | { tool: 'get_pattern'; slug: string; name: string | null }
  | { tool: 'show_patterns'; shown: number; unknown: string[] }
  | { tool: 'propose_pattern'; name: string; outcome: 'shown' | 'duplicate' | 'invalid' }
  | { tool: 'deliver_prompt'; title: string }
  | { tool: 'web_search'; query: string; sources: Source[]; failed: boolean }
  /** A call that is still being written (`preview`: what it will deliver, so far), or one to an unknown tool. */
  | { tool: 'other'; name: string; preview?: string }

export interface Proposal {
  name: string
  nameStatus: 'established' | 'descriptive'
  slug: string
  category: string
  summary: string
  description: string
  behaviour: string[]
  useCases: string[]
  aliases: string[]
  /** Slugs of the library patterns the model considers closest. */
  closest: string[]
  difference: string
}

export interface DuplicateMatch {
  kind: 'pattern' | 'request'
  slug: string
  name: string
  /** Why it matched: the same slug, the same name, or the proposal's name is one of its other names. */
  reason: 'slug' | 'name' | 'alias'
}

export interface DuplicateCheck {
  /** The library (or an open request) already has this: the proposal cannot be confirmed. */
  exact: DuplicateMatch | null
  /** Library patterns the user should compare with before confirming, closest first. */
  similar: string[]
  /** Open requests with a similar name. */
  requested: Array<{ slug: string; name: string }>
}

export type Part =
  | { type: 'text'; text: string; sources: Source[] }
  | { type: 'thinking'; text: string }
  | { type: 'activity'; id: string; state: 'running' | 'done' | 'failed'; activity: Activity }
  | { type: 'patterns'; id: string; slugs: string[] }
  | { type: 'proposal'; id: string; proposal: Proposal; check: DuplicateCheck; state: 'open' | 'saved' | 'dismissed' | 'duplicate'; conflict?: string }
  | { type: 'prompt'; id: string; title: string; language: Language; prompt: string; patterns: string[] }
  | { type: 'fallback'; from: string; to: string }

/** Tokens of one user turn (all requests of its tool loop) and an estimate of what they cost. */
export interface Usage {
  input: number
  output: number
  cacheRead: number
  cacheWrite: number
  searches: number
  requests: number
  /** USD, from the price table in protocol.ts; null when the model that answered has no known price. */
  cost: number | null
}

export interface TurnError {
  code: ErrorCode
  message: string
  requestId?: string
}

export type AssistantState =
  /** The answer is arriving. */
  | 'streaming'
  | 'done'
  /** Stopped by the user; what arrived stays visible but is not part of the conversation the model sees. */
  | 'stopped'
  | 'failed'
  /** Declined by a safety filter; the question was removed from the conversation the model sees. */
  | 'declined'
  /** The output limit cut the answer off. */
  | 'truncated'
  /** The tool loop ran into its round limit. */
  | 'exhausted'

export type Item =
  | { kind: 'user'; id: string; at: number; text: string; images: string[] }
  | {
      kind: 'assistant'
      id: string
      at: number
      model: string
      state: AssistantState
      parts: Part[]
      /** How many of `parts` belong to finished requests: they are part of the conversation and survive a retry. */
      kept: number
      usage: Usage | null
      /** While the answer arrives: the model is reasoning, and nothing of it can be shown yet (runner.ts). */
      silent?: boolean
      error?: TurnError
      /** Why a safety filter declined, if the API said so. */
      category?: string | null
    }

export type UserItem = Extract<Item, { kind: 'user' }>
export type AssistantItem = Extract<Item, { kind: 'assistant' }>

export interface Conversation {
  id: string
  /** From the first question; empty until there is one. */
  title: string
  created: number
  updated: number
  /**
   * System prompt and tools of the first request. They never change afterwards: the model's reasoning blocks
   * are only valid for the system prompt, tools and earlier messages they were produced with.
   */
  system: string | null
  tools: unknown[] | null
  /** The conversation as the API sees it; append-only except for an unanswered turn (see history.ts). */
  messages: ApiMessage[]
  items: Item[]
  images: Record<string, StoredImage>
  /** What happened in the application since the model's last turn (a proposal confirmed…): told with the next question. */
  notes: string[]
  /** The application language last stated to the model. */
  statedLanguage: Language | null
  /**
   * The answer language the model last heard of. Missing in conversations stored before the setting existed, which
   * is the same as 'auto' (the instructions' own rule); null when the message that stated it was taken back.
   */
  statedAnswer?: AnswerLanguage | null
}

/** The language of the answers: the one the user writes in, or always the same one. */
export type AnswerLanguage = 'auto' | Language

export interface ConversationSummary {
  id: string
  title: string
  updated: number
  /** The first question has a picture and no text. */
  imageOnly: boolean
}
