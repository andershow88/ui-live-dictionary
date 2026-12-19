/**
 * Decides how many middle breadcrumb items to collapse into the "…" menu.
 *
 * The first item (the root) and the last `tail` items are never collapsed. Collapsing starts with the item
 * after the root and moves toward the current page, so the user keeps the start and the end of the path.
 * `widths` are the natural widths of all items; `separator` is the width of one separator and `ellipsis` the
 * width of the "…" button. Returns the smallest count of hidden items that makes the trail fit, or the largest
 * possible count when even that does not fit (the last item is then truncated with CSS).
 */
export function computeCollapse(widths: number[], available: number, options: { separator: number; ellipsis: number; tail: number }): number {
  const count = widths.length
  if (count < 3 || available <= 0) return 0
  const maxHidden = Math.max(0, count - 1 - Math.max(1, options.tail))
  const sum = (from: number, to: number) => widths.slice(from, to).reduce((total, width) => total + width, 0)
  for (let hidden = 0; hidden <= maxHidden; hidden++) {
    const visibleItems = count - hidden
    const separators = hidden === 0 ? count - 1 : visibleItems // root … tail: one separator per visible item boundary, plus the ellipsis
    const total = sum(0, 1) + sum(1 + hidden, count) + separators * options.separator + (hidden > 0 ? options.ellipsis : 0)
    if (total <= available) return hidden
  }
  return maxHidden
}
