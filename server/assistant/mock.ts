import { createHash } from 'node:crypto'
import { MODELS, WEB_SEARCH_TOOL, WEB_SEARCH_TYPE, type AvailableModel, type ChatRequest } from '../../src/features/assistant/protocol.ts'
import { Refusal } from './guard.ts'

/**
 * Scripted answers in the wire format of the Messages API (ASSISTANT_MOCK=1). The automated tests drive the
 * assistant through this, so they never call the API and never cost anything. It also rejects requests the API
 * would reject for their structure, which keeps the browser's conversation handling honest.
 *
 * The script is chosen by a keyword in the newest message the user typed:
 *
 *   mock:search <query>   search_library, then show_patterns with the first hits, then a closing text
 *   mock:pattern <slug>   get_pattern
 *   mock:propose <name>   propose_pattern (optionally "mock:propose <name> | <slug>")
 *   mock:prompt           deliver_prompt
 *   mock:invalid          a tool call with invalid input
 *   mock:two              two tool calls in one answer
 *   mock:loop             keeps calling a tool, for the limit on tool rounds
 *   mock:truncated        an answer cut off by the output limit
 *   mock:pause            a web search that pauses the turn and continues when the answer is sent back
 *   mock:web              a web search with a cited source (only while web search is offered)
 *   mock:mixed            a web search called together with search_library: the search is answered in the next answer
 *   mock:markdown         formatted text
 *   mock:slow             a long answer, for the stop button
 *   mock:silent           a while of thinking without a word of it, then its summary and the answer (as Opus 5.6 and Sonnet 5.6 do)
 *   mock:wait             nothing for a long while before the answer starts, for stopping before the first event
 *   mock:refusal          a declined request
 *   mock:fallback         an answer that another model took over
 *   mock:error            fails before the answer starts
 *   mock:break            fails in the middle of the answer
 *   anything else         echoes the text with the model, effort and switches that arrived
 */

/**
 * What the API would offer to a key: the built-in models, a newer one of a family that is on the list, one of an
 * unknown family, one that lacks web search, and an older one that does not know the thinking modes. The names of
 * models that do not exist are made up and look it.
 */
export function mockAvailableModels(): AvailableModel[] {
  const line = (id: string) => id.split('-')[1]
  return [
    { id: 'claude-opus-99', name: 'Claude Opus 99 (scripted)', line: 'opus', released: '2099-01-15', deprecated: false, missing: [] },
    { id: 'claude-scripted-1', name: 'Claude Scripted 1', line: null, released: null, deprecated: false, missing: ['search'] },
    ...MODELS.map((model): AvailableModel => ({ id: model.id, name: model.name, line: line(model.id), released: '2026-12-01', deprecated: false, missing: [] })),
    { id: 'claude-scripted-0', name: 'Claude Scripted 0', line: null, released: '2024-01-01', deprecated: true, missing: ['thinking', 'effort'] },
  ]
}

type Block = Record<string, unknown>
interface Message {
  role: string
  content: Block[]
}

type Part =
  | { kind: 'thinking'; text: string }
  | { kind: 'text'; text: string; citation?: Block }
  | { kind: 'tool'; name: string; input: unknown }
  | { kind: 'raw'; block: Block }

const invalid = (message: string) => new Refusal(400, 'bad_request', `Mock API: ${message}`)

/**
 * What a reasoning block is tied to: the instructions, the tools and every message before it, exactly as they were sent
 * when the model wrote it. The API keeps this in the signature of the block and refuses a request in which any of it has
 * changed; the newest models do so for everybody. So does this server, which makes every test of a conversation a test
 * of that rule too.
 */
const SIGNED = 'mock-signature:'
const signature = (chat: ChatRequest, before: readonly unknown[]) => `${SIGNED}${createHash('sha256').update(JSON.stringify([chat.system, chat.tools, before])).digest('hex').slice(0, 24)}`

