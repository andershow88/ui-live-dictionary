// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/*
 * `outline-none` also sets the style every later outline takes (`--tw-outline-style`). `outline-none
 * focus-visible:outline-2` therefore draws nothing at all, and Tailwind says nothing about it: the list of
 * conversations, the thinking gauge and seven demonstrations gave no sign of the keyboard focus that way. The width
 * comes with its style (`focus-visible:outline-solid`), always, because the two classes often stand in different
 * strings and only the element knows both.
 */

const ROOT = path.resolve(import.meta.dirname, '../..')
const WIDTH = /(?<![\w-])((?:[\w-]+(?:\[[^\]\s]*\])?(?:\/[\w-]+)?:)*(?:focus|focus-visible|focus-within|group-focus[\w-]*(?:\/[\w-]+)?|peer-focus[\w-]*(?:\/[\w-]+)?):)outline-(?:\d|\[)/g

/** The focus outlines of a source that have a width and no style beside it. */
const withoutStyle = (source: string) =>
  source.split('\n').flatMap((line, index) =>
    [...line.matchAll(WIDTH)].filter(([, variant]) => !['solid', 'dashed', 'dotted', 'double'].some((style) => line.includes(`${variant}outline-${style}`))).map(([name]) => `${index + 1}: ${name}`),
  )

const SOURCES = readdirSync(path.join(ROOT, 'src'), { recursive: true, encoding: 'utf8' }).filter((file) => file.endsWith('.tsx') && !file.endsWith('.test.tsx'))

describe('focus outlines', () => {
  it('have a style beside their width', () => {
    expect(SOURCES.length).toBeGreaterThan(150)
    expect(SOURCES.flatMap((file) => withoutStyle(readFileSync(path.join(ROOT, 'src', file), 'utf8')).map((found) => `${file}:${found}`))).toEqual([])
  })

  it('are recognised by this test', () => {
    expect(withoutStyle("'outline-none focus-visible:outline-2 focus-visible:outline-focus'")).toEqual(['1: focus-visible:outline-2'])
    expect(withoutStyle("'x'\n'focus-within:outline-2'")).toEqual(['2: focus-within:outline-2'])
    expect(withoutStyle("'dark:focus-visible:outline-[3px] focus-visible:outline-solid'")).toEqual(['1: dark:focus-visible:outline-['])
    expect(withoutStyle("'outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2'")).toEqual([])
    expect(withoutStyle("'focus-visible:outline-none hover:outline-2'")).toEqual([])
  })
})
