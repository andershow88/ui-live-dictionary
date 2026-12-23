import { act, cleanup, createEvent, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Toaster, toast } from 'sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { HOLD } from '@/components/ui/hold'
import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings'
import { MODELS, type AssistantStatus } from './protocol'
import { useAssistantServer } from './server'
import { AiSettings } from './AiSettings'

/*
 * Settings → AI assistant → Own API key → Remove. It deletes the key saved on this computer, and nothing can bring it
 * back: held to the end it runs at once, a click or a key asks in a dialog first. The functions that talk to the
 * local server are the test's: no request leaves the test and no folder of the person is touched.
 */
const api = vi.hoisted(() => ({
  getStatus: vi.fn(),
  removeKey: vi.fn(),
  saveKey: vi.fn(),
  testConnection: vi.fn(),
}))
vi.mock('./api', async (importOriginal) => ({ ...(await importOriginal<typeof import('./api')>()), ...api }))

const OWN: AssistantStatus = { ok: true, mock: false, key: { configured: true, source: 'settings', location: '~/keys/own' }, models: { list: [...MODELS], custom: false, location: null } }
const SHARED: AssistantStatus = { ...OWN, key: { configured: true, source: 'file', location: '~/shared/.env' } }
const NONE: AssistantStatus = { ...OWN, key: { configured: false, source: null, location: null } }

const BOX = { left: 100, right: 200, top: 100, bottom: 130, width: 100, height: 30, x: 100, y: 100, toJSON: () => ({}) }
const POINTER = { pointerId: 1, button: 0, clientX: 150, clientY: 115 }
/** An event with the time of the test's clock: in a browser an event and a frame are timed by the same clock. */
const timed = <E extends Event>(event: E): E => Object.defineProperty(event, 'timeStamp', { value: performance.now() })
const down = (target: HTMLElement) => fireEvent(target, timed(createEvent.pointerDown(target, POINTER)))
const up = (target: HTMLElement) => fireEvent(target, timed(createEvent.pointerUp(target, POINTER)))
const keyDown = (target: HTMLElement, key: string) => fireEvent(target, timed(createEvent.keyDown(target, { key })))
const keyUp = (target: HTMLElement, key: string) => fireEvent(target, timed(createEvent.keyUp(target, { key })))
const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms))

/** Mounted with what the server reports at the start; the status that is shown is read from the sentence of the Connection row. */
async function mount(status: AssistantStatus = OWN) {
  api.getStatus.mockResolvedValue(status)
  render(
    <MemoryRouter>
      <TooltipProvider>
        <AiSettings />
        <Toaster />
      </TooltipProvider>
    </MemoryRouter>,
  )
  await screen.findByText(/^(Using|No API key)/)
  const remove = screen.queryByRole('button', { name: 'Remove' })
  // Where the button is on the screen: jsdom lays nothing out.
  if (remove) remove.getBoundingClientRect = () => BOX
  return remove
}
const connection = () => screen.getByText(/^(Using|No API key|Checking)/).textContent
const toasts = () => [...document.querySelectorAll('[data-sonner-toast]')].map((element) => element.textContent ?? '')
const dialog = () => screen.queryByRole('alertdialog')

beforeEach(() => {
  useSettings.setState({ ...DEFAULT_SETTINGS, reducedMotion: 'allow' })
  useAssistantServer.setState({ server: { phase: 'loading' } })
  api.removeKey.mockResolvedValue(SHARED)
})
afterEach(() => {
  toast.dismiss()
  cleanup()
  vi.useRealTimers()
  for (const fn of Object.values(api)) fn.mockReset()
})

describe('where Remove is offered', () => {
  it('stands beside the key only while the key in use is the one saved here', async () => {
    expect(await mount(OWN)).toBeTruthy()
    cleanup()
    useAssistantServer.setState({ server: { phase: 'loading' } })
    expect(await mount(SHARED)).toBeNull()
    cleanup()
    useAssistantServer.setState({ server: { phase: 'loading' } })
    expect(await mount(NONE)).toBeNull()
    cleanup()
    useAssistantServer.setState({ server: { phase: 'loading' } })
    expect(await mount({ ...OWN, key: { configured: true, source: 'environment', location: 'ANTHROPIC_API_KEY' } })).toBeNull()
  })
})