function checkReasoning(chat: ChatRequest, messages: readonly Message[]) {
  messages.forEach((message, index) => {
    if (message.role !== 'assistant') return
    message.content.forEach((block, position) => {
      if (block.type !== 'thinking' || typeof block.signature !== 'string' || !block.signature.startsWith(SIGNED)) return
      if (block.signature !== signature(chat, messages.slice(0, index)))
        throw invalid(`messages.${index}.content.${position}: Invalid \`signature\` in \`thinking\` block. The block is bound to a different conversation.`)
    })
  })
}

const blocksOf = (message: Message, type: string) => message.content.filter((block) => block.type === type)

/** The structural rules of the Messages API that the browser's conversation handling can break. */
function validate(messages: Message[]) {
  const turns: Message[] = []
  messages.forEach((message, index) => {
    if (message.role !== 'system') return void turns.push(message)
    const before = messages[index - 1]
    const after = messages[index + 1]
    if (!before || before.role !== 'user') throw invalid('a system message must directly follow a user turn')
    if (after && after.role !== 'assistant') throw invalid('a system message must end the conversation or precede an assistant turn')
  })
  turns.forEach((message, index) => {
    const previous = turns[index - 1]
    // A paused turn is continued by a second assistant message; nothing else may repeat a role.
    const repeats = previous?.role === message.role && !(message.role === 'assistant' && isPaused(previous))
    if (repeats || (index === 0 && message.role !== 'user')) throw invalid('user and assistant turns must alternate, starting with the user')
    if (message.role === 'user') {
      const results = blocksOf(message, 'tool_result')
      const calls = previous ? blocksOf(previous, 'tool_use') : []
      const answered = new Set(results.map((block) => block.tool_use_id))
      for (const call of calls) if (!answered.has(call.id)) throw invalid(`tool_use ${String(call.id)} has no tool_result in the next message`)
      const known = new Set(calls.map((call) => call.id))
      for (const result of results) if (!known.has(result.tool_use_id)) throw invalid(`tool_result ${String(result.tool_use_id)} has no tool_use in the previous message`)
      const firstOther = message.content.findIndex((block) => block.type !== 'tool_result')
      if (results.length && firstOther !== -1 && message.content.findLastIndex((block) => block.type === 'tool_result') > firstOther) throw invalid('tool_result blocks must come first in a user message')
    } else if (blocksOf(message, 'thinking').some((block) => typeof block.signature !== 'string' || !block.signature)) {
      throw invalid('a thinking block was sent back without its signature')
    }
  })
  // Only a paused turn may end the conversation: it is sent back as it is and the model continues it.
  const last = turns.at(-1)
  if (last?.role !== 'user' && !(last && isPaused(last))) throw invalid('the conversation must end with a user turn')
}

/** An assistant turn that stopped in the middle of a server-side tool call. */
function isPaused(message: Message): boolean {
  if (message.role !== 'assistant') return false
  const answered = new Set(message.content.filter((block) => typeof block.tool_use_id === 'string').map((block) => block.tool_use_id))
  return blocksOf(message, 'server_tool_use').some((block) => !answered.has(block.id))
}

const paused = (turns: Message[]) => !!turns.at(-1) && isPaused(turns.at(-1)!)

const callsDirectly = (tool: Block | undefined) => Array.isArray(tool?.allowed_callers) && tool.allowed_callers.includes('direct')

/**
 * A rule of the real API that this application once broke: this version of web search is, unless it is declared
 * with `allowed_callers: ['direct']`, only callable from code the model runs on the server, and a tool like that
 * cannot be offered to the model with a `tool_addition` message. The wording is the API's.
 */
function validateWebSearchSwitch(chat: ChatRequest, messages: Message[]) {
  const declared = (chat.tools as Block[]).find((entry) => entry.type === WEB_SEARCH_TYPE)
  for (const message of messages) {
    if (message.role !== 'system') continue
    for (const block of message.content) {
      if (block.type !== 'tool_addition') continue
      const tool = block.tool as Block | undefined
      const offered = tool?.type === 'tool_definition' ? (tool.definition as Block | undefined) : declared
      if (!offered) throw invalid("tool_addition references tool 'web_search', which is not declared in tools")
      if (!callsDirectly(offered)) throw invalid("tool_addition tool 'web_search' is PFC-only (allowed_callers excludes 'direct'); it cannot be surfaced for direct invocation")
    }
  }
}

