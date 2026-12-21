/** Scrolls the containers of a range so that the range sits in the middle of each one. */

function scrollsVertically(element: Element) {
  const { overflowY } = getComputedStyle(element)
  return /auto|scroll|overlay/.test(overflowY) && element.scrollHeight > element.clientHeight
}

/**
 * Centres `range` in its nearest scroll container, then that container in the next one, and so on outwards
 * (the page's main area is `#main`; a pattern can scroll inside itself). `smooth` is false with reduced motion.
 */
export function centerRange(range: Range, smooth: boolean) {
  if (typeof range.getBoundingClientRect !== 'function') return
  const behavior: ScrollBehavior = smooth ? 'smooth' : 'instant'
  let middle = range.getBoundingClientRect()
  let centre = middle.top + middle.height / 2
  const start = range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement
  for (let element = start; element; element = element.parentElement) {
    if (!scrollsVertically(element)) continue
    const box = element.getBoundingClientRect()
    const wanted = box.top + box.height / 2
    const max = element.scrollHeight - element.clientHeight
    const target = Math.min(max, Math.max(0, element.scrollTop + (centre - wanted)))
    const moved = target - element.scrollTop
    if (Math.abs(moved) < 1) continue
    element.scrollTo({ top: target, behavior })
    // What is still to be moved by the containers around this one.
    centre -= moved
  }
}
