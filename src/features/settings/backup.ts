import { LANGUAGE_IDS } from '@/i18n/language'
import { changeLanguage, translate } from '@/i18n'
import { getPattern } from '@/registry/patterns'
import { isOwnKey, isRecord, isTime, isWebAddress } from '@/lib/storage'
import { useAssistant } from '@/features/assistant/store'
import { sanitize as sanitizePreferences, useAssistantPreferences, type AssistantPreferences } from '@/features/assistant/preferences'
import { CONVERSATION_ID_PATTERN, LIMITS } from '@/features/assistant/protocol'
import type { AssistantState, Conversation, Item, Part, StoredImage } from '@/features/assistant/types'
import { sanitizeLibrary, useLibrary } from '@/stores/library'
import type { LibraryData } from '@/stores/library'
import { sanitizeSettings, useSettings, type SettingsState } from '@/stores/settings'

/**
 * The complete backup: what Settings → Data writes and reads back.
 *
 * Version 1 holds library data only (`data`). Version 2 adds the optional parts `settings`, `assistant.preferences` and
 * `assistant.conversations`. A file of a newer version is refused. The API key is not part of it (the browser never
 * has one) and neither are the usage statistics (the local server keeps them outside the browser).
 */
export const KIND_PREFIX = 'ui-live-dictionary/'
export const BACKUP_VERSION = 2

export type ExportKind = 'favorites' | 'collections' | 'notes' | 'backup'

/**
 * The one limit of a file: 300 MiB, because the whole file is read into memory in one piece. It is well above what one
 * conversation can grow to (`LIMITS.bodyBytes`), so a single one always fits.
 *
 * Nothing else is counted. The application keeps as many conversations as somebody has, and a conversation keeps
 * every message and every picture it was given, also those of a request the endpoints refused as too long or too
 * large. So the import counts neither conversations nor messages nor pictures: a backup this application wrote is
 * one it reads. The exception is a file larger than this limit, and the export says so when it writes one
 * (`importRefusal`).
 */
export const BACKUP_LIMITS = { fileBytes: 300 * 1024 * 1024 } as const

const tooLarge = () => translate('The file is larger than {size} MB.', { size: BACKUP_LIMITS.fileBytes / 1024 / 1024 })

/* ——— Writing ——— */

export interface BackupSources {
  library: LibraryData
  settings: SettingsState
  preferences: AssistantPreferences
  conversations: readonly Conversation[]
}

/** The object that is written to the file. Only these fields are read from the stores: nothing else can leak into it. */
export function buildBackup({ library, settings, preferences, conversations }: BackupSources, exportedAt = new Date().toISOString()) {
  const { favorites, collections, notes, statuses, learning, presets, savedFilters, noticeOverrides } = library
  return {
    kind: `${KIND_PREFIX}backup`,
    version: BACKUP_VERSION,
    exportedAt,
    data: { favorites, collections, notes, statuses, learning, presets, savedFilters, noticeOverrides },
    settings: sanitizeSettings(settings),
    assistant: { preferences: sanitizePreferences(preferences), conversations },
  }
}

/**
 * The backup of this device. `incomplete`: the conversations that are stored on the device could not be read, so
 * the backup holds only those of this session. Whoever writes the file tells the person.
 */
export async function collectBackup() {
  const { conversations, incomplete } = await useAssistant.getState().exportConversations()
  const backup = buildBackup({ library: useLibrary.getState(), settings: useSettings.getState(), preferences: useAssistantPreferences.getState(), conversations })
  return { backup, incomplete }
}

/* ——— Reading ——— */

export function readBackupFile(file: File): Promise<unknown> {
  return new Promise((resolve, reject) => {
    if (file.size > BACKUP_LIMITS.fileBytes) {
      reject(new Error(tooLarge()))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error(translate('The file could not be read.')))
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)))
      } catch {
        reject(new Error(translate('The file is not valid JSON.')))
      }
    }
    reader.readAsText(file)
  })
}

/** What an import brings, counted; worded where it is shown, in the language of that moment. */
export interface SummaryItem {
  what: 'favorite' | 'collection' | 'note' | 'preset' | 'settings' | 'preferences' | 'conversation' | 'image'
  count: number
}

export interface PendingImport {
  data: Partial<LibraryData>
  /** Replaces the application settings; null: the file has none. */
  settings: SettingsState | null
  /** Replaces the assistant's preferences; null: the file has none. */
  preferences: AssistantPreferences | null
  conversations: Conversation[]
  summary: SummaryItem[]
  skipped: number
}

