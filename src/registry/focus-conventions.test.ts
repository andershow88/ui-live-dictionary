import { describe, expect, it } from 'vitest'

/*
 * A demonstration runs with the real keyboard focus or with an emulated one (a card preview, Quick Look, the second
 * stage of a comparison, somebody who works with the keyboard), and must behave and look the same with either
 * (docs/ARCHITECTURE.md, The focus of a demonstration). What a demo asks the browser directly answers for the real
 * focus only, so demos ask the engine.
 */
const sources = import.meta.glob<string>('../patterns/*/demo.tsx', { query: '?raw', import: 'default', eager: true })

/** Without comments, so that a demo may explain the rule it follows. */
const code = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

const findings = (pattern: RegExp) =>
  Object.entries(sources).flatMap(([file, source]) =>
    code(source)
      .split('\n')
      .filter((line) => pattern.test(line))
      .map((line) => `${file.replace('../patterns/', '')}: ${line.trim().slice(0, 140)}`),
  )

describe('demos ask the engine for the focus', () => {
  it('covers every demo', () => {
    expect(Object.keys(sources).length).toBeGreaterThanOrEqual(114)
  })

  it('no demo reads document.activeElement: focusWithin() knows the emulated focus too', () => {
    expect(findings(/\bactiveElement\b/)).toEqual([])
  })

  it('no demo asks an element whether it matches :focus or :focus-visible: showsFocus() answers for both kinds of focus', () => {
    expect(findings(/matches\s*\??\.?\(\s*['"`][^'"`]*:focus/)).toEqual([])
    expect(findings(/querySelector(All)?\s*\(\s*['"`][^'"`]*:focus/)).toEqual([])
  })

  it('no demo writes a focus selector by hand: only the focus variants of the stylesheet answer the emulated focus', () => {
    expect(findings(/\[&?[^\]]*:focus|has-\[[^\]]*:focus|(group|peer)-\[[^\]]*:focus/)).toEqual([])
  })
})

/*
 * The clipboard is the person's. A browser lets a page that is in front write to it without being asked, and the
 * desktop application allows it always: a "Copy" that a script presses would replace what the person copied
 * somewhere else, whenever a demonstration plays. A demo that copies for real does it for a person's press only.
 */
describe('demos leave the clipboard to the person', () => {
  it('a demo writes to the clipboard only where it has checked that a person pressed (event.isTrusted)', () => {
    const writes = findings(/\bclipboard\b\s*\??\.\s*write(Text)?\s*\(/)
    expect(writes.filter((line) => !/\bisTrusted\b/.test(line))).toEqual([])
    // The check finds what it is meant to find.
    expect(writes.length).toBeGreaterThanOrEqual(2)
  })

  it('no demo reads the clipboard or copies through the document', () => {
    expect(findings(/\bclipboard\b\s*\??\.\s*read(Text)?\s*\(|execCommand\s*\(/)).toEqual([])
  })
})