function webSearchOffered(chat: ChatRequest, messages: Message[]): boolean {
  const tool = (chat.tools as Block[]).find((entry) => entry.type === WEB_SEARCH_TYPE)
  if (!tool) return false
  let offered = tool.defer_loading !== true
  for (const message of messages) {
    if (message.role !== 'system') continue
    for (const block of message.content) {
      if (block.type === 'tool_addition') offered = true
      if (block.type === 'tool_removal') offered = false
    }
  }
  return offered
}

function plan(chat: ChatRequest, messages: Message[]): { parts: Part[]; stop: string; details?: Block; slow?: boolean; silent?: boolean; wait?: boolean; fail?: 'before' | 'during'; model?: string } {
  const turns = messages.filter((message) => message.role !== 'system')
  // What the user typed: text blocks other than the application's own context note. An unanswered turn can hold
  // several questions (see history.ts `appendUser`); the newest one chooses the script.
  const typed = (message: Message) => blocksOf(message, 'text').filter((block) => !String(block.text).startsWith('<app_context>'))
  const asked = turns.findLastIndex((message) => message.role === 'user' && typed(message).length > 0)
  const question = asked === -1 ? null : turns[asked]
  const text = question ? String(typed(question).at(-1)!.text) : ''
  const images = question ? blocksOf(question, 'image').length : 0
  const notes = (question ? blocksOf(question, 'text') : [])
    .map((block) => /^<app_context>\n([\s\S]*?)\n<\/app_context>$/.exec(String(block.text))?.[1] ?? '')
    .flatMap((note) => note.split('\n'))
    .filter(Boolean)
  const step = asked === -1 ? 0 : turns.slice(asked + 1).filter((message) => message.role === 'assistant').length
  const lastUser = turns.findLast((message) => message.role === 'user')
  const lastResult = lastUser ? blocksOf(lastUser, 'tool_result').at(-1) : undefined
  const resultText = typeof lastResult?.content === 'string' ? lastResult.content : JSON.stringify(lastResult?.content ?? '')
  const argument = (keyword: string) => new RegExp(`mock:${keyword}\\s+([^\\n]+)`).exec(text)?.[1].trim() ?? ''
  const thinking: Part = { kind: 'thinking', text: chat.showThinking ? 'Scripted reasoning summary: choosing the scripted step.' : '' }
  const say = (answer: string): { parts: Part[]; stop: string } => ({ parts: [thinking, { kind: 'text', text: answer }], stop: 'end_turn' })
  const call = (name: string, input: unknown, lead = ''): { parts: Part[]; stop: string } => ({
    parts: [thinking, ...(lead ? [{ kind: 'text', text: lead } as Part] : []), { kind: 'tool', name, input }],
    stop: 'tool_use',
  })

  if (text.includes('mock:silent')) return { ...say('The answer after a long silence.'), silent: true }
  if (text.includes('mock:error')) return { parts: [], stop: 'end_turn', fail: 'before' }
  if (text.includes('mock:break')) return { ...say('This answer breaks off in the middle of the stream.'), fail: 'during' }
  if (text.includes('mock:refusal')) {
    return { parts: [], stop: 'refusal', details: { type: 'refusal', category: 'general_harms', explanation: null, fallback_credit_token: null, fallback_has_prefill_claim: null, recommended_model: null } }
  }
  if (text.includes('mock:fallback')) {
    return {
      parts: [{ kind: 'raw', block: { type: 'fallback', from: { model: chat.model }, to: { model: 'claude-opus-4-8' }, trigger: { type: 'refusal', category: 'cyber' } } }, { kind: 'text', text: 'Scripted answer after a switch to another model.' }],
      stop: 'end_turn',
      model: 'claude-opus-4-8',
    }
  }
  if (text.includes('mock:wait')) return { ...say('The answer after a long wait.'), wait: true }
  if (text.includes('mock:slow')) return { ...say(Array.from({ length: 240 }, (_, index) => `Sentence ${index + 1} of a long scripted answer.`).join(' ')), slow: true }
  if (text.includes('mock:markdown')) {
    return say(['## Scripted heading', '', 'A paragraph with **bold**, *emphasis*, `inline code` and a [link](https://example.com/).', '', '- first item', '- second item', '', '| Pattern | Use |', '| --- | --- |', '| Tooltip | Short hints |', '', '```ts', 'const answer = 42', '```'].join('\n'))
  }
  if (text.includes('mock:search')) {
    if (step === 0) return call('search_library', { queries: (argument('search') || 'date').split('|').map((query) => query.trim()) }, 'Searching the library.')
    if (step === 1) {
      const slugs = [...resultText.matchAll(/"slug":\s*"([a-z0-9-]+)"/g)].map((match) => match[1]).slice(0, 3)
      if (slugs.length) return call('show_patterns', { slugs })
      return say('The library has nothing for this search.')
    }
    return say('These are the closest patterns in the library.')
  }
  if (text.includes('mock:pattern')) {
    if (step === 0) return call('get_pattern', { slug: argument('pattern') || 'tooltip' })
    return say(`Pattern loaded (${resultText.length} characters of details).`)
  }
  if (text.includes('mock:propose')) {
    if (step === 0) {
      const [name, slug] = (argument('propose') || 'Orbit Menu').split('|').map((part) => part.trim())
      return call('propose_pattern', {
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        name_status: 'descriptive',
        category: 'navigation',
        summary: `${name}: a scripted proposal for the tests.`,
        description: 'Scripted description of what the pattern is and when it is used.',
        behaviour: ['First scripted behaviour.', 'Second scripted behaviour.'],
        use_cases: ['A scripted use case.'],
        aliases: [],
        closest: ['dropdown-menu'],
        difference: 'Scripted difference to the closest existing patterns.',
      })
    }
    return say(`Proposal handled: ${resultText.slice(0, 200)}`)
  }
  if (text.includes('mock:prompt')) {
    if (step === 0) return call('deliver_prompt', { title: 'Scripted prompt', language: /mock:prompt de\b/.test(text) ? 'de' : 'en', prompt: 'Implement a tooltip in my application.\n\nRequirements:\n- opens on hover and on focus\n- closes on Escape', patterns: ['tooltip'] })
    return say('The prompt is ready to copy.')
  }
  if (text.includes('mock:two')) {
    if (step === 0) return { parts: [thinking, { kind: 'tool', name: 'search_library', input: { queries: ['tooltip'] } }, { kind: 'tool', name: 'get_pattern', input: { slug: 'tooltip' } }], stop: 'tool_use' }
    return say('Both tool calls were answered.')
  }
  if (text.includes('mock:loop')) return call('search_library', { queries: [`round ${step + 1}`] })
  if (text.includes('mock:truncated')) return { parts: [thinking, { kind: 'text', text: 'This scripted answer is cut off by the output limit before it is' }], stop: 'max_tokens' }
  if (text.includes('mock:pause')) {
    if (!webSearchOffered(chat, messages)) return say('Web search is switched off, so nothing was searched.')
    const id = `srvtoolu_mock_pause_${asked}`
    if (!paused(turns)) return { parts: [thinking, { kind: 'raw', block: { type: 'server_tool_use', id, name: WEB_SEARCH_TOOL, input: { query: 'scripted query' } } }], stop: 'pause_turn' }
    return {
      parts: [
        { kind: 'raw', block: { type: 'web_search_tool_result', tool_use_id: id, content: [{ type: 'web_search_result', url: 'https://example.com/scripted-source', title: 'Scripted source', encrypted_content: 'mock', page_age: null }] } },
        { kind: 'text', text: 'The paused turn continued and finished.' },
      ],
      stop: 'end_turn',
    }
  }
  if (text.includes('mock:invalid')) {
    if (step === 0) return call('show_patterns', { slugs: 'tooltip' })
    return say(`The invalid call was answered with: ${resultText.slice(0, 160)}`)
  }
  if (text.includes('mock:mixed')) {
    if (!webSearchOffered(chat, messages)) return say('Web search is switched off, so nothing was searched.')
    // Called together with a tool of the application, a server tool is not run in that answer: its call comes
    // without a result, and the result is the first block of the answer to the tool results.
    const id = `srvtoolu_mock_mixed_${asked}`
    if (step === 0) {
      return {
        parts: [thinking, { kind: 'text', text: 'Searching the web and the library.' }, { kind: 'raw', block: { type: 'server_tool_use', id, name: WEB_SEARCH_TOOL, input: { query: 'scripted query' } } }, { kind: 'tool', name: 'search_library', input: { queries: ['tooltip'] } }],
        stop: 'tool_use',
      }
    }
    return {
      parts: [
        { kind: 'raw', block: { type: 'web_search_tool_result', tool_use_id: id, content: [{ type: 'web_search_result', url: 'https://example.com/scripted-source', title: 'Scripted source', encrypted_content: 'mock', page_age: null }] } },
        { kind: 'text', text: 'Both searches are finished.' },
      ],
      stop: 'end_turn',
    }
  }
  if (text.includes('mock:web')) {
    if (!webSearchOffered(chat, messages)) return say('Web search is switched off, so nothing was searched.')
    const id = `srvtoolu_mock_${turns.length}`
    return {
      parts: [
        thinking,
        { kind: 'raw', block: { type: 'server_tool_use', id, name: WEB_SEARCH_TOOL, input: { query: 'scripted query' } } },
        { kind: 'raw', block: { type: 'web_search_tool_result', tool_use_id: id, content: [{ type: 'web_search_result', url: 'https://example.com/scripted-source', title: 'Scripted source', encrypted_content: 'mock', page_age: null }] } },
        // As the API writes a cited text: the cited passage is a block of its own, the words around it are others.
        { kind: 'text', text: 'A scripted statement ' },
        { kind: 'text', text: 'with a source', citation: { type: 'web_search_result_location', url: 'https://example.com/scripted-source', title: 'Scripted source', cited_text: 'Scripted cited text.', encrypted_index: 'mock' } },
        { kind: 'text', text: ', and words after it.' },
      ],
      stop: 'end_turn',
    }
  }
  return say(
    [
      'This is a scripted test answer (no AI was called).',
      '',
      `You wrote: ${text.trim().slice(-400)}`,
      '',
      `- model: ${chat.model}`,
      `- effort: ${chat.effort}`,
      `- web search: ${webSearchOffered(chat, messages) ? 'on' : 'off'}`,
      `- web searches per request: ${String((chat.tools as Block[]).find((entry) => entry.type === WEB_SEARCH_TYPE)?.max_uses ?? 'none')}`,
      `- reasoning summaries: ${chat.showThinking ? 'on' : 'off'}`,
      `- images: ${images}`,
      // What the application told the model with this message (its context note), one item per line.
      ...notes.map((line) => `- note: ${line}`),
    ].join('\n'),
  )
}

