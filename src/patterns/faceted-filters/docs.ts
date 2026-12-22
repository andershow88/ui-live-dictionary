import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { FacetedFiltersConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Faceted filters let people narrow a collection along several independent dimensions, such as brand, type and price. Each option shows how many results it would produce, applied filters are summarised as removable chips, and results update immediately.',
    howItWorks:
      'Options inside one facet combine with OR, facets combine with AND. The count next to an option is the number of results you would get if you chose it, computed from the selections in the other facets. Options that would return nothing are disabled but still show their count (0). Every change updates the list at once: items that drop out fade where they were, items that stay glide to their new position (FLIP), new ones fade in, the result count changes and a polite live region announces it.',
    trigger: 'Toggling a facet option, removing a chip or choosing Clear all.',
    whyUseful:
      'People can explore a collection without guessing: counts show where results are, disabled empty options prevent dead ends, and chips summarise the current state.',
    userExperience:
      'Choices feel direct. The list answers each click, numbers shift to show what remains, and nothing requires an Apply button.',
    commonlyUsed: ['E-commerce category pages', 'Job and candidate search', 'Document and asset libraries', 'Travel and booking results'],
  },
  technical: {
    animationProperties: ['transform: translate() (FLIP for results that stay)', 'opacity and transform: scale() (results that appear, and copies of results that drop out)', 'opacity (reduced motion)'],
    implementationTechniques: [
      'Selection state per facet; AND across facets, OR within a facet',
      'Facet counts computed from the data while ignoring the facet being counted, so its own alternatives stay visible',
      'Disabling (or hiding) options whose count is 0 unless they are currently selected',
      'FLIP via data-flip-id for results that persist; a short scale and opacity entrance for new results',
      'Results that drop out are already gone from the DOM when the list re-renders, so a copy of each is taken first and faded out in an aria-hidden overlay above the list, then removed',
      'Applied-filter chips with real buttons and clear remove labels',
      'A polite live region for the result count',
    ],
    suggestedTiming: '250–400 ms for results that move and appear; results that drop out fade in about 60 % of that, so the gaps clear before the other cards arrive.',
    suggestedEasing: 'Ease-out such as cubic-bezier(0.22, 1, 0.36, 1) for results that move and appear; an accelerating curve such as cubic-bezier(0.4, 0, 1, 1) for results that leave.',
    performance: [
      'Compute counts in one pass per change; for large data sets compute them on the server or with indexes.',
      'Animate only transform and opacity, and skip the animation when many items change at once.',
      'Keep the fading copies out of the layout and the accessibility tree (absolute position, aria-hidden, pointer-events: none) and remove each one when its animation finishes.',
      'Debounce updates when each change triggers a network request, and keep the previous results visible while loading.',
    ],
    accessibility: [
      'Group options in fieldset and legend elements and use native checkboxes.',
      'Announce the new result count politely ("7 products match") instead of moving focus.',
      'Disabled options remain in the DOM with their count visible, so their absence is explained.',
      'Chip remove buttons include "Remove filter:" as screen reader text and the visible filter name, so the accessible name contains the visible label.',
      'Provide Clear all and keep keyboard focus on a sensible element after a chip is removed.',
    ],
  },
  bestPractices: {
    whenToUse: ['Collections large enough that browsing is slow', 'Items described by several independent attributes', 'Pages where people do not know the exact name of what they want'],
    whenNotToUse: ['Small lists, where filtering adds more controls than items', 'Single-attribute narrowing, where a simple filter or tabs work better'],
    recommendedBehavior: [
      'Show counts that reflect the current selection in other facets',
      'Update results immediately instead of requiring an Apply button, unless each update is very expensive',
      'Display applied filters as removable chips with a Clear all action',
      'Disable or hide options with zero results and make clear why',
      'Keep a stable layout so controls do not move under the pointer',
    ],
    commonMistakes: [
      'Counts that ignore the other selections, so people get empty results after clicking',
      'Using OR between facets so that more filters widen the results',
      'Reloading the page and losing scroll position or expanded groups',
      'Removing options entirely so the facet seems to change by itself',
      'No indication of what is currently applied',
    ],
    mobile: ['Move facets into a full-height panel or sheet with a sticky "Show 7 results" button, and keep chips above the results.'],
    reducedMotion:
      'With reduced motion, results do not travel or scale: the list changes at once with a brief 140 ms opacity change, results that drop out fade over the same 140 ms, and counts, chips and announcements carry the information.',
  },
  useCases: [
    { context: 'Retail', example: 'Filter headphones by brand, type and price range.' },
    { context: 'Recruiting', example: 'Narrow candidates by role, location and availability.' },
    { context: 'Content libraries', example: 'Find assets by format, owner and date.' },
  ],
  references: [
    { title: 'Filters vs. Facets: Definitions', url: 'https://www.nngroup.com/articles/filters-vs-facets/', source: 'Nielsen Norman Group' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'Status Messages (WCAG)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'FLIP Your Animations', url: 'https://aerotwist.com/blog/flip-your-animations/', source: 'Paul Lewis' },
  ],
}

