import { describe, expect, it, vi } from 'vitest'
import { CATEGORY_IDS } from '@/registry/categories'
import { AssistantError } from './api'
import type { OpenChat } from './chat'
import { newConversation } from './history'
import { MODELS, priceOf, type ChatRequest } from './protocol'
import { MAX_ROUNDS, WORD_JOINER, citationMark, partsOf, runTurn, type TurnHost } from './runner'
import type { ApiBlock, ApiMessage, AssistantItem, Conversation } from './types'

/** One scripted answer of the model. */
interface Scripted {
  content: ApiBlock[]
  /** `stop_reason`; `end_turn` if left out. */
  stop?: string
  model?: string
  usage?: Record<string, unknown>
  category?: string
  /** The answer as it looks while it arrives. */
  arriving?: ApiBlock[][]
  /** The stream breaks after `arriving`; an object is what the server reported about it. */
  breaks?: true | { code: 'overloaded'; message: string }
  /** The answer finishes when this resolves. */
  hold?: Promise<void>
}

function chatOf(script: Scripted): OpenChat {
  let listener: ((event: unknown, snapshot: { content: ApiBlock[]; model: string }) => void) | undefined
  let abort: (error: Error) => void = () => {}
  const aborted = new Promise<never>((_, reject) => (abort = reject))
  aborted.catch(() => {})
  const model = script.model ?? 'claude-fable-5-2'
  const stream = {
    on(event: string, handler: typeof listener) {
      if (event === 'streamEvent') listener = handler
      return stream
    },
    abort: () => abort(new Error('aborted')),
    async finalMessage() {
      for (const content of script.arriving ?? []) listener?.({}, { content, model })
      await Promise.race([script.hold ?? Promise.resolve(), aborted])
      if (script.breaks) throw new Error('The stream broke.')
      return { content: script.content, stop_reason: script.stop ?? 'end_turn', stop_details: script.category ? { category: script.category } : null, model, usage: script.usage ?? { input_tokens: 10, output_tokens: 5 } }
    },
  }
  return { stream: stream as unknown as OpenChat['stream'], failed: () => (typeof script.breaks === 'object' ? script.breaks : null) }
}

const question: ApiBlock = { type: 'text', text: 'question' }
const say = (text: string): ApiBlock => ({ type: 'text', text })
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function setup(script: Array<Scripted | Error>, messages: ApiMessage[] = [{ role: 'user', content: [question] }]) {
  let conversation: Conversation = {
    ...newConversation('c1', 1),
    system: 'instructions',
    tools: [],
    messages,
    items: [
      { kind: 'user', id: 'u1', at: 1, text: 'question', images: [] },
      { kind: 'assistant', id: 'a1', at: 1, model: 'claude-fable-5-2', state: 'streaming', parts: [], kept: 0, usage: null },
    ],
  }
  const sent: Array<Omit<ChatRequest, 'messages'> & { messages: ApiMessage[] }> = []
  const controller = new AbortController()
  const host: TurnHost = {
    get: () => conversation,
    update: (apply) => {
      conversation = apply(conversation)
    },
    requests: async () => [],
    priceOf: (model) => priceOf(model, MODELS),
    open: async (request) => {
      sent.push(JSON.parse(JSON.stringify(request)) as (typeof sent)[number])
      const next = script.shift()
      if (!next) throw new Error('The script has no more answers.')
      if (next instanceof Error) throw next
      return chatOf(next)
    },
  }
  return {
    host,
    sent,
    script,
    controller,
    run: () => runTurn(host, { model: 'claude-fable-5-2', effort: 'high', showThinking: true, fallback: true }, 'a1', controller.signal),
    conversation: () => conversation,
    answer: () => conversation.items.find((item): item is AssistantItem => item.kind === 'assistant' && item.id === 'a1')!,
  }
}

const searchCall = (id = 'toolu_1'): ApiBlock => ({ type: 'tool_use', id, name: 'search_library', input: { queries: ['tooltip'] } })

