import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EMPTY_LIBRARY, LIBRARY_KEY, NOTE_LENGTH, sanitizeLibrary, useLibrary } from './library'
import { DEFAULT_SETTINGS, SETTINGS_KEY, sanitizeSettings, standInEnglish, useSettings } from './settings'
import { EMPTY_FILTERS, filtersFromSearch, filtersToSearch } from './filters'
import { translate } from '@/i18n'
import { loadLanguage } from '@/i18n/core'
import { removeCorruptCopies, safeStorage } from '@/lib/storage'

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
    // What was there before the import is not changed in place: whoever still shows it shows what it was.
    expect(existing.slugs).toEqual(['odometer'])
  })

  it('adds an imported note once, however often the file is imported', () => {
    const lib = useLibrary.getState()
    lib.setNote('odometer', 'Mine')
    const file = { notes: { odometer: { text: 'Theirs', updatedAt: 1 } } }
    lib.mergeImport(file)
    const once = useLibrary.getState().notes.odometer.text
    lib.mergeImport(file)
    lib.mergeImport({ notes: { odometer: { text: once, updatedAt: 1 } } })
    expect(useLibrary.getState().notes.odometer.text).toBe(once)
  })

  it('adds a note that is only a part of the one here: a word in a sentence is not the same note', () => {
    const lib = useLibrary.getState()
    lib.setNote('odometer', 'Use for modals and sheets')
    lib.mergeImport({ notes: { odometer: { text: 'modals', updatedAt: 1 } } })
    expect(useLibrary.getState().notes.odometer.text).toBe('Use for modals and sheets\n\n— Imported —\nmodals')
    // From another device, which has it with an addition of its own: only that addition is new.
    lib.mergeImport({ notes: { odometer: { text: 'modals\n\n— Imported —\nand drawers', updatedAt: 1 } } })
    expect(useLibrary.getState().notes.odometer.text).toBe('Use for modals and sheets\n\n— Imported —\nmodals\n\n— Imported —\nand drawers')
  })

  it('knows the line between two notes in every language, whichever was active at the import', async () => {
    const lib = useLibrary.getState()
    await loadLanguage('de')
    const file = { notes: { odometer: { text: 'Theirs', updatedAt: 1 } } }
    try {
      for (const [first, second] of [['de', 'de'], ['de', 'en'], ['en', 'de']] as const) {
        lib.setNote('odometer', 'Mine')
        useSettings.getState().update({ language: first })
        lib.mergeImport(file)
        const { text } = useLibrary.getState().notes.odometer
        expect(text).toBe(`Mine\n\n${translate('— Imported —')}\nTheirs`)
        useSettings.getState().update({ language: second })
        lib.mergeImport(file)
        lib.mergeImport({ notes: { odometer: { text, updatedAt: 1 } } })
        expect(useLibrary.getState().notes.odometer.text, `${first}, then ${second}`).toBe(text)
      }
    } finally {
      useSettings.getState().update({ language: 'en' })
    }
  }, 25_000)

  it('leaves out a note that does not fit, and says how many', () => {
    const lib = useLibrary.getState()
    const long = 'x'.repeat(NOTE_LENGTH - 10)
    lib.setNote('odometer', long)
    expect(lib.mergeImport({ notes: { odometer: { text: 'more than ten characters', updatedAt: 1 }, tooltip: { text: 'fits', updatedAt: 1 } } })).toBe(1)
    expect(useLibrary.getState().notes.odometer.text).toBe(long)
    expect(useLibrary.getState().notes.tooltip.text).toBe('fits')
  })

  it('keeps every character of a note the field lets somebody type', () => {
    const text = 'x'.repeat(NOTE_LENGTH)
    useLibrary.getState().setNote('odometer', text)
    expect(useLibrary.getState().notes.odometer.text).toHaveLength(NOTE_LENGTH)
    expect(sanitizeLibrary({ notes: { odometer: { text, updatedAt: 1 } } }).notes.odometer.text).toHaveLength(NOTE_LENGTH)
  })

  it('gives a preset whose id is taken one of its own', () => {
    const preset = (name: string) => ({ id: 'dup', name, values: {}, createdAt: 1, updatedAt: 1 })
    const { presets } = sanitizeLibrary({ presets: { odometer: [preset('n'), preset('m')] } })
    expect(presets.odometer.map((entry) => entry.name)).toEqual(['n', 'm'])
    expect(new Set(presets.odometer.map((entry) => entry.id)).size).toBe(2)
    expect(presets.odometer[0].id).toBe('dup')
  })

  it('takes over the choice about annotations, and never replaces one made here', () => {
    useLibrary.setState({ noticeOverrides: { odometer: false } })
    useLibrary.getState().mergeImport({ noticeOverrides: { odometer: true, 'tilt-card': false } })
    expect(useLibrary.getState().noticeOverrides).toEqual({ odometer: false, 'tilt-card': false })
  })
})

