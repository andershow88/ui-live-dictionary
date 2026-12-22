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

/** How long one operation may keep the others waiting. A database that does not answer must not hold up everything. */
const PATIENCE = 10_000

/** When `work` is over, however it ended; or when it has taken too long. */
export const patiently = (work: Promise<unknown>): Promise<void> =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, PATIENCE)
    const over = () => {
      clearTimeout(timer)
      resolve()
    }
    work.then(over, over)
  })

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
  /** Opened once and kept. What closes it, or keeps it from opening, may pass: the next use opens it again. */
  const again = () => void (opening = null)
  const open = () =>
    (opening ??= new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(DATABASE, VERSION)
      request.onupgradeneeded = () => {
        const database = request.result
        database.createObjectStore('conversations', { keyPath: 'id' })
        database.createObjectStore('summaries', { keyPath: 'id' })
        database.createObjectStore('images', { keyPath: 'key' }).createIndex('conversation', 'conversation')
      }
      request.onsuccess = () => {
        const database = request.result
        database.onclose = again
        // Another window wants to delete the database or to change its form: this one must not stand in its way.
        database.onversionchange = () => {
          database.close()
          again()
        }
        resolve(database)
      }
      request.onerror = () => reject(request.error ?? new Error('IndexedDB could not be opened'))
      request.onblocked = () => reject(new Error('IndexedDB is blocked by another tab'))
    }).catch((error: unknown) => {
      again()
      throw error
    }))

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
      for (const { key: _key, conversation: _conversation, ...image } of records) images[image.id] = image
      const { imageIds: _imageIds, ...conversation } = stored
      return { ...conversation, images }
    },
    async save(conversation) {
      const database = await open()
      const transaction = database.transaction(['conversations', 'summaries', 'images'], 'readwrite')
      const { images, ...rest } = conversation
      transaction.objectStore('conversations').put({ ...rest, imageIds: Object.keys(images) } satisfies StoredConversation)
      transaction.objectStore('summaries').put(summaryOf(conversation))
      // An image never changes, so it is written once. What is there is asked of the database: another window may
      // have deleted the conversation in the meantime.
      const written = new Set((await done(transaction.objectStore('images').index('conversation').getAllKeys(conversation.id))) as string[])
      for (const image of Object.values(images)) {
        const key = `${conversation.id}:${image.id}`
        if (!written.has(key)) transaction.objectStore('images').put({ ...image, key, conversation: conversation.id } satisfies ImageRecord)
      }
      await finished(transaction)
    },
    async remove(id) {
      const database = await open()
      const transaction = database.transaction(['conversations', 'summaries', 'images'], 'readwrite')
      transaction.objectStore('conversations').delete(id)
      transaction.objectStore('summaries').delete(id)
      const keys = (await done(transaction.objectStore('images').index('conversation').getAllKeys(id))) as string[]
      for (const key of keys) transaction.objectStore('images').delete(key)
      await finished(transaction)
    },
    async clear() {
      const database = await open()
      const transaction = database.transaction(['conversations', 'summaries', 'images'], 'readwrite')
      for (const name of ['conversations', 'summaries', 'images']) transaction.objectStore(name).clear()
      await finished(transaction)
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
 * The device's store. What the database does not take (it is full, or cannot be opened) is kept for this session,
 * conversation by conversation, so that a failure never stops the assistant and never costs more than it has to:
 * everything else is still read from the database and written to it, and the next save of a kept conversation tries
 * the database again.
 *
 * `persistent` tells the interface whether everything is stored on the device. `failed` says that the database could
 * not be read when it was last asked: a list of "all conversations" is then a list of this session's only (a backup
 * says so). Where there is no database at all, nothing was ever stored and nothing is out of reach.
 */
export function createConversationStore(indexedDatabase: () => ConversationStore | null = () => (typeof indexedDB === 'undefined' ? null : indexedStore())): ConversationStore & { persistent: () => boolean; failed: () => boolean } {
  const device = indexedDatabase()
  const kept = memoryStore()
  /** Conversations whose newest version is only in `kept`. */
  const ids = new Set<string>()
  /** Conversations the database is known to hold, in whatever version. */
  const stored = new Set<string>()
  let unread = false
  let warned = false
  const complain = (error: unknown) => {
    if (!warned) console.warn('[assistant] Conversations cannot be stored on this device right now; they are kept for this session.', error)
    warned = true
  }
  const read = async <T>(run: (store: ConversationStore) => Promise<T>): Promise<T | null> => {
    if (!device) return null
    try {
      const result = await run(device)
      unread = false
      return result
    } catch (error) {
      complain(error)
      unread = true
      return null
    }
  }
  /**
   * One after the other, in the order they were asked for: the version that was saved last is the one that stays
   * (also when an earlier save fails late), and whoever reads finds what was written before.
   */
  let last: Promise<unknown> = Promise.resolve()
  const inTurn = <T>(run: () => Promise<T>): Promise<T> => {
    const result = last.then(run)
    last = patiently(result)
    return result
  }
  /** Lets go of what this session keeps of a conversation. */
  const drop = async (id: string) => {
    ids.delete(id)
    await kept.remove(id)
  }
  return {
    summaries: () =>
      inTurn(async () => {
        const found = await read((store) => store.summaries())
        if (found) {
          stored.clear()
          for (const summary of found) stored.add(summary.id)
        }
        return [...(await kept.summaries()), ...(found ?? []).filter((summary) => !ids.has(summary.id))].sort((a, b) => b.updated - a.updated)
      }),
    load: (id) =>
      inTurn(async () => {
        if (ids.has(id)) return kept.load(id)
        const found = await read((store) => store.load(id))
        if (found) stored.add(id)
        return found
      }),
    save: (conversation) =>
      inTurn(async () => {
        if (device) {
          try {
            await device.save(conversation)
            stored.add(conversation.id)
            await drop(conversation.id)
            return
          } catch (error) {
            complain(error)
          }
        }
        ids.add(conversation.id)
        await kept.save(conversation)
      }),
    // A conversation that is still stored has not been deleted: whoever asked for it hears so. One the database never
    // took exists in this session only, and goes whatever the database says.
    remove: (id) =>
      inTurn(async () => {
        try {
          await device?.remove(id)
        } catch (error) {
          if (stored.has(id) || !ids.has(id)) throw error
        }
        stored.delete(id)
        await drop(id)
      }),
    clear: () =>
      inTurn(async () => {
        try {
          await device?.clear()
          stored.clear()
        } catch (error) {
          for (const id of [...ids]) if (!stored.has(id)) await drop(id)
          throw error
        }
        ids.clear()
        await kept.clear()
      }),
    persistent: () => device !== null && ids.size === 0 && !unread,
    failed: () => unread,
  }
}
