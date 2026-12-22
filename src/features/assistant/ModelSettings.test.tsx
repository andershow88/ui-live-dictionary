import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { toast } from 'sonner'
import { ModelsRow, readPrice, replaceable } from './ModelSettings'
import { DEFAULT_PREFERENCES, useAssistantPreferences } from './preferences'
import { MODELS, parseModels, type AvailableModel, type ModelInfo } from './protocol'
import { useAssistantServer } from './server'

const offered = (id: string, extra: Partial<AvailableModel> = {}): AvailableModel => ({ id, name: id, line: null, released: '2026-12-01', deprecated: false, missing: [], ...extra })

/** The local server: the list it holds, what it offers, and what it was sent. */
const server = {
  custom: null as ModelInfo[] | null,
  unreadable: false,
  offers: [] as AvailableModel[] | { code: string; status: number },
  refuses: false,
  gone: false,
  slow: 0,
  sent: [] as ModelInfo[][],
}
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })
const status = () => ({ ok: true, mock: false, key: { configured: true, source: 'settings', location: '~/key' }, models: { list: server.custom ?? MODELS, custom: !!server.custom, location: '~/.config/models.json', ...(server.unreadable ? { unreadable: true } : {}) } })

async function answer(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const path = String(input).replace('/api/assistant', '')
  const method = init?.method ?? 'GET'
  if (server.gone) throw new TypeError('Failed to fetch')
  if (server.slow) await new Promise((resolve) => setTimeout(resolve, server.slow))
  if (path === '/status') return json(status())
  if (path === '/models/available') return Array.isArray(server.offers) ? json({ models: server.offers }) : json({ error: { code: server.offers.code, message: '' } }, server.offers.status)
  if (path === '/models' && server.refuses) return json({ error: { code: 'server', message: 'No space left.' } }, 500)
  if (path === '/models' && method === 'PUT') {
    const { models } = JSON.parse(String(init!.body)) as { models: ModelInfo[] }
    // The server takes only what it would take for real.
    expect(parseModels(models)).not.toBeNull()
    server.sent.push(models)
    server.custom = parseModels(models)
    return json(status())
  }
  if (path === '/models' && method === 'DELETE') {
    server.custom = null
    return json(status())
  }
  return json({ error: { code: 'not_found', message: '' } }, 404)
}

const user = userEvent.setup()
const dialog = () => screen.findByRole('dialog')
async function open() {
  render(<ModelsRow />)
  await waitFor(() => expect(screen.getByRole('button', { name: 'Edit models…' })).toBeEnabled())
  await user.click(screen.getByRole('button', { name: 'Edit models…' }))
  return dialog()
}
const ids = (box: HTMLElement) => [...box.querySelectorAll('[data-model]')].map((row) => row.getAttribute('data-model'))
const fill = async (label: string, text: string) => {
  const field = screen.getByLabelText(label)
  await user.clear(field)
  if (text) await user.type(field, text)
}

