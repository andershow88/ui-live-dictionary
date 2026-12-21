import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Toaster, toast } from 'sonner'
import type { DesktopApp, DesktopChoice, DesktopSettings } from '@/lib/desktop-app'
import { ProjectFolderRow, SharedKeyFileRow, useDesktopSettings } from './DesktopSettings'

const NOTHING_CHOSEN: DesktopSettings = { keyFile: null, projectFolder: null, requestsFolder: '~/Library/Application Support/UI Live Dictionary/pattern-requests', test: false }
const WITH_KEY_FILE: DesktopSettings = { ...NOTHING_CHOSEN, keyFile: '~/shared/.env' }
const WITH_PROJECT: DesktopSettings = { ...NOTHING_CHOSEN, projectFolder: '~/work/ui-live-dictionary', requestsFolder: '~/work/ui-live-dictionary/pattern-requests' }

/** The application around the window: every answer is set by the test. */
function fakeApp(initial: DesktopSettings | Error = NOTHING_CHOSEN) {
  const settings = {
    get: vi.fn<() => Promise<DesktopSettings>>(() => (initial instanceof Error ? Promise.reject(initial) : Promise.resolve(initial))),
    chooseKeyFile: vi.fn<() => Promise<DesktopChoice>>(),
    clearKeyFile: vi.fn<() => Promise<DesktopSettings>>(),
    chooseProjectFolder: vi.fn<() => Promise<DesktopChoice>>(),
    clearProjectFolder: vi.fn<() => Promise<DesktopSettings>>(),
    showRequestsFolder: vi.fn<() => Promise<void>>(() => Promise.resolve()),
  }
  const app: DesktopApp = { platform: 'mac', build: null, setAppearance() {}, onCommand: () => () => {}, onFullScreen: () => () => {}, requestGivenUp() {}, settings }
  return { app, settings }
}

const keyChanged = vi.fn()

/** The two rows as the settings page uses them: one state for both, loaded from the application. */
function Rows({ app }: { app: DesktopApp | null }) {
  const [settings, setSettings] = useDesktopSettings(app)
  return (
    <>
      <output data-testid="loaded">{settings ? 'loaded' : 'not loaded'}</output>
      {app ? (
        <>
          <SharedKeyFileRow app={app} settings={settings} onChange={setSettings} onKeyChange={keyChanged} />
          <ProjectFolderRow app={app} settings={settings} onChange={setSettings} />
        </>
      ) : null}
      <Toaster />
    </>
  )
}

async function mount(app: DesktopApp | null, loaded = true) {
  const user = userEvent.setup()
  render(<Rows app={app} />)
  if (loaded) await waitFor(() => expect(screen.getByTestId('loaded').textContent).toBe('loaded'))
  return user
}

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const buttons = (name: string | RegExp) => screen.getAllByRole('button', { name })
/** The texts of every toast that is shown. */
const toasts = () => [...document.querySelectorAll('[data-sonner-toast]')].map((element) => element.textContent ?? '')

afterEach(() => {
  toast.dismiss()
  cleanup()
  keyChanged.mockClear()
})

describe('what the desktop application was told once', () => {
  it('asks for nothing in a browser', async () => {
    await mount(null, false)
    expect(screen.getByTestId('loaded').textContent).toBe('not loaded')
    expect(screen.queryByText('Shared key file')).toBeNull()
  })

  it('offers nothing to choose until the application has answered, and stays so when it cannot', async () => {
    const { app, settings } = fakeApp(new Error('no answer'))
    await mount(app, false)
    await waitFor(() => expect(settings.get).toHaveBeenCalledTimes(1))
    expect(screen.getByTestId('loaded').textContent).toBe('not loaded')
    for (const choose of buttons('Choose…')) expect((choose as HTMLButtonElement).disabled).toBe(true)
    expect((button('Show in Finder') as HTMLButtonElement).disabled).toBe(true)
    expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull()
  })

  it('says where pattern requests are kept while no project folder is chosen', async () => {
    const { app } = fakeApp()
    await mount(app)
    expect(screen.getByText(NOTHING_CHOSEN.requestsFolder)).toBeTruthy()
    expect(screen.getByText(/Until then they are kept here:/)).toBeTruthy()
    expect(screen.getByText(/^Optional\. A file with ANTHROPIC_API_KEY/)).toBeTruthy()
    expect(buttons('Choose…')).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull()
  })
})

