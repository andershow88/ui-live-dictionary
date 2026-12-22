import { describe, expect, it } from 'vitest'
import { loadLanguage } from '@/i18n/core'
import { CATEGORY_IDS } from '@/registry/categories'
import { PATTERNS } from '@/registry/patterns'
import { useSettings } from '@/stores/settings'
import { buildTools, runTool, type ToolContext } from './tools'

const none: ToolContext = { requests: async () => [] }
/** What the model receives for a call. */
const sent = (outcome: { result: Record<string, unknown> }) => JSON.parse(String(outcome.result.content)) as Record<string, any>
const call = (name: string, input: unknown, context: ToolContext = none) => runTool({ id: 'toolu_1', name, input }, context)

const proposal = {
  name: 'Zyx Orbit Dial',
  name_status: 'descriptive',
  slug: 'zyx-orbit-dial',
  category: CATEGORY_IDS[0],
  summary: 'A dial that orbits.',
  description: 'A test-only pattern that no library has.',
  behaviour: ['It turns.', 'It snaps.'],
  use_cases: ['Tests.'],
  aliases: ['Orbit Knob'],
  closest: ['range-slider', 'not-a-pattern'],
  difference: 'A slider moves along a line; this moves around a circle.',
}

describe('tool definitions', () => {
  const tools = buildTools() as Array<Record<string, any>>

  it('declares the five tools of the application and web search as a deferred server tool', () => {
    expect(tools.map((tool) => tool.name)).toEqual(['search_library', 'get_pattern', 'show_patterns', 'propose_pattern', 'deliver_prompt', 'web_search'])
    // Declared for direct calls: the API refuses to offer this version of the tool in a message otherwise.
    expect(tools.at(-1)).toEqual({ type: 'web_search_20260318', name: 'web_search', max_uses: 5, allowed_callers: ['direct'], defer_loading: true })
  })

  it('streams the input of its own tools as it is written, and describes every tool', () => {
    for (const tool of tools.slice(0, -1)) {
      expect(tool.eager_input_streaming, tool.name).toBe(true)
      expect(tool.description.length, tool.name).toBeGreaterThan(80)
      expect(tool.input_schema.type, tool.name).toBe('object')
      expect(Object.keys(tool.input_schema.properties), tool.name).toEqual(expect.arrayContaining(tool.input_schema.required))
    }
  })

  it('gives the same definitions every time (they are part of what the model’s reasoning is tied to)', () => {
    expect(JSON.stringify(buildTools())).toBe(JSON.stringify(buildTools()))
  })

  it('declares web search with the limit the user set, within what the server accepts', () => {
    const limit = (value?: number) => (buildTools(value) as Array<Record<string, unknown>>).find((tool) => tool.name === 'web_search')
    expect(limit()).toEqual({ type: 'web_search_20260318', name: 'web_search', max_uses: 5, allowed_callers: ['direct'], defer_loading: true })
    expect(limit(3)?.max_uses).toBe(3)
    expect(limit(1)?.max_uses).toBe(1)
    expect(limit(10)?.max_uses).toBe(10)
    // Out of range or not a number: never more than the server accepts, never less than one.
    expect(limit(500)?.max_uses).toBe(10)
    expect(limit(0)?.max_uses).toBe(5)
    expect(limit(-3)?.max_uses).toBe(1)
    expect(limit(2.6)?.max_uses).toBe(3)
    expect(limit(Number.NaN)?.max_uses).toBe(5)
  })
})

describe('search_library', () => {
  it('finds patterns and reports how', async () => {
    const outcome = await call('search_library', { queries: ['tooltip', 'hint on hover'] })
    expect(outcome.ok).toBe(true)
    expect(outcome.result).toMatchObject({ type: 'tool_result', tool_use_id: 'toolu_1' })
    expect(outcome.result.is_error).toBeFalsy()
    const { results, library_size } = sent(outcome)
    expect(library_size).toBe(PATTERNS.length)
    expect(results[0]).toMatchObject({ slug: 'tooltip', name: 'Tooltip' })
    expect(results[0].matched_queries).toContain('tooltip')
    expect(results.length).toBeLessThanOrEqual(8)
    expect(outcome.activity).toEqual({ tool: 'search_library', queries: ['tooltip', 'hint on hover'], found: results.length })
    expect(outcome.parts).toEqual([])
  })

  it('respects the limit', async () => {
    expect(sent(await call('search_library', { queries: ['menu'], limit: 2 })).results).toHaveLength(2)
    expect(sent(await call('search_library', { queries: ['a'], limit: 500 })).results.length).toBeLessThanOrEqual(15)
  })

  it('says that no match is no proof', async () => {
    const answer = sent(await call('search_library', { queries: ['qqqzzzxxy'] }))
    expect(answer.results).toEqual([])
    expect(answer.note).toMatch(/does not prove/)
  })

  it('mentions open requests with a matching name', async () => {
    const answer = sent(await call('search_library', { queries: ['date stepper'] }, { requests: async () => [{ slug: 'date-stepper', name: 'Date Stepper' }, { slug: 'other', name: 'Unrelated' }] }))
    expect(answer.open_requests).toEqual([{ slug: 'date-stepper', name: 'Date Stepper' }])
  })

  it('still searches when the list of requests cannot be read', async () => {
    const outcome = await call('search_library', { queries: ['tooltip'] }, { requests: async () => Promise.reject(new Error('offline')) })
    expect(outcome.ok).toBe(true)
    expect(sent(outcome).results[0].slug).toBe('tooltip')
  })
})

