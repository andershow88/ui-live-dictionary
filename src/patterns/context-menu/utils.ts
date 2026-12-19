export type ContextMenuPlacement = {
  left: number
  top: number
  /** Point inside the menu (px from its top-left corner) the open animation grows from: the pointer position. */
  originX: number
  originY: number
  /** Side on which a submenu opens. */
  subSide: 'left' | 'right'
  /** Pixels the submenu is pulled back over its parent when it fits on neither side (narrow demos). */
  subShift: number
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

/**
 * Places a context menu so that one corner sits at the pointer. When the menu would cross the right or
 * bottom edge of `bounds` it opens to the left / above the pointer instead, and the result is clamped
 * inside the bounds. With `flip: false` it is placed at the pointer unconditionally (and may be clipped).
 * All coordinates are relative to the same origin (the demo surface).
 */
export function placeContextMenu(
  point: { x: number; y: number },
  menu: { width: number; height: number },
  bounds: { width: number; height: number },
  options: { margin?: number; flip?: boolean; submenuWidth?: number } = {},
): ContextMenuPlacement {
  const margin = options.margin ?? 8
  const flip = options.flip ?? true
  let left = point.x
  let top = point.y
  let originX = 0
  let originY = 0
  if (flip) {
    if (left + menu.width > bounds.width - margin) {
      left = point.x - menu.width
      originX = menu.width
    }
    if (top + menu.height > bounds.height - margin) {
      top = point.y - menu.height
      originY = menu.height
    }
    left = clamp(left, margin, Math.max(margin, bounds.width - menu.width - margin))
    top = clamp(top, margin, Math.max(margin, bounds.height - menu.height - margin))
    originX = clamp(point.x - left, 0, menu.width)
    originY = clamp(point.y - top, 0, menu.height)
  } else {
    originX = 0
    originY = 0
  }
  const subWidth = options.submenuWidth ?? 188
  const subSide = left + menu.width + subWidth > bounds.width - margin && left - subWidth >= margin ? 'left' : 'right'
  const fitsRight = left + menu.width + subWidth <= bounds.width - margin
  const subShift = subSide === 'right' && !fitsRight ? clamp(left + menu.width + subWidth - (bounds.width - margin), 0, menu.width - 40) : 0
  return { left, top, originX, originY, subSide, subShift }
}
