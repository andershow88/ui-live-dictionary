import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { newConversation } from './history'
import type { ConversationStore } from './persistence'
import type { Conversation } from './types'

/*
 * The store over a database a test can break. What is asked here: what the store says about conversations it
 * could not read or could not write (a backup and an import tell the person), and that an id which is a name
 * every object has (`constructor`: it can stand in the address bar) is no conversation.
 */
const database = vi.hoisted(() => ({ broken: false, brokenList: false, slow: 0, slowRead: 0, held: new Map<string, unknown>() }))

vi.mock('./persistence', async (original) => {
  const actual = await original<typeof import('./persistence')>()
  const guarded = <Result>(run: () => Result): Promise<Result> => (database.broken ? Promise.reject(new Error('the database failed')) : Promise.resolve(run()))
  const held = database.held as Map<string, Conversation>
  const store: ConversationStore = {
    summaries: () => (database.brokenList ? Promise.reject(new Error('the list failed')) : guarded(() => [...held.values()].map(actual.summaryOf).sort((a, b) => b.updated - a.updated))),
    load: async (id) => {
      const found = await guarded(() => held.get(id) ?? null)
      if (database.slowRead) await new Promise((resolve) => setTimeout(resolve, database.slowRead))
      return found
    },
    save: async (conversation) => {
      if (database.slow) await new Promise((resolve) => setTimeout(resolve, database.slow))
      return guarded(() => void held.set(conversation.id, conversation))
    },
    remove: (id) => guarded(() => void held.delete(id)),
    clear: () => guarded(() => held.clear()),
  }
  return { ...actual, createConversationStore: () => actual.createConversationStore(() => store) }
})

const chat = (id: string, updated: number): Conversation => ({ ...newConversation(id, 1), title: `Title ${id}`, updated })

async function freshStore() {
  vi.resetModules()
  return (await import('./store')).useAssistant
}

beforeEach(() => {
  database.broken = database.brokenList = false
  database.slow = database.slowRead = 0
  database.held.clear()
})
afterEach(() => vi.restoreAllMocks())

describe('the conversations of a backup', () => {
  it('are all of them while the database can be read, and an import is stored', async () => {
    const useAssistant = await freshStore()
    expect(await useAssistant.getState().importConversations([chat('chat-a', 5), chat('chat-b', 6)])).toEqual({ added: 2, kept: 0, stored: true })
    expect([...database.held.keys()].sort()).toEqual(['chat-a', 'chat-b'])
    const { conversations, incomplete } = await useAssistant.getState().exportConversations()
    expect(conversations.map((conversation) => conversation.id)).toEqual(['chat-b', 'chat-a'])
    expect(incomplete).toBe(false)
    expect(useAssistant.getState().persistent).toBe(true)
  })

  it('are marked incomplete when the database cannot be read: only what this session holds is in the list', async () => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const useAssistant = await freshStore()
    await useAssistant.getState().importConversations([chat('chat-a', 5), chat('chat-b', 6)])
    // One of them is opened: it is in memory from now on.
    expect(await useAssistant.getState().open('chat-a')).toBe(true)
    database.broken = true
    const { conversations, incomplete } = await useAssistant.getState().exportConversations()
    expect(incomplete).toBe(true)
    expect(conversations.map((conversation) => conversation.id)).toEqual(['chat-a'])
    // The assistant's own notice about conversations that are not saved follows the same fact.
    expect(useAssistant.getState().persistent).toBe(false)
    expect(warned).toHaveBeenCalled()
  })

  it('are marked incomplete, too, when only the list could not be read', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const useAssistant = await freshStore()
    await useAssistant.getState().importConversations([chat('chat-a', 5)])
    // Another window has added one, and this one can read everything but the list of them.
    database.held.set('chat-b', chat('chat-b', 6))
    database.brokenList = true
    const { conversations, incomplete } = await useAssistant.getState().exportConversations()
    expect(conversations.map((conversation) => conversation.id)).toEqual(['chat-a'])
    expect(incomplete).toBe(true)
  })

  it('are reported as not stored when the database does not take an import: they are there for the session', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const useAssistant = await freshStore()
    database.broken = true
    expect(await useAssistant.getState().importConversations([chat('chat-a', 5)])).toEqual({ added: 1, kept: 0, stored: false })
    expect(database.held.size).toBe(0)
    expect(useAssistant.getState().summaries.map((summary) => summary.id)).toEqual(['chat-a'])
    expect(await useAssistant.getState().open('chat-a')).toBe(true)
    expect(useAssistant.getState().persistent).toBe(false)
  })
})

