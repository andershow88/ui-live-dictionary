import { chmod, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import path from 'node:path'
import type { KeySource } from '../../src/features/assistant/protocol.ts'

/**
 * Where the Anthropic API key comes from. The key only ever exists in this process and in requests to the
 * Anthropic API: it is never logged, never written into the repository and never sent to the browser.
 *
 *   1. a key saved through Settings → AI assistant (a file in the user's configuration folder, mode 600)
 *   2. the ANTHROPIC_API_KEY variable of the server process
 *   3. an env file shared with other tools, named by ASSISTANT_ENV_FILE (read on every request, never copied)
 */
/**
 * The application's folder in the user's configuration folder: the key file and the usage ledger live here, outside
 * the repository.
 *
 * Only the application itself names this constant, where it sets the endpoints up (plugin.ts, desktop/main.ts).
 * Everything below takes the folder as an argument instead of asking for the home folder: a test passes a
 * temporary folder and can then never reach the real one, whatever the environment of its process says.
 */
export const CONFIG_DIRECTORY = path.join(homedir(), '.config', 'ui-live-dictionary')
/** The key saved through the settings, in the given configuration folder. */
const ownKeyFile = (directory: string) => path.join(directory, 'assistant.json')

export interface ResolvedKey {
  key: string
  source: KeySource
  /** For display only. */
  location: string
}

/** A path as it is shown to the user: the home folder shortened to ~ (the folder itself, not one whose name begins like it). */
export const tilde = (file: string) => {
  const home = homedir()
  return file === home || file.startsWith(home.endsWith(path.sep) ? home : `${home}${path.sep}`) ? `~${file.slice(home.length)}` : file
}
const expand = (file: string) => (file === '~' || file.startsWith('~/') ? path.join(homedir(), file.slice(1)) : path.resolve(file))

function plausible(key: unknown): key is string {
  return typeof key === 'string' && /^[\x21-\x7e]{20,400}$/.test(key)
}

async function ownKey(directory: string): Promise<string | null> {
  try {
    const parsed: unknown = JSON.parse(await readFile(ownKeyFile(directory), 'utf8'))
    const key = parsed && typeof parsed === 'object' ? (parsed as { apiKey?: unknown }).apiKey : null
    return plausible(key) ? key : null
  } catch {
    return null
  }
}

/** Reads `ANTHROPIC_API_KEY=…` from a dotenv file (optional `export`, optional quotes, comments ignored). */
async function keyFromEnvFile(file: string): Promise<string | null> {
  let text: string
  try {
    text = await readFile(file, 'utf8')
  } catch {
    return null
  }
  for (const line of text.split(/\r?\n/)) {
    const match = /^\s*(?:export\s+)?ANTHROPIC_API_KEY\s*=\s*(.*)$/.exec(line)
    if (!match) continue
    let value = match[1].trim()
    const quoted = /^(["'])(.*)\1/.exec(value)
    value = quoted ? quoted[2] : value.replace(/\s+#.*$/, '').trim()
    if (plausible(value)) return value
  }
  return null
}

/** `directory` is the configuration folder that holds the key of the settings. */
export async function resolveKey(envFile: string | undefined, directory: string): Promise<ResolvedKey | null> {
  const own = await ownKey(directory)
  if (own) return { key: own, source: 'settings', location: tilde(ownKeyFile(directory)) }
  const fromEnvironment = process.env.ANTHROPIC_API_KEY
  if (plausible(fromEnvironment)) return { key: fromEnvironment, source: 'environment', location: 'ANTHROPIC_API_KEY' }
  if (envFile) {
    const file = expand(envFile)
    const shared = await keyFromEnvFile(file)
    if (shared) return { key: shared, source: 'file', location: tilde(file) }
  }
  return null
}

export function isPlausibleKey(key: unknown): key is string {
  return plausible(key)
}

/**
 * Whether a dotenv file can be read and holds a usable ANTHROPIC_API_KEY. The desktop application asks before it
 * remembers a file as the shared key file; the key itself stays in the file.
 */
export async function envFileHasKey(file: string): Promise<boolean> {
  return (await keyFromEnvFile(file)) !== null
}

export async function saveOwnKey(key: string, directory: string): Promise<void> {
  const file = ownKeyFile(directory)
  await mkdir(directory, { recursive: true, mode: 0o700 })
  await writeFile(file, `${JSON.stringify({ apiKey: key })}\n`, { mode: 0o600 })
  // writeFile's mode only applies when the file is created.
  await chmod(file, 0o600)
}

export async function removeOwnKey(directory: string): Promise<void> {
  await rm(ownKeyFile(directory), { force: true })
}
