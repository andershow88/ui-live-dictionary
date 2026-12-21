// @vitest-environment node
import { chmod, mkdir, mkdtemp, readdir, rm, stat, symlink, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { DesktopConfigStore } from './config.ts'

/** A key that only looks like one, assembled here so that no file of the repository contains a key. */
const FAKE_KEY = ['sk', 'ant', 'api03', 'x'.repeat(40)].join('-')

let home: string
let previousHome: string | undefined
let settingsModule: typeof import('./settings.ts')
let configModule: typeof import('./config.ts')

beforeAll(async () => {
  // The home folder is read when the modules load: paths are shown shortened against it.
  home = await mkdtemp(path.join(os.tmpdir(), 'uld-settings-'))
  previousHome = process.env.HOME
  process.env.HOME = home
  settingsModule = await import('./settings.ts')
  configModule = await import('./config.ts')
})

afterAll(async () => {
  if (previousHome === undefined) delete process.env.HOME
  else process.env.HOME = previousHome
  await rm(home, { recursive: true, force: true })
})

let config: DesktopConfigStore
let answers: Array<string | null>
let asked: string[]
let revealed: string[]
let data: string

function service(mock = false) {
  return settingsModule.desktopSettings({
    mock,
    config,
    requestsDirectory: () => path.join(config.get().projectFolder ?? data, 'pattern-requests'),
    chooseFile: async () => (asked.push('file'), answers.shift() ?? null),
    chooseFolder: async () => (asked.push('folder'), answers.shift() ?? null),
    reveal: async (folder) => void revealed.push(folder),
  })
}

/** A folder that looks like a working copy. `manifest` null: no package.json at all; a string: written as it is. */
async function project(name: string, manifest: object | string | null = { name: 'ui-live-dictionary' }, patterns = true): Promise<string> {
  const folder = path.join(home, name)
  await mkdir(folder, { recursive: true })
  if (manifest !== null) await writeFile(path.join(folder, 'package.json'), typeof manifest === 'string' ? manifest : JSON.stringify(manifest))
  if (patterns) await mkdir(path.join(folder, 'src', 'patterns'), { recursive: true })
  return folder
}

beforeEach(async () => {
  for (const name of await readdir(home)) await rm(path.join(home, name), { recursive: true, force: true })
  config = configModule.desktopConfigStore(null)
  answers = []
  asked = []
  revealed = []
  data = path.join(home, 'Library', 'Application Support', 'UI Live Dictionary')
})

describe('what the settings page is told', () => {
  it('is nothing chosen at first, and where requests go then', () => {
    expect(service().describe()).toEqual({ keyFile: null, projectFolder: null, requestsFolder: '~/Library/Application Support/UI Live Dictionary/pattern-requests', test: false })
    expect(service(true).describe().test).toBe(true)
  })

  it('shows paths with the home folder shortened, and never more than the place', async () => {
    const file = path.join(home, 'shared', '.env')
    await mkdir(path.dirname(file), { recursive: true })
    await writeFile(file, `OTHER=1\nANTHROPIC_API_KEY=${FAKE_KEY}\n`)
    const folder = await project('work/library')
    answers = [file, folder]
    const settings = service()
    const first = await settings.chooseKeyFile()
    const second = await settings.chooseProjectFolder()
    expect(first).toEqual({ status: 'chosen', settings: { keyFile: '~/shared/.env', projectFolder: null, requestsFolder: '~/Library/Application Support/UI Live Dictionary/pattern-requests', test: false } })
    expect(second).toEqual({ status: 'chosen', settings: { keyFile: '~/shared/.env', projectFolder: '~/work/library', requestsFolder: '~/work/library/pattern-requests', test: false } })
    // Neither the key nor the home folder is part of anything the window is told.
    const told = JSON.stringify([first, second, settings.describe()])
    expect(told).not.toContain(FAKE_KEY)
    expect(told).not.toContain(home)
    expect(config.get()).toEqual({ envFile: file, projectFolder: folder })
  })

  it('shows a path outside the home folder as it is', async () => {
    config.set({ projectFolder: '/Volumes/Work/library' })
    expect(service().describe().projectFolder).toBe('/Volumes/Work/library')
  })
})

describe('choosing the shared key file', () => {
  it('changes nothing when the dialog is cancelled', async () => {
    config.set({ envFile: '/somewhere/else/.env' })
    answers = [null]
    expect(await service().chooseKeyFile()).toEqual({ status: 'cancelled' })
    expect(asked).toEqual(['file'])
    expect(config.get()).toEqual({ envFile: '/somewhere/else/.env' })
  })

  it('refuses a file without a key, and keeps the earlier choice', async () => {
    config.set({ envFile: '/earlier/.env' })
    for (const [name, content] of [['empty.env', ''], ['other.env', 'OPENAI_API_KEY=abc\nANTHROPIC_BASE_URL=https://example.com\n'], ['blank.env', 'ANTHROPIC_API_KEY=\n'], ['commented.env', `# ANTHROPIC_API_KEY=${FAKE_KEY}\n`], ['notes.txt', 'the key is in the other file']] as const) {
      const file = path.join(home, name)
      await writeFile(file, content)
      answers = [file]
      expect(await service().chooseKeyFile(), name).toEqual({ status: 'refused', reason: 'no-key' })
    }
    expect(config.get()).toEqual({ envFile: '/earlier/.env' })
  })

  it('refuses what cannot be read as a file', async () => {
    const folder = path.join(home, 'a-folder')
    await mkdir(folder)
    const locked = path.join(home, 'locked.env')
    await writeFile(locked, `ANTHROPIC_API_KEY=${FAKE_KEY}\n`)
    await chmod(locked, 0o000)
    const large = path.join(home, 'large.env')
    await writeFile(large, `ANTHROPIC_API_KEY=${FAKE_KEY}\n${'#'.repeat(1024 * 1024)}\n`)
    for (const file of [folder, locked, large, path.join(home, 'missing.env'), 'relative/.env']) {
      answers = [file]
      expect(await service().chooseKeyFile(), file).toEqual({ status: 'refused', reason: 'unreadable' })
    }
    expect(config.get()).toEqual({})
    await chmod(locked, 0o600)
  })

  it('accepts the usual ways of writing the key', async () => {
    for (const [name, content] of [['plain.env', `ANTHROPIC_API_KEY=${FAKE_KEY}`], ['quoted.env', `ANTHROPIC_API_KEY="${FAKE_KEY}"\n`], ['export.env', `export ANTHROPIC_API_KEY='${FAKE_KEY}'\n`], ['crlf.env', `A=1\r\nANTHROPIC_API_KEY=${FAKE_KEY}\r\n`]] as const) {
      const file = path.join(home, name)
      await writeFile(file, content)
      answers = [file]
      const result = await service().chooseKeyFile()
      expect(result.status, name).toBe('chosen')
      expect(config.get().envFile, name).toBe(file)
    }
  })

  it('forgets the choice again', async () => {
    config.set({ envFile: '/somewhere/.env', projectFolder: '/somewhere/project' })
    expect(service().clearKeyFile()).toMatchObject({ keyFile: null, projectFolder: '/somewhere/project' })
    expect(config.get()).toEqual({ projectFolder: '/somewhere/project' })
  })
})

describe('choosing the project folder', () => {
  it('changes nothing when the dialog is cancelled', async () => {
    answers = [null]
    expect(await service().chooseProjectFolder()).toEqual({ status: 'cancelled' })
    expect(asked).toEqual(['folder'])
    expect(config.get()).toEqual({})
  })

  it('refuses a folder that is not the library', async () => {
    const folders = [
      await project('other-project', { name: 'something-else' }),
      await project('no-patterns', { name: 'ui-live-dictionary' }, false),
      await project('no-manifest', null),
      await project('broken-manifest', '{"name":'),
      await project('list-manifest', '[]'),
      path.join(home, 'missing'),
      'relative/folder',
    ]
    // src/patterns is a file, not a folder.
    const flat = await project('flat', { name: 'ui-live-dictionary' }, false)
    await mkdir(path.join(flat, 'src'))
    await writeFile(path.join(flat, 'src', 'patterns'), '')
    for (const folder of [...folders, flat]) {
      answers = [folder]
      expect(await service().chooseProjectFolder(), folder).toEqual({ status: 'refused', reason: 'not-a-project' })
    }
    expect(config.get()).toEqual({})
  })

  it('accepts the library and sends the requests there', async () => {
    const folder = await project('library', { name: 'ui-live-dictionary', version: '1.0.0', private: true })
    answers = [folder]
    const result = await service().chooseProjectFolder()
    expect(result).toMatchObject({ status: 'chosen', settings: { projectFolder: '~/library', requestsFolder: '~/library/pattern-requests' } })
    expect(service().clearProjectFolder()).toMatchObject({ projectFolder: null, requestsFolder: '~/Library/Application Support/UI Live Dictionary/pattern-requests' })
    expect(config.get()).toEqual({})
  })

  it('accepts a project reached through a link', async () => {
    const folder = await project('real-library')
    const link = path.join(home, 'linked-library')
    await symlink(folder, link)
    answers = [link]
    expect((await service().chooseProjectFolder()).status).toBe('chosen')
    expect(config.get().projectFolder).toBe(link)
  })
})

describe('showing the folder with the requests', () => {
  it('creates the folder when there is none yet, and shows it', async () => {
    await service().showRequestsFolder()
    const folder = path.join(data, 'pattern-requests')
    expect(revealed).toEqual([folder])
    expect((await stat(folder)).isDirectory()).toBe(true)
    // A second time changes nothing.
    await writeFile(path.join(folder, 'calendar-heatmap.md'), '# Calendar heatmap\n')
    await service().showRequestsFolder()
    expect(await readdir(folder)).toEqual(['calendar-heatmap.md'])
    expect(revealed).toEqual([folder, folder])
  })

  it('shows the folder of the project when one is chosen', async () => {
    const folder = await project('library')
    config.set({ projectFolder: folder })
    await service().showRequestsFolder()
    expect(revealed).toEqual([path.join(folder, 'pattern-requests')])
  })
})
