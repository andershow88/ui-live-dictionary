import { mkdirSync, readFileSync, writeFileSync, chmodSync } from 'node:fs'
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

export function parseDesktopConfig(text: string): DesktopConfig {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return {}
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const { envFile, projectFolder } = value as Record<string, unknown>
  return { ...(isPath(envFile) ? { envFile } : {}), ...(isPath(projectFolder) ? { projectFolder } : {}) }
}

export interface DesktopConfigStore {
  get: () => DesktopConfig
  /** Sets or clears (null) entries. Throws when a path is not absolute. */
  set: (change: { [Key in keyof DesktopConfig]?: string | null }) => DesktopConfig
}

/** `directory` null: nothing is read or written (test mode keeps its choices for the run). */
export function desktopConfigStore(directory: string | null): DesktopConfigStore {
  const file = directory === null ? null : path.join(directory, DESKTOP_CONFIG_FILE)
  let config: DesktopConfig = {}
  if (file) {
    try {
      config = parseDesktopConfig(readFileSync(file, 'utf8'))
    } catch {
      /* no file yet */
    }
  }
  return {
    get: () => ({ ...config }),
    set(change) {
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
        writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 })
        // The mode above only applies when the file is created.
        chmodSync(file, 0o600)
      }
      config = next
      return { ...config }
    },
  }
}
