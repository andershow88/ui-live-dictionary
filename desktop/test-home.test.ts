// @vitest-environment node
import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { refusedTestHome } from './test-home.ts'

/**
 * A folder that stands for the home of the person who uses the computer. The real one is never named here: the
 * function is told which folder that is.
 */
let base: string
let home: string

beforeAll(async () => {
  base = await realpath(await mkdtemp(path.join(os.tmpdir(), 'uld-test-home-')))
  home = path.join(base, 'people', 'someone')
  await mkdir(path.join(home, 'Library', 'Application Support'), { recursive: true })
  await mkdir(path.join(base, 'elsewhere', 'a home of a test'), { recursive: true })
  await writeFile(path.join(base, 'a-file'), 'not a folder')
  await symlink(home, path.join(base, 'a-link-to-the-home'))
  await symlink(path.join(base, 'people'), path.join(base, 'a-link-to-what-is-above'))
  await symlink(path.join(base, 'elsewhere'), path.join(base, 'a-link-to-elsewhere'))
})

afterAll(async () => {
  await rm(base, { recursive: true, force: true })
})

describe('the home of a test', () => {
  it('is a folder of its own', () => {
    expect(refusedTestHome(path.join(base, 'elsewhere', 'a home of a test'), home)).toBeNull()
    expect(refusedTestHome(path.join(base, 'elsewhere'), home)).toBeNull()
    // Reached through a link, it is still a folder of its own.
    expect(refusedTestHome(path.join(base, 'a-link-to-elsewhere', 'a home of a test'), home)).toBeNull()
    // A folder inside the home of the person is one, too: a temporary folder may lie there.
    expect(refusedTestHome(path.join(home, 'Library', 'Application Support'), home)).toBeNull()
  })

  it('is never the home of the person who uses the computer, however that is named', async () => {
    const names = [home, `${home}/`, path.join(home, 'Library', '..'), path.join(base, 'a-link-to-the-home'), path.join(base, 'a-link-to-what-is-above', 'someone')]
    // A volume that ignores case knows the folder under other spellings.
    const shouted = path.join(base, 'PEOPLE', 'SOMEONE')
    if ((await realpath(shouted).catch(() => null)) !== null) names.push(shouted)
    for (const name of names) expect(refusedTestHome(name, home), name).toBe('it is the home folder of the person who uses the computer')
  })

  it('never holds the home of the person', () => {
    for (const name of [path.join(base, 'people'), base, path.join(base, 'a-link-to-what-is-above'), path.parse(base).root]) {
      expect(refusedTestHome(name, home), name).toBe('the home folder of the person who uses the computer lies inside it')
    }
  })

  it('is named with its whole path, and it exists', () => {
    for (const name of ['', '.', 'relative/folder', './here', '~', '~/tests']) expect(refusedTestHome(name, home), name).toBe('it is not an absolute path')
    for (const name of [path.join(base, 'missing'), path.join(base, 'a-file'), path.join(base, 'a-file', 'below')]) expect(refusedTestHome(name, home), name).toBe('it is not a folder that exists')
  })

  it('is checked as far as the account says where its home is', () => {
    // No account home is known (the system could not say): what can be checked still is.
    expect(refusedTestHome(path.join(base, 'elsewhere'), null)).toBeNull()
    expect(refusedTestHome('relative', null)).toBe('it is not an absolute path')
    expect(refusedTestHome(path.join(base, 'missing'), null)).toBe('it is not a folder that exists')
  })
})

describe('this run', () => {
  it('has no home of a test: the module changes nothing then', async () => {
    expect(process.env.ULD_TEST_HOME).toBeUndefined()
    const before = process.env.HOME
    const { TEST_HOME } = await import('./test-home.ts')
    expect(TEST_HOME).toBeNull()
    expect(process.env.HOME).toBe(before)
  })
})
