import { statSync, type BigIntStats } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

/**
 * Imported first, before anything that asks for the home folder.
 *
 * Automated tests give the application a home of its own (ULD_TEST_HOME): the configuration folder with the key
 * file and the usage ledger, the browser profile with everything the application stores, and the downloads
 * then live there. A test can never read or change what belongs to the person who uses the computer, and it
 * never finds their access to the API: what the environment of whoever started the test says about it is dropped.
 *
 * A home of a test is a folder of its own. One that is no such folder is refused, and the application ends before
 * it has read or written anything: it never falls back to the home of the person.
 */

/** The folder as the system knows it, whatever the path is spelled like and through whatever link it leads. */
function folderAt(place: string): BigIntStats | null {
  try {
    const entry = statSync(place, { bigint: true })
    return entry.isDirectory() ? entry : null
  } catch {
    return null
  }
}

/**
 * Why a folder cannot be the home of a test, or null when it can. `personsHome` is the home folder of the
 * person who uses the computer, as the system's account says it (not as the environment says it, which a test
 * changes).
 */
export function refusedTestHome(folder: string, personsHome: string | null): string | null {
  if (!path.isAbsolute(folder)) return 'it is not an absolute path'
  const asked = folderAt(folder)
  if (!asked) return 'it is not a folder that exists'
  if (personsHome === null || !path.isAbsolute(personsHome)) return null
  // The same folder is found by what it is, not by its name: another spelling or a link names it as well.
  let current = path.resolve(personsHome)
  for (let above = false; ; above = true) {
    const entry = folderAt(current)
    if (entry && entry.dev === asked.dev && entry.ino === asked.ino) {
      return above ? 'the home folder of the person who uses the computer lies inside it' : 'it is the home folder of the person who uses the computer'
    }
    const parent = path.dirname(current)
    if (parent === current) return null
    current = parent
  }
}

/** The home folder of the account that runs this process. The environment is not asked: a test sets HOME. */
function accountHome(): string | null {
  try {
    return os.userInfo().homedir || null
  } catch {
    return null
  }
}

const asked = process.env.ULD_TEST_HOME || null
if (asked) {
  const refused = refusedTestHome(asked, accountHome())
  if (refused) {
    // Ends the process at once (measured with Electron 45): nothing of the application has run by now.
    console.error(`ULD_TEST_HOME cannot be the home of a test: ${refused}.`)
    process.exit(1)
  }
  process.env.HOME = asked
  for (const name of Object.keys(process.env)) if (name.startsWith('ANTHROPIC_')) delete process.env[name]
}

export const TEST_HOME = asked
