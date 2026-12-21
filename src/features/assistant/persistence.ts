import type { Conversation, ConversationSummary, StoredImage } from './types'

/**
 * Conversations stay on this device, in IndexedDB (they hold screenshots, which are too large for
 * localStorage). Images are stored once, apart from the conversation, so saving after every answer stays
 * cheap. Where IndexedDB is missing (some private modes, the test environment) everything is kept in memory
 * for the session.
 */
const DATABASE = 'ui-live-dictionary-assistant'
const VERSION = 1

interface StoredConversation extends Omit<Conversation, 'images'> {
  imageIds: string[]
}

interface ImageRecord extends StoredImage {
  key: string
  conversation: string
}

export interface ConversationStore {
  summaries: () => Promise<ConversationSummary[]>
  load: (id: string) => Promise<Conversation | null>
  save: (conversation: Conversation) => Promise<void>
  remove: (id: string) => Promise<void>
  clear: () => Promise<void>
}

export function summaryOf(conversation: Conversation): ConversationSummary {
  const first = conversation.items.find((item) => item.kind === 'user')
  return { id: conversation.id, title: conversation.title, updated: conversation.updated, imageOnly: !!first && first.kind === 'user' && !first.text.trim() && first.images.length > 0 }
}

/**
 * Which of the incoming conversations are stored and which are left alone. A conversation is added when the device has
 * none with its id, or when the incoming one was updated later; `locked` ids (a turn is running in them) are never
 * replaced. Whole conversations only: nothing is merged inside one (history.ts).
 */
export function planMerge(existing: ReadonlyMap<string, number>, incoming: readonly Conversation[], locked: ReadonlySet<string> = new Set()): { add: Conversation[]; keep: Conversation[] } {
  const add: Conversation[] = []
  const keep: Conversation[] = []
  for (const conversation of incoming) {
    const have = existing.get(conversation.id)
    if (have === undefined || (conversation.updated > have && !locked.has(conversation.id))) add.push(conversation)
    else keep.push(conversation)
  }
  return { add, keep }
}

const done = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'))
  })

const finished = (transaction: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onabort = transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB transaction failed'))
  })

function indexedStore(): ConversationStore {
  let opening: Promise<IDBDatabase> | null = null
  const open = () =>
    (opening ??= new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DATABASE, VERSION)
      request.onupgradeneeded = () => {
        const database = request.result
        database.createObjectStore('conversations', { keyPath: 'id' })
        database.createObjectStore('summaries', { keyPath: 'id' })
        database.createObjectStore('images', { keyPath: 'key' }).createIndex('conversation', 'conversation')
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('IndexedDB could not be opened'))
      request.onblocked = () => reject(new Error('IndexedDB is blocked by another tab'))
    }))
  /** Image keys already written: an image never changes, so it is written once. */
  const written = new Set<string>()

  return {
    async summaries() {
      const database = await open()
      const all = await done(database.transaction('summaries').objectStore('summaries').getAll() as IDBRequest<ConversationSummary[]>)
      return all.sort((a, b) => b.updated - a.updated)
    },
    async load(id) {
      const database = await open()
      const transaction = database.transaction(['conversations', 'images'])
      const stored = (await done(transaction.objectStore('conversations').get(id))) as StoredConversation | undefined
      if (!stored) return null
      const records = (await done(transaction.objectStore('images').index('conversation').getAll(id))) as ImageRecord[]
      const images: Record<string, StoredImage> = {}
      for (const { key, conversation: _conversation, ...image } of records) {
        images[image.id] = image
        written.add(key)
      }
      const { imageIds: _imageIds, ...conversation } = stored
      return { ...conversation, images }
    },
    async save(conversation) {
      const database = await open()
      const transaction = database.transaction(['conversations', 'summaries', 'images'], 'readwrite')
      const { images, ...rest } = conversation
      transaction.objectStore('conversations').put({ ...rest, imageIds: Object.keys(images) } satisfies StoredConversation)
      transaction.objectStore('summaries').put(summaryOf(conversation))
      const added: string[] = []
      for (const image of Object.values(images)) {
        const key = `${conversation.id}:${image.id}`
        if (written.has(key)) continue
        transaction.objectStore('images').put({ ...image, key, conversation: conversation.id } satisfies ImageRecord)
        added.push(key)
      }
      await finished(transaction)
      for (const key of added) written.add(key)
    },
    async remove(id) {
      const database = await open()
      const transaction = database.transaction(['conversations', 'summaries', 'images'], 'readwrite')
      transaction.objectStore('conversations').delete(id)
      transaction.objectStore('summaries').delete(id)
      const keys = (await done(transaction.objectStore('images').index('conversation').getAllKeys(id))) as string[]
      for (const key of keys) {
        transaction.objectStore('images').delete(key)
        written.delete(key)
      }
      await finished(transaction)
    },
    async clear() {
      const database = await open()
      const transaction = database.transaction(['conversations', 'summaries', 'images'], 'readwrite')
      for (const name of ['conversations', 'summaries', 'images']) transaction.objectStore(name).clear()
      await finished(transaction)
      written.clear()
    },
  }
}

/** Conversations are never mutated in place (the store replaces them), so they can be kept by reference. */
export function memoryStore(): ConversationStore {
  const conversations = new Map<string, Conversation>()
  return {
    summaries: async () => [...conversations.values()].map(summaryOf).sort((a, b) => b.updated - a.updated),
    load: async (id) => conversations.get(id) ?? null,
    save: async (conversation) => void conversations.set(conversation.id, conversation),
    remove: async (id) => void conversations.delete(id),
    clear: async () => conversations.clear(),
  }
}

/**
 * The device's store. If IndexedDB fails while it is used, the session continues in memory, so a broken
 * database never stops the assistant; `persistent` tells the interface which one is active.
 *
 * `failed` says more: the device has a database, and it could not be used. What it holds is out of reach for
 * this session, so a list of "all conversations" is then a list of this session's only (a backup says so).
 * Where there is no database at all, nothing was ever stored and nothing is out of reach.
 */
export function createConversationStore(indexedDatabase: () => ConversationStore | null = () => (typeof indexedDB === 'undefined' ? null : indexedStore())): ConversationStore & { persistent: () => boolean; failed: () => boolean } {
  const memory = memoryStore()
  let indexed: ConversationStore | null = indexedDatabase()
  let failed = false
  const attempt = async <T>(run: (store: ConversationStore) => Promise<T>): Promise<T> => {
    if (indexed) {
      try {
        return await run(indexed)
      } catch (error) {
        console.warn('[assistant] Conversations cannot be saved on this device; keeping them for this session only.', error)
        indexed = null
        failed = true
      }
    }
    return run(memory)
  }
  return {
    summaries: () => attempt((store) => store.summaries()),
    load: (id) => attempt((store) => store.load(id)),
    save: (conversation) => attempt((store) => store.save(conversation)),
    remove: (id) => attempt((store) => store.remove(id)),
    clear: () => attempt((store) => store.clear()),
    persistent: () => indexed !== null,
    failed: () => failed,
  }
}
