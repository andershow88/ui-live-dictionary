import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PatternConfig } from '@/registry/types'
import { LEARNING_STATES, PERSONAL_STATUSES } from '@/registry/taxonomy'
import type { LearningState, PersonalStatus } from '@/registry/taxonomy'
import { STORAGE_PREFIX, asNumber, asString, asStringArray, asTime, createId, entriesOf, followOtherWindows, isRecord, safeStorage } from '@/lib/storage'
import type { LibraryFilters } from './filters'
import { sanitizeFilters } from './filters'
import { translate } from '@/i18n/core'

/**
 * Personal, locally persisted data (spec §14, §29G, §29I, §29J, §33). No account required. Names are the user's
 * and never translated; a name the application makes up (an untitled collection, a copy) is written in the
 * language that is active when it is created.
 */

export interface Collection {
  id: string
  name: string
  slugs: string[]
  createdAt: number
  updatedAt: number
}

export interface SavedPreset {
  id: string
  name: string
  values: PatternConfig
  createdAt: number
  updatedAt: number
}

export interface SavedFilter {
  id: string
  name: string
  filters: LibraryFilters
  query: string
  createdAt: number
}

export interface LibraryData {
  favorites: Record<string, number>
  collections: Collection[]
  notes: Record<string, { text: string; updatedAt: number }>
  statuses: Record<string, PersonalStatus>
  learning: Record<string, LearningState>
  recent: Array<{ slug: string; at: number }>
  viewCounts: Record<string, number>
  presets: Record<string, SavedPreset[]>
  savedFilters: SavedFilter[]
  /** Per-pattern override of the global "What to Notice" setting. */
  noticeOverrides: Record<string, boolean>
  lastCategory: string | null
}

export const EMPTY_LIBRARY: LibraryData = {
  favorites: {},
  collections: [],
  notes: {},
  statuses: {},
  learning: {},
  recent: [],
  viewCounts: {},
  presets: {},
  savedFilters: [],
  noticeOverrides: {},
  lastCategory: null,
}

const RECENT_LIMIT = 30
/** The longest note that is kept. The field takes no more than that, so nothing that was typed is cut off. */
export const NOTE_LENGTH = 50_000

/** The line an import puts between a note and what it adds to it, in whichever language that was (German sets shorter dashes). */
const IMPORTED = /\n\n[—–] [^\n]+ [—–]\n/

interface LibraryActions {
  toggleFavorite: (slug: string) => boolean
  setFavorite: (slug: string, value: boolean) => void
  recordView: (slug: string) => void
  clearRecent: () => void
  setNote: (slug: string, text: string) => void
  setStatus: (slug: string, status: PersonalStatus | null) => void
  setLearning: (slug: string, state: LearningState) => void
  createCollection: (name: string, slugs?: string[]) => Collection
  renameCollection: (id: string, name: string) => void
  deleteCollection: (id: string) => void
  restoreCollection: (collection: Collection, index: number) => void
  addToCollection: (id: string, slug: string) => void
  removeFromCollection: (id: string, slug: string) => void
  savePreset: (slug: string, name: string, values: PatternConfig) => SavedPreset
  renamePreset: (slug: string, id: string, name: string) => void
  duplicatePreset: (slug: string, id: string) => SavedPreset | null
  deletePreset: (slug: string, id: string) => void
  importPresets: (slug: string, presets: SavedPreset[]) => number
  saveFilter: (name: string, filters: LibraryFilters, query: string) => SavedFilter
  deleteFilter: (id: string) => void
  setNoticeOverride: (slug: string, value: boolean | null) => void
  setLastCategory: (id: string | null) => void
  /**
   * Merges imported data without overwriting existing entries. Returns how many notes were left out, because together
   * with the note that is there already they would be longer than a note can be.
   */
  mergeImport: (data: Partial<LibraryData>) => number
  resetAll: () => void
}

/**
 * What is read from storage or from a file, made into library data. Every time in it is a moment a date can hold
 * (`asTime`), and no name in it is one that every object has already (`entriesOf`): a page that shows the data
 * never fails on it.
 */
