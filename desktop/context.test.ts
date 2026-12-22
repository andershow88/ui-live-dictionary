// @vitest-environment node
import { mkdir, mkdtemp, readdir, rm, stat, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { MODELS } from '../src/features/assistant/protocol.ts'
import type { AssistantMiddleware } from './bridge.ts'
import { desktopConfigStore, type DesktopConfigStore } from './config.ts'
import type { DesktopAssistantOptions } from './context.ts'
import { ORIGIN } from './origin.ts'
import { answer } from './serve.ts'
import type { StaticSite } from './static.ts'

/**
 * The assistant as the desktop application sets it up: what a project folder settles for the dev server (the
 * shared key file, where pattern requests go, which patterns exist) comes from the application's own settings.
 * The home folder is temporary and no test holds a real key or sends a request to the Anthropic API.
 */
const CLIENT = { 'x-assistant-client': 'ui-live-dictionary' }
/** A key-shaped text, assembled here so that no file of the repository contains one. */
const fakeKey = ['sk', 'ant', 'api03', 'FromTheChosenFile0123456789abcdef'].join('-')
const site: StaticSite = { respond: async () => new Response('the application') }
const original = { home: process.env.HOME, userProfile: process.env.USERPROFILE, key: process.env.ANTHROPIC_API_KEY }

let base: string
let context: typeof import('./context.ts')
let config: DesktopConfigStore
let options: DesktopAssistantOptions

const exists = (target: string) => stat(target).then(
  () => true,
  () => false,
)

async function call(assistant: AssistantMiddleware, method: string, pathname: string, body?: unknown) {
  const response = await answer(new Request(`${ORIGIN}${pathname}`, { method, headers: { ...CLIENT, ...(body === undefined ? {} : { 'content-type': 'application/json' }) }, body: body === undefined ? undefined : JSON.stringify(body) }), site, assistant)
  const text = await response.text()
  return { status: response.status, text, json: () => JSON.parse(text) as Record<string, unknown> }
}

const request = (slug: string) => ({ slug, name: slug, language: 'en', markdown: `# ${slug}\n\nA description.` })

beforeAll(async () => {
  base = await mkdtemp(path.join(os.tmpdir(), 'uld-context-'))
  // The configuration folder is computed from the home folder when the modules load: a temporary one.
  process.env.HOME = path.join(base, 'home')
  process.env.USERPROFILE = path.join(base, 'home')
  delete process.env.ANTHROPIC_API_KEY
  context = await import('./context.ts')
})

afterAll(async () => {
  for (const [name, value] of [['HOME', original.home], ['USERPROFILE', original.userProfile], ['ANTHROPIC_API_KEY', original.key]] as const) {
    if (value === undefined) delete process.env[name]
    else process.env[name] = value
  }
  await rm(base, { recursive: true, force: true })
})

beforeEach(async () => {
  for (const name of ['home', 'data', 'mock', 'project', 'shared']) await rm(path.join(base, name), { recursive: true, force: true })
  await mkdir(path.join(base, 'home'), { recursive: true })
  await mkdir(path.join(base, 'project', 'src', 'patterns', 'added-after-the-build'), { recursive: true })
  await mkdir(path.join(base, 'shared'), { recursive: true })
  await writeFile(path.join(base, 'shared', '.env'), `OTHER=1\nANTHROPIC_API_KEY=${fakeKey}\n`)
  config = desktopConfigStore(null)
  options = { mock: false, configDirectory: path.join(base, 'home', '.config', 'ui-live-dictionary'), dataDirectory: path.join(base, 'data'), mockRequestsDirectory: path.join(base, 'mock', 'pattern-requests'), patterns: new Set(['tooltip', 'accordion']), config }
})

describe('the shared key file', () => {
  it('is the one chosen in the application, read anew for every request and never copied', async () => {
    const assistant = context.desktopAssistant(options)
    expect((await call(assistant, 'GET', '/api/assistant/status')).json()).toMatchObject({ ok: true, mock: false, key: { configured: false, source: null, location: null }, models: { list: MODELS, custom: false } })
    config.set({ envFile: path.join(base, 'shared', '.env') })
    const found = await call(assistant, 'GET', '/api/assistant/status')
    expect(found.json()).toMatchObject({ key: { configured: true, source: 'file' } })
    expect((found.json().key as { location: string }).location.endsWith('/shared/.env')).toBe(true)
    expect(found.text).not.toContain(fakeKey)
    // The file changes: the application has no copy to fall back on.
    await writeFile(path.join(base, 'shared', '.env'), 'OTHER=1\n')
    expect((await call(assistant, 'GET', '/api/assistant/status')).json()).toMatchObject({ key: { configured: false } })
    config.set({ envFile: null })
    expect((await call(assistant, 'GET', '/api/assistant/status')).json()).toMatchObject({ key: { configured: false } })
    // Nothing of the key was written anywhere.
    expect(await exists(path.join(base, 'home', '.config'))).toBe(false)
    expect(await exists(path.join(base, 'data'))).toBe(false)
  })

  it('is not looked at in test mode', async () => {
    config.set({ envFile: path.join(base, 'shared', '.env') })
    const assistant = context.desktopAssistant({ ...options, mock: true })
    expect((await call(assistant, 'GET', '/api/assistant/status')).json()).toEqual({ ok: true, mock: true, key: { configured: true, source: null, location: null }, models: { list: MODELS, custom: false, location: null } })
  })
})

describe('the list of models', () => {
  const own = [{ id: 'claude-opus-99', name: 'Claude Opus 99', fallback: true, price: null }]

  it('is kept where the browser version keeps it, so both offer the same models', async () => {
    const assistant = context.desktopAssistant(options)
    expect((await call(assistant, 'PUT', '/api/assistant/models', { models: own })).json()).toMatchObject({ models: { list: own, custom: true } })
    expect(await readdir(options.configDirectory)).toEqual(['models.json'])
    // Another start of the application, or the dev server, finds it.
    expect((await call(context.desktopAssistant(options), 'GET', '/api/assistant/status')).json()).toMatchObject({ models: { list: own, custom: true } })
  })

  it('stays in memory in test mode', async () => {
    const assistant = context.desktopAssistant({ ...options, mock: true })
    expect((await call(assistant, 'PUT', '/api/assistant/models', { models: own })).json()).toMatchObject({ models: { list: own, custom: true, location: null } })
    expect(await exists(path.join(base, 'home', '.config'))).toBe(false)
  })
})

describe('pattern requests', () => {
  it('go into the application’s data folder while no project folder is chosen', async () => {
    expect(context.requestsDirectoryOf(options)).toBe(path.join(base, 'data', 'pattern-requests'))
    const assistant = context.desktopAssistant(options)
    expect((await call(assistant, 'POST', '/api/assistant/requests', request('date-stepper'))).status).toBe(201)
    expect(await readdir(path.join(base, 'data', 'pattern-requests'))).toContain('date-stepper.md')
    expect(((await call(assistant, 'GET', '/api/assistant/requests')).json().requests as unknown[]).length).toBe(1)
  })

  it('go into the chosen project folder, where Claude Code finds them', async () => {
    const assistant = context.desktopAssistant(options)
    config.set({ projectFolder: path.join(base, 'project') })
    expect(context.requestsDirectoryOf(options)).toBe(path.join(base, 'project', 'pattern-requests'))
    expect((await call(assistant, 'POST', '/api/assistant/requests', request('date-stepper'))).status).toBe(201)
    expect(await readdir(path.join(base, 'project', 'pattern-requests'))).toContain('date-stepper.md')
    expect(await exists(path.join(base, 'data'))).toBe(false)
    // Taking the choice back leads to the data folder again; what was noted stays where it is.
    config.set({ projectFolder: null })
    expect((await call(assistant, 'GET', '/api/assistant/requests')).json().requests).toEqual([])
    expect(await readdir(path.join(base, 'project', 'pattern-requests'))).toContain('date-stepper.md')
  })

  it('are refused for a pattern the application was built with', async () => {
    const assistant = context.desktopAssistant(options)
    for (const slug of ['tooltip', 'accordion']) {
      const refused = await call(assistant, 'POST', '/api/assistant/requests', request(slug))
      expect(refused.status, slug).toBe(409)
      expect(refused.json(), slug).toMatchObject({ error: { code: 'conflict' } })
    }
    expect(await exists(path.join(base, 'data'))).toBe(false)
  })

  it('are refused for a pattern the project folder has got since the application was built', async () => {
    const assistant = context.desktopAssistant(options)
    // Without the project folder the application cannot know it.
    expect((await call(assistant, 'POST', '/api/assistant/requests', request('added-after-the-build'))).status).toBe(201)
    await rm(path.join(base, 'data'), { recursive: true })
    config.set({ projectFolder: path.join(base, 'project') })
    expect((await call(assistant, 'POST', '/api/assistant/requests', request('added-after-the-build'))).status).toBe(409)
    expect((await call(assistant, 'POST', '/api/assistant/requests', request('tooltip'))).status).toBe(409)
    expect(await exists(path.join(base, 'project', 'pattern-requests'))).toBe(false)
  })

  it('stay in the folder of the test in test mode, whatever is chosen', async () => {
    config.set({ projectFolder: path.join(base, 'project') })
    const mock = { ...options, mock: true }
    expect(context.requestsDirectoryOf(mock)).toBe(path.join(base, 'mock', 'pattern-requests'))
    const assistant = context.desktopAssistant(mock)
    // The project folder is not asked either: only the patterns of the build count.
    expect((await call(assistant, 'POST', '/api/assistant/requests', request('added-after-the-build'))).status).toBe(201)
    expect((await call(assistant, 'POST', '/api/assistant/requests', request('tooltip'))).status).toBe(409)
    expect(await readdir(path.join(base, 'mock', 'pattern-requests'))).toContain('added-after-the-build.md')
    expect(await exists(path.join(base, 'project', 'pattern-requests'))).toBe(false)
    expect(await exists(path.join(base, 'data'))).toBe(false)
  })
})

describe('the usage ledger', () => {
  it('is the file the dev server counts into, in the configuration folder of the home folder', async () => {
    const assistant = context.desktopAssistant(options)
    expect((await call(assistant, 'GET', '/api/assistant/usage')).json()).toEqual({ records: [], mock: false, location: '~/.config/ui-live-dictionary/usage.jsonl' })
    // It cannot be written through the endpoint.
    expect((await call(assistant, 'PUT', '/api/assistant/usage', { records: [] })).status).toBe(409)
  })

  it('is kept in memory in test mode, and the file is never touched', async () => {
    const assistant = context.desktopAssistant({ ...options, mock: true })
    const body = { model: 'claude-fable-5-2', effort: 'high', showThinking: true, fallback: true, system: 'You are the assistant of a pattern library.', tools: [], messages: [{ role: 'user', content: [{ type: 'text', text: 'mock:markdown' }] }] }
    expect((await call(assistant, 'POST', '/api/assistant/chat', body)).status).toBe(200)
    const usage = (await call(assistant, 'GET', '/api/assistant/usage')).json()
    expect(usage).toMatchObject({ mock: true, location: null })
    expect(usage.records as unknown[]).toHaveLength(1)
    expect(await exists(path.join(base, 'home', '.config'))).toBe(false)
    // Another start of the application has a ledger of its own.
    expect((await call(context.desktopAssistant({ ...options, mock: true }), 'GET', '/api/assistant/usage')).json().records).toEqual([])
  })
})

describe('who may call', () => {
  it('is the window of the application only', async () => {
    const assistant = context.desktopAssistant(options)
    const status = (headers: Record<string, string>, origin = ORIGIN) => answer(new Request(`${origin}/api/assistant/status`, { headers }), site, assistant).then((response) => response.status)
    expect(await status(CLIENT)).toBe(200)
    expect(await status({})).toBe(403)
    expect(await status({ ...CLIENT, origin: 'https://evil.example' })).toBe(403)
    expect(await status({ ...CLIENT, origin: ORIGIN })).toBe(200)
    expect(await status(CLIENT, 'ui-live-dictionary://other')).toBe(404)
  })
})