describe('Settings → AI assistant → Shared key file', () => {
  const chooseFile = () => buttons('Choose…')[0]

  it('shows the chosen file, tells the assistant to look for its key again and offers to remove it', async () => {
    const { app, settings } = fakeApp()
    settings.chooseKeyFile.mockResolvedValue({ status: 'chosen', settings: WITH_KEY_FILE })
    const user = await mount(app)
    await user.click(chooseFile())
    expect(await screen.findByText('~/shared/.env')).toBeTruthy()
    expect(screen.getByText('The key is read from this file each time it is needed and never copied.')).toBeTruthy()
    expect(button('Choose another file…')).toBeTruthy()
    expect(button('Remove')).toBeTruthy()
    expect(keyChanged).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(toasts().join(' ')).toContain('Shared key file chosen'))
  })

  it('changes nothing when the dialog was cancelled, and says nothing', async () => {
    const { app, settings } = fakeApp()
    settings.chooseKeyFile.mockResolvedValue({ status: 'cancelled' })
    const user = await mount(app)
    await user.click(chooseFile())
    await waitFor(() => expect((chooseFile() as HTMLButtonElement).disabled).toBe(false))
    expect(settings.chooseKeyFile).toHaveBeenCalledTimes(1)
    expect(keyChanged).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull()
    expect(toasts()).toEqual([])
  })

  it('says why a file was refused and changes nothing', async () => {
    for (const [reason, message] of [
      ['no-key', 'This file contains no ANTHROPIC_API_KEY.'],
      ['unreadable', 'The file could not be read.'],
    ] as const) {
      const { app, settings } = fakeApp()
      settings.chooseKeyFile.mockResolvedValue({ status: 'refused', reason })
      const user = await mount(app)
      await user.click(chooseFile())
      await waitFor(() => expect(toasts().join(' ')).toContain(message))
      expect(toasts().join(' ')).toContain('Nothing was changed.')
      expect(keyChanged).not.toHaveBeenCalled()
      expect(screen.queryByRole('button', { name: 'Remove' })).toBeNull()
      toast.dismiss()
      cleanup()
    }
  })

  it('says so when the application could not ask, and can be used again', async () => {
    const { app, settings } = fakeApp()
    settings.chooseKeyFile.mockRejectedValueOnce(new Error('no dialog')).mockResolvedValue({ status: 'chosen', settings: WITH_KEY_FILE })
    const user = await mount(app)
    await user.click(chooseFile())
    await waitFor(() => expect(toasts().join(' ')).toContain('The file could not be chosen.'))
    expect(keyChanged).not.toHaveBeenCalled()
    await waitFor(() => expect((chooseFile() as HTMLButtonElement).disabled).toBe(false))
    await user.click(chooseFile())
    expect(await screen.findByText('~/shared/.env')).toBeTruthy()
  })

  it('cannot be asked twice while the dialog is open', async () => {
    const { app, settings } = fakeApp()
    let answer: (choice: DesktopChoice) => void = () => {}
    settings.chooseKeyFile.mockReturnValue(new Promise((resolve) => (answer = resolve)))
    const user = await mount(app)
    await user.click(chooseFile())
    expect((chooseFile() as HTMLButtonElement).disabled).toBe(true)
    await user.click(chooseFile())
    expect(settings.chooseKeyFile).toHaveBeenCalledTimes(1)
    answer({ status: 'cancelled' })
    await waitFor(() => expect((chooseFile() as HTMLButtonElement).disabled).toBe(false))
  })

  it('removes the file from the settings and tells the assistant', async () => {
    const { app, settings } = fakeApp(WITH_KEY_FILE)
    settings.clearKeyFile.mockResolvedValue(NOTHING_CHOSEN)
    const user = await mount(app)
    expect(screen.getByText('~/shared/.env')).toBeTruthy()
    await user.click(button('Remove'))
    await waitFor(() => expect(screen.queryByText('~/shared/.env')).toBeNull())
    expect(keyChanged).toHaveBeenCalledTimes(1)
    expect(buttons('Choose…')).toHaveLength(2)
    await waitFor(() => expect(toasts().join(' ')).toContain('Shared key file removed from the settings'))
  })

  it('keeps the file when it could not be removed', async () => {
    const { app, settings } = fakeApp(WITH_KEY_FILE)
    settings.clearKeyFile.mockRejectedValue(new Error('not written'))
    const user = await mount(app)
    await user.click(button('Remove'))
    await waitFor(() => expect(toasts().join(' ')).toContain('The setting could not be changed.'))
    expect(screen.getByText('~/shared/.env')).toBeTruthy()
    expect(keyChanged).not.toHaveBeenCalled()
  })
})