export function sanitizeLibrary(raw: unknown): LibraryData {
  const s = isRecord(raw) ? raw : {}
  const favorites: Record<string, number> = {}
  for (const [slug, at] of entriesOf(s.favorites)) favorites[slug] = asTime(at, Date.now())

  const seenIds = new Set<string>()
  const collections: Collection[] = Array.isArray(s.collections)
    ? s.collections.filter(isRecord).map((c) => ({
        // Ids must be unique (React keys, routes); a missing or duplicated id gets a fresh one.
        id: ((id) => (id && !seenIds.has(id) ? (seenIds.add(id), id) : ((id = createId('col')), seenIds.add(id), id)))(asString(c.id)),
        name: asString(c.name, 'Untitled Collection').slice(0, 80) || 'Untitled Collection',
        slugs: Array.from(new Set(asStringArray(c.slugs))),
        createdAt: asTime(c.createdAt, Date.now()),
        updatedAt: asTime(c.updatedAt, Date.now()),
      }))
    : []

  const notes: LibraryData['notes'] = {}
  for (const [slug, note] of entriesOf(s.notes)) {
    if (isRecord(note) && typeof note.text === 'string') notes[slug] = { text: note.text.slice(0, NOTE_LENGTH), updatedAt: asTime(note.updatedAt, Date.now()) }
  }

  // A status is one the application has: one of its own names, not one that every object has (`constructor`).
  const statuses: LibraryData['statuses'] = {}
  for (const [slug, status] of entriesOf(s.statuses)) if (typeof status === 'string' && Object.hasOwn(PERSONAL_STATUSES, status)) statuses[slug] = status as PersonalStatus

  const learning: LibraryData['learning'] = {}
  for (const [slug, state] of entriesOf(s.learning)) if (typeof state === 'string' && Object.hasOwn(LEARNING_STATES, state)) learning[slug] = state as LearningState

  const recent = Array.isArray(s.recent)
    ? s.recent
        .filter(isRecord)
        .map((r) => ({ slug: asString(r.slug), at: asTime(r.at, 0) }))
        .filter((r) => r.slug)
        .slice(0, RECENT_LIMIT)
    : []

  const viewCounts: Record<string, number> = {}
  for (const [slug, n] of entriesOf(s.viewCounts)) viewCounts[slug] = Math.max(0, Math.floor(asNumber(n, 0)))

  const presets: LibraryData['presets'] = {}
  for (const [slug, list] of entriesOf(s.presets)) {
    if (!Array.isArray(list)) continue
    const taken = new Set<string>()
    presets[slug] = list.filter(isRecord).map((p) => ({
      // Unique like the ids of collections: a preset is renamed and deleted by its id.
      id: ((id) => (id && !taken.has(id) ? (taken.add(id), id) : ((id = createId('preset')), taken.add(id), id)))(asString(p.id)),
      name: asString(p.name, 'Untitled Preset').slice(0, 80) || 'Untitled Preset',
      values: sanitizeValues(p.values),
      createdAt: asTime(p.createdAt, Date.now()),
      updatedAt: asTime(p.updatedAt, Date.now()),
    }))
  }

  const savedFilters: SavedFilter[] = Array.isArray(s.savedFilters)
    ? s.savedFilters.filter(isRecord).map((f) => ({
        id: asString(f.id) || createId('filter'),
        name: asString(f.name, 'Saved Filter').slice(0, 80),
        filters: sanitizeFilters(f.filters),
        query: asString(f.query).slice(0, 200),
        createdAt: asTime(f.createdAt, Date.now()),
      }))
    : []

  const noticeOverrides: Record<string, boolean> = {}
  for (const [slug, v] of entriesOf(s.noticeOverrides)) if (typeof v === 'boolean') noticeOverrides[slug] = v

  return {
    favorites,
    collections,
    notes,
    statuses,
    learning,
    recent,
    viewCounts,
    presets,
    savedFilters,
    noticeOverrides,
    lastCategory: typeof s.lastCategory === 'string' ? s.lastCategory : null,
  }
}

/** Preset values are validated against the pattern schema when applied; here only primitives pass. */
export function sanitizeValues(raw: unknown): PatternConfig {
  const out: PatternConfig = {}
  for (const [key, value] of entriesOf(raw)) {
    if (typeof value === 'number' && Number.isFinite(value)) out[key] = value
    else if (typeof value === 'string' && value.length <= 200) out[key] = value
    else if (typeof value === 'boolean') out[key] = value
  }
  return out
}