describe('an id that is a name every object has', () => {
  const NAMES = ['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__']

  it('is no conversation: nothing is opened, sent, retried, renamed or confirmed for it', async () => {
    const useAssistant = await freshStore()
    for (const id of NAMES) {
      expect(await useAssistant.getState().open(id), id).toBe(false)
      expect(useAssistant.getState().send(id, { text: 'hello', images: [] }), id).toBeNull()
      expect(() => useAssistant.getState().retry(id), id).not.toThrow()
      await expect(useAssistant.getState().rename(id, 'A title'), id).resolves.toBeUndefined()
      await expect(useAssistant.getState().confirmProposal(id, 'part-1'), id).resolves.toBeUndefined()
    }
    expect(useAssistant.getState().loaded).toEqual({})
    expect(useAssistant.getState().running).toBeNull()
    expect(database.held.size).toBe(0)
  })

  it('is not taken for a conversation in memory when the device holds one under it: a backup gets what is stored', async () => {
    const useAssistant = await freshStore()
    // A database can hold such an id (written by hand, or by a version that did not check it).
    for (const id of NAMES) database.held.set(id, chat(id, 7))
    database.held.set('chat-a', chat('chat-a', 5))
    const { conversations, incomplete } = await useAssistant.getState().exportConversations()
    expect(incomplete).toBe(false)
    expect(conversations).toHaveLength(NAMES.length + 1)
    // Each entry is the conversation the device stores, not what an empty record answers to that name (a function).
    for (const conversation of conversations) expect(conversation).toEqual(chat(conversation.id, conversation.id === 'chat-a' ? 5 : 7))
    expect(conversations.map((conversation) => conversation.id).sort()).toEqual([...NAMES, 'chat-a'].sort())
  })
})

/** Locks as a browser has them, shared by the "windows" of a test. */
function lockManager() {
  const held = new Map<string, Promise<unknown>>()
  return {
    query: async () => ({ held: [...held.keys()].map((name) => ({ name, mode: 'exclusive' as const })), pending: [] }),
    async request(name: string, second: unknown, third?: (lock: unknown) => unknown) {
      const { mode, ifAvailable, signal } = (typeof second === 'object' ? second : {}) as { mode?: string; ifAvailable?: boolean; signal?: AbortSignal }
      const shared = mode === 'shared'
      const run = (third ?? second) as (lock: unknown) => unknown
      if (ifAvailable && held.has(name)) return run(null)
      const given = new Promise<never>((_, reject) => signal?.addEventListener('abort', () => reject(signal.reason)))
      given.catch(() => undefined)
      while (held.has(name)) await Promise.race([held.get(name)!.catch(() => undefined), given])
      const turn = Promise.resolve(run({ name }))
      if (shared) return turn
      held.set(name, turn)
      try {
        return await turn
      } finally {
        held.delete(name)
      }
    },
  }
}