export function implementation(config: FacetedFiltersConfig): ReturnType<DocsModule<FacetedFiltersConfig>['implementation']> {
  const { duration, easing, emptyOptions } = config
  const exit = Math.max(80, Math.round(duration * 0.6))
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: `Facet counts that ignore their own facet, ${emptyOptions === 'disable' ? 'disabled' : 'hidden'} empty options and a FLIP transition for the results: leaving results fade out over ${exit} ms while the rest move over ${duration} ms.`,
      code: `import { useLayoutEffect, useRef, useState } from 'react'

type Facet = 'brand' | 'type' | 'price'
type Selection = Record<Facet, string[]>
const FACETS: Facet[] = ['brand', 'type', 'price']
type Item = { id: string; name: string } & Record<Facet, string>

// AND across facets, OR within a facet; "ignore" leaves one facet out (for its own counts).
const matches = (item: Item, sel: Selection, ignore?: Facet) =>
  FACETS.every((f) => f === ignore || sel[f].length === 0 || sel[f].includes(item[f]))

export function Catalog({ items, options }: { items: Item[]; options: Record<Facet, string[]> }) {
  const [sel, setSel] = useState<Selection>({ brand: [], type: [], price: [] })
  const [message, setMessage] = useState('')
  const grid = useRef<HTMLUListElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const first = useRef(new Map<string, DOMRect>())
  const leaving = useRef<Array<{ copy: HTMLElement; rect: DOMRect }>>([])
  const results = items.filter((item) => matches(item, sel))

  const count = (facet: Facet, value: string) =>
    items.filter((item) => matches(item, sel, facet) && item[facet] === value).length

  function toggle(facet: Facet, value: string) {
    const next = { ...sel, [facet]: sel[facet].includes(value) ? sel[facet].filter((v) => v !== value) : [...sel[facet], value] }
    const stays = new Set(items.filter((i) => matches(i, next)).map((i) => i.id))
    first.current.clear()                                                    // First
    leaving.current = []
    grid.current?.querySelectorAll<HTMLElement>('[data-id]').forEach((el) => {
      const rect = el.getBoundingClientRect()
      first.current.set(el.dataset.id!, rect)
      if (stays.has(el.dataset.id!)) return
      // React removes this result on the next render: keep a copy (without list semantics) to fade out.
      const copy = document.createElement('div')
      copy.className = el.className
      copy.append(...el.cloneNode(true).childNodes)
      leaving.current.push({ copy, rect })
    })
    setSel(next)
    const n = items.filter((i) => matches(i, next)).length
    setMessage(\`\${n} \${n === 1 ? 'product matches' : 'products match'}\`)
  }

  useLayoutEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const box = layer.current?.getBoundingClientRect()
    for (const { copy, rect } of leaving.current.splice(0)) {               // Exits, where they were
      if (!layer.current || !box) break
      Object.assign(copy.style, {
        position: 'absolute', margin: '0',
        left: \`\${rect.left - box.left}px\`, top: \`\${rect.top - box.top}px\`,
        width: \`\${rect.width}px\`, height: \`\${rect.height}px\`,
      })
      layer.current.append(copy)
      const frames = reduce ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1 }, { opacity: 0, transform: 'scale(0.96)' }]
      copy.animate(frames, { duration: reduce ? 140 : ${exit}, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' })
        .finished.then(() => copy.remove(), () => copy.remove())
    }
    if (reduce) return
    grid.current?.querySelectorAll<HTMLElement>('[data-id]').forEach((el) => {
      const before = first.current.get(el.dataset.id!)
      const after = el.getBoundingClientRect()
      const frames = before
        ? [{ transform: \`translate(\${before.left - after.left}px, \${before.top - after.top}px)\` }, { transform: 'none' }]
        : [{ opacity: 0, transform: 'scale(0.96)' }, { opacity: 1, transform: 'none' }]
      el.animate(frames, { duration: ${duration}, easing: '${easing}' })
    })
  }, [sel])

  return (
    <>
      {FACETS.map((facet) => (
        <fieldset key={facet}>
          <legend>{facet}</legend>
          {options[facet].map((value) => {
            const n = count(facet, value)
            const checked = sel[facet].includes(value)
            ${emptyOptions === 'hide' ? "if (n === 0 && !checked) return null\n            " : ''}return (
              <label key={value}>
                <input type="checkbox" checked={checked} disabled={n === 0 && !checked} onChange={() => toggle(facet, value)} />
                {value} <span>{n}</span>
              </label>
            )
          })}
        </fieldset>
      ))}
      <p>{results.length} results</p>
      <div style={{ position: 'relative' }}>
        <ul ref={grid}>{results.map((item) => <li key={item.id} data-id={item.id}>{item.name}</li>)}</ul>
        {/* Copies of results that drop out fade here, above the list. React renders nothing into it. */}
        <div ref={layer} aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
      </div>
      <p role="status" aria-live="polite" className="sr-only">{message}</p>
    </>
  )
}`,
      notes: [
        'The overlay has no overflow clipping: when the list gets shorter, copies of results further down still fade where they were.',
        'If the results scroll inside their own container, put the overlay over that container and clip it (overflow: hidden) to the visible area.',
      ],
    },
  ]
}

