// @vitest-environment node
import { chmod, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { MODELS, type ChatRequest, type UsageRecord } from '../../src/features/assistant/protocol.ts'
import { fileLedger, memoryLedgers, parseLedger, parseSeed, usageTap } from './usage.ts'

const chat = (extra: Partial<ChatRequest> = {}): ChatRequest => ({ model: 'claude-fable-5-2', effort: 'high', showThinking: true, fallback: true, system: 'Instructions.', tools: [], messages: [], ...extra })
const start = (usage: Record<string, unknown>, model = 'claude-fable-5-2') => ({ type: 'message_start', message: { id: 'msg_1', model, usage } })
const delta = (usage: Record<string, unknown>, stop = 'end_turn', details?: Record<string, unknown>) => ({ type: 'message_delta', delta: { stop_reason: stop, ...(details ? { stop_details: details } : {}) }, usage })

describe('usageTap', () => {
  it('takes the input from the start of the answer and the totals from its end', () => {
    const tap = usageTap(chat({ conversation: 'chat-1' }), 1000, MODELS)
    tap.observe(start({ input_tokens: 900, output_tokens: 1, cache_creation_input_tokens: 200, cache_read_input_tokens: 5000 }))
    tap.observe({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: 'This text is never kept.' } })
    tap.observe(delta({ output_tokens: 320, output_tokens_details: { thinking_tokens: 120 } }))
    const record = tap.record({}, 5200)
    expect(record).toEqual({ v: 1, id: record.id, at: 1000, ms: 4200, model: 'claude-fable-5-2', effort: 'high', conversation: 'chat-1', input: 900, cacheRead: 5000, cacheWrite: 200, output: 320, thinking: 120, searches: 0, cost: (900 * 8 + 320 * 40 + 5000 * 0.2 + 200 * 10) / 1_000_000, outcome: 'ok', stop: 'end_turn' })
    expect(JSON.stringify(record)).not.toContain('never kept')
  })

  it('lets a later total replace an earlier one: a web search makes the model read more than it was sent', () => {
    const tap = usageTap(chat(), 0, MODELS)
    tap.observe(start({ input_tokens: 400, output_tokens: 1, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 }))
    tap.observe(delta({ input_tokens: 10_682, cache_creation_input_tokens: 0, cache_read_input_tokens: 0, output_tokens: 510, server_tool_use: { web_search_requests: 2, web_fetch_requests: 0 } }))
    expect(tap.record({}, 10)).toMatchObject({ input: 10_682, output: 510, searches: 2, cost: (10_682 * 8 + 510 * 40) / 1_000_000 + 0.02 })
  })

  it('gives each request an id of its own', () => {
    const ids = new Set(Array.from({ length: 200 }, () => usageTap(chat(), 0, MODELS).record({}, 1).id))
    expect(ids.size).toBe(200)
  })

  it('names the model that took the answer over and estimates no cost for it', () => {
    const tap = usageTap(chat(), 0, MODELS)
    tap.observe(start({ input_tokens: 500, output_tokens: 0 }))
    tap.observe({ type: 'content_block_start', index: 0, content_block: { type: 'fallback', from: { model: 'claude-fable-5-2' }, to: { model: 'claude-opus-4-8' } } })
    tap.observe(delta({ output_tokens: 90, iterations: [{ type: 'message' }, { type: 'fallback_message' }] }))
    expect(tap.record({}, 1)).toMatchObject({ model: 'claude-fable-5-2', answeredBy: 'claude-opus-4-8', input: 500, output: 90, cost: null, outcome: 'ok' })
  })

  it('estimates no cost for a model without a list price', () => {
    const tap = usageTap(chat({ model: 'claude-haiku-5-5' }), 0, MODELS)
    tap.observe(start({ input_tokens: 500, output_tokens: 0 }, 'claude-haiku-5-5'))
    tap.observe(delta({ output_tokens: 90 }))
    const record = tap.record({}, 1)
    expect(record).toMatchObject({ model: 'claude-haiku-5-5', cost: null, outcome: 'ok' })
    expect(record).not.toHaveProperty('answeredBy')
  })

  describe('a declined request', () => {
    const declined = (category: string | null, output = 0) => {
      const tap = usageTap(chat(), 0, MODELS)
      tap.observe(start({ input_tokens: 1000, output_tokens: 0 }))
      tap.observe(delta({ output_tokens: output }, 'refusal', { type: 'refusal', category }))
      return tap.record({}, 1)
    }

    it('costs nothing when it was declined before any output, in most categories', () => {
      for (const category of ['cyber', 'general_harms', 'cryptanalysis', null]) expect(declined(category), String(category)).toMatchObject({ outcome: 'declined', stop: 'refusal', input: 1000, cost: 0 })
    })

    it('is billed like any request in the categories that are billed, and once output had started', () => {
      for (const category of ['bio', 'frontier_llm', 'reasoning_extraction']) expect(declined(category).cost, category).toBeCloseTo(0.008, 12)
      expect(declined('cyber', 50).cost).toBeCloseTo((1000 * 8 + 50 * 40) / 1_000_000, 12)
    })
  })

  describe('a request that did not end on its own', () => {
    it('stopped by the user: the input is known, the output is not', () => {
      const tap = usageTap(chat(), 0, MODELS)
      tap.observe(start({ input_tokens: 1000, output_tokens: 3, cache_read_input_tokens: 2000 }))
      const record = tap.record({ stopped: true }, 700)
      expect(record).toMatchObject({ outcome: 'stopped', partial: true, input: 1000, cacheRead: 2000, output: 0, cost: (1000 * 8 + 2000 * 0.2) / 1_000_000, ms: 700 })
      expect(record).not.toHaveProperty('stop')
      expect(record).not.toHaveProperty('error')
    })

    it('stopped before the answer started: nothing is known', () => {
      expect(usageTap(chat(), 0, MODELS).record({ stopped: true }, 5)).toMatchObject({ outcome: 'stopped', partial: true, input: 0, output: 0, cost: 0 })
    })

    it('stopped after the totals had arrived: the request is complete', () => {
      const tap = usageTap(chat(), 0, MODELS)
      tap.observe(start({ input_tokens: 100, output_tokens: 1 }))
      tap.observe(delta({ output_tokens: 20 }))
      const record = tap.record({ stopped: true }, 5)
      expect(record).toMatchObject({ outcome: 'ok', output: 20 })
      expect(record).not.toHaveProperty('partial')
    })

    it('failed before the answer: nothing was used', () => {
      const record = usageTap(chat(), 0, MODELS).record({ error: 'overloaded' }, 5)
      expect(record).toMatchObject({ outcome: 'failed', error: 'overloaded', input: 0, output: 0, cost: 0 })
      expect(record).not.toHaveProperty('partial')
    })

    it('failed in the middle of the answer: the input is known, the output is not', () => {
      const tap = usageTap(chat(), 0, MODELS)
      tap.observe(start({ input_tokens: 1000, output_tokens: 1 }))
      expect(tap.record({ error: 'network' }, 5)).toMatchObject({ outcome: 'failed', error: 'network', partial: true, input: 1000, output: 0, cost: 0.008 })
    })

    it('ended without its totals and without a reason: counted as broken off', () => {
      const tap = usageTap(chat(), 0, MODELS)
      tap.observe(start({ input_tokens: 1000, output_tokens: 1 }))
      expect(tap.record({}, 5)).toMatchObject({ outcome: 'failed', error: 'interrupted', partial: true })
    })
  })

  it('ignores events that are not what it expects', () => {
    const tap = usageTap(chat(), 0, MODELS)
    for (const event of [null, 'text', 42, [], {}, { type: 'message_start' }, { type: 'message_start', message: 'x' }, { type: 'content_block_start', content_block: { type: 'fallback' } }, { type: 'ping' }]) tap.observe(event)
    tap.observe(start({ input_tokens: 'many', output_tokens: -5, cache_read_input_tokens: Number.NaN }))
    tap.observe({ type: 'message_delta' })
    expect(tap.record({}, 5)).toMatchObject({ input: 0, output: 0, cacheRead: 0, cost: 0, outcome: 'ok' })
  })
})