describe('two windows with the same conversations', () => {
  const settled = () => new Promise((resolve) => setTimeout(resolve, 30))
  const texts = (conversation: Conversation) => conversation.items.map((item) => (item.kind === 'user' ? item.text : item.state))
  const question = (text: string) => ({ kind: 'user' as const, id: `u-${text}`, at: 1, text, images: [] })
  /** The answer a "server" gives, and the moment it comes. */
  let answer: () => void
  beforeEach(() => void Object.defineProperty(navigator, 'locks', { value: lockManager(), configurable: true }))
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'locks')
    vi.doUnmock('./runner')
  })

  /** A window whose turns wait for `answer()`. */
  async function window() {
    vi.resetModules()
    vi.doMock('./runner', async (original) => ({
      ...(await original<typeof import('./runner')>()),
      runTurn: async (host: { update: (change: (conversation: Conversation) => Conversation, save?: boolean) => void }, _options: unknown, itemId: string) => {
        await new Promise<void>((resolve) => (answer = resolve))
        host.update((conversation) => ({ ...conversation, updated: Date.now(), items: conversation.items.map((item) => (item.kind === 'assistant' && item.id === itemId ? { ...item, state: 'done' as const } : item)) }), true)
      },
    }))
    return (await import('./store')).useAssistant
  }

  it('do not undo what the other one has added', async () => {
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first')] })
    const one = await window()
    const two = await window()
    await one.getState().open('chat-a')
    await two.getState().open('chat-a')
    expect(one.getState().send('chat-a', { text: 'second', images: [] })).toBe('chat-a')
    await settled()
    // The other window shows the question at once, knows that it is being answered, and cannot ask in between.
    expect(texts(two.getState().loaded['chat-a'])).toEqual(['first', 'second', 'streaming'])
    expect(two.getState().elsewhere).toEqual(['chat-a'])
    expect(two.getState().send('chat-a', { text: 'in between', images: [] })).toBeNull()
    answer()
    await settled()
    expect(texts(two.getState().loaded['chat-a'])).toEqual(['first', 'second', 'done'])
    expect(two.getState().elsewhere).toEqual([])
    // What the second window stores now contains what the first one added.
    await two.getState().rename('chat-a', 'A new name')
    await settled()
    expect(texts(database.held.get('chat-a') as Conversation)).toEqual(['first', 'second', 'done'])
    expect(one.getState().loaded['chat-a'].title).toBe('A new name')
  })

  it('do not take an answer for broken off that the other one is still receiving', async () => {
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first')] })
    const one = await window()
    await one.getState().open('chat-a')
    one.getState().send('chat-a', { text: 'second', images: [] })
    await settled()
    // Opened while the answer is on its way: it is neither marked as failed nor stored that way.
    const two = await window()
    await two.getState().open('chat-a')
    expect(texts(two.getState().loaded['chat-a'])).toEqual(['first', 'second', 'streaming'])
    expect(texts(database.held.get('chat-a') as Conversation)).toEqual(['first', 'second', 'streaming'])
    answer()
    await settled()
    expect(texts(two.getState().loaded['chat-a'])).toEqual(['first', 'second', 'done'])
  })

  it('answer both when they are asked at the same moment: one after the other, and neither question is lost', async () => {
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first')] })
    const one = await window()
    const two = await window()
    await one.getState().open('chat-a')
    await two.getState().open('chat-a')
    // Neither can have heard of the other yet.
    expect(one.getState().send('chat-a', { text: 'from one', images: [] })).toBe('chat-a')
    expect(two.getState().send('chat-a', { text: 'from two', images: [] })).toBe('chat-a')
    await settled()
    // The one that waits has stored nothing: what is stored is the turn that is running.
    expect(texts(database.held.get('chat-a') as Conversation)).toEqual(['first', 'from one', 'streaming'])
    answer()
    await settled()
    expect(texts(two.getState().loaded['chat-a'])).toEqual(['first', 'from one', 'done', 'from two', 'streaming'])
    answer()
    await settled()
    const all = ['first', 'from one', 'done', 'from two', 'done']
    expect(texts(database.held.get('chat-a') as Conversation)).toEqual(all)
    for (const store of [one, two]) {
      expect(texts(store.getState().loaded['chat-a'])).toEqual(all)
      expect(store.getState().running).toBeNull()
      expect(store.getState().elsewhere).toEqual([])
    }
  })

  it('do not run a turn again that the other one has just run again', async () => {
    const failed = { kind: 'assistant' as const, id: 'a-1', at: 1, model: 'claude-opus-5-6', state: 'failed' as const, parts: [], kept: 0, usage: null }
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], messages: [{ role: 'user', content: [{ type: 'text', text: 'first' }] }], items: [question('first'), failed] })
    const one = await window()
    const two = await window()
    await one.getState().open('chat-a')
    await two.getState().open('chat-a')
    one.getState().retry('chat-a')
    two.getState().retry('chat-a')
    await settled()
    answer()
    await settled()
    // "Try again" was pressed in both: it was asked once.
    expect(two.getState().running).toBeNull()
    expect(texts(two.getState().loaded['chat-a'])).toEqual(['first', 'done'])
  })

  it('withdraw a question that is stopped while it waits for the other one', async () => {
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first')] })
    const one = await window()
    const two = await window()
    await one.getState().open('chat-a')
    await two.getState().open('chat-a')
    one.getState().send('chat-a', { text: 'from one', images: [] })
    two.getState().send('chat-a', { text: 'from two', images: [] })
    await settled()
    two.getState().stop()
    await settled()
    // It does not wait for the other window to be through, and knows whose turn it is.
    expect(two.getState().running).toBeNull()
    expect(two.getState().elsewhere).toEqual(['chat-a'])
    answer()
    await settled()
    for (const conversation of [database.held.get('chat-a') as Conversation, two.getState().loaded['chat-a']]) expect(texts(conversation)).toEqual(['first', 'from one', 'done'])
    expect(two.getState().elsewhere).toEqual([])
  })

  it('leave a conversation to the one that is answering in it: a change here is refused, not lost', async () => {
    const proposal = { type: 'proposal' as const, id: 'p-1', state: 'open' as const, proposal: { slug: 'x', name: 'X' }, check: { exact: null, similar: [], requested: [] } } as unknown as Extract<Conversation['items'][number], { kind: 'assistant' }>['parts'][number]
    const earlier = { kind: 'assistant' as const, id: 'a-1', at: 1, model: 'claude-opus-5-6', state: 'done' as const, parts: [proposal], kept: 1, usage: null }
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first'), earlier] })
    const one = await window()
    const two = await window()
    await one.getState().open('chat-a')
    await two.getState().open('chat-a')
    one.getState().send('chat-a', { text: 'second', images: [] })
    await settled()
    // A third one is opened now: it has not been told, and asks.
    const three = await window()
    await three.getState().init()
    // A backup that is imported there does not replace the conversation.
    expect(await three.getState().importConversations([{ ...chat('chat-a', Date.now() + 1000), title: 'From a file' }])).toEqual({ added: 0, kept: 1, stored: true })
    for (const other of [two, three]) {
      await expect(other.getState().rename('chat-a', 'Renamed elsewhere')).rejects.toThrow('This conversation is being answered in another window.')
      await expect(other.getState().dismissProposal('chat-a', 'p-1')).rejects.toThrow('This conversation is being answered in another window.')
      await expect(other.getState().confirmProposal('chat-a', 'p-1')).rejects.toThrow('This conversation is being answered in another window.')
    }
    // The window that is answering can change what it likes.
    await one.getState().rename('chat-a', 'Renamed here')
    await one.getState().dismissProposal('chat-a', 'p-1')
    answer()
    await settled()
    // And afterwards everybody can.
    expect((database.held.get('chat-a') as Conversation).title).toBe('Renamed here')
    await two.getState().rename('chat-a', 'Renamed afterwards')
    await settled()
    const stored = database.held.get('chat-a') as Conversation
    expect([stored.title, ...texts(stored)]).toEqual(['Renamed afterwards', 'first', 'done', 'second', 'done'])
    expect(stored.items[1]).toMatchObject({ parts: [{ state: 'dismissed' }] })
    expect(one.getState().loaded['chat-a'].title).toBe('Renamed afterwards')
  })

  it('make several changes in a row without taking their own for one of the other window', async () => {
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first')] })
    const one = await window()
    await one.getState().open('chat-a')
    database.slow = 20
    await Promise.all(['A', 'B', 'C'].map((title) => one.getState().rename('chat-a', title)))
    expect((database.held.get('chat-a') as Conversation).title).toBe('C')
  })

  it('are free for the next question as soon as the answer is there, however slowly it is stored', async () => {
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first')] })
    const one = await window()
    const two = await window()
    await one.getState().open('chat-a')
    await two.getState().open('chat-a')
    one.getState().send('chat-a', { text: 'second', images: [] })
    await settled()
    database.slow = 120
    answer()
    await vi.waitFor(() => expect(texts(one.getState().loaded['chat-a'])).toEqual(['first', 'second', 'done']))
    await Promise.resolve()
    expect(one.getState().running).toBeNull()
    // The other window waits until the end can be read.
    expect(two.getState().elsewhere).toEqual(['chat-a'])
    expect(one.getState().send('chat-a', { text: 'third', images: [] })).toBe('chat-a')
    database.slow = 0
    await vi.waitFor(() => expect(texts(database.held.get('chat-a') as Conversation)).toEqual(['first', 'second', 'done', 'third', 'streaming']))
    answer()
    await settled()
    for (const store of [one, two]) {
      expect(texts(store.getState().loaded['chat-a'])).toEqual(['first', 'second', 'done', 'third', 'done'])
      expect(store.getState().running).toBeNull()
      expect(store.getState().elsewhere).toEqual([])
    }
  })

  it('never take an answer for broken off because its end is stored a moment later', async () => {
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first')] })
    const one = await window()
    const two = await window()
    await one.getState().open('chat-a')
    await two.getState().open('chat-a')
    database.slow = 40
    one.getState().send('chat-a', { text: 'second', images: [] })
    await vi.waitFor(() => expect(texts(two.getState().loaded['chat-a'])).toContain('streaming'))
    const seen = new Set<string>()
    const stop = two.subscribe((state) => seen.add(String(texts(state.loaded['chat-a']).at(-1))))
    answer()
    await vi.waitFor(() => expect(texts(two.getState().loaded['chat-a'])).toEqual(['first', 'second', 'done']))
    await vi.waitFor(() => expect(two.getState().elsewhere).toEqual([]))
    stop()
    expect(seen).toContain('done')
    expect(seen).not.toContain('failed')
  })

  it('free a conversation only with what the other one has stored: a question asked at once does not cost the answer', async () => {
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first')] })
    const one = await window()
    const two = await window()
    await one.getState().open('chat-a')
    await two.getState().open('chat-a')
    one.getState().send('chat-a', { text: 'second', images: [] })
    await settled()
    expect(two.getState().elsewhere).toEqual(['chat-a'])
    // Reading takes a while, and somebody has a finger on Enter: the question goes out in the first moment that lets it.
    database.slowRead = 40
    const sent = new Promise<void>((resolve) => {
      const stop = two.subscribe((state) => {
        if (state.elsewhere.length || state.running) return
        stop()
        expect(two.getState().send('chat-a', { text: 'third', images: [] })).toBe('chat-a')
        resolve()
      })
    })
    answer()
    await sent
    database.slowRead = 0
    await vi.waitFor(() => expect(texts(database.held.get('chat-a') as Conversation)).toEqual(['first', 'second', 'done', 'third', 'streaming']))
    answer()
    await settled()
    for (const store of [one, two]) expect(texts(store.getState().loaded['chat-a'])).toEqual(['first', 'second', 'done', 'third', 'done'])
  })

  it('never write over what they have not heard of', async () => {
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first')] })
    // Locks, but not a word between the windows.
    vi.stubGlobal('BroadcastChannel', undefined)
    const one = await window()
    const two = await window()
    await one.getState().open('chat-a')
    await two.getState().open('chat-a')
    one.getState().send('chat-a', { text: 'second', images: [] })
    await settled()
    answer()
    await settled()
    expect(texts(two.getState().loaded['chat-a'])).toEqual(['first'])
    two.getState().send('chat-a', { text: 'third', images: [] })
    await settled()
    answer()
    await settled()
    const all = ['first', 'second', 'done', 'third', 'done']
    expect(texts(database.held.get('chat-a') as Conversation)).toEqual(all)
    expect(texts(two.getState().loaded['chat-a'])).toEqual(all)
    vi.unstubAllGlobals()
  })

  it('do not let an older state they were reading overtake a change of their own', async () => {
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first')] })
    const one = await window()
    const two = await window()
    await one.getState().open('chat-a')
    await two.getState().open('chat-a')
    database.slowRead = 25
    // The first one stores something; while the second is still reading that, it is given another name there.
    await one.getState().rename('chat-a', 'From one')
    await vi.waitFor(() => expect((database.held.get('chat-a') as Conversation).title).toBe('From one'))
    await two.getState().rename('chat-a', 'From two')
    await new Promise((resolve) => setTimeout(resolve, 150))
    expect((database.held.get('chat-a') as Conversation).title).toBe('From two')
    expect(two.getState().loaded['chat-a'].title).toBe('From two')
    expect(one.getState().loaded['chat-a'].title).toBe('From two')
  })

  it('do not bring a conversation back that was deleted in the other one while they were answering in it', async () => {
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first')] })
    const one = await window()
    const two = await window()
    await one.getState().open('chat-a')
    await two.getState().init()
    one.getState().send('chat-a', { text: 'second', images: [] })
    await settled()
    // The end of the answer is still being written when the other window deletes the conversation.
    database.slow = 60
    answer()
    await Promise.resolve()
    await two.getState().remove('chat-a')
    expect(database.held.size).toBe(0)
    await new Promise((resolve) => setTimeout(resolve, 150))
    expect(database.held.size).toBe(0)
    for (const store of [one, two]) {
      expect(store.getState().summaries).toEqual([])
      expect(store.getState().loaded).toEqual({})
      expect(store.getState().running).toBeNull()
    }
  })

  it('work alone where the browser refuses the means: a turn runs all the same', async () => {
    const refused = () => Promise.reject(new DOMException('Access to the Locks API is denied in this context.', 'SecurityError'))
    Object.defineProperty(navigator, 'locks', { value: { request: refused, query: refused }, configurable: true })
    database.held.set('chat-a', { ...chat('chat-a', 5), system: 'x', tools: [], items: [question('first')] })
    const one = await window()
    await one.getState().open('chat-a')
    expect(one.getState().send('chat-a', { text: 'second', images: [] })).toBe('chat-a')
    await settled()
    answer()
    await settled()
    expect(texts(one.getState().loaded['chat-a'])).toEqual(['first', 'second', 'done'])
    expect(one.getState().running).toBeNull()
  })

  it('forget a conversation that was deleted in the other one', async () => {
    const one = await window()
    const two = await window()
    await one.getState().importConversations([chat('chat-a', 5), chat('chat-b', 6)])
    await settled()
    expect(two.getState().summaries.map((summary) => summary.id)).toEqual(['chat-b', 'chat-a'])
    await two.getState().open('chat-a')
    await one.getState().remove('chat-a')
    await settled()
    expect(two.getState().loaded['chat-a']).toBeUndefined()
    expect(two.getState().summaries.map((summary) => summary.id)).toEqual(['chat-b'])
    await one.getState().removeAll()
    await settled()
    expect(two.getState().summaries).toEqual([])
  })
})

