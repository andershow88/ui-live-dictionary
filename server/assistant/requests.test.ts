// @vitest-environment node
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Refusal } from './guard.ts'
import { addRequest, listRequests, removeRequest, type RequestLocation } from './requests.ts'

let base: string
let location: RequestLocation

beforeEach(async () => {
  base = await mkdtemp(path.join(os.tmpdir(), 'uld-requests-'))
  location = { root: path.join(base, 'project'), directory: path.join(base, 'project', 'pattern-requests') }
  await mkdir(path.join(location.root, 'src', 'patterns', 'tooltip'), { recursive: true })
})
afterEach(() => rm(base, { recursive: true, force: true }))

const failure = async (run: Promise<unknown>) => {
  try {
    await run
  } catch (error) {
    if (error instanceof Refusal) return { status: error.status, code: error.code }
    throw error
  }
  return null
}

const input = (slug: string, extra: Record<string, unknown> = {}) => ({ slug, name: 'Date Stepper', language: 'en', markdown: '# Date Stepper\n\nA date with arrows.', ...extra })

describe('pattern requests', () => {
  it('writes one Markdown file per request and lists it', async () => {
    const saved = await addRequest(location, input('date-stepper'))
    expect(saved).toMatchObject({ slug: 'date-stepper', name: 'Date Stepper', language: 'en', markdown: '# Date Stepper\n\nA date with arrows.' })
    expect(saved.created).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect((await readdir(location.directory)).sort()).toEqual(['README.md', 'date-stepper.md'])
    const text = await readFile(path.join(location.directory, 'date-stepper.md'), 'utf8')
    expect(text).toMatch(/^---\nslug: date-stepper\nname: "Date Stepper"\nstatus: requested\n/)
    expect(text).toContain('# Date Stepper')
    expect(await listRequests(location)).toEqual([saved])
  })

  it('keeps a name with quotes, colons and umlauts exactly', async () => {
    const name = 'Datums-„Stepper“: vor & zurück "heute"'
    await addRequest(location, input('datums-stepper', { name, language: 'de' }))
    expect((await listRequests(location))[0]).toMatchObject({ name, language: 'de' })
  })

  it('never notes a pattern twice', async () => {
    await addRequest(location, input('date-stepper'))
    expect(await failure(addRequest(location, input('date-stepper', { name: 'Another name' })))).toEqual({ status: 409, code: 'conflict' })
    expect(await listRequests(location)).toHaveLength(1)
    // The first file is untouched.
    expect(await readFile(path.join(location.directory, 'date-stepper.md'), 'utf8')).toContain('name: "Date Stepper"')
  })

  it('never notes a pattern the library already has', async () => {
    expect(await failure(addRequest(location, input('tooltip')))).toEqual({ status: 409, code: 'conflict' })
    expect(await listRequests(location)).toEqual([])
  })

  it('accepts only a plain slug, so a request can never be written outside its folder', async () => {
    for (const slug of ['../escape', '..', 'a/b', 'a\\b', '/etc/passwd', 'Upper-Case', 'with space', 'trailing-', '-leading', 'double--hyphen', '', 'a.md', 'x'.repeat(65), 'ünicode']) {
      expect(await failure(addRequest(location, input(slug))), slug).toEqual({ status: 400, code: 'bad_request' })
      expect(await failure(removeRequest(location, slug)), slug).toEqual({ status: 400, code: 'bad_request' })
    }
    expect(await readdir(base)).toEqual(['project'])
    expect(await readdir(location.root)).toEqual(['src'])
  })

  it('refuses incomplete or oversized input', async () => {
    expect(await failure(addRequest(location, null))).toEqual({ status: 400, code: 'bad_request' })
    expect(await failure(addRequest(location, { slug: 'a-b' }))).toEqual({ status: 400, code: 'bad_request' })
    expect(await failure(addRequest(location, input('a-b', { name: '   ' })))).toEqual({ status: 400, code: 'bad_request' })
    expect(await failure(addRequest(location, input('a-b', { name: 'two\nlines' })))).toEqual({ status: 400, code: 'bad_request' })
    expect(await failure(addRequest(location, input('a-b', { name: 'x'.repeat(121) })))).toEqual({ status: 400, code: 'bad_request' })
    expect(await failure(addRequest(location, input('a-b', { markdown: '  ' })))).toEqual({ status: 400, code: 'bad_request' })
    expect(await failure(addRequest(location, input('a-b', { markdown: 'x'.repeat(200_001) })))).toEqual({ status: 400, code: 'bad_request' })
    expect(await failure(addRequest(location, input('a-b', { slug: 7 })))).toEqual({ status: 400, code: 'bad_request' })
  })

  it('treats an unknown language as English', async () => {
    expect((await addRequest(location, input('a-b', { language: 'fr' }))).language).toBe('en')
  })

  it('removes a request, and only a request', async () => {
    await addRequest(location, input('date-stepper'))
    // A file somebody else put into the folder.
    await writeFile(path.join(location.directory, 'notes.md'), '# My notes\n')
    expect(await failure(removeRequest(location, 'notes'))).toEqual({ status: 404, code: 'not_found' })
    expect(await failure(removeRequest(location, 'missing'))).toEqual({ status: 404, code: 'not_found' })
    await removeRequest(location, 'date-stepper')
    expect((await readdir(location.directory)).sort()).toEqual(['README.md', 'notes.md'])
    // Files of others are not listed as requests either.
    expect(await listRequests(location)).toEqual([])
  })

  it('lists nothing when the folder does not exist', async () => {
    expect(await listRequests({ root: location.root, directory: path.join(base, 'nowhere') })).toEqual([])
  })
})
