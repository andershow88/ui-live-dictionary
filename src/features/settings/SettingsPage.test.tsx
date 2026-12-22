import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { Toaster, toast } from 'sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { DEFAULT_PREFERENCES, useAssistantPreferences } from '@/features/assistant/preferences'
import { useAssistant } from '@/features/assistant/store'
import { EMPTY_LIBRARY, useLibrary } from '@/stores/library'
import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings'
import { BACKUP_LIMITS } from './backup'
import { SettingsPage } from './SettingsPage'

const downloads = vi.hoisted(() => ({ json: vi.fn() }))
vi.mock('@/lib/clipboard', async (original) => ({ ...(await original<typeof import('@/lib/clipboard')>()), downloadJson: downloads.json }))

const conversation = (id: string, updated: number) => ({
  id,
  title: 'Toast',
  created: 1,
  updated,
  system: null,
  tools: null,
  messages: [],
  items: [],
  images: {},
  notes: [],
  statedLanguage: null,
})

function renderPage() {
  return render(
    <MemoryRouter>
      <TooltipProvider>
        <SettingsPage />
        <Toaster />
      </TooltipProvider>
    </MemoryRouter>,
  )
}

beforeEach(async () => {
  downloads.json.mockClear()
  useLibrary.setState({ ...EMPTY_LIBRARY })
  useSettings.setState({ ...DEFAULT_SETTINGS, language: 'en' })
  useAssistantPreferences.setState({ ...DEFAULT_PREFERENCES })
  await useAssistant.getState().removeAll()
})
afterEach(() => {
  // A notice of one test is not one of the next.
  toast.dismiss()
  cleanup()
})

/** The texts of every notice that is shown. */
const notices = () => [...document.querySelectorAll('[data-sonner-toast]')].map((element) => element.textContent ?? '')
const notice = (text: string) => [...document.querySelectorAll<HTMLElement>('[data-sonner-toast]')].find((element) => element.textContent?.includes(text))
/**
 * Waits until every notice that was asked for by now is shown. The notices of one action are asked for in one go,
 * and each is put on screen by a timer of its own, in that order: when a timer set now fires, theirs have fired.
 * Without this, "no such notice" could be said between the first notice and the second.
 */
const settled = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