export interface ImportResult {
  added: number
  kept: number
  /** false: the device could not store the conversations. They are there for this session only. */
  stored: boolean
  /** Notes that were left out: with the one that is there already the text would be longer than a note can be. */
  notesTooLong: number
}

const knownSlug = (slug: string) => !!getPattern(slug)

/** A conversation of the file that does not have the shape of `types.ts`; `path` says where. */
class InvalidConversation extends Error {}
const fail = (path: string): never => {
  throw new InvalidConversation(path)
}
const text = (value: unknown, path: string): string => (typeof value === 'string' ? value : fail(path))
const nullableText = (value: unknown, path: string): string | null => (value === null ? null : text(value, path))
const optionalText = (value: unknown, path: string): string | undefined => (value === undefined ? undefined : text(value, path))
const count = (value: unknown, path: string): number => (typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fail(path))
/** A moment in time: a number a date can hold. Any other number breaks the page that shows it as a date. */
const time = (value: unknown, path: string): number => (isTime(value) ? value : fail(path))
/** A name that is a key of a record in the application: never one that every object has already (`constructor`, `__proto__`). */
const key = (value: unknown, path: string): string => {
  const name = text(value, path)
  return name && isOwnKey(name) ? name : fail(path)
}
const flag = (value: unknown, path: string): boolean => (typeof value === 'boolean' ? value : fail(path))
const record = (value: unknown, path: string): Record<string, unknown> => (isRecord(value) ? value : fail(path))
const list = (value: unknown, path: string, max = Infinity): unknown[] => (Array.isArray(value) && value.length <= max ? value : fail(path))
const texts = (value: unknown, path: string): string[] => list(value, path).map((entry, i) => text(entry, `${path}[${i}]`))
const oneOf = <T extends string>(value: unknown, allowed: readonly T[], path: string): T => (typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fail(path))

const MEDIA_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const
const ASSISTANT_STATES: readonly AssistantState[] = ['streaming', 'done', 'stopped', 'failed', 'declined', 'truncated', 'exhausted']

/** The size of the picture itself (what the API receives), not of its base64 text. */
function decodedBytes(data: string): number {
  const padding = data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0
  return (data.length / 4) * 3 - padding
}

function parseImage(value: unknown, name: string, path: string): StoredImage {
  const image = record(value, path)
  const id = key(image.id, `${path}.id`)
  if (id !== name) fail(`${path}.id`)
  const data = text(image.data, `${path}.data`)
  if (!data || data.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(data)) fail(`${path}.data`)
  if (decodedBytes(data) > LIMITS.imageBytes) fail(`${path}.data`)
  return {
    id,
    mediaType: oneOf(image.mediaType, MEDIA_TYPES, `${path}.mediaType`),
    data,
    name: text(image.name, `${path}.name`),
    width: count(image.width, `${path}.width`),
    height: count(image.height, `${path}.height`),
  }
}

/** A source is shown as a link: a file brings addresses of the web and nothing else that a link could start. */
const webAddress = (value: unknown, path: string): string => (isWebAddress(value) ? value : fail(path))

function parseSources(value: unknown, path: string) {
  return list(value, path).map((entry, i) => {
    const source = record(entry, `${path}[${i}]`)
    return { url: webAddress(source.url, `${path}[${i}].url`), title: text(source.title, `${path}[${i}].title`) }
  })
}

function checkActivity(value: unknown, path: string) {
  const a = record(value, path)
  switch (text(a.tool, `${path}.tool`)) {
    case 'search_library':
      texts(a.queries, `${path}.queries`)
      count(a.found, `${path}.found`)
      break
    case 'get_pattern':
      text(a.slug, `${path}.slug`)
      nullableText(a.name, `${path}.name`)
      break
    case 'show_patterns':
      count(a.shown, `${path}.shown`)
      texts(a.unknown, `${path}.unknown`)
      break
    case 'propose_pattern':
      text(a.name, `${path}.name`)
      oneOf(a.outcome, ['shown', 'duplicate', 'invalid'], `${path}.outcome`)
      break
    case 'deliver_prompt':
      text(a.title, `${path}.title`)
      break
    case 'web_search':
      text(a.query, `${path}.query`)
      parseSources(a.sources, `${path}.sources`)
      flag(a.failed, `${path}.failed`)
      break
    case 'other':
      text(a.name, `${path}.name`)
      optionalText(a.preview, `${path}.preview`)
      break
    default:
      fail(`${path}.tool`)
  }
}