describe('get_pattern', () => {
  it('returns the pattern with its documentation and implementation prompt', async () => {
    const outcome = await call('get_pattern', { slug: 'tooltip' })
    expect(outcome.ok).toBe(true)
    const details = sent(outcome)
    expect(details).toMatchObject({ slug: 'tooltip', name: 'Tooltip' })
    expect(details.documentation.overview).toBeTruthy()
    expect(typeof details.implementation_prompt).toBe('string')
    expect(details.implementation_prompt.length).toBeGreaterThan(200)
    expect(outcome.activity).toEqual({ tool: 'get_pattern', slug: 'tooltip', name: 'Tooltip' })
  })

  it('names what can be set as the application shows it when it speaks German, next to the English names', async () => {
    const english = sent(await call('get_pattern', { slug: 'tooltip' }))
    await loadLanguage('de')
    useSettings.getState().update({ language: 'de' })
    try {
      const german = sent(await call('get_pattern', { slug: 'tooltip' }))
      expect(german.parameters.map((parameter: Record<string, string>) => [parameter.key, parameter.label, parameter.german_label])).toEqual([
        ['openDelay', 'Open Delay', 'Öffnungsverzögerung'],
        ['skipDelay', 'Skip-delay Window', 'Zeitfenster ohne Verzögerung'],
        ['closeDelay', 'Close Delay', 'Schließverzögerung'],
        ['side', 'Side', 'Seite'],
      ])
      expect(german.german_presets).toHaveLength(german.presets.length)
      expect(german.german_presets).toContain('Schnell')
      // The texts stay the English source: only the names on the screen are added.
      const { german_presets: _presets, parameters: _parameters, ...rest } = german
      const { parameters: _same, ...before } = english
      expect(rest).toEqual(before)
      // A pattern German has a name of its own for.
      expect(sent(await call('get_pattern', { slug: 'accordion' }))).toMatchObject({ name: 'Accordion', german_name: 'Akkordeon' })
    } finally {
      useSettings.getState().update({ language: 'en' })
    }
    // In English nothing is added, also once the German texts are loaded.
    expect(sent(await call('get_pattern', { slug: 'tooltip' }))).toEqual(english)
    expect(JSON.stringify(english)).not.toContain('german_')
  }, 25_000)

  it('says so when the slug is unknown', async () => {
    const outcome = await call('get_pattern', { slug: 'not-a-pattern' })
    expect(outcome.ok).toBe(false)
    expect(outcome.result.is_error).toBe(true)
    expect(sent(outcome).error).toMatch(/no pattern with the slug "not-a-pattern"/)
  })
})

describe('show_patterns', () => {
  it('shows the patterns that exist and names the ones that do not', async () => {
    const outcome = await call('show_patterns', { slugs: ['tooltip', 'not-a-pattern', 'popover', 'tooltip'] })
    expect(outcome.ok).toBe(true)
    expect(outcome.parts).toEqual([{ type: 'patterns', id: 'toolu_1', slugs: ['tooltip', 'popover'] }])
    expect(sent(outcome)).toEqual({ shown: [{ slug: 'tooltip', name: 'Tooltip' }, { slug: 'popover', name: 'Popover' }], unknown_slugs_not_shown: ['not-a-pattern'] })
    expect(outcome.activity).toEqual({ tool: 'show_patterns', shown: 2, unknown: ['not-a-pattern'] })
  })

  it('shows nothing, and says so, when no slug exists', async () => {
    const outcome = await call('show_patterns', { slugs: ['nope'] })
    expect(outcome.ok).toBe(false)
    expect(outcome.parts).toEqual([])
    expect(outcome.result.is_error).toBe(true)
  })
})

