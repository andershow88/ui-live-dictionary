import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_PREFERENCES, useAssistantPreferences } from '@/features/assistant/preferences'
import { planMerge } from '@/features/assistant/persistence'
import { useAssistant } from '@/features/assistant/store'
import type { Conversation, StoredImage } from '@/features/assistant/types'
import { LIMITS } from '@/features/assistant/protocol'
import { buildSystemPrompt } from '@/features/assistant/prompt'
import { partsOf } from '@/features/assistant/runner'
import { buildTools } from '@/features/assistant/tools'
import { PATTERNS } from '@/registry/patterns'
import { EMPTY_LIBRARY, useLibrary } from '@/stores/library'
import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings'
import { sanitizeFilters } from '@/stores/filters'
import { BACKUP_LIMITS, BACKUP_VERSION, applyImport, buildBackup, collectBackup, importRefusal, parseConversations, prepareImport } from './backup'

const EMPTY_FILTERS = sanitizeFilters({})
const image: StoredImage = { id: 'image-1', mediaType: 'image/png', data: 'QUJD', name: 'shot.png', width: 10, height: 10 }

function conversation(id: string, updated: number, extra: Partial<Conversation> = {}): Conversation {
  return {
    id,
    title: `Title ${id}`,
    created: 1000,
    updated,
    system: 'system',
    tools: [],
    messages: [
      { role: 'user', content: [{ type: 'text', text: 'hello' }] },
      { role: 'assistant', content: [{ type: 'text', text: 'hi' }] },
    ],
    items: [
      { kind: 'user', id: 'q1', at: 1000, text: 'hello', images: ['image-1'] },
      {
        kind: 'assistant',
        id: 'a1',
        at: 1001,
        model: 'm',
        state: 'done',
        parts: [
          { type: 'text', text: 'hi', sources: [{ url: 'https://example.com', title: 'Example' }] },
          { type: 'activity', id: 'p1', state: 'done', activity: { tool: 'search_library', queries: ['toast'], found: 2 } },
        ],
        kept: 2,
        usage: { input: 1, output: 2, cacheRead: 0, cacheWrite: 0, searches: 0, requests: 1, cost: null },
      },
    ],
    images: { 'image-1': image },
    notes: [],
    statedLanguage: 'en',
    statedAnswer: 'auto',
    ...extra,
  }
}

const sources = (conversations: Conversation[] = []) =>
  buildBackup({ library: { ...EMPTY_LIBRARY, favorites: { 'toast-stack': 5 } }, settings: { ...DEFAULT_SETTINGS, theme: 'dark', density: 'compact' }, preferences: { ...DEFAULT_PREFERENCES, webSearch: true }, conversations }, '2026-12-18T00:00:00.000Z')

/** The file as it is written and read back. */
const roundTrip = (value: unknown) => JSON.parse(JSON.stringify(value)) as unknown
const roundTripped = (value: unknown) => roundTrip(value) as Record<string, unknown>

beforeEach(async () => {
  localStorage.clear()
  useLibrary.setState({ ...EMPTY_LIBRARY })
  useSettings.setState({ ...DEFAULT_SETTINGS, language: 'en' })
  useAssistantPreferences.setState({ ...DEFAULT_PREFERENCES })
  useAssistant.setState({ loaded: {}, summaries: [], running: null })
  await useAssistant.getState().removeAll()
})

describe('buildBackup', () => {
  it('is version 2 and holds library data, settings, preferences and conversations', () => {
    const backup = sources([conversation('chat-a', 5)])
    expect(backup.kind).toBe('ui-live-dictionary/backup')
    expect(backup.version).toBe(BACKUP_VERSION)
    expect(Object.keys(backup.data).sort()).toEqual(['collections', 'favorites', 'learning', 'notes', 'noticeOverrides', 'presets', 'savedFilters', 'statuses'])
    expect(backup.settings.theme).toBe('dark')
    expect(backup.assistant.preferences.webSearch).toBe(true)
    expect(backup.assistant.conversations).toHaveLength(1)
  })

  it('has no key, no store action and no statistics', () => {
    const text = JSON.stringify(sources([conversation('chat-a', 5)]))
    expect(text).not.toMatch(/api[-_]?key|apikey|token|secret|credential|usage-ledger|ledger/i)
    const backup = sources()
    expect(Object.keys(backup).sort()).toEqual(['assistant', 'data', 'exportedAt', 'kind', 'settings', 'version'])
    expect(Object.keys(backup.assistant).sort()).toEqual(['conversations', 'preferences'])
    // Only data: no function from a store gets in.
    expect(Object.values(backup.settings).some((value) => typeof value === 'function')).toBe(false)
    expect(Object.keys(backup.assistant.preferences).sort()).toEqual(Object.keys(DEFAULT_PREFERENCES).sort())
  })
})