describe('the ledger file', () => {
  let folder: string
  const record = (id: string, extra: Partial<UsageRecord> = {}): UsageRecord => ({ v: 1, id, at: 1_797_000_000_000, ms: 10, model: 'claude-fable-5-2', effort: 'high', input: 1, cacheRead: 0, cacheWrite: 0, output: 1, searches: 0, cost: 0.000048, outcome: 'ok', ...extra })

  beforeAll(async () => {
    folder = await mkdtemp(path.join(os.tmpdir(), 'uld-usage-'))
  })
  afterAll(async () => {
    await rm(folder, { recursive: true, force: true })
  })

  it('creates its folder, keeps the order of the requests and survives requests that end together', async () => {
    const file = path.join(folder, 'nested', 'config', 'usage.jsonl')
    const ledger = fileLedger(file)
    expect(await ledger.read()).toEqual([])
    await ledger.append(record('a'))
    await Promise.all(Array.from({ length: 40 }, (_, index) => ledger.append(record(`p${index}`))))
    await ledger.append(record('z'))
    const read = await ledger.read()
    expect(read).toHaveLength(42)
    expect(read[0].id).toBe('a')
    expect(read.at(-1)!.id).toBe('z')
    expect(new Set(read.map((entry) => entry.id)).size).toBe(42)
    // One line per request, each of them whole.
    const lines = (await readFile(file, 'utf8')).trimEnd().split('\n')
    expect(lines).toHaveLength(42)
    for (const line of lines) expect(() => JSON.parse(line) as unknown).not.toThrow()
  })

  it('is read again by a second ledger on the same file, as after a restart of the server', async () => {
    const file = path.join(folder, 'restart.jsonl')
    await fileLedger(file).append(record('before'))
    const later = fileLedger(file)
    await later.append(record('after'))
    expect((await later.read()).map((entry) => entry.id)).toEqual(['before', 'after'])
  })

  it('starts over after it was emptied', async () => {
    const file = path.join(folder, 'emptied.jsonl')
    const ledger = fileLedger(file)
    await ledger.append(record('a'))
    await ledger.clear()
    await ledger.clear()
    expect(await ledger.read()).toEqual([])
    await ledger.append(record('b'))
    expect((await ledger.read()).map((entry) => entry.id)).toEqual(['b'])
  })

  it('reports a file it cannot read instead of pretending to be empty', async () => {
    // A folder where the file should be.
    await expect(fileLedger(folder).read()).rejects.toThrow()
  })

  it('closes a line that a crash cut off, so that the next request is not lost with it', async () => {
    const file = path.join(folder, 'torn.jsonl')
    // The server was killed while it wrote: the file ends in the middle of a record, without a line break.
    await writeFile(file, `${JSON.stringify(record('a'))}\n{"v":1,"id":"cut","at":17`)
    const ledger = fileLedger(file)
    await ledger.append(record('b'))
    await ledger.append(record('c'))
    expect((await ledger.read()).map((entry) => entry.id)).toEqual(['a', 'b', 'c'])
    // Only the cut-off line was closed: no empty lines between the records written afterwards.
    expect((await readFile(file, 'utf8')).split('\n')).toHaveLength(5)
  })

  it('adds nothing to a file that ends with a whole line, nor to an empty one', async () => {
    const file = path.join(folder, 'whole.jsonl')
    await writeFile(file, '')
    await fileLedger(file).append(record('a'))
    await fileLedger(file).append(record('b'))
    expect(await readFile(file, 'utf8')).toBe(`${JSON.stringify(record('a'))}\n${JSON.stringify(record('b'))}\n`)
  })

  it('keeps the file and a folder it creates readable by the user only', async () => {
    const file = path.join(folder, 'private', 'usage.jsonl')
    const ledger = fileLedger(file)
    await ledger.append(record('a'))
    expect((await stat(file)).mode & 0o777).toBe(0o600)
    expect((await stat(path.dirname(file))).mode & 0o777).toBe(0o700)
    // A file that somebody opened up is closed again by the next server that writes to it.
    await chmod(file, 0o644)
    await fileLedger(file).append(record('b'))
    expect((await stat(file)).mode & 0o777).toBe(0o600)
  })

  it('skips what is not a record and drops fields it does not know', async () => {
    const file = path.join(folder, 'edited.jsonl')
    await writeFile(file, [JSON.stringify(record('a')), '{"v":1,"id":"cut', JSON.stringify({ ...record('b'), note: 'a text somebody added', conversation: 'not an id!' }), JSON.stringify({ ...record('c'), outcome: 'unknown' }), JSON.stringify([record('d')]), 'null', ''].join('\n'))
    expect(await fileLedger(file).read()).toEqual([record('a'), record('b')])
  })
})

