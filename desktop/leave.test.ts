// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { leaving } from './leave.ts'

/** A request to quit, as `before-quit` hands it over. */
const request = () => ({ preventDefault: vi.fn() })

/** An application with something open: `noted()` says that the ledger has its note. */
function application(serving = true) {
  let noted: () => void = () => undefined
  const calls: string[] = []
  const leave = leaving({
    serving: () => serving,
    begin: () => void calls.push('begin'),
    settle: () => {
      calls.push('settle')
      return new Promise<void>((resolve) => {
        noted = resolve
      })
    },
    quit: () => void calls.push('quit'),
  })
  return { leave, calls, noted: () => noted() }
}

describe('the end of the application', () => {
  it('holds the first request to quit up until what was open is noted, then quits', async () => {
    const { leave, calls, noted } = application()
    expect(leave.begun()).toBe(false)
    const first = request()
    leave.ask(first)
    expect(first.preventDefault).toHaveBeenCalledTimes(1)
    expect(leave.begun()).toBe(true)
    expect(calls).toEqual(['begin', 'settle'])

    noted()
    await vi.waitFor(() => expect(calls).toEqual(['begin', 'settle', 'quit']))
    // The request that `quit` brings is the one that goes through.
    const last = request()
    leave.ask(last)
    expect(last.preventDefault).not.toHaveBeenCalled()
    expect(calls).toEqual(['begin', 'settle', 'quit'])
  })

  it('holds every further request up as well while the note is being written, and ends what is open only once', async () => {
    const { leave, calls, noted } = application()
    leave.ask(request())
    // A second ⌘Q, and the system asking on its own.
    for (const again of [request(), request()]) {
      leave.ask(again)
      expect(again.preventDefault).toHaveBeenCalledTimes(1)
    }
    expect(calls).toEqual(['begin', 'settle'])
    noted()
    await vi.waitFor(() => expect(calls).toEqual(['begin', 'settle', 'quit']))
    expect(calls.filter((call) => call === 'quit')).toHaveLength(1)
  })

  it('holds nothing up when the application serves nothing yet', () => {
    const { leave, calls } = application(false)
    const first = request()
    leave.ask(first)
    expect(first.preventDefault).not.toHaveBeenCalled()
    expect(calls).toEqual([])
    expect(leave.begun()).toBe(false)
  })

  it('ends even when what was open cannot be ended or noted', async () => {
    const warned = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const calls: string[] = []
    const leave = leaving({
      serving: () => true,
      begin: () => {
        throw new Error('a window that cannot be closed')
      },
      settle: () => Promise.reject(new Error('the ledger cannot be written')),
      quit: () => void calls.push('quit'),
    })
    leave.ask(request())
    await vi.waitFor(() => expect(calls).toEqual(['quit']))
    expect(warned).toHaveBeenCalled()
    const last = request()
    leave.ask(last)
    expect(last.preventDefault).not.toHaveBeenCalled()
    warned.mockRestore()
  })

  it('ends even when the wait for the note cannot begin', async () => {
    const calls: string[] = []
    const leave = leaving({
      serving: () => true,
      begin: () => void calls.push('begin'),
      settle: () => {
        throw new Error('nothing to wait for')
      },
      quit: () => void calls.push('quit'),
    })
    const first = request()
    leave.ask(first)
    // Held up like any first request: the end comes a moment later, never inside the request itself.
    expect(first.preventDefault).toHaveBeenCalledTimes(1)
    expect(calls).toEqual(['begin'])
    await vi.waitFor(() => expect(calls).toEqual(['begin', 'quit']))
  })
})
