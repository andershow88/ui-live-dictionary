import { WEB_SEARCH_TOOL, WEB_SEARCH_TYPE } from './protocol'
import { ownValue } from '@/lib/storage'
import type { ApiBlock, ApiMessage, Conversation, StoredImage } from './types'

/**
 * The conversation as the API sees it.
 *
 * On the current models a reasoning ("thinking") block is only valid behind the exact system prompt, tools and
 * messages it was produced with; a request that changes any of them is rejected. So the history is append-only:
 *
 *   - `system` and `tools` are fixed with the first request of a conversation;
 *   - assistant turns are stored and sent back exactly as they arrived;
 *   - web search is switched with `tool_addition` / `tool_removal` system messages instead of editing `tools`;
 *   - what the application wants to tell the model goes into the newest user message.
 *
 * The one thing that may change is a turn the model has not answered (stopped, failed or declined): nothing
 * the model produced stands behind it, so it can be extended, and its dangling system message can go.
 */

const isUserTurn = (message: ApiMessage | undefined) => message?.role === 'user'

/** The messages without `system` entries: the alternating user/assistant turns. */
export const turns = (messages: readonly ApiMessage[]) => messages.filter((message) => message.role !== 'system')

/** Whether web search is offered to the model after the last message. Declared deferred, so it starts off. */
export function webSearchOffered(messages: readonly ApiMessage[]): boolean {
  let offered = false
  for (const message of messages) {
    if (message.role !== 'system') continue
    for (const block of message.content) {
      if (block.type === 'tool_addition') offered = true
      else if (block.type === 'tool_removal') offered = false
    }
  }
  return offered
}

/** The user turn the model has not answered yet, if the conversation ends with one. */
export function openTurn(messages: readonly ApiMessage[]): ApiMessage | null {
  const last = turns(messages).at(-1)
  return isUserTurn(last) ? last! : null
}

/**
 * A web search that has begun without its result. In an answer the API paused, it is continued when the answer is
 * sent back as it is; called together with a tool of the application, it is run with the next request, and its
 * result is the first block of the next answer.
 */
export function awaitsServerTool(content: readonly ApiBlock[]): boolean {
  const answered = new Set(content.filter((block) => typeof block.tool_use_id === 'string').map((block) => block.tool_use_id))
  return content.some((block) => block.type === 'server_tool_use' && !answered.has(block.id))
}

/**
 * The answers a conversation ends with although its turn is not over: the API paused them, and the request that was
 * to continue them failed or was stopped. Sent back as they are, they are continued. Only for a turn that is known not
 * to be over: a complete answer stands at the end in the same way.
 */
export function pausedAnswers(messages: readonly ApiMessage[]): ApiMessage[] {
  let start = messages.length
  while (start > 0 && messages[start - 1].role === 'assistant') start--
  return messages.slice(start)
}

/**
 * Removes system messages at the very end. They were only part of a request that produced nothing we kept, and
 * a system message has to be followed by an assistant turn or end the conversation, so one must not end up
 * between two user turns.
 */
function dropTrailingSystem(messages: ApiMessage[]): ApiMessage[] {
  let end = messages.length
  while (end > 0 && messages[end - 1].role === 'system') end--
  return end === messages.length ? messages : messages.slice(0, end)
}

/**
 * Adds what the user sends. An unanswered turn is extended instead of followed by a second user turn, which
 * keeps user and assistant turns alternating (and keeps text after pending tool results, where it belongs).
 */
export function appendUser(messages: readonly ApiMessage[], blocks: ApiBlock[]): ApiMessage[] {
  const next = dropTrailingSystem([...messages])
  const last = next.at(-1)
  if (last && isUserTurn(last)) next[next.length - 1] = { role: 'user', content: [...last.content, ...blocks] }
  else next.push({ role: 'user', content: blocks })
  return next
}

/**
 * What a `tool_addition` for web search carries. Normally a reference to the tool the conversation declared.
 * A conversation that began before that declaration said `allowed_callers: ['direct']` cannot offer its declared
 * tool (the API refuses it) and must not change its tool list either, so it defines the tool in the message, under
 * the same name: from that message on, the API uses this definition.
 */
function webSearchAddition(tools: readonly unknown[] | null | undefined): ApiBlock['tool'] {
  const declared = (tools ?? []).find((tool): tool is Record<string, unknown> => typeof tool === 'object' && tool !== null && (tool as Record<string, unknown>).type === WEB_SEARCH_TYPE)
  const direct = Array.isArray(declared?.allowed_callers) && declared.allowed_callers.includes('direct')
  if (!declared || direct) return { type: 'tool_reference', name: WEB_SEARCH_TOOL }
  return { type: 'tool_definition', definition: { type: WEB_SEARCH_TYPE, name: WEB_SEARCH_TOOL, max_uses: declared.max_uses, allowed_callers: ['direct'] } }
}

