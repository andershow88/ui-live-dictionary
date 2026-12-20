import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { GLOSSARY } from './entries'
import { loadGlossary, useGlossary } from './lazy'

describe('the glossary that is loaded when it is needed', () => {
  afterEach(() => {
    vi.doUnmock('./localize')
    vi.restoreAllMocks()
  })

  it('reports a load that failed instead of leaving it unhandled, and tries again the next time', async () => {
    const unhandled = vi.fn()
    process.on('unhandledRejection', unhandled)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    // The chunk cannot be fetched: the server is gone, or the page is being left.
    vi.doMock('./localize', () => {
      throw new Error('Importing a module script failed.')
    })

    await expect(loadGlossary('en')).rejects.toThrow()
    const failed = renderHook(() => useGlossary())
    await waitFor(() => expect(warn).toHaveBeenCalledWith('[glossary] could not be loaded', expect.anything()))
    expect(failed.result.current).toBeNull()
    failed.unmount()

    // The chunk is there again: the next use gets the glossary, without a reload of the page.
    vi.doUnmock('./localize')
    const next = renderHook(() => useGlossary())
    await waitFor(() => expect(next.result.current).not.toBeNull())
    expect(next.result.current!.GLOSSARY).toHaveLength(GLOSSARY.length)
    expect(next.result.current!.getGlossaryEntry(GLOSSARY[0].id)).toBe(GLOSSARY[0])

    // Node reports a rejection nobody handled after the current turn.
    await new Promise((resolve) => setTimeout(resolve, 20))
    process.off('unhandledRejection', unhandled)
    expect(unhandled).not.toHaveBeenCalled()
  })
})