describe('prepareImport', () => {
  it('reads what buildBackup wrote', () => {
    const pending = prepareImport(roundTrip(sources([conversation('chat-a', 5), conversation('chat-b', 6)])), 'backup')
    expect(pending.settings?.theme).toBe('dark')
    expect(pending.preferences?.webSearch).toBe(true)
    expect(pending.conversations.map((c) => c.id)).toEqual(['chat-a', 'chat-b'])
    expect(pending.conversations[0]).toEqual(conversation('chat-a', 5))
    expect(pending.summary).toContainEqual({ what: 'conversation', count: 2 })
    expect(pending.summary).toContainEqual({ what: 'image', count: 2 })
  })

  it('still reads a file of version 1 (library data only) as before', () => {
    const file = { kind: 'ui-live-dictionary/backup', version: 1, exportedAt: 'x', data: { favorites: { 'toast-stack': 3 }, collections: [], notes: {}, statuses: {}, learning: {}, presets: {}, savedFilters: [] } }
    const pending = prepareImport(file, 'backup')
    expect(pending.data.favorites).toEqual({ 'toast-stack': 3 })
    expect(pending.settings).toBeNull()
    expect(pending.preferences).toBeNull()
    expect(pending.conversations).toEqual([])
  })

  it('reads the single-kind files of version 1 and from a backup of version 2', () => {
    expect(prepareImport({ kind: 'ui-live-dictionary/favorites', version: 1, favorites: { 'toast-stack': 3 } }, 'favorites').data.favorites).toEqual({ 'toast-stack': 3 })
    const fromBackup = prepareImport(roundTrip(sources([conversation('chat-a', 5)])), 'favorites')
    expect(fromBackup.conversations).toEqual([])
    expect(fromBackup.settings).toBeNull()
  })

  it('refuses a newer version, a wrong kind and nonsense', () => {
    expect(() => prepareImport({ ...sources(), version: 3 }, 'backup')).toThrow(/newer version/)
    expect(() => prepareImport({ ...sources(), version: 'two' }, 'backup')).toThrow(/valid version/)
    expect(() => prepareImport({ ...sources(), version: 0 }, 'backup')).toThrow(/valid version/)
    expect(() => prepareImport({ kind: 'ui-live-dictionary/notes', version: 1, notes: {} }, 'favorites')).toThrow(/not “favorites”/)
    expect(() => prepareImport([], 'backup')).toThrow(/not a UI Live Dictionary export/)
    expect(() => prepareImport({ kind: 'ui-live-dictionary/backup', version: 2, data: {} }, 'backup')).toThrow(/no data/)
  })

  it('sanitises settings and preferences like the stores do', () => {
    const file = { ...roundTrip(sources()) as object, settings: { theme: 'neon', density: 'compact', defaultSpeed: 3, inspectorPanelWidth: 9000, language: 'fr' }, assistant: { preferences: { model: 'Not a model ID', webSearchMax: 99, budget: -4, webSearch: true } } }
    const pending = prepareImport(file, 'backup')
    expect(pending.settings).toMatchObject({ theme: DEFAULT_SETTINGS.theme, density: 'compact', defaultSpeed: DEFAULT_SETTINGS.defaultSpeed, inspectorPanelWidth: 420, language: DEFAULT_SETTINGS.language })
    expect(pending.preferences).toMatchObject({ model: DEFAULT_PREFERENCES.model, webSearchMax: LIMITS.webSearchMaxUses, budget: 0, webSearch: true })
  })

  it('keeps a chosen model that only the list of the other computer knows: what it stands for is decided when it is used', () => {
    const file = { ...roundTrip(sources()) as object, assistant: { preferences: { model: 'claude-my-own-1' } } }
    expect(prepareImport(file, 'backup').preferences).toMatchObject({ model: 'claude-my-own-1' })
  })

  it('refuses parts of the wrong type', () => {
    const base = roundTrip(sources()) as Record<string, unknown>
    expect(() => prepareImport({ ...base, settings: 'dark' }, 'backup')).toThrow(/settings/)
    expect(() => prepareImport({ ...base, assistant: [] }, 'backup')).toThrow(/assistant/)
    expect(() => prepareImport({ ...base, assistant: { preferences: 3 } }, 'backup')).toThrow(/preferences/)
    expect(() => prepareImport({ ...base, assistant: { conversations: {} } }, 'backup')).toThrow(/not a list/)
  })
})

