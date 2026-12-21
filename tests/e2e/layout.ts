/**
 * Looks at the stages on the page as they are drawn at this moment, with the eyes of a person: a control or a text
 * that the edge of the stage, or of a box that does not scroll, cuts off; a control or a text that something else of
 * the demonstration lies on; two texts on each other. Runs in the page (`page.evaluate(inspectStages)`), so it uses
 * nothing from outside its own body.
 *
 * Not a finding: what a scrolling area holds below or above its visible part (a list scrolls by design; it can be
 * scrolled to), a text that ends in an ellipsis, what a closed part holds (a box without height or width, the 1 px
 * box of a text for screen readers), and what covers an element that lets the pointer through (`pointer-events:
 * none`): the browser does not find such an element at a point, so the check cannot tell what lies on it. Two texts
 * on each other are found all the same.
 *
 * A finding all the same: an area that can be scrolled sideways at rest (lists, tables and forms are laid out to fit
 * the width; a strip that scrolls sideways on purpose is listed as intended), and a part named in `whole` (selectors)
 * that is not in view whole, a scrolling area included: a part that must show although an area that can scroll
 * holds it, as a last resort for a stage lower than the layout expects. A selector that finds nothing is a finding.
 *
 * `outside` names a stage that the window or an element of the page cuts: what it shows could not be judged.
 */
