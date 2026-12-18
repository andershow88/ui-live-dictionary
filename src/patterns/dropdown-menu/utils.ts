export interface Box {
  left: number
  top: number
  width: number
  height: number
}

export interface Placement {
  left: number
  top: number
  /** Side of the trigger the menu opens on. */
  side: 'bottom' | 'top'
  /** Which edge of the menu is aligned with the trigger. */
  align: 'start' | 'end'
  /** Point inside the menu (px, from its top-left corner) that the animation grows from. */
  originX: number
  originY: number
}

/**
 * Places a menu next to a trigger, inside `bounds` (all values relative to the same origin).
 * Preferred placement is below the trigger, start-aligned; it flips to the top when the bottom
 * has too little room (and the top has more), and to end alignment when it would overflow
 * horizontally. The origin is derived from the final placement.
 */
export function computePlacement(
  trigger: Box,
  menu: { width: number; height: number },
  bounds: { width: number; height: number },
  options: { gap?: number; margin?: number; originMode?: 'trigger' | 'corner' } = {},
): Placement {
  const gap = options.gap ?? 6
  const margin = options.margin ?? 8
  const spaceBelow = bounds.height - (trigger.top + trigger.height) - gap - margin
  const spaceAbove = trigger.top - gap - margin
  const side: Placement['side'] = spaceBelow >= menu.height || spaceBelow >= spaceAbove ? 'bottom' : 'top'

  const startLeft = trigger.left
  const endLeft = trigger.left + trigger.width - menu.width
  const fitsStart = startLeft + menu.width <= bounds.width - margin
  const fitsEnd = endLeft >= margin
  const align: Placement['align'] = fitsStart || !fitsEnd ? 'start' : 'end'

  const rawLeft = align === 'start' ? startLeft : endLeft
  const left = Math.max(margin, Math.min(rawLeft, bounds.width - menu.width - margin))
  const rawTop = side === 'bottom' ? trigger.top + trigger.height + gap : trigger.top - gap - menu.height
  const top = Math.max(margin, Math.min(rawTop, bounds.height - menu.height - margin))

  const triggerCenterX = trigger.left + trigger.width / 2
  const originX =
    options.originMode === 'corner'
      ? align === 'start' ? 0 : menu.width
      : Math.max(0, Math.min(menu.width, triggerCenterX - left))
  const originY = side === 'bottom' ? 0 : menu.height
  return { left, top, side, align, originX, originY }
}