describe('a record of the ledger', () => {
  it('has a time a date can hold: a line with any other number is no record', async () => {
    const { parseUsageRecord } = await import('../../src/features/assistant/protocol.ts')
    const line = { v: 1, id: 'a', at: 1_797_000_000_000, ms: 1, model: 'm', effort: 'low', input: 0, cacheRead: 0, cacheWrite: 0, output: 0, searches: 0, cost: null, outcome: 'ok' }
    expect(parseUsageRecord(line)).toEqual(line)
    expect(parseUsageRecord({ ...line, at: 0 })).not.toBeNull()
    expect(parseUsageRecord({ ...line, at: 8.64e15 })).not.toBeNull()
    // The statistics place every record on a day: a number that is no moment in time would break the page.
    for (const at of [8.64e15 + 2, 1e20, Number.MAX_VALUE, -1, '1797000000000', null]) expect(parseUsageRecord({ ...line, at }), String(at)).toBeNull()
  })
})

describe('parseLedger', () => {
  it('reads Windows line ends and a missing last line break', () => {
    const line = JSON.stringify({ v: 1, id: 'a', at: 1, ms: 1, model: 'm', effort: 'low', input: 0, cacheRead: 0, cacheWrite: 0, output: 0, searches: 0, cost: null, outcome: 'failed', error: 'network' })
    expect(parseLedger(`${line}\r\n${line}`)).toHaveLength(2)
    expect(parseLedger('')).toEqual([])
  })
})

