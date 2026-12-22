import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'

/**
 * What the desktop application has to be told once, because it has no project folder around it:
 *
 *   envFile        a dotenv file that holds ANTHROPIC_API_KEY, shared with other tools. Only its place is kept
 *                  here; the key is read from it on every request and never copied (as ASSISTANT_ENV_FILE does
 *                  for the dev server).
 *   projectFolder  the working copy of the library. Pattern requests are written into its pattern-requests/
 *                  folder, where Claude Code finds them.
 *
 * The file sits next to the key file and the usage ledger, in the user's configuration folder, outside the
 * repository. It holds two paths and no secret.
 */
export interface DesktopConfig {
  envFile?: string
  projectFolder?: string
}

export const DESKTOP_CONFIG_FILE = 'desktop.json'

const isPath = (value: unknown): value is string => typeof value === 'string' && value.length > 0 && value.length <= 1024 && path.isAbsolute(value) && !value.includes('\0')

function recordIn(text: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(text)
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

export function parseDesktopConfig(text: string): DesktopConfig {
  const { envFile, projectFolder } = recordIn(text)
  return { ...(isPath(envFile) ? { envFile } : {}), ...(isPath(projectFolder) ? { projectFolder } : {}) }
}

export interface DesktopConfigStore {
  get: () => DesktopConfig
  /** Sets or clears (null) entries. Throws when a path is not absolute, and when the file cannot be read or written: nothing is changed then. */
  set: (change: { [Key in keyof DesktopConfig]?: string | null }) => DesktopConfig
}

/** `directory` null: nothing is read or written (test mode keeps its choices for the run). */
export function desktopConfigStore(directory: string | null): DesktopConfigStore {
  const file = directory === null ? null : path.join(directory, DESKTOP_CONFIG_FILE)
  let config: DesktopConfig = {}
  /** What else is in the file, from a newer version of the application: it is written back as it is. */
  let others: Record<string, unknown> = {}
  /** There is a file, but it could not be read. What it holds is not known, so it must not be replaced. */
  let unread = false
  const read = (from: string) => {
    try {
      const text = readFileSync(from, 'utf8')
      const { envFile: _envFile, projectFolder: _projectFolder, ...rest } = recordIn(text)
      config = parseDesktopConfig(text)
      others = rest
      unread = false
    } catch (error) {
      unread = (error as NodeJS.ErrnoException).code !== 'ENOENT'
    }
  }
  if (file) read(file)
  return {
    get: () => ({ ...config }),
    set(change) {
      if (file && unread) read(file)
      if (unread) throw new Error('The settings file cannot be read.')
      const next: DesktopConfig = { ...config }
      for (const key of ['envFile', 'projectFolder'] as const) {
        const value = change[key]
        if (value === undefined) continue
        if (value === null) delete next[key]
        else if (isPath(value)) next[key] = value
        else throw new Error('Expected an absolute path.')
      }
      if (file) {
        mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 })
        // Written beside the file and moved into place: a crash or a full disk costs the change, not what was chosen before.
        const draft = `${file}.${process.pid}.tmp`
        try {
          writeFileSync(draft, `${JSON.stringify({ ...others, ...next }, null, 2)}\n`, { mode: 0o600 })
          renameSync(draft, file)
        } catch (error) {
          rmSync(draft, { force: true })
          throw error
        }
      }
      config = next
      return { ...config }
    },
  }
}
