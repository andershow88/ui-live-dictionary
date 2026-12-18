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
