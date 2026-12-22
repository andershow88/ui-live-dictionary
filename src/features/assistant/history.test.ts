import { describe, expect, it } from 'vitest'
import { appendUser, awaitsServerTool, clientToolCalls, dropUnfinishedExchange, echo, expand, hasThinking, imageRef, openTurn, pausedAnswers, syncWebSearch, turns, webSearchOffered, withoutThinking } from './history'
import type { ApiBlock, ApiMessage, StoredImage } from './types'

const text = (value: string): ApiBlock => ({ type: 'text', text: value })
const user = (...content: ApiBlock[]): ApiMessage => ({ role: 'user', content })
const assistant = (...content: ApiBlock[]): ApiMessage => ({ role: 'assistant', content })
const offer: ApiMessage = { role: 'system', content: [{ type: 'tool_addition', tool: { type: 'tool_reference', name: 'web_search' } }] }
const withdraw: ApiMessage = { role: 'system', content: [{ type: 'tool_removal', tool: { type: 'tool_reference', name: 'web_search' } }] }

describe('appendUser', () => {
  it('starts a conversation and follows an answer with a new turn', () => {
    expect(appendUser([], [text('a')])).toEqual([user(text('a'))])
    expect(appendUser([user(text('a')), assistant(text('b'))], [text('c')])).toEqual([user(text('a')), assistant(text('b')), user(text('c'))])
  })

  it('extends a turn the model has not answered instead of adding a second user turn', () => {
    const stopped = [user(text('a')), assistant(text('b')), user(text('first try'))]
    expect(appendUser(stopped, [text('second try')])).toEqual([user(text('a')), assistant(text('b')), user(text('first try'), text('second try'))])
  })

  it('puts a question after pending tool results, in the same turn', () => {
    const results: ApiBlock = { type: 'tool_result', tool_use_id: 't1', content: 'ok' }
    const pending = [user(text('a')), assistant({ type: 'tool_use', id: 't1', name: 'search_library', input: {} }), user(results)]
    expect(appendUser(pending, [text('and now?')]).at(-1)).toEqual(user(results, text('and now?')))
  })

  it('drops a system message left at the end by a request that produced nothing', () => {
    expect(appendUser([user(text('first try')), offer], [text('second try')])).toEqual([user(text('first try'), text('second try'))])
  })

  it('does not change the list it was given', () => {
    const before = [user(text('a'))]
    appendUser(before, [text('b')])
    expect(before).toEqual([user(text('a'))])
  })
})

describe('web search switch', () => {
  it('starts off and follows the last switch', () => {
    expect(webSearchOffered([user(text('a'))])).toBe(false)
    expect(webSearchOffered([user(text('a')), offer, assistant(text('b'))])).toBe(true)
    expect(webSearchOffered([user(text('a')), offer, assistant(text('b')), user(text('c')), withdraw])).toBe(false)
  })

  it('adds a switch after the newest user turn only when the state changes', () => {
    const asked = [user(text('a'))]
    expect(syncWebSearch(asked, false)).toEqual(asked)
    expect(syncWebSearch(asked, true)).toEqual([...asked, offer])

    const on = [user(text('a')), offer, assistant(text('b')), user(text('c'))]
    expect(syncWebSearch(on, true)).toEqual(on)
    expect(syncWebSearch(on, false)).toEqual([...on, withdraw])
  })

  it('replaces a switch that no answer followed', () => {
    // The user turned web search on, stopped the answer, turned it off and asked again.
    expect(syncWebSearch([user(text('a')), offer], false)).toEqual([user(text('a'))])
    expect(syncWebSearch([user(text('a')), offer], true)).toEqual([user(text('a')), offer])
  })

  it('never puts a switch behind an answer', () => {
    const answered = [user(text('a')), assistant(text('b'))]
    expect(syncWebSearch(answered, true)).toEqual(answered)
  })

  it('refers to the declared tool, and defines it in the message for a conversation with the earlier declaration', () => {
    const asked = [user(text('a'))]
    const declared = [{ name: 'show_patterns' }, { type: 'web_search_20260318', name: 'web_search', max_uses: 3, allowed_callers: ['direct'], defer_loading: true }]
    expect(syncWebSearch(asked, true, declared)).toEqual([...asked, offer])

    // Declared without `allowed_callers`: the API cannot offer that tool by reference, and the list must not change.
    const earlier = [{ name: 'show_patterns' }, { type: 'web_search_20260318', name: 'web_search', max_uses: 3, defer_loading: true }]
    const defined: ApiMessage = { role: 'system', content: [{ type: 'tool_addition', tool: { type: 'tool_definition', definition: { type: 'web_search_20260318', name: 'web_search', max_uses: 3, allowed_callers: ['direct'] } } }] }
    expect(syncWebSearch(asked, true, earlier)).toEqual([...asked, defined])
    expect(earlier[1]).toEqual({ type: 'web_search_20260318', name: 'web_search', max_uses: 3, defer_loading: true })
    // Either form counts as offered, and withdrawing always names the tool.
    const on = [...asked, defined, assistant(text('b')), user(text('c'))]
    expect(webSearchOffered(on)).toBe(true)
    expect(syncWebSearch(on, true, earlier)).toEqual(on)
    expect(syncWebSearch(on, false, earlier)).toEqual([...on, withdraw])
  })
})