describe('a click or a key', () => {
  it('says what holding does as soon as the keyboard reaches the button', async () => {
    const button = (await mount())!
    act(() => button.focus())
    // Its own words: this button removes, it does not delete.
    expect((await screen.findAllByText('Hold to remove at once. A click asks first.')).length).toBeGreaterThan(0)
    expect(screen.queryByText('Hold to delete at once. A click asks first.')).toBeNull()
  })

  it('asks first, says what happens, and removes nothing', async () => {
    const user = userEvent.setup()
    await mount()
    await user.click(screen.getByRole('button', { name: 'Remove' }))
    const asked = await screen.findByRole('alertdialog')
    expect(within(asked).getByText('Remove your own API key?')).toBeTruthy()
    // What happens to the key, and which key is used afterwards: the same sources the row above names.
    expect(within(asked).getByText(/^The key saved on this computer is deleted\. It is never shown again, so you would have to enter it again\. Requests then use the key from the environment variable or the shared key from a file, if there is one\. Otherwise the assistant has no key\.$/)).toBeTruthy()
    expect(within(asked).getByRole('button', { name: 'Remove' })).toBeTruthy()
    expect(api.removeKey).not.toHaveBeenCalled()
    expect(connection()).toContain('~/keys/own')
  })

  it('removes once when the dialog is confirmed, and shows the status that comes back', async () => {
    const user = userEvent.setup()
    await mount()
    await user.click(screen.getByRole('button', { name: 'Remove' }))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Remove' }))
    await waitFor(() => expect(connection()).toBe('Using the shared key from the file ~/shared/.env.'))
    expect(api.removeKey).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull()
    await waitFor(() => expect(toasts().join(' ')).toContain('Own API key removed'))
    await waitFor(() => expect(dialog()).toBeNull())
  })

  it('removes nothing when the dialog is cancelled', async () => {
    const user = userEvent.setup()
    await mount()
    await user.click(screen.getByRole('button', { name: 'Remove' }))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(dialog()).toBeNull())
    expect(api.removeKey).not.toHaveBeenCalled()
    expect(connection()).toContain('~/keys/own')
    expect(toasts()).toEqual([])
    expect(screen.getByRole('button', { name: 'Remove' })).toBeTruthy()
  })

  it('asks when the button is used with the keyboard, and removes nothing', async () => {
    vi.useFakeTimers()
    const button = (await mountFake())!
    keyDown(button, 'Enter')
    pass(60)
    keyUp(button, 'Enter')
    fireEvent.click(button, { detail: 0 })
    expect(screen.getByRole('alertdialog')).toBeTruthy()
    expect(api.removeKey).not.toHaveBeenCalled()
  })
})

/** The same start with the clock of the test: the hold counts frames and timers. */
async function mountFake() {
  api.getStatus.mockResolvedValue(OWN)
  render(
    <MemoryRouter>
      <TooltipProvider>
        <AiSettings />
        <Toaster />
      </TooltipProvider>
    </MemoryRouter>,
  )
  await act(async () => void (await vi.advanceTimersByTimeAsync(10)))
  const remove = screen.queryByRole('button', { name: 'Remove' })
  if (remove) remove.getBoundingClientRect = () => BOX
  return remove
}

