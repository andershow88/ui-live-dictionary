import { describe, expect, it, vi } from 'vitest'
import { newConversation } from './history'
import { createConversationStore, memoryStore, type ConversationStore } from './persistence'

const chat = (id: string, updated: number) => ({ ...newConversation(id, 1), updated })

/** A database that works until it is told to fail. */
function database() {
  const inner = memoryStore()
  let broken = false
  const guarded =
    <Arguments extends unknown[], Result>(run: (...args: Arguments) => Promise<Result>) =>
    (...args: Arguments) =>
      broken ? Promise.reject(new Error('the database failed')) : run(...args)
  const store: ConversationStore = { summaries: guarded(inner.summaries), load: guarded(inner.load), save: guarded(inner.save), remove: guarded(inner.remove), clear: guarded(inner.clear) }
  return { store, fail: () => (broken = true) }
}

describe('the conversations of a device', () => {
  it('are stored in its database while that works', async () => {
    const { store } = database()
    const device = createConversationStore(() => store)
    await device.save(chat('chat-a', 5))
    expect(device.persistent()).toBe(true)
    expect(device.failed()).toBe(false)
    expect((await device.summaries()).map((summary) => summary.id)).toEqual(['chat-a'])
    expect((await store.load('chat-a'))?.id).toBe('chat-a')
  })

  it('are kept for the session when the database fails, and the device says that what it holds is out of reach', async () => {
    const warned = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    const { store, fail } = database()
    const device = createConversationStore(() => store)
    await device.save(chat('chat-a', 5))
    fail()
    // Nothing breaks: the session goes on in memory…
    await device.save(chat('chat-b', 6))
    expect((await device.load('chat-b'))?.id).toBe('chat-b')
    expect(device.persistent()).toBe(false)
    // …but what the database holds can no longer be read, and a list of all conversations is short.
    expect(device.failed()).toBe(true)
    expect((await device.summaries()).map((summary) => summary.id)).toEqual(['chat-b'])
    expect(await device.load('chat-a')).toBeNull()
    expect(warned).toHaveBeenCalledTimes(1)
    warned.mockRestore()
  })

  it('are kept for the session where there is no database at all: nothing was ever stored, nothing is out of reach', async () => {
    const device = createConversationStore(() => null)
    await device.save(chat('chat-a', 5))
    expect(device.persistent()).toBe(false)
    expect(device.failed()).toBe(false)
    expect((await device.summaries()).map((summary) => summary.id)).toEqual(['chat-a'])
  })
})
