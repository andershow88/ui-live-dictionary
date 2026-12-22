import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { toast } from 'sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { DEFAULT_PREFERENCES, useAssistantPreferences } from '../preferences'
import { MODELS, type ModelInfo, type UsageRecord } from '../protocol'
import { useAssistantServer } from '../server'
import { StatisticsPage } from './StatisticsPage'

const downloads = vi.hoisted(() => ({ text: vi.fn(), json: vi.fn() }))
vi.mock('@/lib/clipboard', async (original) => ({ ...(await original<typeof import('@/lib/clipboard')>()), downloadText: downloads.text, downloadJson: downloads.json }))

/** The conversations "this browser" keeps: the ledger itself knows only their ids. */
const kept = vi.hoisted(() => ({ summaries: [] as Array<{ id: string; title: string }> }))
vi.mock('../persistence', async (original) => ({ ...(await original<typeof import('../persistence')>()), createConversationStore: () => ({ summaries: async () => kept.summaries }) }))

/** A moment on this computer's clock. */
const at = (year: number, month: number, day: number, hour = 12, minute = 0) => new Date(year, month - 1, day, hour, minute).getTime()
/** Saturday 19 December 2026, half past three in the afternoon. */
const NOW = at(2026, 12, 19, 15, 30)

const record = (id: string, when: number, extra: Partial<UsageRecord> = {}): UsageRecord => ({ v: 1, id, at: when, ms: 2000, model: 'claude-fable-5-2', effort: 'high', input: 1000, cacheRead: 0, cacheWrite: 0, output: 500, searches: 0, cost: 0.5, outcome: 'ok', ...extra })

/**
 * Counting began on 6 October. The last 30 days (20 November to 19 December) hold five requests; the 30 days
 * before hold one, so there is something to compare with.
 */
const RECORDS: UsageRecord[] = [
  record('r0', at(2026, 10, 6, 10), { conversation: 'c-old', cost: 1, input: 10_000, output: 1000 }),
  record('r1', at(2026, 10, 30, 10), { conversation: 'c-old', cost: 2.3, input: 10_000, output: 1000 }),
  record('r2', at(2026, 11, 25, 9), { conversation: 'c-a', effort: 'xhigh', cost: 2, input: 20_000, cacheRead: 30_000, output: 4000, thinking: 1000, searches: 2, ms: 10_000 }),
  record('r3', at(2026, 12, 3, 11), { conversation: 'c-a', model: 'claude-opus-5-6', effort: 'medium', cost: 0.5, input: 1000, output: 500, ms: 3000 }),
  record('r4', at(2026, 12, 18, 14), { conversation: 'c-b', cost: 3, input: 40_000, cacheRead: 10_000, output: 6000, ms: 20_000 }),
  record('r5', at(2026, 12, 19, 9, 10), { conversation: 'c-b', model: 'claude-haiku-5-5', effort: 'low', cost: null, input: 2000, output: 300, ms: 1000 }),
  record('r6', at(2026, 12, 19, 10), { conversation: 'c-c', cost: 0.25, input: 3000, output: 0, ms: 5000, outcome: 'stopped', stop: 'client', partial: true }),
]

/** The local server: what it holds, how it answers, and what it was asked. */
const server = {
  records: [] as unknown[],
  mock: false,
  mode: 'ok' as 'ok' | 'static' | 'broken' | 'offline',
  /** The list of models; null: the built-in one. */
  models: null as ModelInfo[] | null,
  /** What was asked of the ledger. The page also reads the assistant's status once, for the list of models. */
  calls: [] as string[],
}

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

async function answer(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const method = init?.method ?? 'GET'
  const status = String(input) === '/api/assistant/status'
  if (!status) server.calls.push(`${method} ${String(input)}`)
  if (server.mode === 'offline') throw new TypeError('Failed to fetch')
  // A static host answers every path with the page.
  if (server.mode === 'static') return new Response('<!doctype html>', { status: 200, headers: { 'content-type': 'text/html' } })
  if (server.mode === 'broken') return json({ error: { code: 'server', message: 'The ledger could not be read.' } }, 500)
  if (status) return json({ ok: true, mock: server.mock, key: { configured: true, source: 'settings', location: null }, models: { list: server.models ?? MODELS, custom: !!server.models, location: null } })
  if (String(input) !== '/api/assistant/usage') return json({ error: { code: 'not_found', message: 'Unknown.' } }, 404)
  if (method === 'DELETE') {
    server.records = []
    return json({ ok: true })
  }
  return json({ records: server.records, mock: server.mock, location: server.mock ? null : '~/.config/ui-live-dictionary/usage.jsonl' })
}

/** Dates and units come with spaces of several kinds (no-break, narrow, thin): for the eye they are one. */
const plain = (text: string | null | undefined) => (text ?? '').replace(/\s/g, ' ')