describe('turns and openTurn', () => {
  it('ignores system messages', () => {
    expect(turns([user(text('a')), offer, assistant(text('b'))])).toEqual([user(text('a')), assistant(text('b'))])
    expect(openTurn([user(text('a')), offer])).toEqual(user(text('a')))
    expect(openTurn([user(text('a')), offer, assistant(text('b'))])).toBeNull()
    expect(openTurn([])).toBeNull()
  })
})

describe('echo', () => {
  it('returns an equal copy when no model switch happened', () => {
    const content: ApiBlock[] = [{ type: 'thinking', thinking: 'x', signature: 's' }, text('a'), { type: 'tool_use', id: 't1', name: 'search_library', input: { queries: ['a'] } }]
    const copy = echo(content)
    expect(copy).toEqual(content)
    expect(copy).not.toBe(content)
    expect(copy[2]).not.toBe(content[2])
  })

  it('leaves out what the first model left unfinished before a switch', () => {
    const fallback: ApiBlock = { type: 'fallback', from: { model: 'claude-fable-5-2' }, to: { model: 'claude-opus-5-5' } }
    const answered: ApiBlock = { type: 'server_tool_use', id: 's1', name: 'web_search', input: { query: 'a' } }
    const result: ApiBlock = { type: 'web_search_tool_result', tool_use_id: 's1', content: [] }
    const unanswered: ApiBlock = { type: 'server_tool_use', id: 's2', name: 'web_search', input: { query: 'b' } }
    const after: ApiBlock[] = [{ type: 'thinking', thinking: 'second model', signature: 's' }, text('answer'), { type: 'tool_use', id: 't2', name: 'show_patterns', input: { slugs: ['tooltip'] } }]
    const content: ApiBlock[] = [{ type: 'thinking', thinking: 'first model', signature: 's' }, text('partial'), answered, result, unanswered, { type: 'tool_use', id: 't1', name: 'search_library', input: {} }, fallback, ...after]

    expect(echo(content)).toEqual([text('partial'), answered, result, fallback, ...after])
  })

  it('uses the last switch when there are several', () => {
    const first: ApiBlock = { type: 'fallback', from: { model: 'a' }, to: { model: 'b' } }
    const second: ApiBlock = { type: 'fallback', from: { model: 'b' }, to: { model: 'c' } }
    const content: ApiBlock[] = [first, { type: 'thinking', thinking: 'between', signature: 's' }, text('kept'), second, text('final')]
    expect(echo(content)).toEqual([first, text('kept'), second, text('final')])
  })
})

describe('clientToolCalls', () => {
  it('lists the calls the application has to run', () => {
    const call: ApiBlock = { type: 'tool_use', id: 't1', name: 'search_library', input: {} }
    expect(clientToolCalls([text('a'), call, { type: 'server_tool_use', id: 's1', name: 'web_search', input: {} }])).toEqual([call])
  })

  it('ignores calls of a model that was replaced', () => {
    const late: ApiBlock = { type: 'tool_use', id: 't2', name: 'show_patterns', input: {} }
    expect(clientToolCalls([{ type: 'tool_use', id: 't1', name: 'search_library', input: {} }, { type: 'fallback', from: { model: 'a' }, to: { model: 'b' } }, late])).toEqual([late])
  })
})

