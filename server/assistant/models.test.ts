// @vitest-environment node
import { chmod, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import type Anthropic from '@anthropic-ai/sdk'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { MODELS, type ModelInfo } from '../../src/features/assistant/protocol.ts'
import { describeModel, fileModels, memoryModelStores, parseModelsFile } from './models.ts'

const own: ModelInfo[] = [{ id: 'claude-opus-99', name: 'Claude Opus 99', fallback: true, price: { input: 1, output: 2, cacheRead: 0.1, cacheWrite: 1.25 } }]

describe('the file with the user’s list of models', () => {
  let folder: string
  let file: string
  beforeAll(async () => void (folder = await mkdtemp(path.join(os.tmpdir(), 'uld-models-'))))
  afterAll(() => rm(folder, { recursive: true, force: true }))
  beforeEach(async () => {
    file = path.join(folder, 'config', 'models.json')
    await rm(path.dirname(file), { recursive: true, force: true })
  })

  it('is read as it was saved, by every process that looks', async () => {
    await fileModels(file).save(own)
    expect(await fileModels(file).read()).toEqual({ list: own, custom: true })
    expect((await stat(path.dirname(file))).mode & 0o777).toBe(0o700)
    expect((await stat(file)).mode & 0o777).toBe(0o600)
  })

  it('never shows a list that is half written, however many are saved at once', async () => {
    const store = fileModels(file)
    await store.save(own)
    const lists = Array.from({ length: 12 }, (_, index) => own.map((model) => ({ ...model, name: `Version ${index} ${'x'.repeat(40)}` })))
    const seen: unknown[] = []
    await Promise.all([
      ...lists.map((list) => store.save(list)),
      (async () => {
        for (let look = 0; look < 40; look++) seen.push(await fileModels(file).read())
      })(),
    ])
    expect(seen.every((entry) => (entry as { custom: boolean; unreadable?: true }).custom && !(entry as { unreadable?: true }).unreadable)).toBe(true)
    expect(await readdir(path.dirname(file))).toEqual(['models.json'])
  })

  it('keeps the list it has when a new one cannot be written, and leaves nothing behind', async () => {
    const store = fileModels(file)
    await store.save(own)
    const before = await readFile(file, 'utf8')
    await chmod(path.dirname(file), 0o500)
    try {
      await expect(store.save(MODELS)).rejects.toThrow()
    } finally {
      await chmod(path.dirname(file), 0o700)
    }
    expect(await readFile(file, 'utf8')).toBe(before)
    expect(await readdir(path.dirname(file))).toEqual(['models.json'])
  })

  it('that cannot be opened is reported, not taken for a missing one', async () => {
    const store = fileModels(file)
    await store.save(own)
    await chmod(file, 0o000)
    try {
      expect(await store.read()).toEqual({ list: MODELS, custom: false, unreadable: true })
    } finally {
      await chmod(file, 0o600)
    }
  })

  it('edited by hand is used when it is a complete list', async () => {
    await fileModels(file).save(own)
    await writeFile(file, JSON.stringify({ v: 1, note: 'mine', models: [{ ...own[0], name: '  Two \n lines ', comment: 'x' }] }))
    expect(await fileModels(file).read()).toEqual({ list: [{ ...own[0], name: 'Two lines' }], custom: true })
    expect(parseModelsFile('{"v":1}')).toBeNull()
    expect(parseModelsFile('not json')).toBeNull()
  })
})

describe('the lists of test mode', () => {
  it('are kept apart by name', async () => {
    const stores = memoryModelStores()
    await stores('a').save(own)
    expect(await stores('a').read()).toEqual({ list: own, custom: true })
    expect(await stores('b').read()).toEqual({ list: MODELS, custom: false })
    await stores('a').reset()
    expect(await stores('a').read()).toEqual({ list: MODELS, custom: false })
  })
})

describe('describeModel', () => {
  const can = (supported: boolean) => ({ supported })
  const model = (change: Record<string, unknown> = {}, capabilities: Record<string, unknown> | null = {}): Anthropic.ModelInfo =>
    ({
      type: 'model',
      id: 'claude-opus-99',
      display_name: 'Claude Opus 99',
      created_at: '2099-01-15T00:00:00Z',
      deprecated_at: null,
      retires_at: null,
      lifecycle: 'active',
      line: 'opus',
      max_input_tokens: 1_000_000,
      max_tokens: 128_000,
      capabilities: capabilities && {
        thinking: { supported: true, types: { adaptive: can(true), enabled: can(false), disabled: can(false), between_tools: can(false) } },
        effort: { supported: true, low: can(true), medium: can(true), high: can(true), xhigh: can(true), max: can(true) },
        image_input: can(true),
        server_tools: { supported: true, web_search: can(true), code_execution: can(true) },
        ...capabilities,
      },
      ...change,
    }) as unknown as Anthropic.ModelInfo

  it('takes over what the application needs to know', () => {
    expect(describeModel(model())).toEqual({ id: 'claude-opus-99', name: 'Claude Opus 99', line: 'opus', released: '2099-01-15', deprecated: false, missing: [] })
  })

  it('names what a model does not support', () => {
    expect(describeModel(model({}, { thinking: { supported: true, types: { adaptive: can(false) } } }))!.missing).toEqual(['thinking'])
    // One of the five depths the application offers is missing: a request with it would be refused.
    expect(describeModel(model({}, { effort: { supported: true, low: can(true), medium: can(true), high: can(true), xhigh: null, max: can(true) } }))!.missing).toEqual(['effort'])
    expect(describeModel(model({}, { image_input: can(false), server_tools: { supported: false, web_search: can(false), code_execution: can(false) } }))!.missing).toEqual(['images', 'search'])
  })

  it('does not hold against a model what the API does not say', () => {
    expect(describeModel(model({ line: null, created_at: '1970-01-01T00:00:00Z', display_name: '' }, null))).toEqual({ id: 'claude-opus-99', name: 'claude-opus-99', line: null, released: null, deprecated: false, missing: [] })
  })

  it('says which models are being retired, and leaves out an id the application could not send', () => {
    expect(describeModel(model({ lifecycle: 'deprecated' }))!.deprecated).toBe(true)
    expect(describeModel(model({ id: 'Not An Id' }))).toBeNull()
  })
})
