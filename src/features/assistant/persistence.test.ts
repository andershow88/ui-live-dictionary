import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { newConversation } from './history'
import { createConversationStore, memoryStore, type ConversationStore } from './persistence'

const chat = (id: string, updated: number) => ({ ...newConversation(id, 1), updated })

/** A database whose reading and writing can be made to fail, and to work again. */
function database() {
  const inner = memoryStore()
  const broken = { read: false, write: false, only: null as string | null }
  const guarded =
    <Arguments extends unknown[], Result>(side: 'read' | 'write', run: (...args: Arguments) => Promise<Result>) =>
    (...args: Arguments) => {
      const id = typeof args[0] === 'string' ? args[0] : (args[0] as { id?: string } | undefined)?.id
      return broken[side] && (broken.only === null || broken.only === id) ? Promise.reject(new Error('the database failed')) : run(...args)
    }
  const store: ConversationStore = { summaries: guarded('read', inner.summaries), load: guarded('read', inner.load), save: guarded('write', inner.save), remove: guarded('write', inner.remove), clear: guarded('write', inner.clear) }
  return { store, broken }
}

const ids = async (store: ConversationStore) => (await store.summaries()).map((summary) => summary.id)

describe('the conversations of a device', () => {
  let warned: ReturnType<typeof vi.spyOn>
  beforeEach(() => void (warned = vi.spyOn(console, 'warn').mockImplementation(() => undefined)))
  afterEach(() => warned.mockRestore())

  it('are stored in its database while that works', async () => {
    const { store } = database()
    const device = createConversationStore(() => store)
    await device.save(chat('chat-a', 5))
    expect(device.persistent()).toBe(true)
    expect(device.failed()).toBe(false)
    expect(await ids(device)).toEqual(['chat-a'])
    expect((await store.load('chat-a'))?.id).toBe('chat-a')
    expect(warned).not.toHaveBeenCalled()
  })

  it('that the database does not take are kept for the session; the others are still stored and read', async () => {
    const { store, broken } = database()
    const device = createConversationStore(() => store)
    await device.save(chat('chat-old', 1))
    await device.save(chat('chat-big', 2))
    // The new version of one conversation is too large for what is left of the disk.
    broken.write = true
    broken.only = 'chat-big'
    await device.save(chat('chat-big', 9))
    expect(device.persistent()).toBe(false)
    // It is kept as it is now, not as it is stored, and nothing else is out of reach.
    expect((await device.load('chat-big'))?.updated).toBe(9)
    expect((await device.load('chat-old'))?.updated).toBe(1)
    expect((await device.summaries()).map((summary) => [summary.id, summary.updated])).toEqual([['chat-big', 9], ['chat-old', 1]])
    expect(device.failed()).toBe(false)
    await device.save(chat('chat-new', 5))
    expect((await store.load('chat-new'))?.id).toBe('chat-new')
    // There is room again: the next save of the conversation stores it.
    broken.write = false
    await device.save(chat('chat-big', 10))
    expect(device.persistent()).toBe(true)
    expect((await store.load('chat-big'))?.updated).toBe(10)
    expect(warned).toHaveBeenCalledTimes(1)
  })

  it('are out of reach while the database cannot be read, and the device says so until it can', async () => {
    const { store, broken } = database()
    const device = createConversationStore(() => store)
    await device.save(chat('chat-a', 5))
    broken.read = broken.write = true
    await device.save(chat('chat-b', 6))
    expect(await ids(device)).toEqual(['chat-b'])
    expect(await device.load('chat-a')).toBeNull()
    expect(device.failed()).toBe(true)
    expect(device.persistent()).toBe(false)
    broken.read = broken.write = false
    expect(await ids(device)).toEqual(['chat-b', 'chat-a'])
    expect(device.failed()).toBe(false)
    expect((await device.load('chat-a'))?.id).toBe('chat-a')
  })

  it('are only called deleted when they are', async () => {
    const { store, broken } = database()
    const device = createConversationStore(() => store)
    await device.save(chat('chat-a', 5))
    broken.write = true
    await expect(device.remove('chat-a')).rejects.toThrow('the database failed')
    await expect(device.clear()).rejects.toThrow('the database failed')
    expect(await ids(device)).toEqual(['chat-a'])
    broken.write = false
    await device.remove('chat-a')
    expect(await ids(device)).toEqual([])
  })

  it('can be deleted when the database never took them, whatever it says', async () => {
    const { store, broken } = database()
    const device = createConversationStore(() => store)
    broken.read = broken.write = true
    await device.save(chat('chat-a', 5))
    await device.save(chat('chat-b', 6))
    await device.save(chat('chat-c', 7))
    await device.remove('chat-a')
    expect(await ids(device)).toEqual(['chat-c', 'chat-b'])
    // Whether anything is stored from earlier is unknown: that is said, and what this session holds is gone.
    await expect(device.clear()).rejects.toThrow('the database failed')
    expect(await ids(device)).toEqual([])
  })

  it('stay as they are when an older version is stored and cannot be deleted', async () => {
    const { store, broken } = database()
    const device = createConversationStore(() => store)
    await device.save(chat('chat-a', 5))
    broken.write = true
    await device.save(chat('chat-a', 9))
    await expect(device.remove('chat-a')).rejects.toThrow('the database failed')
    await expect(device.clear()).rejects.toThrow('the database failed')
    expect((await device.load('chat-a'))?.updated).toBe(9)
  })

  it('are stored in the order they were saved, also when an earlier save fails late', async () => {
    const { store } = database()
    let saves = 0
    const device = createConversationStore(() => ({
      ...store,
      save: async (conversation) => {
        if (saves++ > 0) return store.save(conversation)
        await new Promise((resolve) => setTimeout(resolve, 20))
        throw new Error('too late')
      },
    }))
    const first = device.save(chat('chat-a', 1))
    const second = device.save(chat('chat-a', 2))
    // Whoever asks meanwhile gets what was written before.
    expect((await device.load('chat-a'))?.updated).toBe(2)
    await Promise.all([first, second])
    expect((await device.load('chat-a'))?.updated).toBe(2)
    expect((await store.load('chat-a'))?.updated).toBe(2)
    expect(device.persistent()).toBe(true)
  })

  it('do not wait for ever for one that the database does not answer for', async () => {
    vi.useFakeTimers()
    const { store } = database()
    const device = createConversationStore(() => ({ ...store, save: (conversation) => (conversation.id === 'chat-stuck' ? new Promise<void>(() => {}) : store.save(conversation)) }))
    void device.save(chat('chat-stuck', 1))
    const next = device.save(chat('chat-a', 2))
    let stored = false
    void next.then(() => (stored = true))
    await vi.advanceTimersByTimeAsync(5_000)
    expect(stored).toBe(false)
    await vi.advanceTimersByTimeAsync(6_000)
    expect(stored).toBe(true)
    expect((await device.load('chat-a'))?.updated).toBe(2)
    vi.useRealTimers()
  })

  it('are kept for the session where there is no database at all: nothing was ever stored, nothing is out of reach', async () => {
    const device = createConversationStore(() => null)
    await device.save(chat('chat-a', 5))
    expect(device.persistent()).toBe(false)
    expect(device.failed()).toBe(false)
    expect(await ids(device)).toEqual(['chat-a'])
    await device.remove('chat-a')
    expect(await ids(device)).toEqual([])
  })
})