describe('parseConversations', () => {
  const bad = (change: (c: Record<string, unknown>) => void) => {
    const c = roundTrip(conversation('chat-a', 5)) as Record<string, unknown>
    change(c)
    return () => parseConversations([c])
  }

  it('accepts a valid conversation unchanged', () => {
    expect(parseConversations(roundTrip([conversation('chat-a', 5)]))).toEqual([conversation('chat-a', 5)])
  })

  it('checks the id against the conversation id pattern', () => {
    for (const id of ['', '-x', 'a b', 'a/b', '../x', 'x'.repeat(65), 7]) expect(bad((c) => (c.id = id)), String(id)).toThrow(/Conversation 1 .*\(id\)/)
  })

  it('checks images: media type, size, encoding, key and references', () => {
    expect(bad((c) => ((c.images as Record<string, Record<string, unknown>>)['image-1'].mediaType = 'image/svg+xml'))).toThrow(/mediaType/)
    expect(bad((c) => ((c.images as Record<string, Record<string, unknown>>)['image-1'].data = 'not base64!'))).toThrow(/data/)
    expect(bad((c) => ((c.images as Record<string, Record<string, unknown>>)['image-1'].data = 'A'.repeat(Math.ceil(((LIMITS.imageBytes + 3) / 3)) * 4)))).toThrow(/data/)
    expect(bad((c) => ((c.images as Record<string, Record<string, unknown>>)['image-1'].id = 'other'))).toThrow(/images/)
    expect(bad((c) => (c.images = {}))).toThrow(/items\[0\]\.images/)
    for (const mediaType of ['image/png', 'image/jpeg', 'image/webp', 'image/gif']) {
      expect(() => parseConversations([conversation('chat-a', 5, { images: { 'image-1': { ...image, mediaType: mediaType as StoredImage['mediaType'] } } })])).not.toThrow()
    }
  })

  it('checks the structure of messages, items and parts', () => {
    expect(bad((c) => (c.messages = 'x'))).toThrow(/messages/)
    expect(bad((c) => ((c.messages as Array<Record<string, unknown>>)[0].role = 'robot'))).toThrow(/role/)
    expect(bad((c) => ((c.items as Array<Record<string, unknown>>)[0].kind = 'other'))).toThrow(/kind/)
    expect(bad((c) => ((c.items as Array<Record<string, unknown>>)[1].state = 'finished'))).toThrow(/state/)
    expect(bad((c) => ((c.items as Array<Record<string, unknown>>)[1].parts = [{ type: 'video' }]))).toThrow(/parts\[0\]\.type/)
    expect(bad((c) => ((c.items as Array<Record<string, unknown>>)[1].kept = 5))).toThrow(/kept/)
    expect(bad((c) => (c.updated = 'yesterday'))).toThrow(/updated/)
    expect(bad((c) => (c.statedLanguage = 'fr'))).toThrow(/statedLanguage/)
  })

  it('takes only addresses of the web as the sources of an answer', () => {
    type Parts = Array<{ sources?: Array<{ url: unknown }>; activity?: { tool: string; query?: string; sources?: Array<{ url: unknown; title: string }>; failed?: boolean } }>
    const partsOf = (c: Record<string, unknown>) => (c.items as Array<{ parts: Parts }>)[1].parts
    for (const url of ['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'file:///etc/hosts', 'ui-live-dictionary://app/settings', '//example.com', ' https://example.com', '', 7]) {
      expect(bad((c) => (partsOf(c)[0].sources![0].url = url)), String(url)).toThrow(/Conversation 1 .*parts\[0\]\.sources\[0\]\.url/)
      expect(
        bad((c) => (partsOf(c)[1].activity = { tool: 'web_search', query: 'q', sources: [{ url, title: 'Found' }], failed: false })),
        String(url),
      ).toThrow(/Conversation 1 .*parts\[1\]\.activity\.sources\[0\]\.url/)
    }
    for (const url of ['https://example.com/a?b=c#d', 'http://example.com', 'HTTPS://EXAMPLE.COM']) {
      expect(bad((c) => (partsOf(c)[0].sources![0].url = url)), url).not.toThrow()
    }
  })

  it('takes no activity of a tool the application does not have', () => {
    type Parts = Array<{ activity?: Record<string, unknown> }>
    const withActivity = (activity: Record<string, unknown>) => bad((c) => ((c.items as Array<{ parts: Parts }>)[1].parts[1].activity = activity))
    for (const tool of ['brew_coffee', 'constructor', '__proto__', '', 7, null, undefined]) {
      expect(withActivity({ tool, name: 'x' }), String(tool)).toThrow(/Conversation 1 .*parts\[1\]\.activity\.tool/)
    }
    // A tool the application did not know when it answered is stored as such, whatever its name.
    expect(withActivity({ tool: 'other', name: 'constructor' })).not.toThrow()
  })

  it('takes only moments a date can hold as times', () => {
    // A number beyond them is no time: formatting it as a date throws, and the page that lists the conversation with it.
    for (const value of [1e20, -1e20, 8.64e15 + 2, -8.64e15 - 2, Number.MAX_VALUE, '5', null]) {
      expect(bad((c) => (c.updated = value)), String(value)).toThrow(/Conversation 1 .*\(updated\)/)
      expect(bad((c) => (c.created = value)), String(value)).toThrow(/Conversation 1 .*\(created\)/)
      expect(bad((c) => ((c.items as Array<Record<string, unknown>>)[0].at = value)), String(value)).toThrow(/Conversation 1 .*\(items\[0\]\.at\)/)
    }
    for (const value of [0, -1, 8.64e15, -8.64e15, 1_797_000_000_000.5]) expect(bad((c) => (c.updated = value)), String(value)).not.toThrow()
    // What a file can say that is no number at all.
    expect(() => parseConversations(JSON.parse(JSON.stringify([conversation('chat-a', 5)]).replace('"updated":5', '"updated":1e999')))).toThrow(/updated/)
  })

  it('takes no name that every object has already as an id or as the key of an image', () => {
    // Such a name finds something that was never stored (loaded['constructor']) or changes the object it is stored in.
    for (const id of ['constructor', 'toString', 'valueOf', 'hasOwnProperty', 'isPrototypeOf', '__proto__']) {
      expect(bad((c) => (c.id = id)), id).toThrow(/Conversation 1 .*\(id\)/)
      // As the key of an image and as its id.
      const withImage = JSON.parse(JSON.stringify([conversation('chat-a', 5)]).replaceAll('image-1', id)) as unknown
      expect(() => parseConversations(withImage), id).toThrow(/Conversation 1 .*images/)
      // Referred to by a message although the conversation holds no such image.
      expect(bad((c) => ((c.items as Array<Record<string, unknown>>)[0].images = [id])), id).toThrow(/Conversation 1 .*\(items\[0\]\.images\)/)
    }
    expect(Object.prototype).not.toHaveProperty('data')
    expect(({} as Record<string, unknown>).mediaType).toBeUndefined()
  })

  it('checks the form of the tools: a list of definitions with a name', () => {
    for (const tools of ['x', 7, {}, [7], ['search_library'], [[]], [{}], [{ name: '' }], [{ name: 7 }], [{ description: 'no name' }], new Array(LIMITS.tools + 1).fill({ name: 'tool' })]) {
      expect(bad((c) => (c.tools = tools)), JSON.stringify(tools)?.slice(0, 40)).toThrow(/Conversation 1 .*tools/)
    }
    const definition = { name: 'search_library', description: 'Searches the library.', input_schema: { type: 'object', properties: {} } }
    for (const tools of [null, [], [definition], [definition, { type: 'web_search_20260318', name: 'web_search', max_uses: 3, defer_loading: true }]]) {
      expect(bad((c) => (c.tools = tools)), JSON.stringify(tools)).not.toThrow()
    }
    // What a tool is, the endpoints decide when a request is sent: a definition is kept as the file has it.
    expect(parseConversations([{ ...roundTripped(conversation('chat-a', 5)), tools: [definition] }])[0].tools).toEqual([definition])
  })

  it('refuses two conversations with the same id', () => {
    expect(() => parseConversations([conversation('chat-a', 5), conversation('chat-a', 6)])).toThrow(/Conversation 2 .*\(id\)/)
  })
})

/*
 * The application counts nothing it stores: as many conversations as somebody has, and in a conversation every
 * message and every picture it was given, also those of a request the endpoints refused as too long or too large.
 * So the import counts none of them either. A backup that the import refuses is none.
 */
describe('a backup the application wrote is one it reads', () => {
  const picture = (id: string, data = 'QUJD'): StoredImage => ({ id, mediaType: 'image/png', data, name: `${id}.png`, width: 10, height: 10 })
  /** A picture as large as one may be (the last whole group of three bytes within `LIMITS.imageBytes`), as base64. */
  const largest = 'A'.repeat(Math.floor(LIMITS.imageBytes / 3) * 4)

  it('however many conversations there are', () => {
    const many = Array.from({ length: 1000 }, (_, i) => conversation(`chat-${i}`, i))
    expect(parseConversations(roundTrip(many))).toHaveLength(1000)
    expect(prepareImport(roundTrip(sources(many)), 'backup').conversations).toHaveLength(1000)
  })

  it('a conversation that grew past what one request may hold: messages, pictures, and their size in all', () => {
    // More messages than a request may carry (the endpoints refused the last one; the conversation kept it).
    const turns = Array.from({ length: LIMITS.messages + 7 }, (_, i) => ({ role: i % 2 ? ('assistant' as const) : ('user' as const), content: [{ type: 'text', text: `turn ${i}` }] }))
    expect(parseConversations(roundTrip([conversation('chat-a', 5, { messages: turns })]))[0].messages).toHaveLength(LIMITS.messages + 7)

    // Many pictures: six a message, message after message.
    const many = Object.fromEntries(Array.from({ length: 600 }, (_, i) => [`image-${i}`, picture(`image-${i}`)]))
    const asked = Array.from({ length: 100 }, (_, i) => ({ kind: 'user' as const, id: `q${i}`, at: 1000 + i, text: '', images: Array.from({ length: 6 }, (_, j) => `image-${i * 6 + j}`) }))
    const withMany = parseConversations(roundTrip([conversation('chat-b', 5, { images: many, items: asked })]))[0]
    expect(Object.keys(withMany.images)).toHaveLength(600)

    // Pictures that are more in all than one request may be: each is as large as a picture may be.
    const count = Math.ceil(LIMITS.bodyBytes / largest.length) + 1
    const heavy = Object.fromEntries(Array.from({ length: count }, (_, i) => [`image-${i}`, picture(`image-${i}`, largest)]))
    const withHeavy = parseConversations([conversation('chat-c', 5, { images: heavy, items: [{ kind: 'user', id: 'q1', at: 1000, text: '', images: Object.keys(heavy) }] })])[0]
    expect(Object.keys(withHeavy.images)).toHaveLength(count)
    // One picture is still held to what a picture may be.
    expect(() => parseConversations([conversation('chat-d', 5, { images: { 'image-1': picture('image-1', `${largest}AAAA`) } })])).toThrow(/Conversation 1 .*images\.image-1\.data/)
  })

  it('a conversation with the instructions and the tools the application starts one with', () => {
    const system = buildSystemPrompt(PATTERNS)
    const tools = buildTools(LIMITS.webSearchMaxUses)
    // What the import asks of them, with room to spare for a library that grows.
    expect(system.length).toBeLessThan(LIMITS.systemChars / 2)
    expect(tools.length).toBeLessThanOrEqual(LIMITS.tools)
    const [read] = parseConversations(roundTrip([conversation('chat-a', 5, { system, tools })]))
    expect(read.system).toBe(system)
    expect(read.tools).toEqual(roundTrip(tools))
  })

  it('a conversation in every state the application stores one in', () => {
    const everything = conversation('chat-a', 5, {
      // Begun and not asked yet, as "New conversation" leaves one.
      system: null,
      tools: null,
      messages: [
        { role: 'user', content: [{ type: 'image', source: { type: 'ref', id: 'image-1' } }, { type: 'text', text: 'q' }] },
        { role: 'assistant', content: [{ type: 'thinking', thinking: '', signature: 'sig' }, { type: 'tool_use', id: 't1', name: 'search_library', input: { queries: ['toast'] } }] },
        { role: 'user', content: [{ type: 'tool_result', tool_use_id: 't1', content: '[]' }] },
        { role: 'system', content: [{ type: 'tool_addition', tool: { type: 'tool_reference', name: 'web_search' } }] },
      ],
      items: [
        { kind: 'user', id: 'q1', at: 1000, text: '', images: ['image-1'] },
        {
          kind: 'assistant',
          id: 'a1',
          at: 1001,
          model: 'claude-fable-5-2',
          state: 'failed',
          parts: [
            { type: 'thinking', text: 'thinking' },
            { type: 'text', text: 'answer', sources: [] },
            { type: 'activity', id: 'p1', state: 'done', activity: { tool: 'search_library', queries: ['toast'], found: 2 } },
            { type: 'activity', id: 'p2', state: 'done', activity: { tool: 'get_pattern', slug: 'toast-stack', name: null } },
            { type: 'activity', id: 'p3', state: 'done', activity: { tool: 'show_patterns', shown: 1, unknown: ['nope'] } },
            { type: 'activity', id: 'p4', state: 'failed', activity: { tool: 'propose_pattern', name: 'Elastic Dropdown', outcome: 'invalid' } },
            { type: 'activity', id: 'p5', state: 'done', activity: { tool: 'deliver_prompt', title: 'Prompt' } },
            { type: 'activity', id: 'p6', state: 'done', activity: { tool: 'web_search', query: 'toast', sources: [{ url: 'https://example.com/a', title: 'A' }], failed: false } },
            { type: 'activity', id: 'p7', state: 'running', activity: { tool: 'other', name: 'unknown_tool', preview: 'so far' } },
            { type: 'activity', id: 'p8', state: 'running', activity: { tool: 'other', name: 'unknown_tool' } },
            { type: 'patterns', id: 'p9', slugs: ['toast-stack'] },
            {
              type: 'proposal',
              id: 'p10',
              proposal: { name: 'Elastic Dropdown', nameStatus: 'descriptive', slug: 'elastic-dropdown', category: 'microinteractions', summary: 's', description: 'd', behaviour: ['b'], useCases: ['u'], aliases: [], closest: ['dropdown'], difference: 'x' },
              check: { exact: { kind: 'pattern', slug: 'dropdown', name: 'Dropdown', reason: 'alias' }, similar: ['dropdown'], requested: [{ slug: 'elastic-menu', name: 'Elastic Menu' }] },
              state: 'duplicate',
              conflict: 'It exists.',
            },
            { type: 'proposal', id: 'p11', proposal: { name: 'N', nameStatus: 'established', slug: 'n', category: 'forms', summary: '', description: '', behaviour: [], useCases: [], aliases: [], closest: [], difference: '' }, check: { exact: null, similar: [], requested: [] }, state: 'open' },
            { type: 'prompt', id: 'p12', title: 'Prompt', language: 'de', prompt: 'Baue …', patterns: ['toast-stack'] },
            { type: 'fallback', from: 'claude-fable-5-2', to: 'claude-opus-5-5' },
          ],
          kept: 3,
          usage: { input: 1, output: 2, cacheRead: 3, cacheWrite: 4, searches: 1, requests: 2, cost: 0.0125 },
          error: { code: 'overloaded', message: 'The service is busy.', requestId: 'req_1' },
          category: null,
        },
        { kind: 'assistant', id: 'a2', at: 1002, model: 'claude-fable-5-2', state: 'declined', parts: [], kept: 0, usage: null, category: 'cyber' },
        ...(['streaming', 'done', 'stopped', 'truncated', 'exhausted'] as const).map((state, i) => ({ kind: 'assistant' as const, id: `s${i}`, at: 1003 + i, model: 'm', state, parts: [], kept: 0, usage: null })),
      ],
      notes: ['The user dismissed your proposal "N".'],
      statedLanguage: null,
      statedAnswer: null,
    })
    expect(parseConversations(roundTrip([everything]))).toEqual([roundTrip(everything)])
    // A conversation from before the answer language was a setting has none.
    const { statedAnswer: _none, ...older } = everything
    expect(parseConversations(roundTrip([older]))).toEqual([roundTrip(older)])
  })
})

describe('an answer as the application builds it from what the API sent', () => {
  it('is read again, whatever addresses the API named as sources', () => {
    const odd = ['javascript:alert(1)', 'data:text/html,x', 'file:///etc/hosts', 'ui-live-dictionary://app/settings', '', 7]
    const parts = partsOf([
      { type: 'text', text: 'Cited.', citations: [...odd, 'https://example.com/a'].map((url) => ({ type: 'web_search_result_location', url, title: 'T' })) },
      { type: 'server_tool_use', id: 's1', name: 'web_search', input: { query: 'q' } },
      { type: 'web_search_tool_result', tool_use_id: 's1', content: [...odd, 'http://example.com/b'].map((url) => ({ type: 'web_search_result', url, title: 'T' })) },
    ])
    expect(parts).toHaveLength(2)
    const answered = conversation('chat-a', 5, {
      items: [
        { kind: 'user', id: 'q1', at: 1000, text: 'q', images: [] },
        { kind: 'assistant', id: 'a1', at: 1001, model: 'm', state: 'done', parts, kept: parts.length, usage: null },
      ],
    })
    expect(parseConversations(roundTrip([answered]))).toEqual([roundTrip(answered)])
    expect(importRefusal(sources([answered]), 5000)).toBeNull()
  })
})

describe('what the export asks the import', () => {
  it('nothing stands against a backup of this application', () => {
    const backup = sources([conversation('chat-a', 5), conversation('chat-b', 6)])
    expect(importRefusal(backup, 5000)).toBeNull()
    // Up to the size the import reads.
    expect(importRefusal(backup, BACKUP_LIMITS.fileBytes)).toBeNull()
    // An empty device has a backup too: its settings.
    expect(importRefusal(buildBackup({ library: { ...EMPTY_LIBRARY }, settings: { ...DEFAULT_SETTINGS }, preferences: { ...DEFAULT_PREFERENCES }, conversations: [] }), 500)).toBeNull()
  })

  it('a file larger than the import reads is refused, with the words of the import', () => {
    const backup = sources([conversation('chat-a', 5)])
    expect(importRefusal(backup, BACKUP_LIMITS.fileBytes + 1)).toEqual({ message: 'The file is larger than 300 MB.', tooLarge: true })
  })

  it('and so is one that holds what the import would not take', () => {
    const backup = sources([conversation('chat-a', 5), conversation('chat-b', 6, { created: 1e20 })])
    expect(importRefusal(backup, 5000)).toEqual({ message: 'Conversation 2 in the file is not valid (created).', tooLarge: false })
    // The answer is the import's own: what it says about the file as it is read.
    expect(() => prepareImport(roundTrip(backup), 'backup')).toThrow('Conversation 2 in the file is not valid (created).')
  })
})

describe('planMerge', () => {
  it('adds new ones, replaces older ones, keeps newer and equal ones', () => {
    const existing = new Map([['old', 10], ['same', 10], ['new', 10]])
    const { add, keep } = planMerge(existing, [conversation('fresh', 1), conversation('old', 11), conversation('same', 10), conversation('new', 9)])
    expect(add.map((c) => c.id)).toEqual(['fresh', 'old'])
    expect(keep.map((c) => c.id)).toEqual(['same', 'new'])
  })

  it('never replaces a conversation whose turn is running', () => {
    const { add, keep } = planMerge(new Map([['busy', 1]]), [conversation('busy', 99)], new Set(['busy']))
    expect(add).toEqual([])
    expect(keep.map((c) => c.id)).toEqual(['busy'])
  })
})

describe('applyImport', () => {
  it('moves everything from one device to another: export, parse, apply', async () => {
    await useAssistant.getState().importConversations([conversation('chat-a', 5), conversation('chat-b', 6)])
    useSettings.getState().update({ theme: 'dark', defaultSpeed: 2, language: 'en' })
    useAssistantPreferences.getState().set({ webSearch: true, webSearchMax: 3, answerLanguage: 'de' })
    useLibrary.getState().setFavorite('toast-stack', true)
    useLibrary.getState().setLearning('toast-stack', 'practiced')
    useLibrary.getState().saveFilter('Mine', { ...EMPTY_FILTERS }, 'toast')

    const { backup, incomplete } = await collectBackup()
    // Nothing that is stored was out of reach.
    expect(incomplete).toBe(false)
    const file = roundTrip(backup)

    // A fresh device.
    useLibrary.setState({ ...EMPTY_LIBRARY })
    useSettings.setState({ ...DEFAULT_SETTINGS, language: 'en' })
    useAssistantPreferences.setState({ ...DEFAULT_PREFERENCES })
    useAssistant.setState({ loaded: {}, summaries: [] })
    await useAssistant.getState().removeAll()

    const result = await applyImport(prepareImport(file, 'backup'))
    // There is no database in this test environment: the conversations are kept for the session, and the result says so.
    expect(result).toEqual({ added: 2, kept: 0, stored: false, notesTooLong: 0 })
    expect(useSettings.getState()).toMatchObject({ theme: 'dark', defaultSpeed: 2 })
    expect(useAssistantPreferences.getState()).toMatchObject({ webSearch: true, webSearchMax: 3, answerLanguage: 'de' })
    expect(useLibrary.getState().favorites['toast-stack']).toBeTypeOf('number')
    expect(useLibrary.getState().learning['toast-stack']).toBe('practiced')
    expect(useLibrary.getState().savedFilters).toHaveLength(1)
    expect(useAssistant.getState().summaries.map((s) => s.id).sort()).toEqual(['chat-a', 'chat-b'])
    expect(await useAssistant.getState().exportConversations()).toEqual({ conversations: [conversation('chat-b', 6), conversation('chat-a', 5)], incomplete: false })
  })

  it('keeps the newer conversation and reports what was added and kept', async () => {
    await useAssistant.getState().importConversations([conversation('chat-a', 50, { title: 'device' }), conversation('chat-b', 5, { title: 'device' })])
    const result = await applyImport(prepareImport(roundTrip(sources([conversation('chat-a', 10, { title: 'file' }), conversation('chat-b', 9, { title: 'file' }), conversation('chat-c', 1, { title: 'file' })])), 'backup'))
    expect(result).toEqual({ added: 2, kept: 1, stored: false, notesTooLong: 0 })
    const titles = Object.fromEntries((await useAssistant.getState().exportConversations()).conversations.map((c) => [c.id, c.title]))
    expect(titles).toEqual({ 'chat-a': 'device', 'chat-b': 'file', 'chat-c': 'file' })
  })

  it('a second import of the same file changes nothing', async () => {
    const file = roundTrip(sources([conversation('chat-a', 5)]))
    expect(await applyImport(prepareImport(file, 'backup'))).toEqual({ added: 1, kept: 0, stored: false, notesTooLong: 0 })
    expect(await applyImport(prepareImport(file, 'backup'))).toEqual({ added: 0, kept: 1, stored: false, notesTooLong: 0 })
    expect((await useAssistant.getState().exportConversations()).conversations).toHaveLength(1)
  })

  it('reports a file without conversations as stored: there was nothing to store', async () => {
    const file = roundTrip(sources())
    expect(await applyImport(prepareImport(file, 'backup'))).toEqual({ added: 0, kept: 0, stored: true, notesTooLong: 0 })
  })

  describe('when the conversations cannot be stored at all', () => {
    const original = useAssistant.getState().importConversations
    afterEach(() => useAssistant.setState({ importConversations: original }))

    it('changes nothing else: the library, the settings and the preferences stay as they were', async () => {
      useAssistant.setState({ importConversations: vi.fn(() => Promise.reject(new Error('the device refused'))) })
      const pending = prepareImport(roundTrip(sources([conversation('chat-a', 5)])), 'backup')
      await expect(applyImport(pending)).rejects.toThrow('the device refused')
      expect(useLibrary.getState().favorites).toEqual({})
      expect(useSettings.getState()).toMatchObject({ theme: DEFAULT_SETTINGS.theme, density: DEFAULT_SETTINGS.density })
      expect(useAssistantPreferences.getState().webSearch).toBe(DEFAULT_PREFERENCES.webSearch)
      // The same file again, once the device takes it: everything arrives.
      useAssistant.setState({ importConversations: original })
      expect(await applyImport(pending)).toMatchObject({ added: 1, kept: 0 })
      expect(useLibrary.getState().favorites['toast-stack']).toBeTypeOf('number')
      expect(useSettings.getState()).toMatchObject({ theme: 'dark', density: 'compact' })
      expect(useAssistantPreferences.getState().webSearch).toBe(true)
    })
  })

  it('changes nothing when the file is invalid', () => {
    const file = roundTrip(sources([conversation('chat-a', 5)])) as { assistant: { conversations: Array<Record<string, unknown>> } }
    file.assistant.conversations[0].id = '../x'
    expect(() => prepareImport(file, 'backup')).toThrow()
    expect(useSettings.getState().theme).toBe(DEFAULT_SETTINGS.theme)
    expect(useAssistant.getState().summaries).toEqual([])
  })
})
