import { beforeEach, describe, expect, it } from 'vitest'
import { EMPTY_LIBRARY, LIBRARY_KEY, sanitizeLibrary, useLibrary } from './library'
import { DEFAULT_SETTINGS, SETTINGS_KEY, sanitizeSettings, useSettings } from './settings'
import { EMPTY_FILTERS, filtersFromSearch, filtersToSearch } from './filters'
import { safeStorage } from '@/lib/storage'

describe('settings', () => {
  beforeEach(() => {
    localStorage.clear()
    useSettings.getState().reset()
  })

  it('falls back to defaults for invalid stored values', () => {
    expect(sanitizeSettings({ theme: 'purple', defaultSpeed: 3, density: 'compact', inspectorPanelWidth: 9999 })).toEqual({
      ...DEFAULT_SETTINGS,
      density: 'compact',
      inspectorPanelWidth: 420,
    })
    expect(sanitizeSettings('garbage')).toEqual(DEFAULT_SETTINGS)
  })

  it('persists changes to localStorage', () => {
    useSettings.getState().update({ theme: 'dark', viewMode: 'list', defaultSpeed: 0.5 })
    const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY)!)
    expect(stored.state).toMatchObject({ theme: 'dark', viewMode: 'list', defaultSpeed: 0.5 })
  })
})

