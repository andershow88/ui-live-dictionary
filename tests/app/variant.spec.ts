import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { expect, PACKAGED, TEST_VARIANT, test } from './fixtures.ts'

/** Starts a process and waits for its end: the code it ended with (or 'still running' after a while) and what it said. */
async function run(file: string, args: string[], options: { cwd?: string; env: NodeJS.ProcessEnv }): Promise<{ outcome: number | null | 'still running'; said: string }> {
  const child = spawn(file, args, { ...options, stdio: ['ignore', 'ignore', 'pipe'] })
  let said = ''
  child.stderr.setEncoding('utf8').on('data', (chunk: string) => (said += chunk))
  const ended = new Promise<number | null>((resolve) => child.once('exit', (code) => resolve(code)))
  const outcome = await Promise.race([ended, new Promise<'still running'>((resolve) => setTimeout(() => resolve('still running'), 20_000))])
  if (outcome === 'still running') child.kill('SIGKILL')
  return { outcome, said }
}

/*
 * The packaged variant for the tests opens to a debugger, which the application people use does not. So it must
 * not be usable as the application: it starts only with a home of its own (desktop/test-entry.cjs).
 */
test('the packaged variant for the tests does not start without a home of its own', async () => {
  test.skip(PACKAGED !== TEST_VARIANT, 'Only for the packaged variant (npm run app:test:packaged).')
  expect(existsSync(TEST_VARIANT)).toBe(true)
  // No ULD_TEST_HOME. The two folders named here are nets only: the variant ends before it reads or writes anything.
  const home = await mkdtemp(path.join(os.tmpdir(), 'uld-app-variant-'))
  try {
    const { outcome, said } = await run(TEST_VARIANT, [`--user-data-dir=${path.join(home, 'profile')}`], { env: { PATH: process.env.PATH ?? '', HOME: home } })
    expect(outcome, said).toBe(1)
    expect(said).toContain('only runs under the automated tests')
    // It ended before the application in it started: no configuration folder was made.
    expect(existsSync(path.join(home, '.config'))).toBe(false)
  } finally {
    await rm(home, { recursive: true, force: true })
  }
})

/*
 * The home of a test is a folder of its own (desktop/test-home.ts). With anything else the application ends at
 * once: it never goes on with the home of the person who uses the computer. That home itself is never named
 * here, not even to see it refused (desktop/test-home.test.ts does that with folders that stand for it).
 */
test('the application does not start with a home of a test that is no folder of its own', async ({ desktop }) => {
  const { file, args, env } = desktop.command()
  const refused = [
    ['relative/home', 'it is not an absolute path'],
    [path.join(desktop.home, 'missing'), 'it is not a folder that exists'],
  ] as const
  for (const [home, reason] of refused) {
    // Started inside the home of this test: whatever a start that was not refused would make, would be made there.
    const { outcome, said } = await run(file, args, { cwd: desktop.home, env: { ...env, ULD_TEST_HOME: home } })
    expect(outcome, `${home}\n${said}`).toBe(1)
    expect(said, home).toContain(`ULD_TEST_HOME cannot be the home of a test: ${reason}.`)
  }
  // It ended before the application started: no configuration folder, and nothing where the relative path would lead.
  expect(existsSync(path.join(desktop.home, '.config'))).toBe(false)
  expect(existsSync(path.join(desktop.home, 'relative'))).toBe(false)
  expect(existsSync(path.join(desktop.home, 'missing'))).toBe(false)
})