describe('Settings → AI assistant → Project folder', () => {
  const chooseFolder = () => buttons('Choose…')[1]

  it('shows where pattern requests go once the project is chosen', async () => {
    const { app, settings } = fakeApp()
    settings.chooseProjectFolder.mockResolvedValue({ status: 'chosen', settings: WITH_PROJECT })
    const user = await mount(app)
    await user.click(chooseFolder())
    expect(await screen.findByText('~/work/ui-live-dictionary/pattern-requests')).toBeTruthy()
    expect(screen.getByText(/Pattern requests are written into the project, where Claude Code finds them:/)).toBeTruthy()
    expect(button('Choose another folder…')).toBeTruthy()
    // The key did not change: the assistant is not asked to look again.
    expect(keyChanged).not.toHaveBeenCalled()
    await waitFor(() => expect(toasts().join(' ')).toContain('Project folder chosen'))
  })

  it('says why a folder was refused and changes nothing', async () => {
    const { app, settings } = fakeApp()
    settings.chooseProjectFolder.mockResolvedValue({ status: 'refused', reason: 'not-a-project' })
    const user = await mount(app)
    await user.click(chooseFolder())
    await waitFor(() => expect(toasts().join(' ')).toContain('This folder is not the UI Live Dictionary project.'))
    expect(toasts().join(' ')).toContain('It needs the project’s package.json and its src/patterns folder. Nothing was changed.')
    expect(screen.getByText(NOTHING_CHOSEN.requestsFolder)).toBeTruthy()
  })

  it('changes nothing when the dialog was cancelled or could not be shown', async () => {
    const { app, settings } = fakeApp()
    settings.chooseProjectFolder.mockResolvedValueOnce({ status: 'cancelled' }).mockRejectedValueOnce(new Error('no dialog'))
    const user = await mount(app)
    await user.click(chooseFolder())
    await waitFor(() => expect((chooseFolder() as HTMLButtonElement).disabled).toBe(false))
    expect(toasts()).toEqual([])
    await user.click(chooseFolder())
    await waitFor(() => expect(toasts().join(' ')).toContain('The folder could not be chosen.'))
    expect(screen.getByText(NOTHING_CHOSEN.requestsFolder)).toBeTruthy()
  })

  it('removes the project folder from the settings', async () => {
    const { app, settings } = fakeApp(WITH_PROJECT)
    settings.clearProjectFolder.mockResolvedValue(NOTHING_CHOSEN)
    const user = await mount(app)
    await user.click(button('Remove'))
    expect(await screen.findByText(NOTHING_CHOSEN.requestsFolder)).toBeTruthy()
    await waitFor(() => expect(toasts().join(' ')).toContain('Project folder removed from the settings'))
  })

  it('keeps the project folder when it could not be removed', async () => {
    const { app, settings } = fakeApp(WITH_PROJECT)
    settings.clearProjectFolder.mockRejectedValue(new Error('not written'))
    const user = await mount(app)
    await user.click(button('Remove'))
    await waitFor(() => expect(toasts().join(' ')).toContain('The setting could not be changed.'))
    expect(screen.getByText('~/work/ui-live-dictionary/pattern-requests')).toBeTruthy()
  })

  it('shows the folder of the requests in the Finder, and says so when that fails', async () => {
    const { app, settings } = fakeApp()
    const user = await mount(app)
    await user.click(button('Show in Finder'))
    expect(settings.showRequestsFolder).toHaveBeenCalledTimes(1)
    expect(toasts()).toEqual([])
    settings.showRequestsFolder.mockRejectedValueOnce(new Error('gone'))
    await user.click(button('Show in Finder'))
    await waitFor(() => expect(toasts().join(' ')).toContain('The folder could not be shown.'))
  })
})
