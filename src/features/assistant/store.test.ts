import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { newConversation } from './history'
import type { ConversationStore } from './persistence'
import type { Conversation } from './types'

/*
 * The store over a database a test can break. What is asked here: what the store says about conversations it
 * could not read or could not write (a backup and an import tell the person), and that an id which is a name
 * every object has (`constructor`: it can stand in the address bar) is no conversation.
 */
const database = vi.hoisted(() => ({ broken: false, held: new Map<string, unknown>() }))

vi.mock('./persistence', async (original) => {
  const actual = await original<typeof import('./persistence')>()
  const guarded = <Result>(run: () => Result): Promise<Result> => (database.broken ? Promise.reject(new Error('the database failed')) : Promise.resolve(run()))
  const held = database.held as Map<string, Conversation>
  const store: ConversationStore = {
    summaries: () => guarded(() => [...held.values()].map(actual.summaryOf).sort((a, b) => b.updated - a.updated)),
    load: (id) => guarded(() => held.get(id) ?? null),
    save: (conversation) => guarded(() => void held.set(conversation.id, conversation)),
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
  database.broken = false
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
