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

/* ——— small validation helpers ——— */

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value)

export const asString = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback)

export const asNumber = (value: unknown, fallback = 0): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback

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