describe('dropUnfinishedExchange', () => {
  it('removes the last question and everything after it', () => {
    const done = [user(text('a')), assistant(text('b'))]
    expect(dropUnfinishedExchange([...done, user(text('declined question'))])).toEqual(done)
    expect(dropUnfinishedExchange([user(text('only question'))])).toEqual([])
  })

  it('removes the tool rounds of the declined exchange too', () => {
    const done = [user(text('a')), assistant(text('b'))]
    const call = assistant({ type: 'tool_use', id: 't1', name: 'search_library', input: {} })
    const results = user({ type: 'tool_result', tool_use_id: 't1', content: 'ok' })
    expect(dropUnfinishedExchange([...done, user(text('question')), offer, call, results])).toEqual(done)
  })

  it('treats a question that was merged into tool results as part of the exchange before it', () => {
    const first = user(text('first question'))
    const call = assistant({ type: 'tool_use', id: 't1', name: 'search_library', input: {} })
    const merged = user({ type: 'tool_result', tool_use_id: 't1', content: 'ok' }, text('follow-up typed after a stop'))
    expect(dropUnfinishedExchange([first, call, merged])).toEqual([])
  })
})

describe('reasoning blocks', () => {
  const history = [user(text('a')), assistant({ type: 'thinking', thinking: 'x', signature: 's' }, { type: 'redacted_thinking', data: 'y' }, text('b')), user(text('c'))]

  it('are found and removed without touching anything else', () => {
    expect(hasThinking(history)).toBe(true)
    const stripped = withoutThinking(history)
    expect(stripped).toEqual([user(text('a')), assistant(text('b')), user(text('c'))])
    expect(hasThinking(stripped)).toBe(false)
    expect(stripped[0]).toBe(history[0])
  })
})

describe('expand', () => {
  const image: StoredImage = { id: 'i1', name: 'shot.png', mediaType: 'image/png', data: 'QUJD', width: 10, height: 10 }

  it('replaces image references by the image data', () => {
    const [message] = expand([user(text('what is this?'), imageRef('i1'))], { i1: image })
    expect(message.content).toEqual([text('what is this?'), { type: 'image', source: { type: 'base64', media_type: 'image/png', data: 'QUJD' } }])
  })

  it('gives the same result every time and leaves other messages as they are', () => {
    const answer = assistant(text('b'))
    const plain = user(text('c'))
    const messages = [user(imageRef('i1')), answer, plain]
    expect(JSON.stringify(expand(messages, { i1: image }))).toBe(JSON.stringify(expand(messages, { i1: image })))
    expect(expand(messages, { i1: image })[1]).toBe(answer)
    expect(expand(messages, { i1: image })[2]).toBe(plain)
  })

  it('says so when an image is gone', () => {
    expect(expand([user(imageRef('gone'))], {})[0].content).toEqual([text('[An attached image is no longer available.]')])
  })

  it('takes no image for a reference that names what every object has', () => {
    // A conversation holds its images under their ids: `constructor` is none of them, whatever an object answers to it.
    for (const id of ['constructor', 'toString', 'hasOwnProperty', '__proto__']) {
      expect(expand([user(imageRef(id))], { i1: image })[0].content, id).toEqual([text('[An attached image is no longer available.]')])
    }
    expect(expand([user({ type: 'image', source: { type: 'ref' } })], { i1: image })[0].content).toEqual([text('[An attached image is no longer available.]')])
  })
})

describe('an answer the API had paused', () => {
  const search: ApiBlock = { type: 'server_tool_use', id: 'srv_1', name: 'web_search', input: { query: 'x' } }
  const paused: ApiMessage = { role: 'assistant', content: [{ type: 'thinking', thinking: '', signature: 's' }, search] }

  it('is every answer behind the last turn of the user', () => {
    const question = user(text('Look it up.'))
    expect(pausedAnswers([question])).toEqual([])
    expect(pausedAnswers([question, paused])).toEqual([paused])
    expect(pausedAnswers([question, assistant(text('An answer.')), question, paused, paused])).toEqual([paused, paused])
  })

  it('waits for a web search that has no result yet', () => {
    expect(awaitsServerTool(paused.content)).toBe(true)
    expect(awaitsServerTool([search, { type: 'web_search_tool_result', tool_use_id: 'srv_1', content: [] }])).toBe(false)
    expect(awaitsServerTool([{ type: 'tool_use', id: 'toolu_1', name: 'search_library', input: {} }])).toBe(false)
  })
})