describe('library data', () => {
  beforeEach(() => {
    localStorage.clear()
    useLibrary.getState().resetAll()
  })

  it('sanitizes malformed data without throwing', () => {
    const result = sanitizeLibrary({
      favorites: 'x',
      collections: [7, { name: 5 }, { id: 'c1', name: 'Ideas', slugs: ['a', 3, 'a'] }, { id: 'c1', name: 'Copy' }],
      notes: { a: 7 },
      recent: [{ slug: 1 }],
    })
    expect(result.favorites).toEqual({})
    // Recoverable entries are kept (bad name → placeholder), non-objects are dropped.
    expect(result.collections.map((c) => c.name)).toEqual(['Untitled Collection', 'Ideas', 'Copy'])
    expect(result.collections[1].slugs).toEqual(['a'])
    expect(new Set(result.collections.map((c) => c.id)).size).toBe(3)
    expect(result.notes).toEqual({})
    expect(result.recent).toEqual([])
    expect(sanitizeLibrary(null)).toEqual(EMPTY_LIBRARY)
  })

  it('keeps only times a date can hold: any other number would break the page that shows it', () => {
    const now = Date.now()
    const result = sanitizeLibrary({
      favorites: { tooltip: 1e20, 'toast-stack': 1_797_000_000_000, modal: -1e20, drawer: 8.64e15 },
      collections: [{ id: 'c1', name: 'Ideas', slugs: [], createdAt: 1e300, updatedAt: -8.64e15 - 2 }],
      notes: { tooltip: { text: 'A note', updatedAt: Number.MAX_VALUE } },
      recent: [{ slug: 'tooltip', at: 9e15 }],
      presets: { tooltip: [{ id: 'p1', name: 'Mine', values: {}, createdAt: 1e20, updatedAt: 5 }] },
      savedFilters: [{ id: 'f1', name: 'Mine', filters: {}, query: '', createdAt: 1e20 }],
    })
    const sensible = (time: number) => time >= now && time <= Date.now()
    expect(sensible(result.favorites.tooltip)).toBe(true)
    expect(sensible(result.favorites.modal)).toBe(true)
    expect(result.favorites['toast-stack']).toBe(1_797_000_000_000)
    expect(result.favorites.drawer).toBe(8.64e15)
    expect(sensible(result.collections[0].createdAt)).toBe(true)
    expect(sensible(result.collections[0].updatedAt)).toBe(true)
    expect(sensible(result.notes.tooltip.updatedAt)).toBe(true)
    expect(result.recent).toEqual([{ slug: 'tooltip', at: 0 }])
    expect(sensible(result.presets.tooltip[0].createdAt)).toBe(true)
    expect(result.presets.tooltip[0].updatedAt).toBe(5)
    expect(sensible(result.savedFilters[0].createdAt)).toBe(true)
    // Every time that is left can be shown as a date.
    for (const time of [...Object.values(result.favorites), result.collections[0].createdAt, result.notes.tooltip.updatedAt, result.recent[0].at]) {
      expect(() => new Intl.DateTimeFormat('en-US').format(time)).not.toThrow()
    }
  })

  it('takes no name that every object has already: not as a key, and not as a status', () => {
    const stored = JSON.parse(
      '{"favorites":{"__proto__":5,"constructor":5,"toString":5,"tooltip":5},"notes":{"__proto__":{"text":"x"},"hasOwnProperty":{"text":"x"},"tooltip":{"text":"kept"}},' +
        '"statuses":{"tooltip":"constructor","modal":"toString","drawer":"__proto__","valueOf":"used"},"learning":{"tooltip":"hasOwnProperty","modal":"practiced","__proto__":"practiced"},' +
        '"viewCounts":{"constructor":3,"tooltip":3},"presets":{"__proto__":[],"valueOf":[],"tooltip":[{"id":"p","name":"n","values":{"__proto__":1,"constructor":"x","size":2}}]},"noticeOverrides":{"toString":true,"tooltip":true}}',
    ) as unknown
    const result = sanitizeLibrary(stored)
    expect(Object.keys(result.favorites)).toEqual(['tooltip'])
    expect(Object.keys(result.notes)).toEqual(['tooltip'])
    expect(result.statuses).toEqual({})
    expect(result.learning).toEqual({ modal: 'practiced' })
    expect(Object.keys(result.viewCounts)).toEqual(['tooltip'])
    expect(Object.keys(result.presets)).toEqual(['tooltip'])
    expect(result.presets.tooltip[0].values).toEqual({ size: 2 })
    expect(Object.keys(result.noticeOverrides)).toEqual(['tooltip'])
    // Every record is an ordinary one: nothing was put in the place of what all objects share.
    for (const record of [result.favorites, result.notes, result.statuses, result.learning, result.viewCounts, result.presets, result.noticeOverrides, result.presets.tooltip[0].values]) {
      expect(Object.getPrototypeOf(record)).toBe(Object.prototype)
    }
    expect(({} as Record<string, unknown>).text).toBeUndefined()
  })

  it('toggles favorites and records history', () => {
    const lib = useLibrary.getState()
    expect(lib.toggleFavorite('odometer')).toBe(true)
    lib.recordView('odometer')
    lib.recordView('magnetic-button')
    lib.recordView('odometer')
    const state = useLibrary.getState()
    expect(state.favorites.odometer).toBeTypeOf('number')
    expect(state.recent.map((r) => r.slug)).toEqual(['odometer', 'magnetic-button'])
    expect(state.viewCounts.odometer).toBe(2)
    expect(state.learning.odometer).toBe('viewed')
    expect(JSON.parse(localStorage.getItem(LIBRARY_KEY)!).state.favorites.odometer).toBeTypeOf('number')
  })

  it('manages collections (create, add, remove, rename, delete, restore)', () => {
    const lib = useLibrary.getState()
    const collection = lib.createCollection('Ideas for MyUsage', ['odometer'])
    lib.addToCollection(collection.id, 'toast-stack')
    lib.addToCollection(collection.id, 'toast-stack')
    lib.removeFromCollection(collection.id, 'odometer')
    lib.renameCollection(collection.id, 'MyUsage')
    let state = useLibrary.getState()
    expect(state.collections[0]).toMatchObject({ name: 'MyUsage', slugs: ['toast-stack'] })
    const snapshot = state.collections[0]
    lib.deleteCollection(collection.id)
    expect(useLibrary.getState().collections).toHaveLength(0)
    lib.restoreCollection(snapshot, 0)
    state = useLibrary.getState()
    expect(state.collections[0].name).toBe('MyUsage')
  })

  it('saves, renames, duplicates and deletes presets', () => {
    const lib = useLibrary.getState()
    const preset = lib.savePreset('odometer', 'MyUsage — Usage Counter', { duration: 600 })
    lib.renamePreset('odometer', preset.id, 'Usage Counter')
    const copy = lib.duplicatePreset('odometer', preset.id)
    expect(copy?.name).toBe('Usage Counter Copy')
    lib.deletePreset('odometer', preset.id)
    expect(useLibrary.getState().presets.odometer.map((p) => p.name)).toEqual(['Usage Counter Copy'])
  })

  it('merges imports without overwriting existing data', () => {
    const lib = useLibrary.getState()
    lib.setNote('odometer', 'Mine')
    const existing = lib.createCollection('Ideas', ['odometer'])
    lib.mergeImport({
      favorites: { 'toast-stack': 1 },
      notes: { odometer: { text: 'Theirs', updatedAt: 1 }, 'tilt-card': { text: 'New', updatedAt: 1 } },
      collections: [{ id: 'other', name: 'Ideas', slugs: ['tilt-card'], createdAt: 1, updatedAt: 1 }],
    })
    const state = useLibrary.getState()
    expect(state.favorites['toast-stack']).toBe(1)
    expect(state.notes.odometer.text).toContain('Mine')
    expect(state.notes.odometer.text).toContain('Theirs')
    expect(state.notes['tilt-card'].text).toBe('New')
    expect(state.collections).toHaveLength(1)
    expect(state.collections[0].id).toBe(existing.id)
    expect(state.collections[0].slugs).toEqual(['odometer', 'tilt-card'])
  })
})

describe('safe storage', () => {
  it('backs up corrupt JSON instead of crashing', () => {
    localStorage.setItem('ui-live-dictionary:test', '{not json')
    const storage = safeStorage((state) => state)
    expect(storage.getItem('ui-live-dictionary:test')).toBeNull()
    const backups = Object.keys(localStorage).filter((key) => key.startsWith('ui-live-dictionary:test:backup-'))
    expect(backups.length).toBe(1)
  })
})

describe('library filters ⇄ URL', () => {
  it('round-trips filters, query and sort', () => {
    const filters = { ...EMPTY_FILTERS, difficulty: ['beginner' as const], motion: ['spring' as const], favoritesOnly: true }
    const params = filtersToSearch(filters, 'hover', 'name-asc')
    const parsed = filtersFromSearch(params)
    expect(parsed.filters).toEqual(filters)
    expect(parsed.query).toBe('hover')
    expect(parsed.sort).toBe('name-asc')
  })
  it('drops unknown filter values', () => {
    expect(filtersFromSearch(new URLSearchParams('difficulty=impossible&motion=spring')).filters.motion).toEqual(['spring'])
  })
})
