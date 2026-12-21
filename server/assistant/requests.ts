import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { LIMITS, SLUG_PATTERN, type PatternRequest } from '../../src/features/assistant/protocol.ts'
import { Refusal } from './guard.ts'

/**
 * Patterns the user decided to add to the library. Each request is one Markdown file in pattern-requests/
 * holding the description and a ready prompt for Claude Code, which then builds the pattern with the normal
 * tests. Nothing here generates pattern code.
 */
export const REQUESTS_DIRECTORY = 'pattern-requests'

/** Where requests are kept, and the project they are checked against. */
export interface RequestLocation {
  /** Project root: a pattern that exists in <root>/src/patterns is never noted again. */
  root: string
  /** The folder with the request files. */
  directory: string
  /** Asked instead of the folder <root>/src/patterns where there is none (the desktop application). */
  hasPattern?: (slug: string) => Promise<boolean>
}
const MARKER = 'source: ui-live-dictionary-assistant'

const README = `# Pattern requests

Each file in this folder is a pattern that was noted in the assistant of UI Live Dictionary to be added to the
library. It contains a description and a prompt. To build the pattern, paste the prompt into Claude Code in
the repository of the library; the prompt follows docs/PATTERN_AUTHORING.md and ends with the checks the
pattern must pass.
Delete the file once the pattern exists (the assistant then lists it as part of the library).
`

function fileOf(directory: string, slug: string): string {
  if (!SLUG_PATTERN.test(slug) || slug.length > 64) throw new Refusal(400, 'bad_request', 'The slug must be lowercase words joined by hyphens.')
  return path.join(directory, `${slug}.md`)
}

const exists = (file: string) => stat(file).then(
  () => true,
  () => false,
)

function parse(slug: string, text: string): PatternRequest | null {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text)
  if (!match || !match[1].includes(MARKER)) return null
  const field = (name: string) => new RegExp(`^${name}:\\s*(.*)$`, 'm').exec(match[1])?.[1].trim() ?? ''
  const unquote = (value: string) => {
    try {
      return value.startsWith('"') ? (JSON.parse(value) as string) : value
    } catch {
      return value
    }
  }
  return {
    slug,
    name: unquote(field('name')) || slug,
    created: field('created'),
    language: field('language') === 'de' ? 'de' : 'en',
    markdown: match[2].trim(),
  }
}

export async function listRequests({ directory }: RequestLocation): Promise<PatternRequest[]> {
  let names: string[]
  try {
    names = await readdir(directory)
  } catch {
    return []
  }
  const requests: PatternRequest[] = []
  for (const name of names.sort()) {
    const slug = name.replace(/\.md$/, '')
    if (!name.endsWith('.md') || !SLUG_PATTERN.test(slug)) continue
    const request = parse(slug, await readFile(path.join(directory, name), 'utf8').catch(() => ''))
    if (request) requests.push(request)
  }
  return requests
}

export async function addRequest({ root, directory, hasPattern }: RequestLocation, input: unknown): Promise<PatternRequest> {
  const body = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
  const { slug, name, language, markdown } = body
  if (typeof slug !== 'string' || typeof name !== 'string' || typeof markdown !== 'string') throw new Refusal(400, 'bad_request', 'slug, name and markdown are required.')
  if (!name.trim() || name.length > 120 || /[\r\n]/.test(name)) throw new Refusal(400, 'bad_request', 'The name must be one line of at most 120 characters.')
  if (!markdown.trim() || markdown.length > LIMITS.requestMarkdownChars) throw new Refusal(400, 'bad_request', 'The description is empty or too long.')
  const file = fileOf(directory, slug)
  // The same check as in the browser, repeated where the file is written: never a second entry for a pattern.
  const inLibrary = hasPattern ? await hasPattern(slug) : await exists(path.join(root, 'src', 'patterns', slug))
  if (inLibrary) throw new Refusal(409, 'conflict', `The library already has a pattern "${slug}".`)
  if (await exists(file)) throw new Refusal(409, 'conflict', `"${slug}" is already noted.`)
  const request: PatternRequest = { slug, name: name.trim(), created: new Date().toISOString().slice(0, 10), language: language === 'de' ? 'de' : 'en', markdown: markdown.trim() }
  await mkdir(directory, { recursive: true })
  if (!(await exists(path.join(directory, 'README.md')))) await writeFile(path.join(directory, 'README.md'), README)
  const frontMatter = ['---', `slug: ${request.slug}`, `name: ${JSON.stringify(request.name)}`, 'status: requested', `created: ${request.created}`, `language: ${request.language}`, MARKER, '---'].join('\n')
  try {
    await writeFile(file, `${frontMatter}\n\n${request.markdown}\n`, { flag: 'wx' })
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') throw new Refusal(409, 'conflict', `"${slug}" is already noted.`)
    throw error
  }
  return request
}

export async function removeRequest({ directory }: RequestLocation, slug: string): Promise<void> {
  const file = fileOf(directory, slug)
  const text = await readFile(file, 'utf8').catch(() => null)
  // Only files this feature wrote: anything else in the folder is left alone.
  if (text === null || !parse(slug, text)) throw new Refusal(404, 'not_found', `"${slug}" is not noted.`)
  await rm(file)
}