/** Wide windows show the periods as buttons, narrow ones as a menu. */
function setWindow(wide: boolean) {
  window.matchMedia = ((query: string) => ({ matches: wide && query === '(min-width: 1024px)', media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as typeof window.matchMedia
}

function open() {
  const result = render(
    <MemoryRouter initialEntries={['/assistant/statistics']}>
      <TooltipProvider>
        <StatisticsPage />
      </TooltipProvider>
    </MemoryRouter>,
  )
  const page = () => result.container.querySelector('[data-statistics-page]')!
  const tile = (label: string) => {
    const found = [...result.container.querySelectorAll<HTMLElement>('[data-stat-tile]')].find((element) => element.firstElementChild!.firstElementChild!.textContent === label)
    if (!found) throw new Error(`no key figure "${label}"`)
    return { value: found.querySelector('[data-stat-value]')!.textContent, text: plain(found.textContent), element: found }
  }
  const range = () => plain(result.container.querySelector('[data-statistics-range]')!.textContent)
  return { ...result, page, tile, range }
}

const ready = (view: ReturnType<typeof open>) => waitFor(() => expect(view.page().getAttribute('data-statistics-page')).toBe('ready'))
/** A period, picked in a wide window. */
const pick = (user: ReturnType<typeof userEvent.setup>, group: string, name: string) => user.click(within(screen.getByRole('radiogroup', { name: group })).getByRole('radio', { name }))

describe('statistics page', () => {
  // React reports duplicate keys, invalid nesting and similar mistakes through console.error.
  let errors: ReturnType<typeof vi.spyOn>
  const originalMatchMedia = window.matchMedia
  beforeEach(() => {
    errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    // Only the clock is set: timers keep running, so that waiting for the page works as usual.
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(NOW)
    vi.stubGlobal('fetch', vi.fn(answer))
    server.records = [...RECORDS]
    server.mock = false
    server.mode = 'ok'
    server.models = null
    server.calls = []
    useAssistantServer.setState({ server: { phase: 'loading' } })
    kept.summaries = []
    downloads.text.mockClear()
    downloads.json.mockClear()
    localStorage.clear()
    useAssistantPreferences.setState({ ...DEFAULT_PREFERENCES })
    setWindow(true)
  })
  afterEach(() => {
    cleanup()
    expect(errors.mock.calls).toEqual([])
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    vi.useRealTimers()
    window.matchMedia = originalMatchMedia
  })

  it('says that it is loading, then shows the last 30 days', async () => {
    const view = open()
    expect(view.page().getAttribute('data-statistics-page')).toBe('loading')
    expect(screen.getByRole('status').textContent).toBe('Loading…')
    await ready(view)
    expect(screen.getByRole('heading', { level: 1, name: 'AI statistics' })).toBeInTheDocument()
    expect(view.range()).toBe('Nov 20 – Dec 19, 2026 · 30 days')
    expect(server.calls).toEqual(['GET /api/assistant/usage'])
    for (const name of ['Cost over time', 'Tokens over time', 'Requests over time', 'Breakdown', 'By model', 'By thinking mode', 'By conversation', 'How the requests ended', 'Monthly budget', 'Requests in this period']) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument()
    }
  })

  it('sums the period into key figures and compares them with the period before', async () => {
    const view = open()
    await ready(view)
    // Four estimates: 2.00 + 0.50 + 3.00 + 0.25. The request to Haiku has none.
    expect(view.tile('Estimated cost').value).toBe('$5.75')
    expect(view.tile('Estimated cost').text).toContain('at list prices · 1 request without an estimate')
    // The 30 days before cost $2.30 in one request.
    expect(view.tile('Estimated cost').text).toContain('+150% compared with Oct 21 – Nov 19, 2026')
    expect(view.tile('Requests').value).toBe('5')
    expect(view.tile('Requests').text).toContain('+400%')
    expect(view.tile('Requests').text).toContain('4 answered · 1 not')
    expect(view.tile('Tokens').value).toBe('116.8K')
    expect(view.tile('Tokens').text).toContain('106K in · 10.8K out')
    // Per request that has an estimate: 5.75 / 4. The average says what it leaves out.
    expect(view.tile('Cost per request').value).toBe('$1.44')
    expect(view.tile('Cost per request').text).toContain('average of 4 requests with an estimate')
    expect(view.tile('Read from the cache').value).toBe('38%')
    expect(view.tile('Read from the cache').text).toContain('40K of 106K input tokens')
    expect(view.tile('Web searches').value).toBe('2')
    expect(view.tile('Web searches').text).toContain('about $0.02 of the estimated cost')
    expect(view.tile('Conversations').value).toBe('3')
    expect(view.tile('Conversations').text).toContain('1.7 requests per conversation')
    // Answered requests only: (10 + 3 + 20 + 1) seconds over four.
    expect(plain(view.tile('Response time').value)).toBe('8.5 sec')
  })

  it('names what the cost chart leaves out', async () => {
    const view = open()
    await ready(view)
    const card = screen.getByRole('region', { name: 'Cost over time' })
    expect(card.textContent).toContain('Estimated from the prices in the list of models at the time of each request.')
    expect(card.textContent).toContain('1 request has no estimate and is missing here.')
    expect(card.textContent).toContain('1 request was stopped or broke off: its output is not known.')
    // Two lines, so there is a legend: this period and the one before.
    expect(within(card).getAllByRole('listitem').map((item) => plain(item.textContent))).toEqual(['Nov 20 – Dec 19, 2026', 'Oct 21 – Nov 19, 2026 (period before)'])
    expect(card.querySelector('[data-chart-peak]')!.textContent).toBe('$3.00')
  })

  it('gives the numbers of a chart as a table', async () => {
    const user = userEvent.setup()
    const view = open()
    await ready(view)
    const card = screen.getByRole('region', { name: 'Tokens over time' })
    await user.click(within(card).getByRole('button', { name: 'Show as table' }))
    const table = within(card).getByRole('table')
    expect(within(table).getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Period', 'Input', 'Read from the cache', 'Written to the cache', 'Output', 'Total'])
    const rows = within(table).getAllByRole('row').slice(1)
    expect(rows).toHaveLength(30)
    expect(rows[5].textContent).toBe('Wed, Nov 25, 202620,00030,00004,00054,000')
    expect(rows[29].textContent).toBe('Sat, Dec 19, 20265,000003005,300')
  })

  it('names an average of exactly one in the singular', async () => {
    server.records = RECORDS.filter((entry) => entry.id === 'r3')
    const view = open()
    await ready(view)
    expect(view.tile('Requests').text).toContain('on 1 day')
    expect(view.tile('Conversations').value).toBe('1')
    expect(view.tile('Conversations').text).toContain('1 request per conversation')
    expect(view.tile('Conversations').text).not.toContain('requests')
  })

  it('adds no remark about estimates when every request of the period has one', async () => {
    server.records = RECORDS.filter((entry) => entry.cost !== null)
    useAssistantPreferences.setState({ budget: 20 })
    const view = open()
    await ready(view)
    expect(view.tile('Estimated cost').text).toContain('at list prices')
    expect(view.tile('Estimated cost').text).not.toContain('without an estimate')
    // 114.5K tokens in four requests.
    expect(view.tile('Cost per request').value).toBe('$1.44')
    expect(view.tile('Cost per request').text).toContain('28.6K tokens per request')
    expect(view.container.querySelector('[data-statistics-breakdown]')!.textContent).not.toContain('without an estimate')
    expect(view.container.querySelector('[data-budget-spent]')!.textContent).toBe('$3.75')
    expect(view.container.querySelector('[data-budget-unpriced]')).toBeNull()
  })

  it('breaks the period down by model, thinking mode and conversation', async () => {
    const user = userEvent.setup()
    kept.summaries = [{ id: 'c-a', title: 'Pull to refresh or a button?' }]
    const view = open()
    await ready(view)
    const rows = (name: string) => [...screen.getByRole('region', { name }).querySelectorAll('[data-ranked-row]')].map((row) => row.textContent)

    // Largest first. A model without a price says so instead of showing $0.00.
    expect(rows('By model')).toEqual(['Claude Fable 5.2$5.253 requests · 113K tokens', 'Claude Opus 5.6$0.501 request · 1.5K tokens', 'Claude Haiku 5.5no estimate1 request · 2.3K tokens'])
    // From the least to the most thinking, whatever each one cost.
    expect([...screen.getByRole('region', { name: 'By thinking mode' }).querySelectorAll('[data-ranked-row]')].map((row) => row.querySelector('span')!.textContent)).toEqual(['Low', 'Medium', 'High', 'Extra high'])

    // A conversation this browser keeps is named and linked; the others are told apart by their day.
    const conversations = screen.getByRole('region', { name: 'By conversation' })
    await waitFor(() => expect(within(conversations).getByRole('link', { name: 'Pull to refresh or a button?' })).toHaveAttribute('href', '/assistant/c-a'))
    // A sum that leaves a request out, because it has no estimate, says so.
    expect(rows('By conversation')).toEqual(['Conversation of Dec 19, 2026$3.002 requests · 58.3K tokens · 1 without an estimate', 'Pull to refresh or a button?$2.502 requests · 55.5K tokens', 'Conversation of Dec 19, 2026$0.251 request · 3K tokens'])
    expect(conversations.textContent).toContain('A title is shown for conversations that are kept in this browser.')

    await user.click(within(screen.getByRole('radiogroup', { name: 'Measure of the breakdown' })).getByRole('radio', { name: 'Requests' }))
    // One request each for the two last: the one asked more recently comes first.
    expect(rows('By model')).toEqual(['Claude Fable 5.23113K tokens · $5.25', 'Claude Haiku 5.512.3K tokens · no estimate', 'Claude Opus 5.611.5K tokens · $0.50'])
  })

  it('says how the requests ended, and which numbers are incomplete', async () => {
    const view = open()
    await ready(view)
    const card = view.container.querySelector('[data-statistics-outcomes]')!
    expect(within(card as HTMLElement).getByRole('img', { name: 'How the requests ended: Answered 4, Stopped 1, Failed 0, Declined 0' })).toBeInTheDocument()
    expect(card.textContent).toContain('1 request ended before the API reported its output.')
  })

  it('lists the requests of the period, the newest first', async () => {
    const view = open()
    await ready(view)
    const table = within(view.container.querySelector<HTMLElement>('[data-statistics-requests]')!)
    expect(table.getByText('5 requests')).toBeInTheDocument()
    const rows = table.getAllByRole('row').slice(1)
    expect(rows.map((row) => row.getAttribute('data-request-outcome'))).toEqual(['stopped', 'ok', 'ok', 'ok', 'ok'])
    const cells = (row: HTMLElement) => within(row).getAllByRole('cell').map((cell) => cell.textContent!.replace(/\s/g, ' '))
    // Stopped: the output is not known, and the cost is at least what the input cost.
    expect(cells(rows[0])).toEqual(['Dec 19, 2026, 10:00 AM', 'Claude Fable 5.2', 'High', '3,000', '0', '–', '0', '≥ $0.25', '5 sec', 'Stopped'])
    // No list price: no estimate.
    expect(cells(rows[1])).toEqual(['Dec 19, 2026, 9:10 AM', 'Claude Haiku 5.5', 'Low', '2,000', '0', '300', '0', '–', '1 sec', 'Answered'])
    expect(cells(rows[4])).toEqual(['Nov 25, 2026, 9:00 AM', 'Claude Fable 5.2', 'Extra high', '50,000', '30,000', '4,000', '2', '$2.00', '10 sec', 'Answered'])
  })

  it('shows a long list of requests page by page', async () => {
    const user = userEvent.setup()
    server.records = Array.from({ length: 60 }, (_, index) => record(`many${index}`, at(2026, 12, 10, 8, index)))
    const view = open()
    await ready(view)
    const section = within(view.container.querySelector<HTMLElement>('[data-statistics-requests]')!)
    expect(section.getAllByRole('row')).toHaveLength(26)
    expect(section.getByText('The newest 25 of 60')).toBeInTheDocument()
    await user.click(section.getByRole('button', { name: 'Show 25 more' }))
    expect(section.getAllByRole('row')).toHaveLength(51)
    await user.click(section.getByRole('button', { name: 'Show 10 more' }))
    expect(section.getAllByRole('row')).toHaveLength(61)
    expect(section.queryByRole('button', { name: /^Show/ })).toBeNull()
    expect(section.getByText('60 requests')).toBeInTheDocument()
  })

  it('changes the period, and remembers the choice', async () => {
    const user = userEvent.setup()
    const view = open()
    await ready(view)
    await pick(user, 'Period', '7 days')
    expect(view.range()).toBe('Dec 13 – 19, 2026 · 7 days')
    expect(view.tile('Requests').value).toBe('3')
    expect(useAssistantPreferences.getState().statisticsRange).toBe('7d')

    await pick(user, 'Period', 'Today')
    expect(view.range()).toBe('Dec 19, 2026 · 1 day')
    expect(view.tile('Requests').value).toBe('2')

    await pick(user, 'Period', 'This month')
    expect(view.range()).toBe('Dec 1 – 19, 2026 · 19 days')
    expect(view.tile('Estimated cost').value).toBe('$3.75')

    await pick(user, 'Period', 'All time')
    expect(view.range()).toBe('Oct 6 – Dec 19, 2026 · 75 days')
    expect(view.tile('Requests').value).toBe('7')
    // Nothing was counted before the first request, so there is nothing to compare with.
    expect(view.tile('Requests').text).not.toContain('%')
  })

  it('says since when it counts when the period reaches further back', async () => {
    const user = userEvent.setup()
    const view = open()
    await ready(view)
    expect(view.range()).not.toContain('counted since')
    await pick(user, 'Period', 'This year')
    expect(view.range()).toBe('Jan 1 – Dec 19, 2026 · 353 days · counted since Oct 6, 2026')
    expect(view.container.querySelector('[data-statistics-footnote]')!.textContent).toContain('Counted since Oct 6, 2026. Requests made before that are not included.')

    // The weeks before October are not zero: they are not there.
    const card = screen.getByRole('region', { name: 'Cost over time' })
    await user.click(within(card).getByRole('button', { name: 'Show as table' }))
    const rows = within(card).getAllByRole('rowheader').map((cell) => cell.textContent!.replace(/\s/g, ' '))
    expect(rows[0]).toBe('Oct 4 – 10, 2026')
    expect(rows).toHaveLength(11)
  })

  it('takes a period chosen by hand, and only a complete date within the limits', async () => {
    const user = userEvent.setup()
    const view = open()
    await ready(view)
    await pick(user, 'Period', 'Custom')
    // It starts from the period that was on screen.
    const fields = within(screen.getByRole('group', { name: 'Start and end of the period' }))
    const from = fields.getByLabelText('From') as HTMLInputElement
    const to = fields.getByLabelText('To') as HTMLInputElement
    expect([from.value, to.value]).toEqual(['2026-11-20', '2026-12-19'])
    expect(from.max).toBe('2026-12-19')
    expect(view.range()).toBe('30 days')

    fireEvent.change(from, { target: { value: '2026-12-01' } })
    expect(view.range()).toBe('19 days')
    expect(view.tile('Estimated cost').value).toBe('$3.75')
    fireEvent.change(to, { target: { value: '2026-12-03' } })
    expect(view.range()).toBe('3 days')
    expect(view.tile('Requests').value).toBe('1')
    expect(useAssistantPreferences.getState()).toMatchObject({ statisticsRange: 'custom', statisticsFrom: '2026-12-01', statisticsTo: '2026-12-03' })

    // A day after today, a year half typed and an emptied field change nothing.
    for (const value of ['2026-12-25', '0002-12-01', '']) {
      fireEvent.change(to, { target: { value } })
      expect(view.range()).toBe('3 days')
    }
    // A start after the end moves the end along.
    fireEvent.change(from, { target: { value: '2026-12-10' } })
    expect(useAssistantPreferences.getState()).toMatchObject({ statisticsFrom: '2026-12-10', statisticsTo: '2026-12-10' })
    expect(view.range()).toBe('1 day')
  })

  it('offers the steps that fit the period', async () => {
    const user = userEvent.setup()
    const view = open()
    await ready(view)
    const steps = within(screen.getByRole('radiogroup', { name: 'Step' }))
    expect(steps.getByRole('radio', { name: 'Auto' })).toBeChecked()
    // 30 days in hours would be 720 steps.
    expect(steps.getByRole('radio', { name: 'Hour' })).toBeDisabled()
    expect(steps.getByRole('radio', { name: 'Hour' })).toHaveAttribute('title', 'This step does not fit the chosen period.')

    await user.click(steps.getByRole('radio', { name: 'Week' }))
    expect(useAssistantPreferences.getState().statisticsStep).toBe('week')
    const card = screen.getByRole('region', { name: 'Requests over time' })
    await user.click(within(card).getByRole('button', { name: 'Show as table' }))
    // Weeks from Sunday; the first and the last are cut to the period.
    expect(within(card).getAllByRole('rowheader').map((cell) => cell.textContent!.replace(/\s/g, ' '))).toEqual(['Nov 20 – 21, 2026', 'Nov 22 – 28, 2026', 'Nov 29 – Dec 5, 2026', 'Dec 6 – 12, 2026', 'Dec 13 – 19, 2026'])

    // A step that does not fit the next period gives way without being forgotten.
    await pick(user, 'Period', 'Today')
    expect(steps.getByRole('radio', { name: 'Auto' })).toBeChecked()
    expect(steps.getByRole('radio', { name: 'Week' })).toBeDisabled()
    expect(useAssistantPreferences.getState().statisticsStep).toBe('week')
  })

  it('offers periods and steps as menus in a narrow window', async () => {
    setWindow(false)
    const view = open()
    await ready(view)
    expect(screen.queryByRole('radiogroup', { name: 'Period' })).toBeNull()
    expect(screen.queryByRole('radiogroup', { name: 'Step' })).toBeNull()
    expect(screen.getByRole('combobox', { name: 'Period' }).textContent).toBe('30 days')
    expect(screen.getByRole('combobox', { name: 'Step' }).textContent).toBe('Auto')
  })

  it('adds the cost up and draws the budget into the current month', async () => {
    const user = userEvent.setup()
    useAssistantPreferences.setState({ budget: 5 })
    const view = open()
    await ready(view)
    const card = screen.getByRole('region', { name: 'Cost over time' })
    const total = within(card).getByRole('radio', { name: 'Running total' })
    await user.click(total)
    // The budget is a limit for a month: the last 30 days are not one.
    expect(card.querySelector('[data-chart-limit]')).toBeNull()
    expect(card.querySelector('[data-chart-peak]')).toBeNull()

    await pick(user, 'Period', 'This month')
    expect(card.querySelector('[data-chart-limit]')!.textContent).toBe('Budget $5.00')
    await user.click(within(card).getByRole('button', { name: 'Show as table' }))
    const rows = within(card).getAllByRole('row').slice(1).map((row) => row.textContent)
    expect(within(card).getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Period', 'Cost so far', 'Period before'])
    expect(rows[0]).toBe('Tue, Dec 1, 2026$0.00$0.00')
    expect(rows[2]).toBe('Thu, Dec 3, 2026$0.50$0.00')
    // December has 19 days so far; the 19 days before them end with $2.00.
    expect(rows[18]).toBe('Sat, Dec 19, 2026$3.75$2.00')
  })

  it('compares the month with a budget that is set here', async () => {
    const user = userEvent.setup()
    const view = open()
    await ready(view)
    const card = within(view.container.querySelector<HTMLElement>('[data-statistics-budget]')!)
    const set = card.getByRole('button', { name: 'Set budget' })
    expect(set).toBeDisabled()
    const field = card.getByLabelText(/What the assistant may cost per month, in US dollars/)
    await user.type(field, '0')
    expect(set).toBeDisabled()
    await user.clear(field)
    await user.type(field, '20{Enter}')

    expect(useAssistantPreferences.getState().budget).toBe(20)
    // December so far: 0.50 + 3.00 + 0.25.
    expect(view.container.querySelector('[data-budget-spent]')!.textContent).toBe('$3.75')
    expect(card.getByText('of $20.00')).toBeInTheDocument()
    expect(card.getByRole('meter', { name: 'Share of the budget used this month' })).toHaveAttribute('aria-valuenow', '19')
    expect(view.container.querySelector('[data-budget-state]')).toBeNull()
    // 18 days and 15.5 hours of 31 days are over.
    expect(view.container.querySelector('[data-budget-projection]')!.textContent).toBe('At the pace so far the month ends at about $6.23.')
    // The request to Haiku has no estimate: the month's sum names it instead of looking complete.
    expect(view.container.querySelector('[data-budget-unpriced]')!.textContent).toBe('1 request has no estimate and is missing here.')

    await user.click(card.getByRole('button', { name: 'Change' }))
    const again = card.getByLabelText(/What the assistant may cost per month/) as HTMLInputElement
    expect(again.value).toBe('20')
    await user.clear(again)
    await user.type(again, '4.5{Enter}')
    expect(view.container.querySelector('[data-budget-state]')!.getAttribute('data-budget-state')).toBe('near')
    expect(card.getByText('Most of the budget is used.')).toBeInTheDocument()
    expect(view.container.querySelector('[data-budget-projection]')!.textContent).toBe('At the pace so far the month ends at about $6.23, above the budget.')

    await user.click(card.getByRole('button', { name: 'Change' }))
    await user.clear(card.getByLabelText(/What the assistant may cost per month/))
    await user.type(card.getByLabelText(/What the assistant may cost per month/), '3{Enter}')
    expect(view.container.querySelector('[data-budget-state]')!.getAttribute('data-budget-state')).toBe('over')
    expect(card.getByText('The budget is used up.')).toBeInTheDocument()
    expect(card.getByRole('meter')).toHaveAttribute('data-meter', 'over')

    await user.click(card.getByRole('button', { name: 'Change' }))
    await user.click(card.getByRole('button', { name: 'Cancel' }))
    expect(useAssistantPreferences.getState().budget).toBe(3)
    await user.click(card.getByRole('button', { name: 'Change' }))
    await user.click(card.getByRole('button', { name: 'Remove budget' }))
    expect(useAssistantPreferences.getState().budget).toBe(0)
    expect(card.getByRole('button', { name: 'Set budget' })).toBeInTheDocument()
  })

  it('exports the requests of the period', async () => {
    const user = userEvent.setup()
    const view = open()
    await ready(view)
    await user.click(screen.getByRole('button', { name: 'Export' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Requests of this period as CSV' }))
    expect(downloads.text).toHaveBeenCalledTimes(1)
    const [name, text, type] = downloads.text.mock.calls[0] as [string, string, string]
    expect(name).toBe('ai-usage_2026-11-20_2026-12-19.csv')
    expect(type).toBe('text/csv;charset=utf-8')
    // The header and the five requests of the period.
    expect(text.trimEnd().split('\r\n')).toHaveLength(6)

    await user.click(screen.getByRole('button', { name: 'Export' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Requests of this period as JSON' }))
    const [jsonName, body] = downloads.json.mock.calls[0] as [string, { from: string; to: string; pricesAsOf: string; records: UsageRecord[] }]
    expect(jsonName).toBe('ai-usage_2026-11-20_2026-12-19.json')
    expect(body).toMatchObject({ from: '2026-11-20', to: '2026-12-19', pricesAsOf: '2026-12' })
    expect(body.records.map((entry) => entry.id)).toEqual(['r2', 'r3', 'r4', 'r5', 'r6'])
  })

  it('deletes the statistics only after a confirmation', async () => {
    const user = userEvent.setup()
    const success = vi.spyOn(toast, 'success')
    const view = open()
    await ready(view)
    await user.click(screen.getByRole('button', { name: 'Delete the statistics…' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Delete the statistics?' })
    expect(dialog.textContent).toContain('Conversations stay. This cannot be undone.')
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(server.calls).toEqual(['GET /api/assistant/usage'])
    expect(view.tile('Requests').value).toBe('5')

    await user.click(screen.getByRole('button', { name: 'Delete the statistics…' }))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Delete statistics' }))
    await screen.findByRole('heading', { name: 'No requests counted yet' })
    // The server's confirmation is enough: the page does not have to read the ledger again to be empty.
    expect(server.calls).toEqual(['GET /api/assistant/usage', 'DELETE /api/assistant/usage'])
    expect(success).toHaveBeenCalledWith('The statistics were deleted')
    // Nothing left to export or to delete.
    expect(screen.queryByRole('button', { name: 'Export' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Delete the statistics…' })).toBeNull()
  })

  it('keeps the numbers and says so when the statistics could not be deleted', async () => {
    const user = userEvent.setup()
    const success = vi.spyOn(toast, 'success')
    const failure = vi.spyOn(toast, 'error')
    const view = open()
    await ready(view)
    server.mode = 'broken'
    await user.click(screen.getByRole('button', { name: 'Delete the statistics…' }))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Delete statistics' }))
    await waitFor(() => expect(failure).toHaveBeenCalledWith('The statistics could not be deleted'))
    expect(success).not.toHaveBeenCalled()
    expect(server.calls).toEqual(['GET /api/assistant/usage', 'DELETE /api/assistant/usage'])
    expect(view.tile('Requests').value).toBe('5')
    expect(screen.getByRole('button', { name: 'Delete the statistics…' })).toBeInTheDocument()
  })

  it('starts empty and points to the assistant', async () => {
    server.records = []
    const view = open()
    await ready(view)
    expect(screen.getByRole('heading', { name: 'No requests counted yet' })).toBeInTheDocument()
    expect(screen.getByText(/Messages and images are never stored\./)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open the assistant' })).toHaveAttribute('href', '/assistant')
    expect(view.container.querySelector('[data-statistics-filters]')).toBeNull()
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeInTheDocument()
  })

  it('says where the records are kept and what they hold', async () => {
    const view = open()
    await ready(view)
    const note = view.container.querySelector('[data-statistics-footnote]')!
    expect(note.textContent).toContain('A record holds numbers and settings only: never a message, an image or the API key.')
    expect(note.querySelector('code')!.textContent).toBe('~/.config/ui-live-dictionary/usage.jsonl')
    expect(note.textContent).toContain('Cost estimated from the prices in the list of models at the time of each request (built-in list: prices of 2026-12). The invoice is authoritative.')
    expect(screen.queryByText('Test mode')).toBeNull()
  })

  it('marks the numbers of the test server as such', async () => {
    server.mock = true
    const view = open()
    await ready(view)
    expect(screen.getByText('Test mode')).toBeInTheDocument()
    const note = view.container.querySelector('[data-statistics-footnote]')!
    expect(note.textContent).toContain('In test mode the records are kept in memory and are gone when the server stops.')
    expect(note.querySelector('code')).toBeNull()
  })

  it('explains a static copy of the site, which has no server to count', async () => {
    server.mode = 'static'
    const view = open()
    await waitFor(() => expect(view.page().getAttribute('data-statistics-page')).toBe('unavailable'))
    expect(screen.getByRole('heading', { name: 'The statistics need the local server' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Refresh' })).toBeNull()
  })

  it('offers another try when the server does not answer as expected', async () => {
    const user = userEvent.setup()
    server.mode = 'broken'
    const view = open()
    await waitFor(() => expect(view.page().getAttribute('data-statistics-page')).toBe('failed'))
    expect(screen.getByRole('heading', { name: 'The statistics could not be loaded' })).toBeInTheDocument()
    server.mode = 'ok'
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    await ready(view)
    expect(view.tile('Requests').value).toBe('5')
  })

  it('keeps the numbers on screen when reading them again fails', async () => {
    const user = userEvent.setup()
    const failure = vi.spyOn(toast, 'error')
    const view = open()
    await ready(view)
    server.mode = 'offline'
    await user.click(screen.getByRole('button', { name: 'Refresh' }))
    await waitFor(() => expect(failure).toHaveBeenCalledWith('The statistics could not be updated', { description: 'The numbers on screen are the ones read last.' }))
    expect(view.page().getAttribute('data-statistics-page')).toBe('ready')
    expect(view.tile('Estimated cost').value).toBe('$5.75')
  })

  it('reads the ledger again when the window comes back to the front', async () => {
    const view = open()
    await ready(view)
    server.records = [...RECORDS, record('r7', at(2026, 12, 19, 15), { conversation: 'c-c', cost: 1 })]
    fireEvent(window, new Event('focus'))
    await waitFor(() => expect(view.tile('Requests').value).toBe('6'))
    expect(view.tile('Estimated cost').value).toBe('$6.75')
  })

  it('skips what is not a record instead of failing on it', async () => {
    // Also a time no date can hold: placing it on a day would fail.
    server.records = [...RECORDS, null, 'text', { v: 2, id: 'future' }, { ...record('bad', NOW), cost: -1 }, { ...record('worse', NOW), effort: 'heroic' }, { ...record('never', NOW), at: 1e20 }, { ...record('late', NOW), at: 8.64e15 + 2 }]
    const view = open()
    await ready(view)
    expect(view.tile('Requests').value).toBe('5')
  })

  it('treats a model whose name every object has as any other model that is not on the list', async () => {
    const user = userEvent.setup()
    // What a ledger that was edited by hand can name.
    server.records = [...RECORDS, record('odd-1', at(2026, 12, 19, 11), { model: 'constructor', cost: null }), record('odd-2', at(2026, 12, 19, 12), { model: 'toString', cost: null })]
    const view = open()
    await ready(view)
    expect(view.tile('Requests').value).toBe('7')
    const rows = [...screen.getByRole('region', { name: 'By model' }).querySelectorAll('[data-ranked-row]')].map((row) => row.textContent ?? '')
    expect(rows.filter((row) => /^(constructor|toString)no estimate1 request/.test(row))).toHaveLength(2)
    // In the chart they share the one line of the models that are not on the list, in its colour.
    const card = screen.getByRole('region', { name: 'Requests over time' })
    await user.click(within(card).getByRole('button', { name: 'Show as table' }))
    expect(within(within(card).getByRole('table')).getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual(['Period', 'Claude Fable 5.2', 'Claude Opus 5.6', 'Claude Haiku 5.5', 'Other models', 'Total'])
    const last = within(within(card).getByRole('table')).getAllByRole('row').at(-1)!
    // One request with Fable, none with Opus, one with Haiku, the two others together, and their sum.
    expect(last.textContent).toBe('Sat, Dec 19, 202610124')
  })

  const lines = () => [...screen.getByRole('region', { name: 'Requests over time' }).querySelectorAll('[data-legend] li')].map((item) => item.textContent)

  it('names a model that another took the place of by its own name, in the colour of the models that are not on the list', async () => {
    server.records = [record('old', at(2026, 12, 18, 9), { model: 'claude-opus-5-5', cost: 1 }), record('new', at(2026, 12, 19, 9), { model: 'claude-opus-5-6' })]
    const view = open()
    await ready(view)
    await waitFor(() => expect(lines()).toEqual(['Claude Opus 5.6', 'Claude Opus 5.5']))
    const rows = [...screen.getByRole('region', { name: 'By model' }).querySelectorAll<HTMLElement>('[data-ranked-row]')]
    expect(rows.map((row) => [row.textContent!.slice(0, 15), row.querySelector<HTMLElement>('[style*="background"]')!.style.background])).toEqual([
      ['Claude Opus 5.5', 'var(--muted-foreground)'],
      ['Claude Opus 5.6', 'var(--chart-2)'],
    ])
  })

  it('takes names, colours and the origin of the prices from the user’s own list of models', async () => {
    server.models = [
      { id: 'claude-opus-99', name: 'My Opus', fallback: false, price: { input: 1, output: 2, cacheRead: 0.1, cacheWrite: 1.25 } },
      { id: 'claude-fable-5-2', name: 'Fable', fallback: true, price: null },
    ]
    server.records = [record('a', at(2026, 12, 18, 9), { model: 'claude-fable-5-2' }), record('b', at(2026, 12, 19, 9), { model: 'claude-opus-99' })]
    const view = open()
    await ready(view)
    // In the order of the list, which is the order of the colours.
    await waitFor(() => expect(lines()).toEqual(['My Opus', 'Fable']))
    expect(screen.getByRole('region', { name: 'Cost over time' }).textContent).toContain('Estimated from the prices in the list of models at the time of each request.')
    expect(view.container.querySelector('[data-statistics-footnote]')!.textContent).toContain('Cost estimated from the prices in the list of models at the time of each request. The invoice is authoritative.')
    expect(view.container.textContent).not.toContain('2026-12)')
  })
})
