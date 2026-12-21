import { mkdir, readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { envFileHasKey, tilde } from '../server/assistant/credentials.ts'
import type { DesktopChoice, DesktopSettings } from '../src/lib/desktop-app.ts'
import type { DesktopConfigStore } from './config.ts'

/**
 * The two things the desktop application has to be told once (see config.ts), as its settings page asks for
 * them. The window never names a path: it asks for a dialog, the person chooses, and what was chosen is checked
 * here before it is remembered. The window gets paths for display only, with the home folder shortened.
 */
export interface SettingsEnvironment {
  /** Test mode: the choices are kept for the run and nothing of the real application is read. */
  mock: boolean
  config: DesktopConfigStore
  /** Where pattern requests are written with the current choices. */
  requestsDirectory: () => string
  /** Asks for a file with the system's dialog: the path, or null when the person cancelled. */
  chooseFile: () => Promise<string | null>
  /** Asks for a folder with the system's dialog: the path, or null when the person cancelled. */
  chooseFolder: () => Promise<string | null>
  /** Shows a folder in the Finder. */
  reveal: (folder: string) => Promise<void>
}

export interface SettingsService {
  describe: () => DesktopSettings
  chooseKeyFile: () => Promise<DesktopChoice>
  clearKeyFile: () => DesktopSettings
  chooseProjectFolder: () => Promise<DesktopChoice>
  clearProjectFolder: () => DesktopSettings
  showRequestsFolder: () => Promise<void>
}

/** A dotenv file is a few lines. Nothing larger is read in search of a key. */
const KEY_FILE_LIMIT = 1024 * 1024

/** Why a file cannot be the shared key file, or null when it can. */
export async function keyFileProblem(file: string): Promise<'no-key' | 'unreadable' | null> {
  try {
    const entry = await stat(file)
    if (!entry.isFile() || entry.size > KEY_FILE_LIMIT) return 'unreadable'
    await readFile(file)
  } catch {
    return 'unreadable'
  }
  return (await envFileHasKey(file)) ? null : 'no-key'
}

/** Whether a folder is a working copy of the library: its package and its patterns are there. */
export async function isLibraryProject(folder: string): Promise<boolean> {
  try {
    const manifest: unknown = JSON.parse(await readFile(path.join(folder, 'package.json'), 'utf8'))
    if (!manifest || typeof manifest !== 'object' || (manifest as { name?: unknown }).name !== 'ui-live-dictionary') return false
    return (await stat(path.join(folder, 'src', 'patterns'))).isDirectory()
  } catch {
    return false
  }
}

export function desktopSettings(environment: SettingsEnvironment): SettingsService {
  const { config } = environment
  const describe = (): DesktopSettings => {
    const { envFile, projectFolder } = config.get()
    return {
      keyFile: envFile ? tilde(envFile) : null,
      projectFolder: projectFolder ? tilde(projectFolder) : null,
      requestsFolder: tilde(environment.requestsDirectory()),
      test: environment.mock,
    }
  }
  return {
    describe,
    async chooseKeyFile() {
      const file = await environment.chooseFile()
      if (file === null) return { status: 'cancelled' }
      if (!path.isAbsolute(file)) return { status: 'refused', reason: 'unreadable' }
      const problem = await keyFileProblem(file)
      if (problem) return { status: 'refused', reason: problem }
      config.set({ envFile: file })
      return { status: 'chosen', settings: describe() }
    },
    clearKeyFile() {
      config.set({ envFile: null })
      return describe()
    },
    async chooseProjectFolder() {
      const folder = await environment.chooseFolder()
      if (folder === null) return { status: 'cancelled' }
      if (!path.isAbsolute(folder) || !(await isLibraryProject(folder))) return { status: 'refused', reason: 'not-a-project' }
      config.set({ projectFolder: folder })
      return { status: 'chosen', settings: describe() }
    },
    clearProjectFolder() {
      config.set({ projectFolder: null })
      return describe()
    },
    async showRequestsFolder() {
      const folder = environment.requestsDirectory()
      // The folder appears with the first request; until then there is nothing to show but the empty folder.
      await mkdir(folder, { recursive: true })
      await environment.reveal(folder)
    },
  }
}