function checkProposal(part: Record<string, unknown>, path: string) {
  const p = record(part.proposal, `${path}.proposal`)
  for (const field of ['name', 'slug', 'category', 'summary', 'description', 'difference']) text(p[field], `${path}.proposal.${field}`)
  oneOf(p.nameStatus, ['established', 'descriptive'], `${path}.proposal.nameStatus`)
  for (const field of ['behaviour', 'useCases', 'aliases', 'closest']) texts(p[field], `${path}.proposal.${field}`)
  const check = record(part.check, `${path}.check`)
  if (check.exact !== null) {
    const exact = record(check.exact, `${path}.check.exact`)
    oneOf(exact.kind, ['pattern', 'request'], `${path}.check.exact.kind`)
    text(exact.slug, `${path}.check.exact.slug`)
    text(exact.name, `${path}.check.exact.name`)
    oneOf(exact.reason, ['slug', 'name', 'alias'], `${path}.check.exact.reason`)
  }
  texts(check.similar, `${path}.check.similar`)
  list(check.requested, `${path}.check.requested`).forEach((entry, i) => {
    const requested = record(entry, `${path}.check.requested[${i}]`)
    text(requested.slug, `${path}.check.requested[${i}].slug`)
    text(requested.name, `${path}.check.requested[${i}].name`)
  })
  oneOf(part.state, ['open', 'saved', 'dismissed', 'duplicate'], `${path}.state`)
  optionalText(part.conflict, `${path}.conflict`)
}

function checkPart(value: unknown, path: string): Part {
  const part = record(value, path)
  switch (text(part.type, `${path}.type`)) {
    case 'text':
      text(part.text, `${path}.text`)
      parseSources(part.sources, `${path}.sources`)
      break
    case 'thinking':
      text(part.text, `${path}.text`)
      break
    case 'activity':
      text(part.id, `${path}.id`)
      oneOf(part.state, ['running', 'done', 'failed'], `${path}.state`)
      checkActivity(part.activity, `${path}.activity`)
      break
    case 'patterns':
      text(part.id, `${path}.id`)
      texts(part.slugs, `${path}.slugs`)
      break
    case 'proposal':
      text(part.id, `${path}.id`)
      checkProposal(part, path)
      break
    case 'prompt':
      text(part.id, `${path}.id`)
      text(part.title, `${path}.title`)
      oneOf(part.language, LANGUAGE_IDS, `${path}.language`)
      text(part.prompt, `${path}.prompt`)
      texts(part.patterns, `${path}.patterns`)
      break
    case 'fallback':
      text(part.from, `${path}.from`)
      text(part.to, `${path}.to`)
      break
    default:
      fail(`${path}.type`)
  }
  return part as unknown as Part
}

function checkItem(value: unknown, path: string, images: Record<string, StoredImage>): Item {
  const item = record(value, path)
  text(item.id, `${path}.id`)
  time(item.at, `${path}.at`)
  if (item.kind === 'user') {
    text(item.text, `${path}.text`)
    // An image the conversation holds itself: not a name that every object answers to.
    for (const id of texts(item.images, `${path}.images`)) if (!Object.hasOwn(images, id)) fail(`${path}.images`)
    return item as unknown as Item
  }
  if (item.kind !== 'assistant') return fail(`${path}.kind`)
  text(item.model, `${path}.model`)
  oneOf(item.state, ASSISTANT_STATES, `${path}.state`)
  const parts = list(item.parts, `${path}.parts`).map((part, i) => checkPart(part, `${path}.parts[${i}]`))
  const kept = count(item.kept, `${path}.kept`)
  if (kept > parts.length) fail(`${path}.kept`)
  if (item.usage !== null) {
    const usage = record(item.usage, `${path}.usage`)
    for (const field of ['input', 'output', 'cacheRead', 'cacheWrite', 'searches', 'requests']) count(usage[field], `${path}.usage.${field}`)
    if (usage.cost !== null) count(usage.cost, `${path}.usage.cost`)
  }
  if (item.error !== undefined) {
    const error = record(item.error, `${path}.error`)
    text(error.code, `${path}.error.code`)
    text(error.message, `${path}.error.message`)
    optionalText(error.requestId, `${path}.error.requestId`)
  }
  if (item.category !== undefined) nullableText(item.category, `${path}.category`)
  return item as unknown as Item
}

/**
 * A conversation of the file, checked against `types.ts`. Throws `InvalidConversation` with the path of the first
 * fault. What one request may hold (so many messages, so many bytes of pictures) is not asked here: a conversation
 * can have grown past it, and then the endpoints refuse the next request, not the application the conversation.
 * What the application itself never stores is refused: a picture that is too large or of another kind, a link
 * that does not lead to the web, a time that is none.
 */