describe('a hold', () => {
  beforeEach(() => vi.useFakeTimers())

  it('held to the end removes once, at once, without a dialog', async () => {
    const button = (await mountFake())!
    down(button)
    pass(HOLD.permanent - 100)
    expect(api.removeKey).not.toHaveBeenCalled()
    pass(150)
    await act(async () => void (await vi.advanceTimersByTimeAsync(10)))
    expect(api.removeKey).toHaveBeenCalledTimes(1)
    expect(dialog()).toBeNull()
    // The end of the press asks for nothing more.
    up(button)
    fireEvent.click(button, { detail: 1 })
    await act(async () => void (await vi.advanceTimersByTimeAsync(HOLD.done + 50)))
    expect(api.removeKey).toHaveBeenCalledTimes(1)
    expect(dialog()).toBeNull()
    expect(connection()).toBe('Using the shared key from the file ~/shared/.env.')
    expect(toasts().join(' ')).toContain('Own API key removed')
  })

  it('let go in between removes nothing and asks nothing', async () => {
    const button = (await mountFake())!
    down(button)
    pass(HOLD.permanent - 400)
    up(button)
    fireEvent.click(button, { detail: 1 })
    await act(async () => void (await vi.advanceTimersByTimeAsync(HOLD.permanent * 2)))
    expect(api.removeKey).not.toHaveBeenCalled()
    expect(dialog()).toBeNull()
    expect(connection()).toContain('~/keys/own')
  })

  it('is switched off while a removal is running, and a hold then does nothing', async () => {
    let finish: (status: AssistantStatus) => void = () => {}
    api.removeKey.mockReturnValue(new Promise<AssistantStatus>((resolve) => (finish = resolve)))
    const button = (await mountFake())!
    down(button)
    pass(HOLD.permanent + 50)
    up(button)
    await act(async () => void (await vi.advanceTimersByTimeAsync(HOLD.done + 50)))
    expect(api.removeKey).toHaveBeenCalledTimes(1)
    expect((button as HTMLButtonElement).disabled).toBe(true)
    down(button)
    pass(HOLD.permanent * 2)
    up(button)
    keyDown(button, 'Enter')
    pass(60)
    keyUp(button, 'Enter')
    fireEvent.click(button, { detail: 0 })
    expect(api.removeKey).toHaveBeenCalledTimes(1)
    expect(dialog()).toBeNull()
    await act(async () => finish(SHARED))
    expect(connection()).toBe('Using the shared key from the file ~/shared/.env.')
  })

  it('is switched off while a key is being saved, and a hold then does nothing', async () => {
    let finish: (status: AssistantStatus) => void = () => {}
    api.saveKey.mockReturnValue(new Promise<AssistantStatus>((resolve) => (finish = resolve)))
    const button = (await mountFake())!
    const field = screen.getByLabelText('Own API key')
    fireEvent.change(field, { target: { value: 'sk-ant-new' } })
    fireEvent.submit(field.closest('form')!)
    await act(async () => void (await vi.advanceTimersByTimeAsync(10)))
    expect(api.saveKey).toHaveBeenCalledTimes(1)
    expect((button as HTMLButtonElement).disabled).toBe(true)
    down(button)
    pass(HOLD.permanent * 2)
    up(button)
    fireEvent.click(button, { detail: 1 })
    expect(api.removeKey).not.toHaveBeenCalled()
    expect(dialog()).toBeNull()
    await act(async () => finish(OWN))
  })

  it('shows the error as the section shows errors, and leaves the key, when the removal fails', async () => {
    const { AssistantError } = await import('./api')
    api.removeKey.mockRejectedValue(new AssistantError('unavailable', 'down'))
    const button = (await mountFake())!
    down(button)
    pass(HOLD.permanent + 50)
    up(button)
    await act(async () => void (await vi.advanceTimersByTimeAsync(HOLD.done + 50)))
    expect(api.removeKey).toHaveBeenCalledTimes(1)
    const shown = toasts().join(' ')
    expect(shown).toContain('The assistant server is not running')
    expect(shown).not.toContain('Own API key removed')
    expect(connection()).toContain('~/keys/own')
    // The key is still there to try again.
    expect((screen.getByRole('button', { name: 'Remove' }) as HTMLButtonElement).disabled).toBe(false)
  })
})

describe('a removal that fails after the dialog', () => {
  it('shows the error and leaves the key', async () => {
    const { AssistantError } = await import('./api')
    api.removeKey.mockRejectedValue(new AssistantError('server', 'broken'))
    const user = userEvent.setup()
    await mount()
    await user.click(screen.getByRole('button', { name: 'Remove' }))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Remove' }))
    await waitFor(() => expect(toasts().length).toBeGreaterThan(0))
    expect(toasts().join(' ')).not.toContain('Own API key removed')
    expect(api.removeKey).toHaveBeenCalledTimes(1)
    expect(connection()).toContain('~/keys/own')
    expect(screen.getByRole('button', { name: 'Remove' })).toBeTruthy()
  })
})