export function prompt(config: FacetedFiltersConfig): string {
  const { duration, easing, emptyOptions } = config
  return `Build a "Faceted Filters" product list in React and TypeScript.

Content: 18 headphones (brand, type, price, rating) and three facet groups (Brand, Type, Price range) rendered as fieldset/legend with native checkboxes.

Behaviour
- Options inside a facet combine with OR, facets combine with AND. Each option shows a live count: the number of results it would give given the selections in the other facets (ignore the option's own facet when counting).
- Options whose count is 0 are ${emptyOptions === 'disable' ? 'disabled but still show "0"' : 'hidden'} unless they are currently selected.
- Results update immediately, without an Apply button. Items that stay move with a FLIP animation and new items fade and scale in, over ${duration} ms with ${easing}. Items that drop out are already removed from the DOM when the list re-renders, so take a copy of each one before the state change and fade it out where it was, in an aria-hidden, pointer-events: none overlay above the list, over ${Math.max(80, Math.round(duration * 0.6))} ms with an accelerating curve (cubic-bezier(0.4, 0, 1, 1)); remove each copy when its animation finishes. With prefers-reduced-motion: reduce, use 140 ms opacity changes only.
- Applied filters appear as chips with a remove button (accessible name "Remove filter: Aurelle", containing the visible text) and a "Clear all" button. Show "N results" in the header.

Accessibility: announce the result count in a polite live region ("7 products match"), keep visible focus indicators, targets of at least 24 x 24 px, and do not move focus on update.`
}
