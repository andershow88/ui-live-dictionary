/**
 * Every text of the application shell is translated. Scans the sources (not the patterns: see
 * patterns.test.tsx) for texts that bypass the translator and for translator keys without a German entry.
 *
 *   npx vitest run src/i18n/coverage.test.ts                         — the whole application
 *   I18N_SCOPE=src/features/library npx vitest run src/i18n/coverage.test.ts   — one or more folders/files (comma-separated)
 */
import { describe, expect, it } from 'vitest'
import bundle, { conflicts } from './de'
import { markers, scanSource } from './scan'

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env ?? {}
const scope = (env.I18N_SCOPE ?? '').split(',').map((entry) => entry.trim()).filter(Boolean)

/** Not application text: the patterns have their own test; tests, the translations themselves and dev-only tools. */
const EXCLUDED = [/^src\/patterns\//, /\.test\.tsx?$/, /^src\/tests\//, /^src\/i18n\//, /^src\/app\/dev\//, /\.d\.ts$/]

const sources = import.meta.glob<string>(['/src/**/*.ts', '/src/**/*.tsx', '!/src/patterns/**'], { query: '?raw', import: 'default', eager: true })

const files = Object.keys(sources)
  .map((file) => file.replace(/^\//, ''))
  .filter((file) => !EXCLUDED.some((pattern) => pattern.test(file)))
  .filter((file) => scope.length === 0 || scope.some((entry) => file === entry || file.startsWith(entry.replace(/\/?$/, '/'))))
  .sort()

const scans = files.map((file) => ({ file, ...scanSource(file, sources[`/${file}`]) }))
const dictionary = bundle.dictionary

describe('application texts', () => {
  it('finds sources to check', () => {
    expect(files.length).toBeGreaterThan(0)
  })

  it('shows no text that bypasses the translator', () => {
    const raw = scans.flatMap((scan) => scan.raw.map((finding) => `${scan.file}:${finding.line}  ${finding.text}`))
    expect(raw, 'wrap these in t(…); write names and code that must stay as {"…"}').toEqual([])
    const chosen = scans.flatMap((scan) => scan.expressions.map((finding) => `${scan.file}:${finding.line}  ${finding.text}`))
    expect(chosen, 'text chosen inside a JSX expression: wrap each in t(…); a name or code that must stay moves into a constant').toEqual([])
  })

  it('has a German text for every key', () => {
    const missing = scans.flatMap((scan) => scan.keys.filter((key) => !Object.hasOwn(dictionary, key.text)).map((key) => `${scan.file}:${key.line}  ${key.text}`))
    expect(missing).toEqual([])
  })

  it('keeps placeholders and markup in every translation', () => {
    const broken = Object.entries(dictionary)
      .filter(([key, value]) => markers(key.includes('|') && !key.includes(' |') ? key.slice(key.indexOf('|') + 1) : key) !== markers(value))
      .map(([key, value]) => `${key}  →  ${value}`)
    expect(broken).toEqual([])
    expect(Object.entries(dictionary).filter(([, value]) => value.trim() === '').map(([key]) => key)).toEqual([])
  })

  it('translates the same text the same way everywhere', () => {
    expect(conflicts).toEqual([])
  })

  it.skipIf(scope.length > 0)('has no unused German texts', () => {
    const used = new Set(scans.flatMap((scan) => scan.keys.map((key) => key.text)))
    expect(Object.keys(dictionary).filter((key) => !used.has(key))).toEqual([])
  })
})