describe('Settings → AI assistant → Models', () => {
  let errors: ReturnType<typeof vi.spyOn>
  beforeEach(() => {
    errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('fetch', vi.fn(answer))
    Object.assign(server, { custom: null, unreadable: false, offers: [], refuses: false, gone: false, slow: 0, sent: [] })
    useAssistantPreferences.setState({ ...DEFAULT_PREFERENCES })
    useAssistantServer.setState({ server: { phase: 'ready', status: status() as never } })
  })
  afterEach(() => {
    cleanup()
    expect(errors.mock.calls).toEqual([])
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('shows the models in use with their ids and prices', async () => {
    const box = await open()
    expect(ids(box)).toEqual(MODELS.map((model) => model.id))
    expect(within(box).getByText('$4 / $20')).toBeInTheDocument()
    expect(within(box).getByText('No price: no cost estimate')).toBeInTheDocument()
    // Nothing to restore while the list is the built-in one.
    expect(within(box).queryByRole('button', { name: 'Restore the built-in list…' })).toBeNull()
  })

  it('replaces a model by a newer one: whoever had chosen the old one gets the new one', async () => {
    useAssistantPreferences.setState({ model: 'claude-opus-5-5' })
    await open()
    await user.click(screen.getByRole('button', { name: 'Edit Claude Opus 5.6' }))
    expect(screen.getByLabelText('Model ID')).toHaveFocus()
    await fill('Model ID', 'claude-opus-5-7')
    expect(screen.getByText('It takes the place of claude-opus-5-6: where that model was chosen, this one answers from now on.')).toBeInTheDocument()
    await fill('Name', '')
    await fill('Output', '18,5')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(server.sent).toHaveLength(1))
    expect(server.sent[0][1]).toEqual({ id: 'claude-opus-5-7', name: 'Claude Opus 5.7', fallback: true, price: { input: 4, output: 18.5, cacheRead: 0.2, cacheWrite: 5 }, replaces: ['claude-opus-5-5', 'claude-opus-5-6'] })
    // The others are as they were, and the choice follows.
    expect(server.sent[0].filter((_, index) => index !== 1)).toEqual(MODELS.filter((_, index) => index !== 1))
    expect(useAssistantPreferences.getState().model).toBe('claude-opus-5-7')
    // Back at the list, the keyboard is where it was.
    await waitFor(() => expect(screen.getByRole('button', { name: 'Edit Claude Opus 5.7' })).toHaveFocus())
  })

  it('adds a model without prices, and says what is wrong before it does', async () => {
    await open()
    await user.click(screen.getByRole('button', { name: 'Add a model' }))
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText('Enter the ID as Anthropic writes it, for example claude-fable-5-2.')).toBeInTheDocument()
    expect(screen.getByLabelText('Model ID')).toHaveFocus()
    expect(screen.getByLabelText('Model ID')).toHaveAttribute('aria-invalid', 'true')
    await fill('Model ID', 'claude-fable-5-2')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText('This ID is on the list already.')).toBeInTheDocument()
    await fill('Model ID', 'claude-new-1')
    await fill('Input', '3')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText('Enter all four prices, or none.')).toBeInTheDocument()
    // The first of the empty fields, not the one that is filled in.
    expect(screen.getByLabelText('Output')).toHaveFocus()
    await fill('Input', 'cheap')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(screen.getByText('Enter prices as numbers from 0 to 10,000.')).toBeInTheDocument()
    expect(server.sent).toEqual([])
    await fill('Input', '')
    await user.keyboard('{Enter}')
    await waitFor(() => expect(server.sent).toHaveLength(1))
    expect(server.sent[0].at(-1)).toEqual({ id: 'claude-new-1', name: 'Claude New 1', fallback: false, price: null })
    expect(useAssistantPreferences.getState().model).toBe(DEFAULT_PREFERENCES.model)
  })

  it('removes a model and brings it back', async () => {
    const success = vi.spyOn(toast, 'success')
    useAssistantPreferences.setState({ model: 'claude-sonnet-5-6' })
    const box = await open()
    await user.click(screen.getByRole('button', { name: 'Remove Claude Sonnet 5.6' }))
    await waitFor(() => expect(ids(box)).toEqual(['claude-fable-5-2', 'claude-opus-5-6', 'claude-haiku-5-5']))
    // It was the chosen one: the message says who answers now.
    const [text, options] = success.mock.calls[0] as unknown as [string, { description?: string; action: { onClick: () => void } }]
    expect([text, options.description]).toEqual(['Claude Sonnet 5.6 removed', 'The assistant answers with Claude Fable 5.2 now.'])
    expect(document.activeElement).not.toBe(document.body)
    options.action.onClick()
    await waitFor(() => expect(ids(box)).toEqual(MODELS.map((model) => model.id)))
  })

  describe('while the list is changed in another window, or in the other form of the application', () => {
    const OTHER: ModelInfo = { id: 'claude-other-1', name: 'Claude Other 1', fallback: false, price: null }
    const without = (id: string) => MODELS.filter((model) => model.id !== id)
    const sentIds = () => server.sent.map((models) => models.map((model) => model.id))

    it('keeps what was added there', async () => {
      await open()
      server.custom = [...MODELS, OTHER]
      await user.click(screen.getByRole('button', { name: 'Remove Claude Haiku 5.5' }))
      await waitFor(() => expect(sentIds()).toEqual([[...without('claude-haiku-5-5'), OTHER].map((model) => model.id)]))
    })

    it('brings a removed model back to its place in the list as it is then', async () => {
      const success = vi.spyOn(toast, 'success')
      await open()
      await user.click(screen.getByRole('button', { name: 'Remove Claude Opus 5.6' }))
      await waitFor(() => expect(success).toHaveBeenCalled())
      server.custom = [...without('claude-opus-5-6'), OTHER]
      const undo = (success.mock.calls[0][1] as unknown as { action: { onClick: () => void } }).action.onClick
      undo()
      await waitFor(() => expect(sentIds()[1]).toEqual([...MODELS, OTHER].map((model) => model.id)))
      // Pressed again, or after the built-in list was restored: it is there, and nothing is stored.
      server.custom = null
      undo()
      await waitFor(() => expect(useAssistantServer.getState().server).toMatchObject({ status: { models: { custom: false } } }))
      expect(server.sent).toHaveLength(2)
    })

    it('does not write over a model with the same ID', async () => {
      const failure = vi.spyOn(toast, 'error')
      await open()
      await user.click(screen.getByRole('button', { name: 'Add a model' }))
      await fill('Model ID', OTHER.id)
      await fill('Name', 'Mine')
      server.custom = [...MODELS, OTHER]
      await user.click(screen.getByRole('button', { name: 'Save' }))
      await waitFor(() => expect(failure).toHaveBeenCalledWith('The list of models could not be saved', { description: 'This ID is on the list already.' }))
      expect(server.sent).toEqual([])
      // The form is still there with what was entered.
      expect(screen.getByLabelText('Name')).toHaveValue('Mine')
    })
  })

  it('never shows the built-in list for the one in use, whatever the server does', async () => {
    const failure = vi.spyOn(toast, 'error')
    server.custom = [MODELS[1], MODELS[2]]
    useAssistantServer.setState({ server: { phase: 'ready', status: status() as never } })
    // It is gone when the dialog is opened: the list is the one that was read last, and a change says what is wrong.
    server.gone = true
    const box = await open()
    await user.click(screen.getByRole('button', { name: 'Remove Claude Sonnet 5.6' }))
    await waitFor(() => expect(failure).toHaveBeenCalledWith('The list of models could not be saved', { description: 'The assistant server is not running.' }))
    expect(ids(box)).toEqual(['claude-opus-5-6', 'claude-sonnet-5-6'])
    // Known to be gone (the settings page has asked): then there is no list.
    await useAssistantServer.getState().refresh()
    expect(await within(box).findByText('The assistant server is not running.')).toBeInTheDocument()
    expect(ids(box)).toEqual([])
  })

  it('makes one change after the other, also when the dialog was closed in between', async () => {
    const box = await open()
    server.slow = 60
    await user.click(screen.getByRole('button', { name: 'Edit Claude Opus 5.6' }))
    await fill('Name', 'My Opus')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await user.click(screen.getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(box).not.toBeInTheDocument())
    expect(server.sent).toEqual([])
    await user.click(screen.getByRole('button', { name: 'Edit models…' }))
    await dialog()
    await user.click(screen.getByRole('button', { name: 'Remove Claude Haiku 5.5' }))
    await waitFor(() => expect(server.sent).toHaveLength(2))
    expect(server.sent[1].map((model) => model.name)).toEqual(['Claude Fable 5.2', 'My Opus', 'Claude Sonnet 5.6'])
  })

  it('leaves the focus where it is when a model could not be removed', async () => {
    const failure = vi.spyOn(toast, 'error')
    server.refuses = true
    const box = await open()
    await user.click(screen.getByRole('button', { name: 'Remove Claude Haiku 5.5' }))
    await waitFor(() => expect(failure).toHaveBeenCalled())
    expect(ids(box)).toHaveLength(MODELS.length)
    expect(screen.getByRole('button', { name: 'Remove Claude Haiku 5.5' })).toHaveFocus()
  })

  it('never removes the last one', async () => {
    server.custom = [MODELS[0]]
    useAssistantServer.setState({ server: { phase: 'ready', status: status() as never } })
    await open()
    expect(screen.getByRole('button', { name: 'Remove Claude Fable 5.2' })).toBeDisabled()
  })

  it('goes back to the built-in list after a confirmation', async () => {
    server.custom = [MODELS[0]]
    useAssistantServer.setState({ server: { phase: 'ready', status: status() as never } })
    const box = await open()
    await user.click(screen.getByRole('button', { name: 'Restore the built-in list…' }))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Restore' }))
    await waitFor(() => expect(ids(box)).toEqual(MODELS.map((model) => model.id)))
  })

  it('looks up what Anthropic offers: replace, add, on the list already, not usable', async () => {
    server.offers = [
      offered('claude-opus-6', { name: 'Claude Opus 6', line: 'opus', released: '2027-02-01' }),
      offered('claude-lite-1', { name: 'Claude Lite 1', missing: ['images', 'search'] }),
      ...MODELS.map((model) => offered(model.id, { name: model.name, line: model.id.split('-')[1] })),
      offered('claude-old-1', { name: 'Claude Old 1', missing: ['thinking'], deprecated: true }),
      offered('claude-opus-4-8', { name: 'Claude Opus 4.8', line: 'opus', released: '2026-05-01' }),
    ]
    await open()
    await user.click(screen.getByRole('button', { name: 'Look up at Anthropic' }))
    expect(screen.getByRole('heading', { name: 'Models at Anthropic' })).toHaveFocus()
    const row = async (id: string) => waitFor(() => document.querySelector<HTMLElement>(`[data-offered="${id}"]`)!).then((found) => (expect(found).not.toBeNull(), found))
    expect(within(await row('claude-fable-5-2')).getByText('On your list')).toBeInTheDocument()
    expect(within(await row('claude-lite-1')).getByText('Does not support: images and web search.')).toBeInTheDocument()
    expect(within(await row('claude-old-1')).queryByRole('button')).toBeNull()
    expect((await row('claude-old-1')).textContent).toContain('Being retired')
    // An older model of a family can be added, but does not take the place of the newer one.
    expect(within(await row('claude-opus-4-8')).getAllByRole('button').map((button) => button.textContent)).toEqual(['Add'])
    await user.click(within(await row('claude-opus-6')).getByRole('button', { name: 'Replace Claude Opus 5.6 with Claude Opus 6' }))
    expect(screen.getByLabelText('Model ID')).toHaveValue('claude-opus-6')
    expect(screen.getByLabelText('Name')).toHaveValue('Claude Opus 6')
    // The API names no prices: the old ones are suggested, and the form says so.
    expect(screen.getByLabelText('Input')).toHaveValue('4')
    expect(screen.getByText(/^The API names no prices\. These are the prices of Claude Opus 5\.6/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Anthropic’s price list' })).toHaveAttribute('href', 'https://platform.claude.com/docs/en/about-claude/pricing')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(server.sent[0]?.[1]).toMatchObject({ id: 'claude-opus-6', name: 'Claude Opus 6', replaces: ['claude-opus-5-5', 'claude-opus-5-6'] }))
  })

  it('says why the lookup failed, and tries again', async () => {
    server.offers = { code: 'invalid_key', status: 401 }
    await open()
    await user.click(screen.getByRole('button', { name: 'Look up at Anthropic' }))
    expect(await screen.findByText('The API key was not accepted.')).toBeInTheDocument()
    server.offers = [offered('claude-next-1')]
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('button', { name: 'Add claude-next-1' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Back' }))
    await waitFor(() => expect(screen.getByRole('button', { name: 'Look up at Anthropic' })).toHaveFocus())
  })

  it('keeps what was entered when it could not be saved', async () => {
    const failure = vi.spyOn(toast, 'error')
    server.refuses = true
    await open()
    await user.click(screen.getByRole('button', { name: 'Add a model' }))
    await fill('Model ID', 'claude-new-1')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => expect(failure).toHaveBeenCalledWith('The list of models could not be saved', expect.anything()))
    expect(screen.getByLabelText('Model ID')).toHaveValue('claude-new-1')
  })

  it('says so when the file with the list cannot be used', () => {
    server.unreadable = true
    useAssistantServer.setState({ server: { phase: 'ready', status: status() as never } })
    render(<ModelsRow />)
    expect(screen.getByText(/^The file ~\/\.config\/models\.json could not be read as a list of models\./)).toBeInTheDocument()
  })
})

describe('the status of the server', () => {
  it('is not replaced by an older one that arrives late', async () => {
    let arrive: (response: Response) => void = () => {}
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>((resolve) => (arrive = resolve))))
    const older = json(status())
    const asked = useAssistantServer.getState().refresh()
    const saved = { ...status(), models: { list: [MODELS[0]], custom: true, location: null } }
    useAssistantServer.getState().set(saved as never)
    arrive(older)
    await asked
    expect(useAssistantServer.getState().server).toMatchObject({ phase: 'ready', status: { models: { custom: true } } })
    vi.unstubAllGlobals()
  })
})

describe('readPrice', () => {
  it('reads a point or a comma before the decimals', () => {
    expect(['4', ' 0.2 ', '0,2', '.5', '2.', ''].map(readPrice)).toEqual([4, 0.2, 0.2, 0.5, 2, null])
    for (const text of ['-1', '1e3', '1.2.3', '1,000.5', '$4', 'x', '10001', '.', ',']) expect(readPrice(text), text).toBeNaN()
  })
})

describe('replaceable', () => {
  const all = [offered('claude-opus-6', { line: 'opus', released: '2027-01-01' }), offered('claude-opus-5-6', { line: 'opus' }), offered('claude-opus-5-5', { line: 'opus', released: '2026-09-21' })]
  it('is the only entry of the same family, unless that is the newer one', () => {
    expect(replaceable(all[0], all, MODELS)?.id).toBe('claude-opus-5-6')
    expect(replaceable(all[2], all, MODELS)).toBeNull()
    expect(replaceable({ ...all[0], line: null }, all, MODELS)).toBeNull()
    expect(replaceable(all[0], all, [...MODELS, { id: 'claude-opus-5-5', name: 'x', fallback: false, price: null }])).toBeNull()
  })
})
