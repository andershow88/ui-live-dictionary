import { describe, expect, it } from 'vitest'
import { findMatches, foldQuery, sameResult, selectionQuery, domVisibility, type Visibility } from './search'

const BLOCKS = new Set(['DIV', 'P', 'LI', 'UL', 'BR', 'BODY', 'SECTION', 'DETAILS', 'SUMMARY'])

/** jsdom has no layout: everything is shown, the block elements break, and a test can name what is hidden. */
function visibility(overrides: Partial<Visibility> = {}): Visibility {
  return {
    removed: () => false,
    textHidden: () => false,
    rangeHidden: () => false,
    breaks: (element) => BLOCKS.has(element.tagName),
    ...overrides,
  }
}

function page(html: string) {
  const root = document.createElement('div')
  root.innerHTML = html
  document.body.append(root)
  return root
}

function texts(root: Element, query: string, options: Parameters<typeof findMatches>[2] = { visibility: visibility() }) {
  const result = findMatches(root, query, { visibility: visibility(), ...options })
  return { ...result, texts: result.ranges.map((range) => range.toString()) }
}

describe('findMatches', () => {
  it('finds every match in document order, ignoring case', () => {
    const root = page('<p>Tooltip and TOOLTIP</p><p>a tooltip</p>')
    expect(texts(root, 'tooltip').texts).toEqual(['Tooltip', 'TOOLTIP', 'tooltip'])
  })

  it('finds nothing for an empty or white query', () => {
    const root = page('<p>some text</p>')
    expect(texts(root, '').ranges).toHaveLength(0)
    expect(texts(root, '   ').ranges).toHaveLength(0)
    expect(foldQuery('  ')).toBe('')
  })

  it('matches umlauts and ß as themselves, and does not strip accents', () => {
    const root = page('<p>Größe der Äpfel, STRASSE und Straße</p>')
    expect(texts(root, 'größe').texts).toEqual(['Größe'])
    expect(texts(root, 'ÄPFEL').texts).toEqual(['Äpfel'])
    expect(texts(root, 'straße').texts).toEqual(['Straße'])
    expect(texts(root, 'apfel').ranges).toHaveLength(0)
  })

  it('keeps offsets valid where lower-casing changes the length', () => {
    // "İ" (U+0130) lower-cases to two code units.
    const root = page('<p>İstanbul and istanbul</p>')
    const { ranges } = texts(root, 'stanbul')
    expect(ranges).toHaveLength(2)
    expect(ranges.map((range) => range.toString())).toEqual(['stanbul', 'stanbul'])
    expect(texts(root, 'İ').ranges[0].toString()).toBe('İ')
  })

  it('does not split a surrogate pair', () => {
    const root = page('<p>a 😀 b 😀</p>')
    expect(texts(root, '😀').texts).toEqual(['😀', '😀'])
  })

  it('finds a match across inline elements', () => {
    const root = page('<p>Tool<b>tip</b> and <i>Tool</i>tip</p>')
    const { ranges } = texts(root, 'tooltip')
    expect(ranges).toHaveLength(2)
    expect(ranges[0].toString()).toBe('Tooltip')
    expect(ranges[0].startContainer).not.toBe(ranges[0].endContainer)
  })

  it('never finds a match across a block boundary', () => {
    const root = page('<p>end of one Tool</p><p>tip start</p><div>x<br>y</div>')
    expect(texts(root, 'tooltip').ranges).toHaveLength(0)
    expect(texts(root, 'xy').ranges).toHaveLength(0)
    expect(texts(root, 'one tool').ranges).toHaveLength(1)
  })

  it('treats runs of whitespace as one space', () => {
    const root = page('<p>first\n      second&nbsp; third</p>')
    expect(texts(root, 'first second third').ranges).toHaveLength(1)
    expect(texts(root, 'first   second').ranges).toHaveLength(1)
  })

  it('skips script, style, form controls and the find bar', () => {
    const root = page(
      '<script>var needle = 1</script><style>.needle{}</style><textarea>needle</textarea><select><option>needle</option></select><search data-find-ignore>needle</search><p>needle</p>',
    )
    expect(texts(root, 'needle').ranges).toHaveLength(1)
  })

  it('skips [hidden] and the content of a closed details, but not its summary', () => {
    const root = page(
      '<p hidden>needle</p><details><summary>needle summary</summary><p>needle body</p></details><details open><summary>s</summary><p>needle open</p></details>',
    )
    expect(texts(root, 'needle').texts).toEqual(['needle', 'needle'])
    expect(texts(root, 'needle body').ranges).toHaveLength(0)
    expect(texts(root, 'needle open').ranges).toHaveLength(1)
  })

  it('does not skip aria-hidden text: sighted people see it', () => {
    const root = page('<p aria-hidden="true">needle</p>')
    expect(texts(root, 'needle').ranges).toHaveLength(1)
  })

  it('uses the injected visibility: removed elements, hidden text, and ranges nobody can see', () => {
    const root = page('<p class="gone">needle</p><p class="invisible">needle</p><p class="tiny">needle</p><p>needle</p>')
    const shown = texts(root, 'needle', {
      visibility: visibility({
        removed: (element) => element.classList.contains('gone'),
        textHidden: (element) => element.classList.contains('invisible'),
        rangeHidden: (range) => range.startContainer.parentElement?.classList.contains('tiny') ?? false,
      }),
    })
    expect(shown.ranges).toHaveLength(1)
    expect(shown.ranges[0].startContainer.parentElement?.className).toBe('')
  })

  it('stops at the limit and says that there are more', () => {
    const root = page('<p>' + 'a '.repeat(50) + '</p>')
    const capped = texts(root, 'a', { limit: 10 })
    expect(capped.ranges).toHaveLength(10)
    expect(capped.capped).toBe(true)
    const exact = texts(root, 'a', { limit: 50 })
    expect(exact.ranges).toHaveLength(50)
    expect(exact.capped).toBe(false)
  })

  it('does not overlap matches', () => {
    const root = page('<p>aaaa</p>')
    expect(texts(root, 'aa').ranges).toHaveLength(2)
  })
})