describe('deleting', () => {
  it('says so when the device does not do it, and the conversation is still in the list', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const useAssistant = await freshStore()
    await useAssistant.getState().importConversations([chat('chat-a', 5)])
    database.broken = true
    await expect(useAssistant.getState().remove('chat-a')).rejects.toThrow()
    database.broken = false
    await useAssistant.getState().open('chat-a')
    await useAssistant.getState().rename('chat-a', 'Still here')
    expect(useAssistant.getState().summaries.map((summary) => summary.title)).toEqual(['Still here'])
  })
})

describe('a question behind a declined one', () => {
  it('keeps the answer that was finished before: only what was declined has left the conversation', async () => {
    const useAssistant = await freshStore()
    const text = (value: string) => [{ type: 'text', text: value }]
    const answered = { role: 'assistant' as const, content: [{ type: 'thinking', thinking: '', signature: 's' }, { type: 'text', text: 'the answer' }] }
    const item = (id: string, state: 'done' | 'declined') => ({ kind: 'assistant' as const, id, at: 1, model: 'claude-opus-5-6', state, parts: [], kept: 0, usage: null })
    await useAssistant.getState().importConversations([
      {
        ...chat('chat-a', 5),
        system: 'x',
        tools: [],
        // As the runner leaves it: the declined question is no longer part of what the model sees.
        messages: [{ role: 'user', content: text('first') }, answered],
        items: [{ kind: 'user', id: 'u-1', at: 1, text: 'first', images: [] }, item('a-1', 'done'), { kind: 'user', id: 'u-2', at: 2, text: 'declined', images: [] }, item('a-2', 'declined')],
      },
    ])
    await useAssistant.getState().open('chat-a')
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    // A declined question is not asked again as it is.
    useAssistant.getState().retry('chat-a')
    expect(useAssistant.getState().running).toBeNull()
    expect(useAssistant.getState().send('chat-a', { text: 'third', images: [] })).toBe('chat-a')
    const { messages } = useAssistant.getState().loaded['chat-a']
    expect(messages.map((message) => message.role)).toEqual(['user', 'assistant', 'user'])
    expect(messages.slice(0, 2)).toEqual([{ role: 'user', content: text('first') }, answered])
    useAssistant.getState().stop()
    vi.unstubAllGlobals()
  })
})

