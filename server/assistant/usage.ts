import { randomBytes } from 'node:crypto'
import { appendFile, chmod, mkdir, open, readFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { countUsage, isSameModel, parseUsageRecord, priceOf, type ApiUsage, type ChatRequest, type ErrorCode, type ModelInfo, type UsageRecord } from '../../src/features/assistant/protocol.ts'
import { tilde } from './credentials.ts'

/**
 * The usage ledger behind Assistant → Statistics: one line per request this server sent to the API, with the
 * numbers the API reported for it (tokens, web searches), the settings of the request (model, thinking depth),
 * how long it took and how it ended.
 *
 * It is kept by the server and not by the browser, because a browser keeps its data per address: the same
 * application opened on another port would otherwise count from zero. It never holds a message, an image or
 * the key, and it is a file outside the repository (in the user's configuration folder, next to the key file).
 */
export const USAGE_FILE = 'usage.jsonl'

export interface UsageLedger {
  /** Where the ledger is kept, for display: the file with the home folder shortened to ~. null: in memory only. */
  location: string | null
  append: (record: UsageRecord) => Promise<void>
  read: () => Promise<UsageRecord[]>
  clear: () => Promise<void>
}

/** The lines of a ledger file that are complete records. A line cut off by a crash, or edited by hand, is skipped. */
export function parseLedger(text: string): UsageRecord[] {
  const records: UsageRecord[] = []
  for (const line of text.split('\n')) {
    if (!line.trim()) continue
    let value: unknown
    try {
      value = JSON.parse(line)
    } catch {
      continue
    }
    const record = parseUsageRecord(value)
    if (record) records.push(record)
  }
  return records
}

/** Whether the file ends in the middle of a line: a write that a crash or a full disk cut off. A missing or empty file does not. */
async function endsMidLine(file: string): Promise<boolean> {
  let handle
  try {
    handle = await open(file, 'r')
  } catch {
    return false
  }
  try {
    const { size } = await handle.stat()
    if (size === 0) return false
    const { bytesRead, buffer } = await handle.read(Buffer.alloc(1), 0, 1, size - 1)
    return bytesRead === 1 && buffer[0] !== 0x0a
  } finally {
    await handle.close()
  }
}

/** One JSON line per request in `file`. The file and its folder are readable by the user only. */
export function fileLedger(file: string): UsageLedger {
  let secured = false
  /** The file is known to end with a complete line: this process wrote its last one. */
  let whole = false
  return {
    location: tilde(file),
    async append(record) {
      await mkdir(path.dirname(file), { recursive: true, mode: 0o700 })
      // A line that was cut off is closed first: glued to it, this record would be lost with it.
      const mend = !whole && (await endsMidLine(file)) ? '\n' : ''
      try {
        // One short line per call: appended in one piece, so two requests that end together cannot mix.
        await appendFile(file, `${mend}${JSON.stringify(record)}\n`, { mode: 0o600 })
        whole = true
      } catch (error) {
        whole = false
        throw error
      }
      if (!secured) {
        // The mode above only applies when the file is created.
        await chmod(file, 0o600)
        secured = true
      }
    },
    async read() {
      let text: string
      try {
        text = await readFile(file, 'utf8')
      } catch (error) {
        // No request yet. Anything else (no permission…) is a failure the statistics must show, not an empty ledger.
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return []
        throw error
      }
      return parseLedger(text)
    },
    async clear() {
      await rm(file, { force: true })
      secured = false
      whole = false
    },
  }
}

export function memoryLedger(): UsageLedger {
  let records: UsageRecord[] = []
  return {
    location: null,
    append: async (record) => void records.push(record),
    read: async () => [...records],
    clear: async () => void (records = []),
  }
}

/** Test mode keeps its ledgers in memory, one per name (a test names its own), and never more than this many. */
const MAX_MEMORY_LEDGERS = 200

export function memoryLedgers(): (name: string) => UsageLedger {
  const ledgers = new Map<string, UsageLedger>()
  return (name) => {
    let ledger = ledgers.get(name)
    if (!ledger) {
      if (ledgers.size >= MAX_MEMORY_LEDGERS) ledgers.delete(ledgers.keys().next().value!)
      ledgers.set(name, (ledger = memoryLedger()))
    }
    return ledger
  }
}

const isObject = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)