export function inspectStages(whole: string[] = []): { sizes: string[]; findings: string[]; outside: string[] } {
  const findings = new Set<string>()
  const matched = new Set<string>()
  const sizes: string[] = []
  const outside: string[] = []
  const stages = [...document.querySelectorAll<HTMLElement>('[data-stage-size="stage"]')]
  stages.forEach((stage, index) => {
    const root = stage.querySelector<HTMLElement>('[data-demo-root]')
    if (!root) return
    const side = stages.length > 1 ? (index === 0 ? 'baseline' : 'enhanced') : 'demo'
    sizes.push(`${root.clientWidth}x${root.clientHeight}`)
    const frame = root.getBoundingClientRect()
    if (frame.left < 0 || frame.top < 0 || frame.right > innerWidth || frame.bottom > innerHeight) outside.push(`${side}: beyond the window`)
    for (let p = stage.parentElement; p && p !== document.body; p = p.parentElement) {
      const style = getComputedStyle(p)
      if (style.overflowX === 'visible' && style.overflowY === 'visible') continue
      const clip = p.getBoundingClientRect()
      if (frame.left < clip.left - 1 || frame.top < clip.top - 1 || frame.right > clip.right + 1 || frame.bottom > clip.bottom + 1) outside.push(`${side}: cut by ${p.tagName.toLowerCase()}`)
    }

    const name = (element: Element) => element.closest('[data-demo]')?.getAttribute('data-demo') ?? element.tagName.toLowerCase()
    const shown = (element: Element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !element.closest('.sr-only')
    type Seen = { left: number; top: number; right: number; bottom: number; width: number; height: number; scrolls: boolean; closed: boolean; ellipsis: boolean }
    /** The part of a box that is in view: cut by every ancestor that clips, up to the stage. `own`: the element clips too. */
    const inView = (element: Element, box: DOMRect, own: boolean): Seen => {
      let { left, top, right, bottom } = box
      let scrolls = false
      let closed = false
      let ellipsis = false
      for (let p: Element | null = element; p && p !== root.parentElement; p = p.parentElement) {
        const style = getComputedStyle(p)
        if (style.textOverflow === 'ellipsis') ellipsis = true
        if ((!own && p === element) || (style.overflowX === 'visible' && style.overflowY === 'visible')) continue
        const clip = p.getBoundingClientRect()
        if (clip.width <= 1 || clip.height <= 1) closed = true
        if ((left < clip.left || top < clip.top || right > clip.right || bottom > clip.bottom) && /(auto|scroll)/.test(style.overflowX + style.overflowY)) scrolls = true
        left = Math.max(left, clip.left)
        top = Math.max(top, clip.top)
        right = Math.min(right, clip.right)
        bottom = Math.min(bottom, clip.bottom)
      }
      left = Math.max(left, frame.left)
      top = Math.max(top, frame.top)
      right = Math.min(right, frame.right)
      bottom = Math.min(bottom, frame.bottom)
      return { left, top, right, bottom, width: Math.max(0, right - left), height: Math.max(0, bottom - top), scrolls, closed, ellipsis }
    }
    /**
     * The element of the demonstration that the pointer would meet at a point (the overlay of the stage does not count).
     * `seen`: only an element that can be seen; a clear layer (a progress layer at rest) hides no text, but it does
     * catch the pointer, so for a control it counts.
     */
    const topmost = (x: number, y: number, seen: boolean) =>
      document.elementsFromPoint(x, y).find((e) => root.contains(e) && e !== root && !e.closest('[data-demo-overlay]') && (!seen || shown(e)))
    const related = (a: Element, b: Element) => a === b || a.contains(b) || b.contains(a)
    /**
     * What lies on a box, at its middle and near its four corners; `part`: the middle is free. A box narrower than
     * 16 px (a digit, a separator) is tried at its middle only: near its corners the box of the word beside it begins.
     */
    const covered = (box: Seen, element: Element, seen: boolean, also: (hit: Element) => boolean = () => false) => {
      const points = box.width < 16 ? [[0.5, 0.5]] : [[0.5, 0.5], [0.12, 0.22], [0.88, 0.22], [0.12, 0.78], [0.88, 0.78]]
      const strangers = points.map(([x, y]) => {
        const hit = topmost(box.left + box.width * x, box.top + box.height * y, seen)
        return hit && !related(hit, element) && !also(hit) ? hit : null
      })
      const by = strangers.find((hit) => hit !== null)
      return by ? { by, part: strangers[0] === null } : null
    }

    const controls = root.querySelectorAll('button, a[href], input, textarea, select, [role="button"], [role="switch"], [role="slider"], [role="tab"], [role="radio"], [role="checkbox"]')
    for (const control of controls) {
      if (!shown(control)) continue
      const box = control.getBoundingClientRect()
      if (box.width < 2 || box.height < 2) continue
      const seen = inView(control, box, false)
      if (seen.closed || seen.scrolls) continue
      const label = control.getAttribute('aria-label')
      const id = `${name(control)}${label ? ` “${label.slice(0, 32)}”` : ''}`
      if (seen.width < box.width * 0.6 || seen.height < box.height * 0.6) {
        findings.add(`${side} control cut off: ${id}`)
        continue
      }
      if (getComputedStyle(control).pointerEvents === 'none') continue
      const labels = control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement || control instanceof HTMLSelectElement ? [...(control.labels ?? [])] : []
      const hit = covered(seen, control, false, (e) => !!e.closest('label')?.contains(control) || labels.some((l) => l.contains(e)))
      if (hit) findings.add(`${side} control ${hit.part ? 'partly ' : ''}covered by ${name(hit.by)}: ${id}`)
    }

    for (const area of root.querySelectorAll('*')) {
      if (!/(auto|scroll)/.test(getComputedStyle(area).overflowX) || !shown(area)) continue
      if (area.scrollWidth - area.clientWidth > 1) findings.add(`${side} scrolls sideways: ${name(area)}`)
    }
    for (const selector of whole) {
      for (const part of root.querySelectorAll(selector)) {
        if (!shown(part)) continue
        matched.add(selector)
        const box = part.getBoundingClientRect()
        const seen = inView(part, box, false)
        if (seen.width < box.width - 1 || seen.height < box.height - 1) findings.add(`${side} not whole: ${selector}`)
      }
    }

    const texts: Array<{ label: string; parent: Element; left: number; right: number; top: number; bottom: number }> = []
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = (node.textContent ?? '').replace(/\s+/g, ' ').trim()
      const parent = node.parentElement
      if (!text || !parent || !shown(parent)) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      const label = `«${text.slice(0, 40)}» in ${name(parent)}`
      for (const rect of range.getClientRects()) {
        if (rect.width < 4 || rect.height < 6) continue
        const seen = inView(parent, rect, true)
        if (seen.closed || seen.scrolls) break
        // A line that ends in an ellipsis is shortened on purpose; one that an edge cuts across is not.
        if (seen.height < rect.height * 0.6 || (!seen.ellipsis && seen.width < rect.width * 0.85)) {
          findings.add(`${side} text cut off: ${label}`)
          break
        }
        if (seen.width < 4 || seen.height < 5) continue
        if (getComputedStyle(parent).pointerEvents !== 'none') {
          const hit = covered(seen, parent, true)
          if (hit) findings.add(`${side} text ${hit.part ? 'partly ' : ''}covered by ${name(hit.by)}: ${label}`)
        }
        // The ink of a line is about its middle 70 %.
        const inset = seen.height * 0.15
        texts.push({ label, parent, left: seen.left, right: seen.right, top: seen.top + inset, bottom: seen.bottom - inset })
      }
    }
    for (let i = 0; i < texts.length; i++) {
      for (let j = i + 1; j < texts.length; j++) {
        const [a, b] = [texts[i], texts[j]]
        if (a.parent === b.parent) continue
        const width = Math.min(a.right, b.right) - Math.max(a.left, b.left)
        const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
        if (width > 3 && height > 3) findings.add(`${side} text on text: ${a.label} / ${b.label}`)
      }
    }
  })
  for (const selector of whole) if (!matched.has(selector)) findings.add(`nothing shown for ${selector}`)
  return { sizes, findings: [...findings], outside }
}
