import { randomBytes } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type Anthropic from '@anthropic-ai/sdk'
import { EFFORTS, MODELS, isModelId, parseModels, type AvailableModel, type ModelInfo } from '../../src/features/assistant/protocol.ts'
import { tilde } from './credentials.ts'

/**
 * The list of models the assistant may ask. Built in is `MODELS` (protocol.ts); a list the user keeps instead
 * (Settings → AI assistant → Models) is a file in the configuration folder, next to the key file and the usage
 * ledger. There it holds for the browser version at every address and for the desktop application alike, and the
 * endpoints can check a request against it: a model that is not on the list is never asked.
 *
 * The file holds ids, names and prices, no secret. It can be edited by hand: what is not a complete, valid list is
 * reported and not used, and the file is left as it is.
 */
export const MODELS_FILE = 'models.json'

export interface ModelsInUse {
  list: readonly ModelInfo[]
  custom: boolean
  /** There is a file, but no valid list in it. */
  unreadable?: true
}

export interface ModelStore {
  /** Where the user's list is kept, for display. null: in memory only. */
  location: string | null
  read: () => Promise<ModelsInUse>
  save: (models: readonly ModelInfo[]) => Promise<void>
  /** Back to the built-in list. */
  reset: () => Promise<void>
}

const BUILT_IN: ModelsInUse = { list: MODELS, custom: false }

export function parseModelsFile(text: string): ModelInfo[] | null {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return null
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const { v, models } = value as Record<string, unknown>
  return v === 1 ? parseModels(models) : null
}

/** The user's list in `file`. The file is readable by the user only, like its neighbours. */
export function fileModels(file: string): ModelStore {
  return {
    location: tilde(file),
    async read() {
      let text: string
      try {
        text = await readFile(file, 'utf8')
      } catch (error) {
        return (error as NodeJS.ErrnoException).code === 'ENOENT' ? BUILT_IN : { ...BUILT_IN, unreadable: true }
      }
      const list = parseModelsFile(text)
      return list ? { list, custom: true } : { ...BUILT_IN, unreadable: true }
    },
    async save(models) {
      await mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
      // Written beside the file and put in its place: another process that reads meanwhile finds a whole list, and a
      // full disk costs the new list, not the old one.
      const draft = `${file}.${randomBytes(6).toString('hex')}.tmp`
      try {
        await writeFile(draft, `${JSON.stringify({ v: 1, models }, null, 2)}\n`, { mode: 0o600, flag: 'wx' })
        await rename(draft, file)
      } catch (error) {
        await rm(draft, { force: true })
        throw error
      }
    },
    async reset() {
      await rm(file, { force: true })
    },
  }
}

export function memoryModels(): ModelStore {
  let list: readonly ModelInfo[] | null = null
  return {
    location: null,
    read: async () => (list ? { list, custom: true } : BUILT_IN),
    save: async (models) => void (list = models),
    reset: async () => void (list = null),
  }
}

/** Test mode keeps its lists in memory, one per name (a test names its own), and never more than this many. */
const MAX_MEMORY_STORES = 200

export function memoryModelStores(): (name: string) => ModelStore {
  const stores = new Map<string, ModelStore>()
  return (name) => {
    let store = stores.get(name)
    if (!store) {
      if (stores.size >= MAX_MEMORY_STORES) stores.delete(stores.keys().next().value!)
      stores.set(name, (store = memoryModels()))
    }
    return store
  }
}

const isoDay = (value: unknown): string | null => {
  const day = typeof value === 'string' ? /^\d{4}-\d{2}-\d{2}/.exec(value)?.[0] : undefined
  // The API gives the beginning of 1970 for a model whose release day it does not know.
  return day && !day.startsWith('1970-') ? day : null
}

/**
 * What the application needs to know about a model of the API's list. What the API does not say (a model without
 * capabilities) is not held against it.
 */
export function describeModel(model: Anthropic.ModelInfo): AvailableModel | null {
  if (!isModelId(model.id)) return null
  const can = model.capabilities
  const missing: AvailableModel['missing'] = []
  if (can) {
    if (!can.thinking?.types?.adaptive?.supported) missing.push('thinking')
    if (!EFFORTS.every((effort) => can.effort?.[effort]?.supported)) missing.push('effort')
    if (!can.image_input?.supported) missing.push('images')
    if (!can.server_tools?.web_search?.supported) missing.push('search')
  }
  return {
    id: model.id,
    name: model.display_name || model.id,
    line: model.line ?? null,
    released: isoDay(model.created_at),
    deprecated: model.lifecycle === 'deprecated' || model.lifecycle === 'retired',
    missing,
  }
}