describe('Settings → Data → Complete backup', () => {
  it('exports the settings, the preferences and the conversations with the library', async () => {
    useSettings.getState().update({ theme: 'dark' })
    await useAssistant.getState().importConversations([conversation('chat-a', 5)])
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Export complete backup' }))
    await waitFor(() => expect(downloads.json).toHaveBeenCalledTimes(1))
    const [name, file] = downloads.json.mock.calls[0]
    expect(name).toMatch(/^ui-live-dictionary-backup-\d{4}-\d{2}-\d{2}\.json$/)
    expect(file).toMatchObject({ kind: 'ui-live-dictionary/backup', version: 2, settings: { theme: 'dark' }, assistant: { conversations: [{ id: 'chat-a' }] } })
    // Only the backup itself is written: nothing about how it was collected.
    expect(Object.keys(file as object).sort()).toEqual(['assistant', 'data', 'exportedAt', 'kind', 'settings', 'version'])
    // A backup that is whole and that the import reads again needs no warning.
    await waitFor(() => expect(notices().some((text) => text.includes('Export downloaded'))).toBe(true))
    await settled()
    expect(notices()).toHaveLength(1)
  })

  it('says so when the stored conversations could not be read: the backup is short', async () => {
    const original = useAssistant.getState().exportConversations
    useAssistant.setState({ exportConversations: async () => ({ conversations: [conversation('chat-a', 5)] as never, incomplete: true }) })
    try {
      renderPage()
      await userEvent.click(screen.getByRole('button', { name: 'Export complete backup' }))
      await waitFor(() => expect(downloads.json).toHaveBeenCalledTimes(1))
      // What could be read is still written…
      expect(downloads.json.mock.calls[0][1]).toMatchObject({ assistant: { conversations: [{ id: 'chat-a' }] } })
      // …and the person learns that it is not everything.
      expect(await screen.findByText('The backup is incomplete')).toBeInTheDocument()
      expect(screen.getByText('The conversations stored on this device could not be read: the backup holds only those of this session.')).toBeInTheDocument()
      // The notice stays until it is closed.
      await userEvent.click(within(notice('The backup is incomplete')!).getByRole('button', { name: 'Close' }))
      await waitFor(() => expect(notice('The backup is incomplete')).toBeUndefined())
    } finally {
      useAssistant.setState({ exportConversations: original })
    }
  })

  it('says so when the backup is larger than the import reads', async () => {
    downloads.json.mockReturnValueOnce(BACKUP_LIMITS.fileBytes + 1)
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Export complete backup' }))
    // The file is written all the same: what it holds is not lost by that.
    await waitFor(() => expect(downloads.json).toHaveBeenCalledTimes(1))
    expect(await screen.findByText('This backup cannot be imported as it is')).toBeInTheDocument()
    expect(screen.getByText('The file is larger than 300 MB. Delete conversations you no longer need and export again.')).toBeInTheDocument()
    await userEvent.click(within(notice('This backup cannot be imported as it is')!).getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(notice('This backup cannot be imported as it is')).toBeUndefined())

    // A file of exactly that size is still read.
    downloads.json.mockReturnValueOnce(BACKUP_LIMITS.fileBytes)
    await userEvent.click(screen.getByRole('button', { name: 'Export complete backup' }))
    await waitFor(() => expect(downloads.json).toHaveBeenCalledTimes(2))
    await settled()
    expect(notice('This backup cannot be imported as it is')).toBeUndefined()
  })

  it('says so when the backup holds a conversation the import would not take, in the words of the import', async () => {
    const original = useAssistant.getState().exportConversations
    useAssistant.setState({ exportConversations: async () => ({ conversations: [conversation('chat-a', 5), { ...conversation('chat-b', 6), created: 1e20 }] as never, incomplete: false }) })
    try {
      renderPage()
      await userEvent.click(screen.getByRole('button', { name: 'Export complete backup' }))
      await waitFor(() => expect(downloads.json).toHaveBeenCalledTimes(1))
      expect(await screen.findByText('This backup cannot be imported as it is')).toBeInTheDocument()
      expect(screen.getByText('Conversation 2 in the file is not valid (created).')).toBeInTheDocument()
      // Deleting conversations is the advice for a file that is too large, not for this.
      expect(notices().some((text) => text.includes('Delete conversations'))).toBe(false)
    } finally {
      useAssistant.setState({ exportConversations: original })
    }
  })

  it('says what a file contains before anything is changed, then reports the result', async () => {
    renderPage()
    const file = {
      kind: 'ui-live-dictionary/backup',
      version: 2,
      data: {},
      settings: { theme: 'dark' },
      assistant: { preferences: { webSearch: true }, conversations: [conversation('chat-a', 5), conversation('chat-b', 6)] },
    }
    await userEvent.click(screen.getByRole('button', { name: 'Import complete backup' }))
    await userEvent.upload(document.querySelector('input[type="file"]') as HTMLInputElement, new File([JSON.stringify(file)], 'backup.json', { type: 'application/json' }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog).toHaveTextContent('2 assistant conversations')
    expect(dialog).toHaveTextContent('Application settings')
    expect(dialog).toHaveTextContent('Assistant preferences')
    expect(dialog).toHaveTextContent('Settings and assistant preferences in the file replace those on this device.')
    // A conversation is continued with what the file says about it: a file to take from oneself only.
    expect(dialog).toHaveTextContent('The assistant continues a conversation with the instructions the file holds for it. Import only a backup you exported yourself.')
    // Nothing has happened yet.
    expect(useSettings.getState().theme).toBe(DEFAULT_SETTINGS.theme)
    expect(useAssistant.getState().summaries).toEqual([])

    await userEvent.click(within(dialog).getByRole('button', { name: 'Import' }))
    await waitFor(() => expect(useSettings.getState().theme).toBe('dark'))
    expect(useAssistantPreferences.getState().webSearch).toBe(true)
    expect(await screen.findByText(/2 conversations added, 0 conversations kept/)).toBeInTheDocument()
    // This test environment has no database: the conversations are there for the session, and the person is told.
    expect(await screen.findByText('The conversations are not stored')).toBeInTheDocument()
    expect(screen.getByText('This device could not store them: they are available until this window is closed.')).toBeInTheDocument()
    // That notice stays until it is closed; the report of the import goes by itself.
    expect(within(notice('The conversations are not stored')!).getByRole('button', { name: 'Close' })).toBeInTheDocument()
    expect(within(notice('Import complete')!).queryByRole('button', { name: 'Close' })).toBeNull()
  })

  it('does not warn about conversations where a file brings none, or where the device stored them', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Import complete backup' }))
    await userEvent.upload(document.querySelector('input[type="file"]') as HTMLInputElement, new File([JSON.stringify({ kind: 'ui-live-dictionary/backup', version: 2, data: { favorites: { tooltip: 5 } } })], 'backup.json', { type: 'application/json' }))
    const dialog = await screen.findByRole('dialog')
    expect(dialog.querySelector('[data-import-caution]')).toBeNull()
    await userEvent.click(within(dialog).getByRole('button', { name: 'Import' }))
    await waitFor(() => expect(notices().some((text) => text.includes('Import complete') && text.includes('1 favorite'))).toBe(true))
    await settled()
    expect(notices().some((text) => text.includes('The conversations are not stored'))).toBe(false)

    // A device that stored them.
    const original = useAssistant.getState().importConversations
    useAssistant.setState({ importConversations: async (incoming) => ({ added: incoming.length, kept: 0, stored: true }) })
    try {
      const file = { kind: 'ui-live-dictionary/backup', version: 2, data: {}, assistant: { conversations: [conversation('chat-a', 5)] } }
      await userEvent.click(screen.getByRole('button', { name: 'Import complete backup' }))
      await userEvent.upload(document.querySelector('input[type="file"]') as HTMLInputElement, new File([JSON.stringify(file)], 'backup.json', { type: 'application/json' }))
      const second = await screen.findByRole('dialog')
      expect(second.querySelector('[data-import-caution]')).not.toBeNull()
      await userEvent.click(within(second).getByRole('button', { name: 'Import' }))
      await waitFor(() => expect(notices().some((text) => text.includes('1 conversation added, 0 conversations kept'))).toBe(true))
      await settled()
      expect(notices().some((text) => text.includes('The conversations are not stored'))).toBe(false)
    } finally {
      useAssistant.setState({ importConversations: original })
    }
  })

  it('refuses a file of a newer version and changes nothing', async () => {
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Import complete backup' }))
    await userEvent.upload(document.querySelector('input[type="file"]') as HTMLInputElement, new File([JSON.stringify({ kind: 'ui-live-dictionary/backup', version: 9, data: {} })], 'backup.json', { type: 'application/json' }))
    expect(await screen.findByText(/newer version of UI Live Dictionary/)).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
