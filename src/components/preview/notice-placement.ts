/** Placement of "What to Notice" labels (see DemoOverlay): beside the annotated element, never past the stage edge. */

export type NoticeSide = 'top' | 'bottom' | 'left' | 'right'
export type NoticeRect = { x: number; y: number; w: number; h: number }

/** Distance between the annotated element and the near edge of its label; the connector line spans it. */
export const NOTICE_GAP = 34
/** Minimum distance between a label and the stage edge. */
export const NOTICE_INSET = 8

const OPPOSITE: Record<NoticeSide, NoticeSide> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' }

export interface NoticeLayout {
  side: NoticeSide
  /** Top left corner of the label, in stage coordinates. */
  left: number
  top: number
  /** Connector from the annotated element (x1, y1) to the label (x2, y2). */
  line: { x1: number; y1: number; x2: number; y2: number }
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

/**
 * Places a label of size `label` beside `target` inside a stage of size `stage` (all in stage coordinates). The label
 * goes on the preferred side when it fits there, else on the opposite side, else on the roomier side of the other
 * axis; when no side has room, on the side where it overflows least. It is then kept inside the stage, so the stage
 * edge never cuts it off. `bottomInset` keeps it clear of the caption at the bottom of the stage. `auto` prefers the
 * side facing the middle of the stage.
 */
export function placeNotice(
  target: NoticeRect,
  label: { w: number; h: number },
  stage: { w: number; h: number; bottomInset?: number },
  placement: NoticeSide | 'auto',
): NoticeLayout {
  const bottom = stage.h - Math.max(stage.bottomInset ?? NOTICE_INSET, NOTICE_INSET)
  const preferred: NoticeSide = placement === 'auto' ? (target.y > stage.h * 0.45 ? 'top' : 'bottom') : placement
  const room: Record<NoticeSide, number> = {
    top: target.y - NOTICE_GAP - NOTICE_INSET,
    bottom: bottom - (target.y + target.h) - NOTICE_GAP,
    left: target.x - NOTICE_GAP - NOTICE_INSET,
    right: stage.w - NOTICE_INSET - (target.x + target.w) - NOTICE_GAP,
  }
  const spare = (side: NoticeSide) => room[side] - (side === 'top' || side === 'bottom' ? label.h : label.w)
  const across: NoticeSide[] = preferred === 'top' || preferred === 'bottom' ? ['left', 'right'] : ['top', 'bottom']
  if (spare(across[1]) > spare(across[0])) across.reverse()
  const order = [preferred, OPPOSITE[preferred], ...across]
  const side = order.find((candidate) => spare(candidate) >= 0) ?? order.reduce((best, candidate) => (spare(candidate) > spare(best) ? candidate : best))

  const cx = target.x + target.w / 2
  const cy = target.y + target.h / 2
  const left = clamp(side === 'left' ? target.x - NOTICE_GAP - label.w : side === 'right' ? target.x + target.w + NOTICE_GAP : cx - label.w / 2, NOTICE_INSET, stage.w - NOTICE_INSET - label.w)
  const top = clamp(side === 'top' ? target.y - NOTICE_GAP - label.h : side === 'bottom' ? target.y + target.h + NOTICE_GAP : cy - label.h / 2, NOTICE_INSET, bottom - label.h)

  // The line leaves the element in the middle of the chosen side and meets the facing edge of the label.
  const along = (value: number, start: number, size: number) => clamp(value, start + Math.min(12, size / 2), start + size - Math.min(12, size / 2))
  const line =
    side === 'top'
      ? { x1: cx, y1: target.y - 4, x2: along(cx, left, label.w), y2: top + label.h }
      : side === 'bottom'
        ? { x1: cx, y1: target.y + target.h + 4, x2: along(cx, left, label.w), y2: top }
        : side === 'left'
          ? { x1: target.x - 4, y1: cy, x2: left + label.w, y2: along(cy, top, label.h) }
          : { x1: target.x + target.w + 4, y1: cy, x2: left, y2: along(cy, top, label.h) }
  return { side, left, top, line }
}