/** What the browser tells a window when another one has written to the storage they share. */
const written = async (key: string, state: unknown) => {
  const newValue = JSON.stringify({ state, version: 1 })
  localStorage.setItem(key, newValue)
  window.dispatchEvent(new StorageEvent('storage', { key, newValue }))
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe('two windows of the application', () => {
  beforeEach(() => {
    localStorage.clear()
    useLibrary.getState().resetAll()
    useSettings.getState().reset()
  })

  it('do not undo each other’s changes: this one takes over what the other one has stored', async () => {
    useLibrary.getState().toggleFavorite('odometer')
    const here = JSON.parse(localStorage.getItem(LIBRARY_KEY)!).state as { favorites: Record<string, number> }
    await written(LIBRARY_KEY, { ...here, favorites: { ...here.favorites, tooltip: 5 } })
    // A change of this window now carries both.
    useLibrary.getState().recordView('accordion')
    expect(Object.keys(JSON.parse(localStorage.getItem(LIBRARY_KEY)!).state.favorites).sort()).toEqual(['odometer', 'tooltip'])
  })

  it('follow the settings, with the texts of the language loaded first', async () => {
    await written(SETTINGS_KEY, { ...DEFAULT_SETTINGS, theme: 'dark', language: 'de' })
    // The German texts are a module of half a megabyte: on a busy computer it takes a while to arrive.
    await vi.waitFor(() => expect(useSettings.getState()).toMatchObject({ theme: 'dark', language: 'de' }), { timeout: 20_000 })
    expect(translate('Settings')).toBe('Einstellungen')
    useSettings.getState().update({ language: 'en' })
  }, 25_000)

  it('leave this one alone when something else, or nothing, was stored', async () => {
    useLibrary.getState().toggleFavorite('odometer')
    await written('ui-live-dictionary:other', { favorites: {} })
    window.dispatchEvent(new StorageEvent('storage', { key: LIBRARY_KEY, newValue: null }))
    window.dispatchEvent(new StorageEvent('storage', { key: null, newValue: null }))
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(Object.keys(useLibrary.getState().favorites)).toEqual(['odometer'])
  })
})

describe('a language whose texts could not be loaded', () => {
  afterEach(() => useSettings.getState().update({ language: 'en' }))

  it('stays the chosen one: English stands in for this session only', () => {
    localStorage.clear()
    useSettings.getState().update({ language: 'de' })
    standInEnglish()
    expect(useSettings.getState().language).toBe('en')
    const stored = () => (JSON.parse(localStorage.getItem(SETTINGS_KEY)!) as { state: { language: string } }).state.language
    expect(stored()).toBe('de')
    // Another setting does not store the stand-in either…
    useSettings.getState().update({ theme: 'dark' })
    expect(stored()).toBe('de')
    // …but choosing English does.
    useSettings.getState().update({ language: 'en' })
    expect(stored()).toBe('en')
  })

  it('does not keep the window from what another one stores, and never undoes what was chosen there', async () => {
    localStorage.clear()
    vi.resetModules()
    vi.doMock('@/i18n/de', () => {
      throw new Error('The texts did not arrive.')
    })
    try {
      const { useSettings: here, standInEnglish: standIn } = await import('./settings')
      const stored = () => (JSON.parse(localStorage.getItem(SETTINGS_KEY)!) as { state: { language: string } }).state
      here.getState().update({ language: 'de' })
      standIn()
      await written(SETTINGS_KEY, { ...DEFAULT_SETTINGS, theme: 'dark', language: 'de' })
      await vi.waitFor(() => expect(here.getState()).toMatchObject({ theme: 'dark', language: 'en' }))
      here.getState().update({ density: 'compact' })
      expect(stored()).toMatchObject({ theme: 'dark', density: 'compact', language: 'de' })
      // English is chosen in the other window: that is the choice now.
      await written(SETTINGS_KEY, { ...DEFAULT_SETTINGS, theme: 'light', language: 'en' })
      await vi.waitFor(() => expect(here.getState()).toMatchObject({ theme: 'light', language: 'en' }))
      here.getState().update({ density: 'spacious' })
      expect(stored()).toMatchObject({ theme: 'light', density: 'spacious', language: 'en' })
    } finally {
      vi.doUnmock('@/i18n/de')
      vi.resetModules()
    }
  })
})

describe('safe storage', () => {
  it('backs up corrupt JSON instead of crashing', () => {
    localStorage.clear()
    localStorage.setItem('ui-live-dictionary:test', '{not json')
    const storage = safeStorage((state) => state)
    expect(storage.getItem('ui-live-dictionary:test')).toBeNull()
    const backups = Object.keys(localStorage).filter((key) => key.startsWith('ui-live-dictionary:test:backup-'))
    expect(backups.length).toBe(1)
    // The copy holds what the person had stored: deleting the personal data deletes it, and nothing else.
    localStorage.setItem('ui-live-dictionary:library', '{}')
    localStorage.setItem('another-application:backup-1', 'x')
    removeCorruptCopies()
    expect(Object.keys(localStorage).sort()).toEqual(['another-application:backup-1', 'ui-live-dictionary:library', 'ui-live-dictionary:test'])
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