function parseConversation(value: unknown): Conversation {
  const c = record(value, '')
  // The id is a key of the conversations the application has loaded.
  const id = key(c.id, 'id')
  if (!CONVERSATION_ID_PATTERN.test(id)) fail('id')
  const imageRecords = record(c.images, 'images')
  const images: Record<string, StoredImage> = {}
  for (const name of Object.keys(imageRecords)) {
    const image = parseImage(imageRecords[name], name, `images.${name}`)
    images[image.id] = image
  }
  const system = nullableText(c.system, 'system')
  if (system !== null && system.length > LIMITS.systemChars) fail('system')
  // What the tools are is decided where a request is sent (the endpoints check every one of them). Here only
  // their form is: a list of definitions with a name.
  const tools =
    c.tools === null
      ? null
      : list(c.tools, 'tools', LIMITS.tools).map((entry, i) => {
          const tool = record(entry, `tools[${i}]`)
          if (!text(tool.name, `tools[${i}].name`)) fail(`tools[${i}].name`)
          return tool
        })
  const messages = list(c.messages, 'messages').map((entry, i) => {
    const message = record(entry, `messages[${i}]`)
    oneOf(message.role, ['user', 'assistant', 'system'], `messages[${i}].role`)
    for (const [j, block] of list(message.content, `messages[${i}].content`).entries()) text(record(block, `messages[${i}].content[${j}]`).type, `messages[${i}].content[${j}].type`)
    return message as unknown as Conversation['messages'][number]
  })
  const items = list(c.items, 'items').map((item, i) => checkItem(item, `items[${i}]`, images))
  const statedAnswer = c.statedAnswer === undefined ? undefined : c.statedAnswer === null ? null : oneOf(c.statedAnswer, ['auto', ...LANGUAGE_IDS], 'statedAnswer')
  return {
    id,
    title: text(c.title, 'title'),
    created: time(c.created, 'created'),
    updated: time(c.updated, 'updated'),
    system,
    tools,
    messages,
    items,
    images,
    notes: texts(c.notes, 'notes'),
    statedLanguage: c.statedLanguage === null ? null : oneOf(c.statedLanguage, LANGUAGE_IDS, 'statedLanguage'),
    ...(statedAnswer === undefined ? {} : { statedAnswer }),
  }
}

/** All conversations of a file, or an error that names the first one that is wrong. Nothing is stored here. */
export function parseConversations(value: unknown): Conversation[] {
  if (!Array.isArray(value)) throw new Error(translate('The conversations in the file are not a list.'))
  const seen = new Set<string>()
  return value.map((entry, i) => {
    try {
      const conversation = parseConversation(entry)
      if (seen.has(conversation.id)) fail('id')
      seen.add(conversation.id)
      return conversation
    } catch (error) {
      if (!(error instanceof InvalidConversation)) throw error
      throw new Error(translate('Conversation {number} in the file is not valid ({field}).', { number: i + 1, field: error.message || '–' }))
    }
  })
}