describe('a turn', () => {
  it('stores a plain answer exactly as it arrived', async () => {
    const thinking: ApiBlock = { type: 'thinking', thinking: 'Considering.', signature: 'sig' }
    const turn = setup([{ content: [thinking, say('Hello.')] }])
    await turn.run()

    expect(turn.answer()).toMatchObject({ state: 'done', kept: 2, usage: { input: 10, output: 5, requests: 1 } })
    expect(turn.answer().parts).toEqual([
      { type: 'thinking', text: 'Considering.' },
      { type: 'text', text: 'Hello.', sources: [] },
    ])
    expect(turn.conversation().messages).toEqual([
      { role: 'user', content: [question] },
      { role: 'assistant', content: [thinking, say('Hello.')] },
    ])
    expect(turn.sent).toHaveLength(1)
    expect(turn.sent[0]).toMatchObject({ model: 'claude-fable-5-2', effort: 'high', showThinking: true, fallback: true, system: 'instructions', messages: [{ role: 'user', content: [question] }] })
  })

  it('runs a tool and sends its result back with the call', async () => {
    const turn = setup([{ content: [searchCall()], stop: 'tool_use' }, { content: [say('Found it.')] }])
    await turn.run()

    expect(turn.sent).toHaveLength(2)
    const [call, result] = turn.sent[1].messages.slice(-2)
    expect(call).toEqual({ role: 'assistant', content: [searchCall()] })
    expect(result.role).toBe('user')
    expect(result.content).toHaveLength(1)
    expect(result.content[0]).toMatchObject({ type: 'tool_result', tool_use_id: 'toolu_1' })
    expect(turn.answer().parts).toMatchObject([
      { type: 'activity', id: 'toolu_1', state: 'done', activity: { tool: 'search_library', queries: ['tooltip'] } },
      { type: 'text', text: 'Found it.' },
    ])
    expect(turn.answer()).toMatchObject({ state: 'done', kept: 2, usage: { requests: 2 } })
  })

  it('answers every tool call of one answer in one user turn', async () => {
    const show: ApiBlock = { type: 'tool_use', id: 'toolu_2', name: 'show_patterns', input: { slugs: ['tooltip', 'not-a-pattern'] } }
    const turn = setup([{ content: [searchCall(), show], stop: 'tool_use' }, { content: [say('Done.')] }])
    await turn.run()

    const results = turn.sent[1].messages.at(-1)!
    expect(results.content.map((block) => block.tool_use_id)).toEqual(['toolu_1', 'toolu_2'])
    expect(turn.answer().parts.map((part) => part.type)).toEqual(['activity', 'activity', 'patterns', 'text'])
    expect(turn.answer().parts[2]).toEqual({ type: 'patterns', id: 'toolu_2', slugs: ['tooltip'] })
  })

  it('keeps a decision the user made on a proposal while the answer was still arriving', async () => {
    const proposal: ApiBlock = {
      type: 'tool_use',
      id: 'toolu_p',
      name: 'propose_pattern',
      input: {
        name: 'Zyx Orbit Dial',
        name_status: 'descriptive',
        slug: 'zyx-orbit-dial',
        category: CATEGORY_IDS[0],
        summary: 'A dial that orbits.',
        description: 'A test-only pattern that no library has.',
        behaviour: ['It turns.', 'It snaps.'],
        use_cases: ['Tests.'],
        aliases: [],
        closest: [],
        difference: 'Nothing like it exists.',
      },
    }
    let release = () => {}
    const hold = new Promise<void>((resolve) => (release = resolve))
    const turn = setup([{ content: [proposal], stop: 'tool_use' }, { content: [say('Confirm it on the card.')], arriving: [[say('Confirm')]], hold }])
    const running = turn.run()
    const card = () => turn.answer().parts.find((part) => part.type === 'proposal')
    await vi.waitFor(() => expect(card()).toMatchObject({ state: 'open' }))

    // The user confirms on the card: the store marks it, while the turn keeps writing the same answer.
    turn.host.update((conversation) => ({
      ...conversation,
      items: conversation.items.map((item) => (item.kind === 'assistant' ? { ...item, parts: item.parts.map((part) => (part.type === 'proposal' ? { ...part, state: 'saved' as const } : part)) } : item)),
    }))
    await vi.waitFor(() => expect(turn.answer().parts.at(-1)).toMatchObject({ type: 'text', text: 'Confirm' }))
    expect(card()).toMatchObject({ state: 'saved' })

    release()
    await running
    expect(turn.answer().state).toBe('done')
    expect(card()).toMatchObject({ state: 'saved' })
  })

  it('never runs the tools of a declined answer, and removes the declined exchange', async () => {
    const earlier: ApiMessage[] = [
      { role: 'user', content: [say('first question')] },
      { role: 'assistant', content: [say('first answer')] },
    ]
    const show: ApiBlock = { type: 'tool_use', id: 'toolu_1', name: 'show_patterns', input: { slugs: ['tooltip'] } }
    const turn = setup([{ content: [show], stop: 'refusal', category: 'cyber' }], [...earlier, { role: 'user', content: [question] }])
    await turn.run()

    expect(turn.answer()).toMatchObject({ state: 'declined', category: 'cyber', parts: [] })
    expect(turn.conversation().messages).toEqual(earlier)
    expect(turn.conversation().statedLanguage).toBeNull()
    expect(turn.sent).toHaveLength(1)
  })

  it('counts the tokens of a declined answer, and its cost only where the API bills it', async () => {
    // Declined before the model wrote anything: billed in a few categories only.
    const unbilled = setup([{ content: [], stop: 'refusal', category: 'cyber', usage: { input_tokens: 1_000_000, output_tokens: 0 } }])
    await unbilled.run()
    expect(unbilled.answer()).toMatchObject({ state: 'declined', usage: { input: 1_000_000, requests: 1, cost: 0 } })
    const billed = setup([{ content: [], stop: 'refusal', category: 'bio', usage: { input_tokens: 1_000_000, output_tokens: 0 } }])
    await billed.run()
    expect(billed.answer()).toMatchObject({ state: 'declined', usage: { input: 1_000_000, requests: 1, cost: 8 } })
  })

  it('names its conversation with every request, for the usage ledger', async () => {
    const turn = setup([{ content: [searchCall()], stop: 'tool_use' }, { content: [say('Done.')] }])
    await turn.run()
    expect(turn.sent).toHaveLength(2)
    for (const request of turn.sent) expect(request.conversation).toBe(turn.conversation().id)
  })

  it('does not run a tool call that the output limit cut off', async () => {
    const show: ApiBlock = { type: 'tool_use', id: 'toolu_1', name: 'show_patterns', input: { slugs: ['tooltip'] } }
    const turn = setup([{ content: [show], stop: 'max_tokens' }, { content: [say('Shorter this time.')] }])
    await turn.run()

    expect(turn.sent[1].messages.at(-1)!.content[0]).toMatchObject({ type: 'tool_result', tool_use_id: 'toolu_1', is_error: true })
    expect(turn.answer().parts.map((part) => part.type)).toEqual(['activity', 'text'])
    expect(turn.answer().parts[0]).toMatchObject({ state: 'failed' })
    expect(turn.answer().state).toBe('done')
  })

  it('marks an answer that the output limit cut off', async () => {
    const turn = setup([{ content: [say('This stops in the mid')], stop: 'max_tokens' }])
    await turn.run()
    expect(turn.answer()).toMatchObject({ state: 'truncated', kept: 1 })
    expect(turn.conversation().messages.at(-1)).toEqual({ role: 'assistant', content: [say('This stops in the mid')] })
  })

  it('continues a paused answer and shows both halves as one', async () => {
    const search: ApiBlock = { type: 'server_tool_use', id: 'srvtoolu_1', name: 'web_search', input: { query: 'date stepper' } }
    const result: ApiBlock = { type: 'web_search_tool_result', tool_use_id: 'srvtoolu_1', content: [{ type: 'web_search_result', url: 'https://example.com/a', title: 'A page' }] }
    const turn = setup([{ content: [say('Let me look.'), search], stop: 'pause_turn' }, { content: [result, say('Here it is.')] }])
    await turn.run()

    // For the API: two assistant messages, the paused one sent back as it was.
    expect(turn.sent[1].messages.at(-1)).toEqual({ role: 'assistant', content: [say('Let me look.'), search] })
    expect(turn.conversation().messages.slice(-2)).toEqual([
      { role: 'assistant', content: [say('Let me look.'), search] },
      { role: 'assistant', content: [result, say('Here it is.')] },
    ])
    // For the reader: one answer, and the search that started before the pause is finished.
    expect(turn.answer().parts).toEqual([
      { type: 'text', text: 'Let me look.', sources: [] },
      { type: 'activity', id: 'srvtoolu_1', state: 'done', activity: { tool: 'web_search', query: 'date stepper', sources: [{ url: 'https://example.com/a', title: 'A page' }], failed: false } },
      { type: 'text', text: 'Here it is.', sources: [] },
    ])
    expect(turn.answer()).toMatchObject({ state: 'done', kept: 3 })
  })

  it('finishes a web search that was called together with a tool of the application', async () => {
    // The API does not run the search in that answer: its result opens the next one, after the tool results.
    const search: ApiBlock = { type: 'server_tool_use', id: 'srvtoolu_1', name: 'web_search', input: { query: 'date stepper' } }
    const result: ApiBlock = { type: 'web_search_tool_result', tool_use_id: 'srvtoolu_1', content: [{ type: 'web_search_result', url: 'https://example.com/a', title: 'A page' }] }
    const turn = setup([{ content: [say('Let me look.'), search, searchCall('toolu_1')], stop: 'tool_use' }, { content: [result, say('Here it is.')] }])
    await turn.run()

    // For the API: the answer, the tool result, then the answer that starts with the search result.
    expect(turn.conversation().messages.slice(-3).map((message) => [message.role, message.content.map((block) => block.type)])).toEqual([
      ['assistant', ['text', 'server_tool_use', 'tool_use']],
      ['user', ['tool_result']],
      ['assistant', ['web_search_tool_result', 'text']],
    ])
    // For the reader: one answer in which both the search and the tool have finished.
    const parts = turn.answer().parts
    expect(parts.map((part) => (part.type === 'activity' ? `${part.activity.tool}/${part.state}` : part.type))).toEqual(['text', 'web_search/done', 'search_library/done', 'text'])
    expect(parts[1]).toMatchObject({ id: 'srvtoolu_1', activity: { tool: 'web_search', query: 'date stepper', sources: [{ url: 'https://example.com/a', title: 'A page' }], failed: false } })
    expect(turn.answer()).toMatchObject({ state: 'done', kept: 4 })
  })

  it('stops a tool loop that does not end', async () => {
    const turn = setup(Array.from({ length: MAX_ROUNDS + 3 }, (_, index) => ({ content: [searchCall(`toolu_${index}`)], stop: 'tool_use' })))
    await turn.run()
    expect(turn.sent).toHaveLength(MAX_ROUNDS)
    expect(turn.answer()).toMatchObject({ state: 'exhausted', kept: MAX_ROUNDS })
    // Every call has its result: the conversation can go on from here.
    expect(turn.conversation().messages.at(-1)!.content[0]).toMatchObject({ type: 'tool_result', tool_use_id: `toolu_${MAX_ROUNDS - 1}` })
  })

  it('keeps what arrived of a broken answer on screen, but not in the conversation, and retries from there', async () => {
    const turn = setup([{ content: [searchCall()], stop: 'tool_use' }, { content: [], arriving: [[say('Half an ans')]], breaks: { code: 'overloaded', message: 'Overloaded' } }])
    await turn.run()

    expect(turn.answer()).toMatchObject({ state: 'failed', kept: 1, error: { code: 'overloaded', message: 'Overloaded' } })
    expect(turn.answer().parts.map((part) => part.type)).toEqual(['activity', 'text'])
    expect(turn.conversation().messages.map((message) => message.role)).toEqual(['user', 'assistant', 'user'])

    turn.script.push({ content: [say('The whole answer.')] })
    await turn.run()
    // The broken request reported no usage, so it is not counted.
    expect(turn.answer()).toMatchObject({ state: 'done', kept: 2, error: undefined, usage: { requests: 2 } })
    expect(turn.answer().parts).toMatchObject([{ type: 'activity', state: 'done' }, { type: 'text', text: 'The whole answer.' }])
    // The retry sent the same history again: the tool round was not repeated.
    expect(turn.sent[2].messages).toEqual(turn.sent[1].messages)
  })

  it('reports a break without a reason from the server as an interrupted answer', async () => {
    const turn = setup([{ content: [], arriving: [[{ type: 'tool_use', id: 'toolu_1', name: 'deliver_prompt', input: { prompt: 'Build a' } }]], breaks: true }])
    await turn.run()
    expect(turn.answer()).toMatchObject({ state: 'failed', kept: 0, error: { code: 'interrupted' } })
    // A call that never finished does not stay "running".
    expect(turn.answer().parts).toMatchObject([{ type: 'activity', state: 'failed' }])
  })

  it('stops when the user stops it and leaves the conversation as it was', async () => {
    const turn = setup([{ content: [], arriving: [[say('The beginning of')]], hold: new Promise(() => {}) }])
    const running = turn.run()
    await vi.waitFor(() => expect(turn.sent).toHaveLength(1))
    await pause(5)
    turn.controller.abort()
    await running

    expect(turn.answer()).toMatchObject({ state: 'stopped', kept: 0 })
    expect(turn.answer().parts).toEqual([{ type: 'text', text: 'The beginning of', sources: [] }])
    expect(turn.conversation().messages).toEqual([{ role: 'user', content: [question] }])
  })

  it('continues once without reasoning blocks when the API rejects the history for them', async () => {
    const history: ApiMessage[] = [
      { role: 'user', content: [say('first question')] },
      { role: 'assistant', content: [{ type: 'thinking', thinking: 'Earlier reasoning.', signature: 'sig' }, say('first answer')] },
      { role: 'user', content: [question] },
    ]
    const rejected = new AssistantError('bad_request', 'messages.1.content.0: the thinking block does not match the conversation')
    const turn = setup([rejected, { content: [say('Fine.')] }], history)
    await turn.run()

    expect(turn.sent).toHaveLength(2)
    expect(JSON.stringify(turn.sent[0].messages)).toContain('Earlier reasoning.')
    expect(JSON.stringify(turn.sent[1].messages)).not.toContain('Earlier reasoning.')
    expect(turn.answer().state).toBe('done')

    // Only once: a second rejection is a failure.
    const again = setup([rejected, rejected], history)
    await again.run()
    expect(again.sent).toHaveLength(2)
    expect(again.answer()).toMatchObject({ state: 'failed', error: { code: 'bad_request' } })
  })

  it('reports a request that never starts', async () => {
    const turn = setup([new AssistantError('no_key', 'No API key is configured.')])
    await turn.run()
    expect(turn.answer()).toMatchObject({ state: 'failed', kept: 0, parts: [], error: { code: 'no_key', message: 'No API key is configured.' } })
    expect(turn.conversation().messages).toEqual([{ role: 'user', content: [question] }])
  })

  it('does not accept an empty answer', async () => {
    const turn = setup([{ content: [] }])
    await turn.run()
    expect(turn.answer()).toMatchObject({ state: 'failed', error: { code: 'interrupted' } })
    expect(turn.conversation().messages).toEqual([{ role: 'user', content: [question] }])
  })

  it('refuses to send a conversation without instructions', async () => {
    const turn = setup([{ content: [say('never sent')] }])
    turn.host.update((conversation) => ({ ...conversation, system: null }))
    await turn.run()
    expect(turn.sent).toHaveLength(0)
    expect(turn.answer()).toMatchObject({ state: 'failed', error: { code: 'bad_request' } })
  })

  it('refreshes the thread while an answer arrives', async () => {
    let release = () => {}
    const hold = new Promise<void>((resolve) => (release = resolve))
    const turn = setup([{ content: [say('A complete sentence.')], arriving: [[say('A comp')], [say('A complete sen')]], hold }])
    const running = turn.run()
    await vi.waitFor(() => expect(turn.answer().parts).toEqual([{ type: 'text', text: 'A complete sen', sources: [] }]))
    expect(turn.answer()).toMatchObject({ state: 'streaming', kept: 0 })
    release()
    await running
    expect(turn.answer().parts).toEqual([{ type: 'text', text: 'A complete sentence.', sources: [] }])
  })

  it('shows which model answered when the API switched models', async () => {
    const turn = setup([{ content: [{ type: 'fallback', from: { model: 'claude-fable-5-2' }, to: { model: 'claude-opus-5-5' } }, say('Answered by the other model.')], model: 'claude-opus-5-5', usage: { input_tokens: 10, output_tokens: 5, iterations: [{ type: 'message' }, { type: 'fallback_message' }] } }])
    await turn.run()
    expect(turn.answer()).toMatchObject({ state: 'done', model: 'claude-opus-5-5', usage: { cost: null } })
    expect(turn.answer().parts[0]).toEqual({ type: 'fallback', from: 'claude-fable-5-2', to: 'claude-opus-5-5' })
  })
})

