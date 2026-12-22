import type { PersistStorage, StorageValue } from 'zustand/middleware'

export const STORAGE_PREFIX = 'ui-live-dictionary:'

/**
 * localStorage adapter for zustand/persist that never throws and never silently loses data:
 * malformed JSON is copied to a timestamped backup key before the store starts fresh, so the
 * user's data can still be recovered (spec §38: never silently discard personal data).
 */
export function safeStorage<T>(sanitize: (state: unknown) => T): PersistStorage<T> {
  return {
    getItem: (name) => {
      let raw: string | null = null
      try {
        raw = localStorage.getItem(name)
      } catch {
        return null
      }
      if (raw === null) return null
      try {
        const parsed = JSON.parse(raw) as StorageValue<unknown>
        if (!parsed || typeof parsed !== 'object' || !('state' in parsed)) throw new Error('Unexpected shape')
        return { state: sanitize(parsed.state), version: typeof parsed.version === 'number' ? parsed.version : 0 }
      } catch (error) {
        backupCorrupt(name, raw)
        console.warn(`[storage] ${name} could not be read and was backed up.`, error)
        return null
      }
    },
    setItem: (name, value) => {
      try {
        localStorage.setItem(name, JSON.stringify(value))
      } catch (error) {
        console.warn(`[storage] ${name} could not be saved`, error)
      }
    },
    removeItem: (name) => {
      try {
        localStorage.removeItem(name)
      } catch {
        /* ignore */
      }
    },
  }
}

function backupCorrupt(name: string, raw: string) {
  try {
    localStorage.setItem(`${name}:backup-${Date.now()}`, raw)
  } catch {
    /* storage full — nothing else we can do */
  }
}

/** Removes the copies of unreadable data that were put aside: they hold what the person had stored. */
export function removeCorruptCopies() {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(STORAGE_PREFIX) && /:backup-\d+$/.test(key)) localStorage.removeItem(key)
  } catch {
    /* no storage, no copies */
  }
}

/**
 * Keeps a stored state in step with the other windows of the application. Every window writes its state whole, so one
 * that has not heard of a change would undo it with the next change of its own. `prepare` runs before the new state is
 * taken over, with the text that was stored.
 */
export function followOtherWindows(store: { persist: { getOptions: () => { name?: string }; rehydrate: () => void | Promise<void> } }, prepare?: (stored: string) => Promise<unknown>) {
  if (typeof window === 'undefined') return
  window.addEventListener('storage', (event) => {
    const stored = event.newValue
    if (stored === null || event.key !== store.persist.getOptions().name) return
    void Promise.resolve(prepare?.(stored)).then(
      () => store.persist.rehydrate(),
      () => undefined,
    )
  })
}

/* ——— small validation helpers ——— */

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value)

export const asString = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback)

export const asNumber = (value: unknown, fallback = 0): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback

/** The earliest and the latest moment a date can hold: 8.64e15 ms before and after the beginning of 1970. */
export const MAX_TIME = 8.64e15

/**
 * Whether a number is a moment in time. A number beyond what a date can hold is none: formatting it as a date
 * throws, so a time from a file or from storage is checked with this before it is kept.
 */
export const isTime = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= MAX_TIME

export const asTime = (value: unknown, fallback: number): number => (isTime(value) ? value : fallback)

/**
 * Whether a name from a file or from storage can be a key of a record. The names every object has already
 * (`constructor`, `__proto__`, `toString`…) cannot: looking one up finds something that was never stored, and
 * storing one changes the object instead of adding to it.
 */
export const isOwnKey = (key: string): boolean => !(key in Object.prototype)

/** The entries of a record from a file or from storage, without keys that cannot be keys (`isOwnKey`). */
export const entriesOf = (value: unknown): Array<[string, unknown]> => (isRecord(value) ? Object.entries(value).filter(([key]) => isOwnKey(key)) : [])

/**
 * What a record holds under a key of its own. A name can come from the address bar or from a file: one that
 * every object has already (`constructor`) finds nothing here, where `record[key]` would find a function.
 */
export const ownValue = <T>(record: Readonly<Record<string, T>>, key: string | null | undefined): T | undefined =>
  key !== null && key !== undefined && Object.hasOwn(record, key) ? record[key] : undefined

/**
 * Whether a text is an address of the web. What arrives with an answer or with a file and is shown as a link
 * leads to the web or is no link: no other kind of address (`javascript:`, `data:`, `file:`, the application's
 * own) is kept as one.
 */
export const isWebAddress = (value: unknown): value is string => typeof value === 'string' && /^https?:\/\//i.test(value)

export const asBoolean = (value: unknown, fallback: boolean): boolean => (typeof value === 'boolean' ? value : fallback)

export function asEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback
}

export function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

export function createId(prefix = 'id') {
  const random = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10)
  return `${prefix}-${random}`
}