export const LIBRARY_KEY = `${STORAGE_PREFIX}library`

export const useLibrary = create<LibraryData & LibraryActions>()(
  persist(
    (set, get) => ({
      ...EMPTY_LIBRARY,
      toggleFavorite: (slug) => {
        const next = !get().favorites[slug]
        get().setFavorite(slug, next)
        return next
      },
      setFavorite: (slug, value) =>
        set((state) => {
          const favorites = { ...state.favorites }
          if (value) favorites[slug] = Date.now()
          else delete favorites[slug]
          return { favorites }
        }),
      recordView: (slug) =>
        set((state) => ({
          recent: [{ slug, at: Date.now() }, ...state.recent.filter((r) => r.slug !== slug)].slice(0, RECENT_LIMIT),
          viewCounts: { ...state.viewCounts, [slug]: (state.viewCounts[slug] ?? 0) + 1 },
          learning: state.learning[slug] && state.learning[slug] !== 'not-explored' ? state.learning : { ...state.learning, [slug]: 'viewed' },
        })),
      clearRecent: () => set({ recent: [] }),
      setNote: (slug, text) =>
        set((state) => {
          const notes = { ...state.notes }
          if (text.trim()) notes[slug] = { text: text.slice(0, NOTE_LENGTH), updatedAt: Date.now() }
          else delete notes[slug]
          return { notes }
        }),
      setStatus: (slug, status) =>
        set((state) => {
          const statuses = { ...state.statuses }
          if (status) statuses[slug] = status
          else delete statuses[slug]
          return { statuses }
        }),
      setLearning: (slug, learningState) => set((state) => ({ learning: { ...state.learning, [slug]: learningState } })),
      createCollection: (name, slugs = []) => {
        const now = Date.now()
        const collection: Collection = { id: createId('col'), name: name.trim().slice(0, 80) || translate('Untitled Collection'), slugs: Array.from(new Set(slugs)), createdAt: now, updatedAt: now }
        set((state) => ({ collections: [...state.collections, collection] }))
        return collection
      },
      renameCollection: (id, name) =>
        set((state) => ({
          collections: state.collections.map((c) => (c.id === id ? { ...c, name: name.trim().slice(0, 80) || c.name, updatedAt: Date.now() } : c)),
        })),
      deleteCollection: (id) => set((state) => ({ collections: state.collections.filter((c) => c.id !== id) })),
      restoreCollection: (collection, index) =>
        set((state) => {
          if (state.collections.some((c) => c.id === collection.id)) return state
          const collections = state.collections.slice()
          collections.splice(Math.min(index, collections.length), 0, collection)
          return { collections }
        }),
      addToCollection: (id, slug) =>
        set((state) => ({
          collections: state.collections.map((c) => (c.id === id && !c.slugs.includes(slug) ? { ...c, slugs: [...c.slugs, slug], updatedAt: Date.now() } : c)),
        })),
      removeFromCollection: (id, slug) =>
        set((state) => ({
          collections: state.collections.map((c) => (c.id === id ? { ...c, slugs: c.slugs.filter((s) => s !== slug), updatedAt: Date.now() } : c)),
        })),
      savePreset: (slug, name, values) => {
        const now = Date.now()
        const preset: SavedPreset = { id: createId('preset'), name: name.trim().slice(0, 80) || translate('Untitled Preset'), values: sanitizeValues(values), createdAt: now, updatedAt: now }
        set((state) => ({ presets: { ...state.presets, [slug]: [...(state.presets[slug] ?? []), preset] } }))
        return preset
      },
      renamePreset: (slug, id, name) =>
        set((state) => ({
          presets: {
            ...state.presets,
            [slug]: (state.presets[slug] ?? []).map((p) => (p.id === id ? { ...p, name: name.trim().slice(0, 80) || p.name, updatedAt: Date.now() } : p)),
          },
        })),
      duplicatePreset: (slug, id) => {
        const source = (get().presets[slug] ?? []).find((p) => p.id === id)
        if (!source) return null
        return get().savePreset(slug, translate('{name} Copy', { name: source.name }), source.values)
      },
      deletePreset: (slug, id) =>
        set((state) => ({ presets: { ...state.presets, [slug]: (state.presets[slug] ?? []).filter((p) => p.id !== id) } })),
      importPresets: (slug, presets) => {
        const existing = get().presets[slug] ?? []
        const names = new Set(existing.map((p) => p.name))
        const added = presets.map((p) => {
          let name = p.name
          while (names.has(name)) name = translate('{name} (Imported)', { name })
          names.add(name)
          return { ...p, id: createId('preset'), name }
        })
        set((state) => ({ presets: { ...state.presets, [slug]: [...existing, ...added] } }))
        return added.length
      },
      saveFilter: (name, filters, query) => {
        const saved: SavedFilter = { id: createId('filter'), name: name.trim().slice(0, 80) || translate('Saved Filter'), filters, query, createdAt: Date.now() }
        set((state) => ({ savedFilters: [...state.savedFilters, saved] }))
        return saved
      },
      deleteFilter: (id) => set((state) => ({ savedFilters: state.savedFilters.filter((f) => f.id !== id) })),
      setNoticeOverride: (slug, value) =>
        set((state) => {
          const noticeOverrides = { ...state.noticeOverrides }
          if (value === null) delete noticeOverrides[slug]
          else noticeOverrides[slug] = value
          return { noticeOverrides }
        }),
      setLastCategory: (id) => set({ lastCategory: id }),
      mergeImport: (data) => {
        let tooLong = 0
        set((state) => {
          const favorites = { ...state.favorites }
          for (const [slug, at] of Object.entries(data.favorites ?? {})) if (!Object.hasOwn(favorites, slug)) favorites[slug] = at
          const collections = state.collections.map((c) => ({ ...c }))
          for (const incoming of data.collections ?? []) {
            const match = collections.find((c) => c.id === incoming.id || c.name === incoming.name)
            if (match) match.slugs = Array.from(new Set([...match.slugs, ...incoming.slugs]))
            else collections.push({ ...incoming })
          }
          const notes = { ...state.notes }
          for (const [slug, note] of Object.entries(data.notes ?? {})) {
            if (!Object.hasOwn(notes, slug)) {
              notes[slug] = note
              continue
            }
            // Only what is not there yet is added: the same file can be imported again.
            const { text } = notes[slug]
            const parts = text.split(IMPORTED)
            const added = note.text.split(IMPORTED).filter((part) => part.trim() && !parts.includes(part))
            if (!added.length) continue
            const merged = [text, ...added].join(`\n\n${translate('— Imported —')}\n`)
            if (merged.length > NOTE_LENGTH) tooLong += 1
            else notes[slug] = { text: merged, updatedAt: Date.now() }
          }
          const presets = { ...state.presets }
          for (const [slug, list] of Object.entries(data.presets ?? {})) {
            const existing = presets[slug] ?? []
            const ids = new Set(existing.map((p) => p.id))
            presets[slug] = [...existing, ...list.filter((p) => !ids.has(p.id))]
          }
          const statuses = { ...(data.statuses ?? {}), ...state.statuses }
          const learning = { ...(data.learning ?? {}), ...state.learning }
          const savedFilters = state.savedFilters.slice()
          for (const incoming of data.savedFilters ?? []) if (!savedFilters.some((f) => f.id === incoming.id || f.name === incoming.name)) savedFilters.push(incoming)
          const noticeOverrides = { ...(data.noticeOverrides ?? {}), ...state.noticeOverrides }
          return { favorites, collections, notes, presets, statuses, learning, savedFilters, noticeOverrides }
        })
        return tooLong
      },
      resetAll: () => set({ ...EMPTY_LIBRARY }),
    }),
    {
      name: LIBRARY_KEY,
      version: 1,
      storage: safeStorage((state) => sanitizeLibrary(state)) as never,
      partialize: (state) => {
        const data: LibraryData = {
          favorites: state.favorites,
          collections: state.collections,
          notes: state.notes,
          statuses: state.statuses,
          learning: state.learning,
          recent: state.recent,
          viewCounts: state.viewCounts,
          presets: state.presets,
          savedFilters: state.savedFilters,
          noticeOverrides: state.noticeOverrides,
          lastCategory: state.lastCategory,
        }
        return data as never
      },
      migrate: (persisted) => sanitizeLibrary(persisted) as never,
    },
  ),
)

followOtherWindows(useLibrary)