describe('the ledgers of test mode', () => {
  it('are one per name and forget the oldest when there are too many', async () => {
    const ledgers = memoryLedgers()
    const first = ledgers('first')
    await first.append({ v: 1, id: 'a', at: 1, ms: 1, model: 'm', effort: 'low', input: 0, cacheRead: 0, cacheWrite: 0, output: 0, searches: 0, cost: 0, outcome: 'ok' })
    expect(ledgers('first')).toBe(first)
    expect(await ledgers('second').read()).toEqual([])
    for (let index = 0; index < 250; index++) ledgers(`test-${index}`)
    expect(await ledgers('first').read()).toEqual([])
  })
})

describe('parseSeed', () => {
  it('accepts a list of complete records only', () => {
    const record = { v: 1, id: 'a', at: 1, ms: 1, model: 'm', effort: 'low', input: 0, cacheRead: 0, cacheWrite: 0, output: 0, searches: 0, cost: 0, outcome: 'ok' }
    expect(parseSeed({ records: [record, record] })).toHaveLength(2)
    expect(parseSeed({ records: [] })).toEqual([])
    for (const bad of [null, [], {}, { records: null }, { records: [record, { ...record, at: 'now' }] }, { records: Array.from({ length: 5001 }, () => record) }]) expect(parseSeed(bad)).toBeNull()
  })
})
