import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { TooltipProvider } from '@/components/ui/tooltip'
import { getPattern } from '@/registry/patterns'
import type { PatternConfig } from '@/registry/types'
import { LIBRARY_KEY, useLibrary } from '@/stores/library'
import { DocsTabs } from './DocsTabs'
import { ParameterPanel } from './ParameterPanel'

afterEach(cleanup)

describe('the fields of a configuration', () => {
  const user = userEvent.setup()
  /** The last configuration the panel asked for. */
  let config: PatternConfig

  function Panel({ slug }: { slug: string }) {
    const pattern = getPattern(slug)!
    const [current, setCurrent] = useState<PatternConfig>(pattern.defaults)
    config = current
    return (
      <TooltipProvider>
        <ParameterPanel pattern={pattern} config={current} onChange={setCurrent} getPrompt={async () => ''} />
      </TooltipProvider>
    )
  }

  it('number: the arrow keys change what the field shows, and leaving it keeps that', async () => {
    render(<Panel slug="magnetic-button" />)
    const field = screen.getByRole<HTMLInputElement>('textbox', { name: 'Attraction Strength value' })
    expect(field).toHaveValue('0.35')
    await user.click(field)
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}')
    expect(field).toHaveValue('0.38')
    await user.tab()
    expect(field).toHaveValue('0.38')
    expect(config.strength).toBe(0.38)
    // They go on from what was typed just now.
    await user.clear(field)
    await user.type(field, '0.5{ArrowDown}')
    expect(field).toHaveValue('0.49')
    expect(config.strength).toBe(0.49)
  })

  it('number: takes a comma as a decimal sign, and in front of three digits as what groups thousands', async () => {
    const enter = async (field: HTMLElement, text: string) => {
      await user.clear(field)
      await user.type(field, `${text}{Enter}`)
    }
    const view = render(<Panel slug="magnetic-button" />)
    const strength = screen.getByRole('textbox', { name: 'Attraction Strength value' })
    await enter(strength, '0,25')
    expect(config.strength).toBe(0.25)
    // A thousand is no strength: here it is a decimal sign, whatever follows.
    await enter(strength, '1,000')
    expect(config.strength).toBe(1)
    view.unmount()

    render(<Panel slug="autosave-status" />)
    const debounce = screen.getByRole('textbox', { name: 'Save Debounce value' })
    for (const [text, value] of [['1,000', 1000], ['1.500', 1500], ['900', 900], ['1200,4', 1200]] as const) {
      await enter(debounce, text)
      expect(config.debounce, text).toBe(value)
    }
    await enter(debounce, 'soon')
    expect(debounce).toHaveValue('1200')
  })

  it('colour: Escape brings back the colour from before, although six digits were taken over at once', async () => {
    render(<Panel slug="pointer-spotlight" />)
    const field = screen.getByRole<HTMLInputElement>('textbox', { name: /hex value$/ })
    const before = field.value
    const colour = () => Object.values(config).filter((value) => typeof value === 'string' && value.startsWith('#'))
    await user.clear(field)
    await user.type(field, '#12ab34')
    expect(colour()).toEqual(['#12ab34'])
    await user.keyboard('{Escape}')
    expect(field).toHaveValue(before)
    expect(colour()).toEqual([before])
    // Without Escape it stays.
    await user.clear(field)
    await user.type(field, 'fa0')
    await user.tab()
    expect(colour()).toEqual(['#ffaa00'])
  })
})

describe('the personal notes', () => {
  const pattern = getPattern('odometer')!
  const field = () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Personal notes' })
  const stored = () => (JSON.parse(localStorage.getItem(LIBRARY_KEY) ?? '{"state":{"notes":{}}}') as { state: { notes: Record<string, { text: string }> } }).state.notes.odometer?.text
  /** Another window has stored a note. */
  const elsewhere = async (text: string | null) => {
    const { state } = JSON.parse(localStorage.getItem(LIBRARY_KEY)!) as { state: object }
    const newValue = JSON.stringify({ state: { ...state, notes: text === null ? {} : { odometer: { text, updatedAt: Date.now() } } }, version: 1 })
    localStorage.setItem(LIBRARY_KEY, newValue)
    await act(async () => {
      window.dispatchEvent(new StorageEvent('storage', { key: LIBRARY_KEY, newValue }))
      await vi.advanceTimersByTimeAsync(1)
    })
  }
  const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)))
  const open = async () => {
    const view = render(
      <MemoryRouter>
        <TooltipProvider>
          <DocsTabs pattern={pattern} config={pattern.defaults} tab="notes" onTabChange={() => {}} shareUrl="" />
        </TooltipProvider>
      </MemoryRouter>,
    )
    await vi.waitFor(() => expect(field()).toBeInTheDocument())
    return view
  }

  beforeEach(() => {
    localStorage.clear()
    useLibrary.getState().resetAll()
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })
  afterEach(() => vi.useRealTimers())

  it('are stored half a second after the last key, or at once when the tab is left', async () => {
    const view = await open()
    fireEvent.change(field(), { target: { value: 'first' } })
    await wait(300)
    expect(stored()).toBeUndefined()
    await wait(300)
    expect(stored()).toBe('first')
    expect(field()).toHaveValue('first')
    fireEvent.change(field(), { target: { value: 'first and more' } })
    view.unmount()
    expect(stored()).toBe('first and more')
  })

  it('show what another window has written, and never write the old text back over it', async () => {
    await open()
    await elsewhere('written elsewhere')
    expect(field()).toHaveValue('written elsewhere')
    const writes = vi.spyOn(Storage.prototype, 'setItem')
    await wait(3000)
    expect(stored()).toBe('written elsewhere')
    expect(writes).not.toHaveBeenCalled()
    writes.mockRestore()
    await elsewhere(null)
    expect(field()).toHaveValue('')
    await wait(3000)
    expect(stored()).toBeUndefined()
  })

  it('keep what is being typed here when another window writes at the same moment', async () => {
    await open()
    fireEvent.change(field(), { target: { value: 'typed here' } })
    await elsewhere('written elsewhere')
    expect(field()).toHaveValue('typed here')
    await wait(600)
    expect(stored()).toBe('typed here')
    // From then on the field follows again.
    await elsewhere('and answered')
    expect(field()).toHaveValue('and answered')
  })

  it('do not swallow a blank at the beginning', async () => {
    await open()
    fireEvent.change(field(), { target: { value: '  ' } })
    await wait(600)
    expect(stored()).toBeUndefined()
    expect(field()).toHaveValue('  ')
  })
})
