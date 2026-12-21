// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/*
 * A colour class works only if the theme (`@theme inline` in src/index.css) names its colour. Without that entry
 * Tailwind writes no rule and says nothing: `text-accent-blue-foreground` left dark text on the accent of ten
 * demonstrations, and `bg-highlight` made a flash invisible.
 */

const ROOT = path.resolve(import.meta.dirname, '../..')
const names = (file: string, pattern: RegExp) => new Set([...readFileSync(path.join(ROOT, file), 'utf8').matchAll(pattern)].map((match) => match[1]))

const TOKENS = names('src/styles/tokens.css', /--([a-z][a-z0-9-]*)\s*:/g)
const THEME = names('src/index.css', /--color-([a-z][a-z0-9-]*)\s*:/g)

const UTILITY = /(?<![\w-])(?:bg|text|border(?:-[trblxyse])?|ring|ring-offset|outline|fill|stroke|from|via|to|decoration|divide|caret|accent|placeholder|shadow)-([a-z][a-z0-9-]*)(?![\w-])/g

/** Meant as a colour of the design system: the name of a token, or the name of a colour with something added to it. (`border-radius` is a property.) */
const meant = (name: string) => name !== 'radius' && (TOKENS.has(name) || [...THEME].some((colour) => name.startsWith(`${colour}-`)))

/** The classes of a source that mean a colour of the design system the theme does not have. */
const withoutRule = (source: string) => [...source.matchAll(UTILITY)].filter(([, name]) => meant(name) && !THEME.has(name)).map(([name]) => name)

/** Every source with classes. The code shown in the documentation is for other projects and is left out. */
const SOURCES = readdirSync(path.join(ROOT, 'src'), { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.tsx') && !file.endsWith('.test.tsx'))

describe('colour classes', () => {
  it('name a colour of the theme', () => {
    expect(SOURCES.length).toBeGreaterThan(150)
    const broken = SOURCES.flatMap((file) => withoutRule(readFileSync(path.join(ROOT, 'src', file), 'utf8')).map((name) => `${file}: ${name}`))
    expect(broken).toEqual([])
  })

  it('are recognised by this test, also behind a variant and with an opacity', () => {
    expect(withoutRule("className={cn('p-2 bg-highlight', on && 'hover:text-highlight/50')} border-t-highlight")).toEqual(['bg-highlight', 'text-highlight', 'border-t-highlight'])
    expect(withoutRule("'bg-accent-blue text-accent-blue-foreground'")).toEqual(['text-accent-blue-foreground'])
    expect(withoutRule("'bg-muted text-sm text-success-text border-border bg-[var(--highlight)] from-black/50'")).toEqual([])
  })
})
