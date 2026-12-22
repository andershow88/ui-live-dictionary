// @vitest-environment node
import { chmod, mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { DESKTOP_CONFIG_FILE, desktopConfigStore, parseDesktopConfig } from './config.ts'

let base: string
let directory: string
const file = () => path.join(directory, DESKTOP_CONFIG_FILE)
const exists = (target: string) => stat(target).then(
  () => true,
  () => false,
)

beforeAll(async () => {
  base = await mkdtemp(path.join(os.tmpdir(), 'uld-config-'))
})

afterAll(async () => {
  await rm(base, { recursive: true, force: true })
})

beforeEach(async () => {
  directory = path.join(base, 'home', '.config', 'ui-live-dictionary')
  await rm(path.join(base, 'home'), { recursive: true, force: true })
})

describe('parseDesktopConfig', () => {
  it('reads the two paths', () => {
    expect(parseDesktopConfig('{"envFile":"/shared/.env","projectFolder":"/work/library"}')).toEqual({ envFile: '/shared/.env', projectFolder: '/work/library' })
    expect(parseDesktopConfig('{"projectFolder":"/work/library"}')).toEqual({ projectFolder: '/work/library' })
    expect(parseDesktopConfig('{}')).toEqual({})
  })

  it('keeps nothing else, and nothing that is not an absolute path', () => {
    expect(parseDesktopConfig('{"envFile":"/shared/.env","apiKey":"something","more":{"a":1}}')).toEqual({ envFile: '/shared/.env' })
    for (const value of ['"relative/.env"', '"~/.env"', '""', '42', 'null', 'true', '["/shared/.env"]', '{"path":"/shared/.env"}', JSON.stringify(`/${'x'.repeat(1024)}`), JSON.stringify('/shared/\0.env')]) {
      expect(parseDesktopConfig(`{"envFile":${value},"projectFolder":${value}}`), value).toEqual({})
    }
  })

  it('reads anything that is not such a file as nothing chosen', () => {
    for (const text of ['', 'not json', '[]', '"text"', '42', 'null', '{"envFile":']) expect(parseDesktopConfig(text), text).toEqual({})
  })
})

describe('desktopConfigStore', () => {
  it('starts with nothing chosen, and writes nothing until something is', async () => {
    expect(desktopConfigStore(directory).get()).toEqual({})
    expect(await exists(path.join(base, 'home'))).toBe(false)
  })

  it('keeps a choice in a file that only the user can read, next to the key file and the ledger', async () => {
    const store = desktopConfigStore(directory)
    expect(store.set({ envFile: '/shared/.env' })).toEqual({ envFile: '/shared/.env' })
    expect(store.set({ projectFolder: '/work/library' })).toEqual({ envFile: '/shared/.env', projectFolder: '/work/library' })
    expect(JSON.parse(await readFile(file(), 'utf8'))).toEqual({ envFile: '/shared/.env', projectFolder: '/work/library' })
    expect((await stat(file())).mode & 0o777).toBe(0o600)
    expect((await stat(directory)).mode & 0o777).toBe(0o700)
    // The next start finds it.
    expect(desktopConfigStore(directory).get()).toEqual({ envFile: '/shared/.env', projectFolder: '/work/library' })
  })

  it('takes a choice back', async () => {
    const store = desktopConfigStore(directory)
    store.set({ envFile: '/shared/.env', projectFolder: '/work/library' })
    expect(store.set({ envFile: null })).toEqual({ projectFolder: '/work/library' })
    expect(JSON.parse(await readFile(file(), 'utf8'))).toEqual({ projectFolder: '/work/library' })
    expect(store.set({ projectFolder: null })).toEqual({})
    expect(desktopConfigStore(directory).get()).toEqual({})
  })

  it('refuses anything that is not an absolute path, and keeps what it had', async () => {
    const store = desktopConfigStore(directory)
    store.set({ envFile: '/shared/.env' })
    for (const value of ['relative/.env', '~/.env', '', `/${'x'.repeat(1024)}`, '/shared/\0.env']) {
      expect(() => store.set({ envFile: value }), value).toThrow()
      expect(() => store.set({ projectFolder: value }), value).toThrow()
    }
    expect(store.get()).toEqual({ envFile: '/shared/.env' })
    expect(JSON.parse(await readFile(file(), 'utf8'))).toEqual({ envFile: '/shared/.env' })
  })

  it('narrows a file that was readable by others', async () => {
    await mkdir(directory, { recursive: true })
    await writeFile(file(), '{"envFile":"/shared/.env"}', { mode: 0o644 })
    desktopConfigStore(directory).set({ projectFolder: '/work/library' })
    expect((await stat(file())).mode & 0o777).toBe(0o600)
  })

  it('reads a damaged file as nothing chosen and repairs it with the next choice', async () => {
    await mkdir(directory, { recursive: true })
    await writeFile(file(), '{"envFile":')
    const store = desktopConfigStore(directory)
    expect(store.get()).toEqual({})
    store.set({ envFile: '/shared/.env' })
    expect(JSON.parse(await readFile(file(), 'utf8'))).toEqual({ envFile: '/shared/.env' })
  })

  it('keeps what a newer version of the application has written into the file', async () => {
    await mkdir(directory, { recursive: true })
    await writeFile(file(), '{"envFile":"/shared/.env","later":{"a":1}}')
    const store = desktopConfigStore(directory)
    expect(store.get()).toEqual({ envFile: '/shared/.env' })
    store.set({ projectFolder: '/work/library' })
    store.set({ envFile: null })
    expect(JSON.parse(await readFile(file(), 'utf8'))).toEqual({ later: { a: 1 }, projectFolder: '/work/library' })
  })

  it('never replaces a file it could not read: what was chosen before is still in it', async () => {
    await mkdir(directory, { recursive: true })
    await writeFile(file(), '{"envFile":"/shared/.env"}')
    await chmod(file(), 0o000)
    const store = desktopConfigStore(directory)
    expect(store.get()).toEqual({})
    expect(() => store.set({ projectFolder: '/work/library' })).toThrow()
    await chmod(file(), 0o600)
    expect(await readFile(file(), 'utf8')).toBe('{"envFile":"/shared/.env"}')
    // As soon as it can be read, the choice is added to what is there.
    expect(store.set({ projectFolder: '/work/library' })).toEqual({ envFile: '/shared/.env', projectFolder: '/work/library' })
  })

  it('keeps the file as it was when a choice cannot be written, and leaves nothing beside it', async () => {
    const store = desktopConfigStore(directory)
    store.set({ envFile: '/shared/.env' })
    await chmod(directory, 0o500)
    try {
      expect(() => store.set({ projectFolder: '/work/library' })).toThrow()
      expect(store.get()).toEqual({ envFile: '/shared/.env' })
    } finally {
      await chmod(directory, 0o700)
    }
    expect(JSON.parse(await readFile(file(), 'utf8'))).toEqual({ envFile: '/shared/.env' })
    expect(await readdir(directory)).toEqual([DESKTOP_CONFIG_FILE])
  })

  it('hands out copies', () => {
    const store = desktopConfigStore(directory)
    store.set({ envFile: '/shared/.env' })
    const copy = store.get()
    copy.envFile = '/elsewhere/.env'
    expect(store.get()).toEqual({ envFile: '/shared/.env' })
  })

  it('keeps the choices of a test run in memory only', async () => {
    const store = desktopConfigStore(null)
    expect(store.set({ envFile: '/shared/.env' })).toEqual({ envFile: '/shared/.env' })
    expect(store.get()).toEqual({ envFile: '/shared/.env' })
    expect(await exists(path.join(base, 'home'))).toBe(false)
    // Another run starts with nothing.
    expect(desktopConfigStore(null).get()).toEqual({})
  })
})