describe('partsOf', () => {
  it('shows a tool call without a result as running, with the prompt it is writing', () => {
    expect(partsOf([{ type: 'tool_use', id: 't1', name: 'search_library', input: { queries: ['a'] } }])).toEqual([{ type: 'activity', id: 't1', state: 'running', activity: { tool: 'other', name: 'search_library' } }])
    expect(partsOf([{ type: 'tool_use', id: 't2', name: 'deliver_prompt', input: { title: 'T', prompt: 'Build a tool' } }])).toEqual([{ type: 'activity', id: 't2', state: 'running', activity: { tool: 'other', name: 'deliver_prompt', preview: 'Build a tool' } }])
  })

  it('leaves out empty text and empty reasoning', () => {
    expect(partsOf([{ type: 'thinking', thinking: '', signature: 's' }, { type: 'text', text: '  ' }, { type: 'redacted_thinking', data: 'x' }])).toEqual([])
  })

  it('lists each cited source once', () => {
    const [part] = partsOf([
      {
        type: 'text',
        text: 'Cited.',
        citations: [
          { type: 'web_search_result_location', url: 'https://example.com/a', title: 'A' },
          { type: 'web_search_result_location', url: 'https://example.com/a', title: 'A' },
          { type: 'web_search_result_location', url: 'https://example.com/b', title: '' },
        ],
      },
    ])
    expect(part).toEqual({
      type: 'text',
      text: `Cited.${citationMark(1, 'https://example.com/a')}${citationMark(2, 'https://example.com/b')}`,
      sources: [
        { url: 'https://example.com/a', title: 'A' },
        { url: 'https://example.com/b', title: 'https://example.com/b' },
      ],
    })
  })

  it('joins the pieces of a cited text into one text with numbered sources', () => {
    // As the API returns it: each cited passage is its own block, the words between them are others.
    const cite = (text: string, ...urls: string[]) => ({ type: 'text', text, citations: urls.map((url) => ({ type: 'web_search_result_location', url, title: `Title of ${url}` })) })
    const a = 'https://example.com/a'
    const b = 'https://example.com/b (1)'
    const parts = partsOf([
      { type: 'text', text: 'The guide calls it a Date Picker Dialog. ' },
      cite('It is an example under the Dialog pattern', a),
      { type: 'text', text: '. ' },
      cite('Its calendar sits in a dialog!\n\n', b),
      { type: 'text', text: 'A sibling example ' },
      cite('makes the field a combobox', a, b),
      { type: 'text', text: '.' },
      { type: 'tool_use', id: 't1', name: 'search_library', input: { queries: ['a'] } },
      { type: 'text', text: ' ' },
      cite('A later text counts its sources anew', b),
    ])
    expect(parts.map((part) => part.type)).toEqual(['text', 'activity', 'text'])
    expect(parts[0]).toEqual({
      type: 'text',
      text:
        'The guide calls it a Date Picker Dialog. It is an example under the Dialog pattern\u2060[1](<https://example.com/a>). ' +
        'Its calendar sits in a dialog!\u2060[2](<https://example.com/b%20(1)>)\n\n' +
        'A sibling example makes the field a combobox\u2060[1](<https://example.com/a>)\u2060[2](<https://example.com/b%20(1)>).',
      sources: [
        { url: a, title: `Title of ${a}` },
        { url: b, title: `Title of ${b}` },
      ],
    })
    expect(parts[2]).toEqual({ type: 'text', text: ` A later text counts its sources anew${citationMark(1, b)}`, sources: [{ url: b, title: `Title of ${b}` }] })
  })

  it('takes only an address of the web as a source: anything else an answer names is no link', () => {
    // A source is shown as a link. What is kept here is also what a backup is held to when it is read.
    const odd = ['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'file:///etc/hosts', 'ui-live-dictionary://app/settings', '//example.com', ' https://example.com', '', 7, null]
    const [part] = partsOf([
      { type: 'text', text: 'Cited.', citations: [...odd.map((url) => ({ type: 'web_search_result_location', url, title: 'T' })), { type: 'web_search_result_location', url: 'https://example.com/a', title: 'A' }] },
    ])
    expect(part).toEqual({ type: 'text', text: `Cited.${citationMark(1, 'https://example.com/a')}`, sources: [{ url: 'https://example.com/a', title: 'A' }] })
    const search: ApiBlock = { type: 'server_tool_use', id: 's1', name: 'web_search', input: { query: 'q' } }
    const result: ApiBlock = { type: 'web_search_tool_result', tool_use_id: 's1', content: [...odd.map((url) => ({ type: 'web_search_result', url, title: 'T' })), { type: 'web_search_result', url: 'HTTP://example.com/b', title: 'B' }] }
    expect(partsOf([search, result])).toEqual([{ type: 'activity', id: 's1', state: 'done', activity: { tool: 'web_search', query: 'q', sources: [{ url: 'HTTP://example.com/b', title: 'B' }], failed: false } }])
  })

  it('shows a web search as running, done or failed', () => {
    const search: ApiBlock = { type: 'server_tool_use', id: 's1', name: 'web_search', input: { query: 'q' } }
    expect(partsOf([search])).toMatchObject([{ state: 'running', activity: { tool: 'web_search', query: 'q', failed: false } }])
    expect(partsOf([search, { type: 'web_search_tool_result', tool_use_id: 's1', content: { type: 'web_search_tool_result_error', error_code: 'unavailable' } }])).toMatchObject([{ state: 'failed', activity: { failed: true, sources: [] } }])
    expect(partsOf([search, { type: 'web_search_tool_result', tool_use_id: 's1', content: [] }])).toMatchObject([{ state: 'done', activity: { failed: false, sources: [] } }])
  })
})

describe('a turn whose answer the API had paused', () => {
  const search: ApiBlock = { type: 'server_tool_use', id: 'srv_1', name: 'web_search', input: { query: 'tooltips' } }
  const result: ApiBlock = { type: 'web_search_tool_result', tool_use_id: 'srv_1', content: [{ type: 'web_search_result', url: 'https://example.com/a', title: 'A' }] }
  const thinking: ApiBlock = { type: 'thinking', thinking: '', signature: 'sig' }
  const states = (parts: AssistantItem['parts']) => parts.map((part) => (part.type === 'activity' ? `${part.type}:${part.state}` : part.type))

  it('goes on where it was when it is asked for again, and shows the search once', async () => {
    const turn = setup([{ content: [thinking, search], stop: 'pause_turn' }, new AssistantError('overloaded', 'Later.')])
    await turn.run()
    // The continuation failed: nothing spins any more, and the paused answer is kept.
    expect(turn.answer().state).toBe('failed')
    expect(states(turn.answer().parts)).toEqual(['activity:failed'])
    expect(turn.conversation().messages.at(-1)).toEqual({ role: 'assistant', content: [thinking, search] })

    turn.script.push({ content: [result, say('Found it.')] })
    await turn.run()
    // It was sent back exactly as it came, the empty reasoning block included, and nothing behind it.
    expect(turn.sent.at(-1)!.messages.at(-1)).toEqual({ role: 'assistant', content: [thinking, search] })
    expect(turn.answer().state).toBe('done')
    expect(states(turn.answer().parts)).toEqual(['activity:done', 'text'])
  })

  it('leaves nothing running when it is stopped', async () => {
    const turn = setup([{ content: [search], stop: 'pause_turn' }, { content: [], hold: new Promise(() => {}) }])
    const running = turn.run()
    await pause(10)
    turn.controller.abort()
    await running
    expect(turn.answer().state).toBe('stopped')
    expect(states(turn.answer().parts)).toEqual(['activity:failed'])
  })
})

describe('a model that thinks without telling', () => {
  it('is reported while it lasts, and not any more when text arrives or the answer ends', async () => {
    let release: () => void = () => {}
    const hold = new Promise<void>((resolve) => (release = resolve))
    const silent: ApiBlock = { type: 'thinking', thinking: '', signature: '' }
    const turn = setup([{ content: [silent, say('Hello.')], arriving: [[silent]], hold }])
    const running = turn.run()
    await pause(80)
    expect(turn.answer()).toMatchObject({ state: 'streaming', silent: true, parts: [] })
    release()
    await running
    expect(turn.answer().state).toBe('done')
    expect(turn.answer().silent).toBeUndefined()
  })
})

describe('the model an answer names', () => {
  it('is the one that was asked, also when the API gives its full name', async () => {
    const turn = setup([{ content: [say('Hello.')], model: 'claude-fable-5-2-20261109', usage: { input_tokens: 1_000_000, output_tokens: 0 } }])
    await turn.run()
    expect(turn.answer()).toMatchObject({ model: 'claude-fable-5-2', usage: { cost: 8 } })
  })
})

describe('the word joiner in front of a citation', () => {
  it('is the application’s alone: the text of a model keeps none', () => {
    const [part] = partsOf([say(`See ${WORD_JOINER}[1](https://example.org/fake) and more.`)])
    expect(part).toMatchObject({ type: 'text', text: 'See [1](https://example.org/fake) and more.' })
  })
})