describe('propose_pattern', () => {
  it('shows a proposal for a pattern the library lacks, with the patterns to compare', async () => {
    const outcome = await call('propose_pattern', proposal)
    expect(outcome.ok).toBe(true)
    expect(outcome.activity).toEqual({ tool: 'propose_pattern', name: 'Zyx Orbit Dial', outcome: 'shown' })
    expect(outcome.parts).toHaveLength(1)
    expect(outcome.parts[0]).toMatchObject({
      type: 'proposal',
      id: 'toolu_1',
      state: 'open',
      proposal: { name: 'Zyx Orbit Dial', nameStatus: 'descriptive', slug: 'zyx-orbit-dial', category: CATEGORY_IDS[0], behaviour: ['It turns.', 'It snaps.'], useCases: ['Tests.'], aliases: ['Orbit Knob'], closest: ['range-slider'] },
      check: { exact: null },
    })
    const answer = sent(outcome)
    expect(answer.status).toBe('awaiting_user_decision')
    expect(answer.message).toMatch(/Only the user can confirm/)
    expect(answer.closest_existing_patterns_shown_for_comparison.map((entry: { slug: string }) => entry.slug)).toContain('range-slider')
  })

  it('blocks a pattern the library already has', async () => {
    const outcome = await call('propose_pattern', { ...proposal, name: 'Tool Tip', slug: 'tool-tip' })
    expect(outcome.activity).toEqual({ tool: 'propose_pattern', name: 'Tool Tip', outcome: 'duplicate' })
    expect(outcome.parts[0]).toMatchObject({ type: 'proposal', state: 'duplicate', check: { exact: { kind: 'pattern', slug: 'tooltip' } } })
    expect(sent(outcome)).toMatchObject({ status: 'duplicate', existing: { slug: 'tooltip', name: 'Tooltip' } })
  })

  it('blocks a pattern that is already noted as a request', async () => {
    const outcome = await call('propose_pattern', proposal, { requests: async () => [{ slug: 'zyx-orbit-dial', name: 'Zyx Orbit Dial' }] })
    expect(outcome.parts[0]).toMatchObject({ state: 'duplicate', check: { exact: { kind: 'request', slug: 'zyx-orbit-dial' } } })
    expect(sent(outcome).message).toMatch(/already noted as a request/)
  })

  it('derives the slug from the name when the given one is not usable', async () => {
    const outcome = await call('propose_pattern', { ...proposal, slug: 'Not A Slug!' })
    expect(outcome.parts[0]).toMatchObject({ proposal: { slug: 'zyx-orbit-dial' } })
  })

  it('does not show an incomplete proposal', async () => {
    for (const broken of [{ ...proposal, behaviour: ['Only one.'] }, { ...proposal, category: 'not-a-category' }, { ...proposal, name: '' }, { ...proposal, name: 'Two\nlines' }, { ...proposal, summary: 'x'.repeat(201) }, { ...proposal, use_cases: 'not a list' }]) {
      const outcome = await call('propose_pattern', broken)
      expect(outcome.ok).toBe(false)
      expect(outcome.parts).toEqual([])
      expect(outcome.activity).toEqual({ tool: 'propose_pattern', name: '', outcome: 'invalid' })
      expect(sent(outcome).INVALID_JSON).toBeTruthy()
    }
  })

  it('does not propose when the list of requests cannot be read', async () => {
    // Without that list a second request for the same pattern could slip through.
    const outcome = await call('propose_pattern', proposal, { requests: async () => Promise.reject(new Error('offline')) })
    expect(outcome.ok).toBe(false)
    expect(outcome.parts).toEqual([])
    expect(outcome.result.is_error).toBe(true)
  })
})

describe('deliver_prompt', () => {
  it('hands the prompt to the thread', async () => {
    const outcome = await call('deliver_prompt', { title: 'Date stepper', language: 'de', prompt: 'Baue einen Datums-Stepper.', patterns: ['date-range-picker', 'not-a-pattern'] })
    expect(outcome.ok).toBe(true)
    expect(outcome.parts).toEqual([{ type: 'prompt', id: 'toolu_1', title: 'Date stepper', language: 'de', prompt: 'Baue einen Datums-Stepper.', patterns: ['date-range-picker'] }])
    expect(outcome.activity).toEqual({ tool: 'deliver_prompt', title: 'Date stepper' })
  })

  it('needs a language and a prompt', async () => {
    expect((await call('deliver_prompt', { title: 'T', prompt: 'P' })).ok).toBe(false)
    expect((await call('deliver_prompt', { title: 'T', language: 'fr', prompt: 'P' })).ok).toBe(false)
    expect((await call('deliver_prompt', { title: 'T', language: 'en', prompt: '   ' })).ok).toBe(false)
  })
})

describe('any call', () => {
  it('returns invalid input to the model as it arrived', async () => {
    const outcome = await call('search_library', { queries: 'tooltip' })
    expect(outcome.ok).toBe(false)
    expect(outcome.result).toMatchObject({ type: 'tool_result', tool_use_id: 'toolu_1', is_error: true })
    expect(sent(outcome)).toEqual({ INVALID_JSON: '{"queries":"tooltip"}', problem: '"queries" must be a list of strings.' })
    expect(outcome.activity).toEqual({ tool: 'other', name: 'search_library' })
  })

  it('rejects input that is not an object', async () => {
    for (const input of [null, 'text', ['a'], undefined]) expect((await call('show_patterns', input)).ok).toBe(false)
  })

  it('answers a call to a tool that does not exist', async () => {
    const outcome = await call('delete_everything', {})
    expect(outcome.ok).toBe(false)
    expect(sent(outcome).error).toMatch(/no tool named "delete_everything"/)
  })
})