describe('a model that is no longer on the list', () => {
  it('is asked about again: the page has to know the list as it is', async () => {
    const useAssistant = await freshStore()
    const asked: string[] = []
    const json = (body: unknown, status: number) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      asked.push(String(input))
      return String(input).endsWith('/chat') ? json({ error: { code: 'unknown_model', message: 'This model is not on the list of models.' } }, 400) : json({}, 404)
    }))
    await useAssistant.getState().importConversations([{ ...chat('chat-a', 5), system: 'x', tools: [] }])
    await useAssistant.getState().open('chat-a')
    useAssistant.getState().send('chat-a', { text: 'hello', images: [] })
    await vi.waitFor(() => expect(asked.map((address) => address.split('/').at(-1))).toEqual(['chat', 'status']))
    expect(useAssistant.getState().loaded['chat-a'].items.at(-1)).toMatchObject({ state: 'failed', error: { code: 'unknown_model' } })
    vi.unstubAllGlobals()
  })
})

describe('a question behind an answer the API had paused and nobody continued', () => {
  it('takes the place of the paused answer: a web search without its result cannot stand in front of it', async () => {
    const useAssistant = await freshStore()
    const paused = { role: 'assistant' as const, content: [{ type: 'server_tool_use', id: 'srv_1', name: 'web_search', input: { query: 'x' } }] }
    const activity = { type: 'activity' as const, id: 'srv_1', state: 'failed' as const, activity: { tool: 'web_search' as const, query: 'x', sources: [], failed: false } }
    await useAssistant.getState().importConversations([
      { ...chat('chat-a', 5), system: 'x', tools: [], messages: [{ role: 'user', content: [{ type: 'text', text: 'first' }] }, paused], items: [{ kind: 'user', id: 'u', at: 1, text: 'first', images: [] }, { kind: 'assistant', id: 'a', at: 1, model: 'claude-opus-5-6', state: 'failed', parts: [activity], kept: 1, usage: null }] },
    ])
    await useAssistant.getState().open('chat-a')
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    expect(useAssistant.getState().send('chat-a', { text: 'second', images: [] })).toBe('chat-a')
    const { messages, items } = useAssistant.getState().loaded['chat-a']
    expect(messages.map((message) => message.role)).toEqual(['user'])
    expect(messages[0].content.filter((block) => block.type === 'text').map((block) => block.text).filter((text) => !String(text).startsWith('<app_context>'))).toEqual(['first', 'second'])
    // What was shown of it stays on screen, but it does not count as part of the conversation.
    expect(items[1]).toMatchObject({ parts: [activity], kept: 0 })
    useAssistant.getState().stop()
    vi.unstubAllGlobals()
  })
})
