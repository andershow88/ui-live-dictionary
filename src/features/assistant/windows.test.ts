import { afterEach, describe, expect, it, vi } from 'vitest'
import { connectWindows } from './windows'

/*
 * What a window does with the locks of the browser. How windows work together is tested with the store; here it is about
 * the answers a browser can give that no test with well-behaved locks would see.
 */
type Mode = 'exclusive' | 'shared'

/** Locks of which one is held by somebody else, until it is asked for a second time. */
function locksHeld(mode: Mode) {
  const asked: string[] = []
  const locks = {
    query: async () => ({ held: [{ name: 'ui-live-dictionary:assistant:chat-a', mode }], pending: [] }),
    async request(_name: string, options: unknown, run?: (lock: unknown) => unknown) {
      const work = (run ?? options) as (lock: unknown) => unknown
      const now = typeof options === 'object' && (options as { ifAvailable?: boolean }).ifAvailable
      asked.push(now ? 'now' : 'wait')
      return work(now ? null : {})
    },
  }
  Object.defineProperty(navigator, 'locks', { value: locks, configurable: true })
  return asked
}

describe('a conversation that is changed apart from a turn', () => {
  afterEach(() => void Reflect.deleteProperty(navigator, 'locks'))

  it('is left alone while another window has it for a turn', async () => {
    const asked = locksHeld('exclusive')
    const work = vi.fn(async () => {})
    expect(await connectWindows(() => {}).briefly('chat-a', work)).toBe(false)
    expect(work).not.toHaveBeenCalled()
    expect(asked).toEqual(['now'])
  })

  it('is changed when another window only waits for the end of a turn: that lock is gone in a moment', async () => {
    const asked = locksHeld('shared')
    const work = vi.fn(async () => {})
    expect(await connectWindows(() => {}).briefly('chat-a', work)).toBe(true)
    expect(work).toHaveBeenCalledTimes(1)
    expect(asked).toEqual(['now', 'wait'])
  })

  it('is changed where the browser has no locks or refuses them, once, and a failure of the change itself is passed on', async () => {
    const refused = () => Promise.reject(new DOMException('Access to the Locks API is denied in this context.', 'SecurityError'))
    for (const locks of [undefined, { request: refused, query: refused }]) {
      Object.defineProperty(navigator, 'locks', { value: locks, configurable: true })
      const work = vi.fn(async () => {})
      expect(await connectWindows(() => {}).briefly('chat-a', work)).toBe(true)
      expect(work).toHaveBeenCalledTimes(1)
    }
    const failing = vi.fn(() => Promise.reject(new Error('It could not be stored.')))
    Object.defineProperty(navigator, 'locks', { value: { query: refused, request: (_name: string, _options: unknown, run: (lock: unknown) => unknown) => run({}) }, configurable: true })
    await expect(connectWindows(() => {}).briefly('chat-a', failing)).rejects.toThrow('It could not be stored.')
    expect(failing).toHaveBeenCalledTimes(1)
  })
})
