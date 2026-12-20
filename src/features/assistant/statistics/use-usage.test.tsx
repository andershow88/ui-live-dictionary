import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import type { UsageRecord } from '../protocol'
import { useUsage } from './use-usage'

const record = (id: string, at: number): UsageRecord => ({ v: 1, id, at, ms: 1000, model: 'claude-fable-5-2', effort: 'high', input: 100, cacheRead: 0, cacheWrite: 0, output: 10, searches: 0, cost: 0.01, outcome: 'ok' })
const body = (records: unknown[]) => new Response(JSON.stringify({ records, mock: true, location: null }), { status: 200, headers: { 'content-type': 'application/json' } })

/** Answers of the server that the test lets through one by one. */
function gate() {
  const waiting: Array<(response: Response) => void> = []
  const fetch = vi.fn(() => new Promise<Response>((resolve) => waiting.push(resolve)))
  return { fetch, answer: (index: number, records: unknown[]) => act(async () => waiting[index](body(records))), asked: () => waiting.length }
}

describe('reading the usage ledger', () => {
  let errors: ReturnType<typeof vi.spyOn>
  beforeEach(() => {
    errors = vi.spyOn(console, 'error').mockImplementation(() => {})
  })
  afterEach(() => {
    cleanup()
    expect(errors.mock.calls).toEqual([])
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('reads once when the page opens and sorts the records by their start', async () => {
    const server = gate()
    vi.stubGlobal('fetch', server.fetch)
    const { result } = renderHook(() => useUsage())
    expect(result.current.state).toEqual({ phase: 'loading' })
    expect(result.current.refreshing).toBe(true)
    expect(server.asked()).toBe(1)

    await server.answer(0, [record('late', 300), record('early', 100), record('middle', 200)])
    expect(result.current.refreshing).toBe(false)
    expect(result.current.state).toMatchObject({ phase: 'ready', mock: true, location: null })
    expect(result.current.state.phase === 'ready' && result.current.state.records.map((entry) => entry.id)).toEqual(['early', 'middle', 'late'])
  })

  it('lets a newer reading win over an older one that answers late', async () => {
    const server = gate()
    vi.stubGlobal('fetch', server.fetch)
    const { result } = renderHook(() => useUsage())
    let second!: Promise<boolean>
    act(() => {
      second = result.current.refresh()
    })
    expect(server.asked()).toBe(2)

    await server.answer(1, [record('a', 1), record('b', 2)])
    expect(await second).toBe(true)
    expect(result.current.state.phase === 'ready' && result.current.state.records).toHaveLength(2)
    expect(result.current.refreshing).toBe(false)

    // The first reading answers only now, with what was true before: it changes nothing.
    await server.answer(0, [record('a', 1)])
    expect(result.current.state.phase === 'ready' && result.current.state.records).toHaveLength(2)
  })

  it('reads again when the tab becomes visible, and not while it is hidden', async () => {
    const server = gate()
    vi.stubGlobal('fetch', server.fetch)
    const visibility = vi.spyOn(document, 'visibilityState', 'get')
    renderHook(() => useUsage())
    await server.answer(0, [])

    visibility.mockReturnValue('hidden')
    act(() => void document.dispatchEvent(new Event('visibilitychange')))
    expect(server.asked()).toBe(1)

    visibility.mockReturnValue('visible')
    act(() => void document.dispatchEvent(new Event('visibilitychange')))
    expect(server.asked()).toBe(2)
    await server.answer(1, [])
  })

  it('stops listening and drops a late answer once the page is left', async () => {
    const server = gate()
    vi.stubGlobal('fetch', server.fetch)
    const { result, unmount } = renderHook(() => useUsage())
    unmount()
    await server.answer(0, [record('a', 1)])
    expect(result.current.state).toEqual({ phase: 'loading' })
    window.dispatchEvent(new Event('focus'))
    document.dispatchEvent(new Event('visibilitychange'))
    expect(server.asked()).toBe(1)
  })

  it('tells a missing server from one that fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<!doctype html>', { status: 200, headers: { 'content-type': 'text/html' } })))
    const page = renderHook(() => useUsage())
    await waitFor(() => expect(page.result.current.state).toEqual({ phase: 'unavailable' }))
    page.unmount()

    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: { code: 'server', message: 'no' } }), { status: 500, headers: { 'content-type': 'application/json' } })))
    const broken = renderHook(() => useUsage())
    await waitFor(() => expect(broken.result.current.state).toEqual({ phase: 'failed' }))
    expect(broken.result.current.refreshing).toBe(false)
  })

  it('reads again when the day changes, so that a page left open overnight does not keep yesterday as today', async () => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] })
    try {
      vi.setSystemTime(new Date(2026, 11, 19, 23, 59, 30))
      const server = gate()
      vi.stubGlobal('fetch', server.fetch)
      const { result, unmount } = renderHook(() => useUsage())
      await server.answer(0, [record('a', 1)])
      const read = result.current.state.phase === 'ready' ? result.current.state.at : 0
      expect(new Date(read).getDate()).toBe(19)

      // Half a minute to midnight: nothing yet a second before it, a reading a second after it.
      act(() => void vi.advanceTimersByTime(29_000))
      expect(server.asked()).toBe(1)
      act(() => void vi.advanceTimersByTime(2_000))
      expect(server.asked()).toBe(2)
      await server.answer(1, [record('a', 1)])
      expect(result.current.state.phase === 'ready' && new Date(result.current.state.at).getDate()).toBe(20)

      // And again a day later, but not once the page was left.
      act(() => void vi.advanceTimersByTime(24 * 60 * 60 * 1000))
      expect(server.asked()).toBe(3)
      unmount()
      vi.advanceTimersByTime(48 * 60 * 60 * 1000)
      expect(server.asked()).toBe(3)
    } finally {
      vi.useRealTimers()
    }
  })

  it('is empty at once after the ledger was deleted, whatever a reading on its way brings back', async () => {
    const server = gate()
    vi.stubGlobal('fetch', server.fetch)
    const { result } = renderHook(() => useUsage())
    await server.answer(0, [record('a', 1), record('b', 2)])
    act(() => void result.current.refresh())
    expect(result.current.refreshing).toBe(true)

    act(() => result.current.emptied())
    expect(result.current.state).toMatchObject({ phase: 'ready', records: [], mock: true, location: null })
    expect(result.current.refreshing).toBe(false)
    // The reading that was asked before the delete answers with what was there then.
    await server.answer(1, [record('a', 1), record('b', 2)])
    expect(result.current.state.phase === 'ready' && result.current.state.records).toEqual([])
  })

  it('reports a failed reading and keeps what it had', async () => {
    let fail = false
    vi.stubGlobal('fetch', vi.fn(async () => {
      if (fail) throw new TypeError('Failed to fetch')
      return body([record('a', 1)])
    }))
    const { result } = renderHook(() => useUsage())
    await waitFor(() => expect(result.current.state.phase).toBe('ready'))
    fail = true
    let outcome!: boolean
    await act(async () => {
      outcome = await result.current.refresh()
    })
    expect(outcome).toBe(false)
    expect(result.current.state.phase === 'ready' && result.current.state.records.map((entry) => entry.id)).toEqual(['a'])
  })
})
