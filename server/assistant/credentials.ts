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
/** The application's folder in the user's configuration folder: the key file and the usage ledger live here, outside the repository. */
export const CONFIG_DIRECTORY = path.join(homedir(), '.config', 'ui-live-dictionary')
const OWN_KEY_FILE = path.join(CONFIG_DIRECTORY, 'assistant.json')

export interface ResolvedKey {
  key: string
  source: KeySource
  /** For display only. */
  location: string
}

const tilde = (file: string) => (file.startsWith(homedir()) ? `~${file.slice(homedir().length)}` : file)
const expand = (file: string) => (file === '~' || file.startsWith('~/') ? path.join(homedir(), file.slice(1)) : path.resolve(file))

function plausible(key: unknown): key is string {
  return typeof key === 'string' && /^[\x21-\x7e]{20,400}$/.test(key)
}

async function ownKey(): Promise<string | null> {
  try {
    const parsed: unknown = JSON.parse(await readFile(OWN_KEY_FILE, 'utf8'))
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

export async function resolveKey(envFile: string | undefined): Promise<ResolvedKey | null> {
  const own = await ownKey()
  if (own) return { key: own, source: 'settings', location: tilde(OWN_KEY_FILE) }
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

export async function saveOwnKey(key: string): Promise<void> {
  await mkdir(CONFIG_DIRECTORY, { recursive: true, mode: 0o700 })
  await writeFile(OWN_KEY_FILE, `${JSON.stringify({ apiKey: key })}\n`, { mode: 0o600 })
  // writeFile's mode only applies when the file is created.
  await chmod(OWN_KEY_FILE, 0o600)
}

export async function removeOwnKey(): Promise<void> {
  await rm(OWN_KEY_FILE, { force: true })
}