/** The usage counters of a `message_delta` event are totals of the whole answer: a later value replaces an earlier one. */
const COUNTERS = ['input_tokens', 'output_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens', 'server_tool_use', 'output_tokens_details', 'iterations'] as const

export interface UsageEnd {
  /** The browser closed the connection before the answer had ended. */
  stopped?: boolean
  /** The request failed, before or in the middle of the answer. */
  error?: ErrorCode
}

/**
 * Reads the numbers of one request off the events of its answer as they pass through, without keeping any of
 * its content: `message_start` carries the model and the input tokens, `message_delta` the final totals. `models` is
 * the list the request was checked against: its prices are the ones of the moment the request was made.
 */
export function usageTap(chat: ChatRequest, at: number, models: readonly ModelInfo[]) {
  let started = false
  let final = false
  let answeredBy: string = chat.model
  let usage: ApiUsage = {}
  let stop: string | null = null
  let category: string | null = null

  return {
    observe(event: unknown) {
      if (!isObject(event)) return
      if (event.type === 'message_start' && isObject(event.message)) {
        started = true
        if (typeof event.message.model === 'string' && event.message.model) answeredBy = event.message.model
        if (isObject(event.message.usage)) usage = { ...(event.message.usage as ApiUsage) }
      } else if (event.type === 'content_block_start' && isObject(event.content_block) && event.content_block.type === 'fallback') {
        // Another model took the answer over; the block names it.
        const to = event.content_block.to
        if (isObject(to) && typeof to.model === 'string' && to.model) answeredBy = to.model
      } else if (event.type === 'message_delta') {
        final = true
        if (isObject(event.usage)) {
          const totals = event.usage as Record<string, unknown>
          for (const key of COUNTERS) if (totals[key] != null) (usage as Record<string, unknown>)[key] = totals[key]
        }
        if (isObject(event.delta)) {
          if (typeof event.delta.stop_reason === 'string') stop = event.delta.stop_reason
          const details = event.delta.stop_details
          if (isObject(details) && typeof details.category === 'string') category = details.category
        }
      }
    },

    /** The record of the request, once it has ended. */
    record(end: UsageEnd = {}, now = Date.now()): UsageRecord {
      const declined = final && stop === 'refusal'
      const price = priceOf(answeredBy, models)
      const counts = countUsage(usage, price, declined ? { category } : undefined)
      // Without the final totals the output is not known: what the API said at the start is all there is.
      const partial = started ? !final : !!end.stopped
      const outcome = end.error ? 'failed' : declined ? 'declined' : final ? 'ok' : end.stopped ? 'stopped' : 'failed'
      return {
        v: 1,
        id: randomBytes(8).toString('hex'),
        at,
        ms: Math.max(0, now - at),
        model: chat.model,
        ...(isSameModel(chat.model, answeredBy) ? {} : { answeredBy }),
        effort: chat.effort,
        ...(chat.conversation ? { conversation: chat.conversation } : {}),
        input: counts.input,
        cacheRead: counts.cacheRead,
        cacheWrite: counts.cacheWrite,
        output: final ? counts.output : 0,
        ...(final && counts.thinking !== null ? { thinking: counts.thinking } : {}),
        searches: counts.searches,
        cost: final ? counts.cost : countUsage({ ...usage, output_tokens: 0, output_tokens_details: null }, price).cost,
        outcome,
        ...(final && stop ? { stop } : {}),
        ...(end.error ? { error: end.error } : !final && !end.stopped ? { error: 'interrupted' as const } : {}),
        ...(partial ? { partial: true as const } : {}),
      }
    },
  }
}

/** Records the mock may be given by a test at once. */
export const MAX_SEEDED_RECORDS = 5000

/** Test mode only: the records a test wants its ledger to hold. Anything that is not a complete record is refused. */
export function parseSeed(body: unknown): UsageRecord[] | null {
  const list = isObject(body) ? body.records : null
  if (!Array.isArray(list) || list.length > MAX_SEEDED_RECORDS) return null
  const records = list.map(parseUsageRecord)
  return records.every((record): record is UsageRecord => record !== null) ? records : null
}