/** Everything is checked here, before anything on the device is touched. */
export function prepareImport(raw: unknown, expected: ExportKind): PendingImport {
  if (!isRecord(raw)) throw new Error(translate('The file is not a UI Live Dictionary export.'))
  const kind = typeof raw.kind === 'string' ? raw.kind.replace(KIND_PREFIX, '') : null
  if (kind !== expected && kind !== 'backup') {
    throw new Error(kind ? translate('This file contains “{kind}”, not “{expected}”.', { kind, expected }) : translate('The file does not identify its contents (missing “kind”).'))
  }
  if (raw.version !== undefined) {
    if (typeof raw.version !== 'number' || !Number.isInteger(raw.version) || raw.version < 1) throw new Error(translate('The file does not name a valid version.'))
    if (raw.version > BACKUP_VERSION) throw new Error(translate('This file comes from a newer version of UI Live Dictionary (file version {version}). Update the application and try again.', { version: raw.version }))
  }
  const clean = sanitizeLibrary(raw.data ?? raw)
  let skipped = 0
  const data: Partial<LibraryData> = {}
  const summary: SummaryItem[] = []
  if (expected === 'favorites' || expected === 'backup') {
    const favorites: Record<string, number> = {}
    for (const [slug, at] of Object.entries(clean.favorites)) {
      if (knownSlug(slug)) favorites[slug] = at
      else skipped++
    }
    data.favorites = favorites
    summary.push({ what: 'favorite', count: Object.keys(favorites).length })
  }
  if (expected === 'collections' || expected === 'backup') {
    data.collections = clean.collections.map((c) => {
      const slugs = c.slugs.filter(knownSlug)
      skipped += c.slugs.length - slugs.length
      return { ...c, slugs }
    })
    summary.push({ what: 'collection', count: data.collections.length })
  }
  if (expected === 'notes' || expected === 'backup') {
    const notes: LibraryData['notes'] = {}
    for (const [slug, note] of Object.entries(clean.notes)) {
      if (knownSlug(slug)) notes[slug] = note
      else skipped++
    }
    data.notes = notes
    summary.push({ what: 'note', count: Object.keys(notes).length })
  }
  let settings: SettingsState | null = null
  let preferences: AssistantPreferences | null = null
  let conversations: Conversation[] = []
  if (expected === 'backup') {
    data.presets = Object.fromEntries(Object.entries(clean.presets).filter(([slug]) => knownSlug(slug)))
    data.statuses = Object.fromEntries(Object.entries(clean.statuses).filter(([slug]) => knownSlug(slug)))
    data.learning = Object.fromEntries(Object.entries(clean.learning).filter(([slug]) => knownSlug(slug)))
    data.savedFilters = clean.savedFilters
    data.noticeOverrides = Object.fromEntries(Object.entries(clean.noticeOverrides).filter(([slug]) => knownSlug(slug)))
    summary.push({ what: 'preset', count: Object.values(data.presets).reduce((n, entries) => n + entries.length, 0) })
    // The parts of version 2 are optional; a part that is there must be what it should be.
    if (raw.settings !== undefined) {
      if (!isRecord(raw.settings)) throw new Error(translate('The settings in the file are not valid.'))
      settings = sanitizeSettings(raw.settings)
      summary.push({ what: 'settings', count: 1 })
    }
    if (raw.assistant !== undefined) {
      if (!isRecord(raw.assistant)) throw new Error(translate('The assistant data in the file is not valid.'))
      if (raw.assistant.preferences !== undefined) {
        if (!isRecord(raw.assistant.preferences)) throw new Error(translate('The assistant’s preferences in the file are not valid.'))
        preferences = sanitizePreferences(raw.assistant.preferences)
        summary.push({ what: 'preferences', count: 1 })
      }
      if (raw.assistant.conversations !== undefined) {
        conversations = parseConversations(raw.assistant.conversations)
        summary.push({ what: 'conversation', count: conversations.length }, { what: 'image', count: conversations.reduce((n, c) => n + Object.keys(c.images).length, 0) })
      }
    }
  }
  if (summary.every((item) => item.count === 0)) throw new Error(translate('The file is valid but contains no data to import.'))
  return { data, settings, preferences, conversations, summary, skipped }
}

/**
 * Why this application would not import the backup it is writing, or null. A backup that cannot be read again
 * is none, and the time to learn that is while the data is still on the device: so the export asks the import.
 * `bytes` is the size of the file; `tooLarge` says that the size is the reason.
 */
export function importRefusal(backup: unknown, bytes: number): { message: string; tooLarge: boolean } | null {
  if (bytes > BACKUP_LIMITS.fileBytes) return { message: tooLarge(), tooLarge: true }
  try {
    prepareImport(backup, 'backup')
    return null
  } catch (error) {
    return { message: error instanceof Error ? error.message : String(error), tooLarge: false }
  }
}

/* ——— Applying ——— */

/**
 * Library data is merged, settings and assistant preferences are replaced, conversations are added whole (the newer
 * one wins when an id exists). `pending` has been validated by `prepareImport`.
 *
 * The conversations come first: storing them is the one step that works with the device and takes time. Should
 * it fail, nothing else has been changed yet, and importing the file again finishes what was begun (a conversation
 * that is there already is kept).
 */
export async function applyImport(pending: PendingImport): Promise<ImportResult> {
  const conversations = pending.conversations.length ? await useAssistant.getState().importConversations(pending.conversations) : { added: 0, kept: 0, stored: true }
  const result: ImportResult = { ...conversations, notesTooLong: useLibrary.getState().mergeImport(pending.data) }
  if (pending.preferences) useAssistantPreferences.getState().set(pending.preferences)
  if (pending.settings) {
    const { language, ...rest } = pending.settings
    useSettings.getState().update(rest)
    // The language's texts are loaded before the setting changes (see the settings store). A language that cannot
    // be loaded is not switched to: the rest of the import stands.
    if (language !== useSettings.getState().language) await changeLanguage(language)
  }
  return result
}