const chunks = (text: string, size: number) => text.match(new RegExp(`[\\s\\S]{1,${size}}`, 'g')) ?? []

/** Reasoning is billed as output whether its summary is returned or not: a scripted answer that reasons counts this much. */
const THINKING_TOKENS = 48

/** How long `mock:wait` lets the first event wait, in milliseconds: far longer than a test waits for a stop to arrive. */
export const WAIT_BEFORE_ANSWER = 20_000

export function mockEvents(chat: ChatRequest): AsyncIterable<unknown> & { abort: () => void } {
  let aborted = false
  const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

  async function* run(): AsyncGenerator<unknown> {
    const messages = chat.messages as Message[]
    validate(messages)
    validateWebSearchSwitch(chat, messages)
    checkReasoning(chat, messages)
    const script = plan(chat, messages)
    if (script.fail === 'before') throw new Refusal(429, 'rate_limited', 'Mock API: scripted failure before the answer.')
    const delay = script.slow ? 30 : 6
    if (script.wait) {
      // As the API while the model has not begun to answer: no event arrives. A request that is given up
      // meanwhile ends without one.
      for (let waited = 0; waited < WAIT_BEFORE_ANSWER && !aborted; waited += 20) await pause(20)
      if (aborted) return
    }
    const turn = messages.filter((message) => message.role === 'assistant').length
    const inputTokens = Math.ceil((chat.system.length + JSON.stringify(chat.messages).length) / 4)
    let output = 0
    let reasoning = 0
    const model = script.model ?? chat.model

    yield {
      type: 'message_start',
      message: { id: `msg_mock_${turn}`, type: 'message', role: 'assistant', model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: inputTokens, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 } },
    }
    for (const [index, part] of script.parts.entries()) {
      if (aborted) return
      if (part.kind === 'raw') {
        yield { type: 'content_block_start', index, content_block: part.block }
      } else if (part.kind === 'thinking') {
        yield { type: 'content_block_start', index, content_block: { type: 'thinking', thinking: '', signature: '' } }
        // A sign of life about once a second is all these models give while they think.
        for (let beat = 0; script.silent && beat < 6; beat++) {
          if (aborted) return
          await pause(250)
          yield { type: 'content_block_delta', index, delta: { type: 'thinking_delta', thinking: '' } }
        }
        if (part.text) yield { type: 'content_block_delta', index, delta: { type: 'thinking_delta', thinking: part.text } }
        yield { type: 'content_block_delta', index, delta: { type: 'signature_delta', signature: signature(chat, chat.messages) } }
        reasoning += THINKING_TOKENS
        output += THINKING_TOKENS
      } else if (part.kind === 'text') {
        yield { type: 'content_block_start', index, content_block: { type: 'text', text: '', citations: part.citation ? [] : null } }
        if (part.citation) yield { type: 'content_block_delta', index, delta: { type: 'citations_delta', citation: part.citation } }
        const pieces = chunks(part.text, script.slow ? 24 : 14)
        for (const [position, piece] of pieces.entries()) {
          if (aborted) return
          await pause(delay)
          yield { type: 'content_block_delta', index, delta: { type: 'text_delta', text: piece } }
          if (script.fail === 'during' && position === Math.floor(pieces.length / 2)) throw new Error('Mock API: scripted failure in the middle of the answer.')
        }
        output += Math.ceil(part.text.length / 4)
      } else {
        yield { type: 'content_block_start', index, content_block: { type: 'tool_use', id: `toolu_mock_${turn}_${index}`, name: part.name, input: {} } }
        const json = JSON.stringify(part.input)
        for (const piece of chunks(json, 18)) {
          await pause(delay)
          yield { type: 'content_block_delta', index, delta: { type: 'input_json_delta', partial_json: piece } }
        }
        output += Math.ceil(json.length / 4)
      }
      yield { type: 'content_block_stop', index }
    }
    if (aborted) return
    const searched = script.parts.some((part) => part.kind === 'raw' && part.block.type === 'server_tool_use')
    yield {
      type: 'message_delta',
      delta: { stop_reason: script.stop, stop_sequence: null, ...(script.details ? { stop_details: script.details } : {}) },
      usage: {
        output_tokens: output,
        ...(reasoning ? { output_tokens_details: { thinking_tokens: reasoning } } : {}),
        ...(searched ? { server_tool_use: { web_search_requests: 1, web_fetch_requests: 0 } } : {}),
        ...(script.model ? { iterations: [{ type: 'fallback_message', model: script.model, input_tokens: inputTokens, output_tokens: output, cache_creation: null, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 }] } : {}),
      },
    }
    yield { type: 'message_stop' }
  }

  const iterator = run()
  return {
    [Symbol.asyncIterator]: () => iterator,
    abort: () => {
      aborted = true
    },
  }
}