describe('domVisibility (what jsdom can answer)', () => {
  it('breaks at block elements and not at inline ones', () => {
    const root = page('<p>Tool<b>tip</b></p><p>x</p>')
    expect(domVisibility.breaks(root.querySelector('p')!)).toBe(true)
    expect(domVisibility.breaks(root.querySelector('b')!)).toBe(false)
    expect(domVisibility.breaks(document.createElement('br'))).toBe(true)
  })

  it('finds a match across inline elements and not across paragraphs with the default test', () => {
    const root = page('<p>Tool<b>tip</b></p><p>Tool</p><p>tip</p><div style="display:none">tooltip</div><span class="sr-only">tooltip</span>')
    const result = findMatches(root, 'tooltip', { visibility: { ...domVisibility, rangeHidden: () => false } })
    expect(result.ranges.map((range) => range.toString())).toEqual(['Tooltip'])
  })
})

describe('what the shell shows for a moment only', () => {
  it('is not searched: the find bar, a tooltip and a notice carry the attribute that leaves them out', () => {
    const root = page('<p>needle</p><div data-find-ignore=""><p>needle in a tooltip</p></div><section><div data-find-ignore><ol><li>needle in a notice</li></ol></div></section>')
    expect(texts(root, 'needle').texts).toEqual(['needle'])
  })
})

describe('sameResult', () => {
  const find = (root: Element, query: string, limit?: number) => findMatches(root, query, { visibility: visibility(), limit })

  it('is true for the same matches in the same places, found again', () => {
    const root = page('<p>needle and needle</p><p>a needle</p>')
    expect(sameResult(find(root, 'needle'), find(root, 'needle'))).toBe(true)
    expect(sameResult(find(root, 'zzz'), find(root, 'zzz'))).toBe(true)
    // Something else on the page changed.
    const before = find(root, 'needle')
    root.append(Object.assign(document.createElement('p'), { textContent: 'hay' }))
    expect(sameResult(before, find(root, 'needle'))).toBe(true)
  })

  it('is false when a match was added, taken away or moved, or when there are more than are counted', () => {
    const root = page('<p>needle and needle</p><p>a needle</p>')
    const before = find(root, 'needle')
    root.append(Object.assign(document.createElement('p'), { textContent: 'needle' }))
    expect(sameResult(before, find(root, 'needle'))).toBe(false)
    root.lastElementChild!.remove()
    expect(sameResult(before, find(root, 'needle'))).toBe(true)
    root.firstElementChild!.remove()
    expect(sameResult(before, find(root, 'needle'))).toBe(false)
    // As many matches as before, in other places.
    const other = page('<p>needle</p>')
    const first = find(other, 'needle')
    other.innerHTML = '<p>the needle</p>'
    expect(sameResult(first, find(other, 'needle'))).toBe(false)
    // The same first two, and the limit hides that there are more.
    const many = page('<p>needle needle needle</p>')
    expect(sameResult(find(many, 'needle', 2), find(many, 'needle', 3))).toBe(false)
    const capped = find(many, 'needle', 2)
    many.append(Object.assign(document.createElement('p'), { textContent: 'hay' }))
    expect(sameResult(capped, find(many, 'needle', 2))).toBe(true)
  })

  it('is false when the text of a match was replaced: the range that was found has collapsed', () => {
    const root = page('<p>needle</p>')
    const before = find(root, 'needle')
    // The same text again, in the same node, at the same place: a live range no longer covers it.
    ;(root.querySelector('p')!.firstChild as Text).data = 'needle'
    expect(before.ranges[0].toString()).toBe('')
    const after = find(root, 'needle')
    expect(after.ranges[0].toString()).toBe('needle')
    expect(sameResult(before, after)).toBe(false)
  })
})

describe('selectionQuery', () => {
  it('takes the first non-empty line, at most 200 characters', () => {
    const root = page('<p>first line<br>second line</p>')
    const selection = window.getSelection()!
    selection.selectAllChildren(root)
    expect(selectionQuery(selection)).not.toContain('\n')
    expect(selectionQuery(selection).length).toBeLessThanOrEqual(200)
    const long = page(`<p>${'x'.repeat(300)}</p>`)
    selection.selectAllChildren(long)
    expect(selectionQuery(selection)).toHaveLength(200)
    selection.removeAllRanges()
    expect(selectionQuery(selection)).toBe('')
  })
})