/**
 * Makes the tool available or withdraws it from here on, if it is not already so. Call after the user turn is in
 * place. `tools` is the conversation's tool list (see webSearchAddition).
 */
export function syncWebSearch(messages: readonly ApiMessage[], wanted: boolean, tools?: readonly unknown[] | null): ApiMessage[] {
  const next = dropTrailingSystem([...messages])
  if (webSearchOffered(next) === wanted || !isUserTurn(next.at(-1))) return next
  const tool = wanted ? webSearchAddition(tools) : { type: 'tool_reference', name: WEB_SEARCH_TOOL }
  next.push({ role: 'system', content: [{ type: wanted ? 'tool_addition' : 'tool_removal', tool }] })
  return next
}

/**
 * An assistant turn as it has to be sent back. Normally unchanged. After the API switched to another model in
 * the middle of an answer (a `fallback` block), the first model's reasoning, its tool calls and its unfinished
 * server-tool calls before the last switch are left out, as the API requires; text, finished server-tool calls
 * and the `fallback` blocks themselves stay where they are.
 */
export function echo(content: readonly ApiBlock[]): ApiBlock[] {
  const boundary = content.findLastIndex((block) => block.type === 'fallback')
  const plain = JSON.parse(JSON.stringify(content)) as ApiBlock[]
  if (boundary === -1) return plain
  const answered = new Set(plain.filter((block) => typeof block.tool_use_id === 'string').map((block) => block.tool_use_id))
  return plain.filter((block, index) => {
    if (index >= boundary) return true
    if (block.type === 'thinking' || block.type === 'redacted_thinking' || block.type === 'tool_use') return false
    if (block.type === 'server_tool_use') return answered.has(block.id)
    return true
  })
}

/** The tool calls of an answer that the application has to run: those after the last model switch. */
export function clientToolCalls(content: readonly ApiBlock[]): ApiBlock[] {
  const boundary = content.findLastIndex((block) => block.type === 'fallback')
  return content.filter((block, index) => index > boundary && block.type === 'tool_use')
}

/**
 * Removes the exchange the model has not finished: back to and including the last question the user asked
 * (a user turn that is not only tool results). Used when a request was declined, so that the declined
 * content does not make every later request fail too.
 */
export function dropUnfinishedExchange(messages: readonly ApiMessage[]): ApiMessage[] {
  for (let index = messages.length - 1; index >= 0; index--) {
    const message = messages[index]
    if (message.role === 'user' && message.content.some((block) => block.type !== 'tool_result')) {
      // A question merged into a turn that also answers tool calls belongs to the exchange before it.
      if (message.content.some((block) => block.type === 'tool_result')) continue
      return messages.slice(0, index)
    }
  }
  return []
}

/** Removes every reasoning block. Allowed at any time, and the way out if the API rejects the history. */
export function withoutThinking(messages: readonly ApiMessage[]): ApiMessage[] {
  return messages.map((message) =>
    message.role === 'assistant' ? { ...message, content: message.content.filter((block) => block.type !== 'thinking' && block.type !== 'redacted_thinking') } : message,
  )
}

export const hasThinking = (messages: readonly ApiMessage[]) => messages.some((message) => message.role === 'assistant' && message.content.some((block) => block.type === 'thinking' || block.type === 'redacted_thinking'))

/** An image block as it is stored: a reference to `conversation.images`. */
export const imageRef = (id: string): ApiBlock => ({ type: 'image', source: { type: 'ref', id } })

/** The messages as they are sent: image references replaced by the image data. The same input gives the same bytes every time. */
export function expand(messages: readonly ApiMessage[], images: Record<string, StoredImage>): ApiMessage[] {
  return messages.map((message) => {
    if (message.role !== 'user' || !message.content.some((block) => block.type === 'image')) return message
    return {
      role: 'user',
      content: message.content.map((block) => {
        const source = block.source as { type?: string; id?: string } | undefined
        if (block.type !== 'image' || source?.type !== 'ref') return block
        const image = ownValue(images, source.id)
        if (!image) return { type: 'text', text: '[An attached image is no longer available.]' }
        return { type: 'image', source: { type: 'base64', media_type: image.mediaType, data: image.data } }
      }),
    }
  })
}

export function newConversation(id: string, now: number): Conversation {
  return { id, title: '', created: now, updated: now, system: null, tools: null, messages: [], items: [], images: {}, notes: [], statedLanguage: null, statedAnswer: 'auto' }
}
