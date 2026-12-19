import { describe, expect, it } from 'vitest'
import { NOTICE_GAP, NOTICE_INSET, placeNotice } from './notice-placement'
import type { NoticeLayout, NoticeRect, NoticeSide } from './notice-placement'

// The smallest stage a demonstration gets (two side by side in Compare).
const STAGE = { w: 482, h: 416 }
const LABEL = { w: 200, h: 40 }

function inside(layout: NoticeLayout, label = LABEL, stage = STAGE, bottomInset = NOTICE_INSET) {
  return layout.left >= NOTICE_INSET && layout.top >= NOTICE_INSET && layout.left + label.w <= stage.w - NOTICE_INSET && layout.top + label.h <= stage.h - bottomInset
}

function overlaps(layout: NoticeLayout, target: NoticeRect, label = LABEL) {
  return layout.left < target.x + target.w && layout.left + label.w > target.x && layout.top < target.y + target.h && layout.top + label.h > target.y
}

describe('notice placement', () => {
  it('keeps the preferred side when the label fits there, centred on the element', () => {
    const layout = placeNotice({ x: 150, y: 200, w: 100, h: 30 }, LABEL, STAGE, 'top')
    expect(layout).toEqual({ side: 'top', left: 100, top: 200 - NOTICE_GAP - 40, line: { x1: 200, y1: 196, x2: 200, y2: 200 - NOTICE_GAP } })
  })

  it('moves to the opposite side when the preferred side has no room', () => {
    const layout = placeNotice({ x: 10, y: 200, w: 60, h: 30 }, LABEL, STAGE, 'left')
    expect(layout.side).toBe('right')
    expect(layout.left).toBe(70 + NOTICE_GAP)
    expect(layout.line).toEqual({ x1: 74, y1: 215, x2: 70 + NOTICE_GAP, y2: 215 })
  })

  it('falls back to the roomier side of the other axis', () => {
    const layout = placeNotice({ x: 20, y: 60, w: 440, h: 40 }, LABEL, STAGE, 'left')
    expect(layout.side).toBe('bottom')
    expect(layout.top).toBe(100 + NOTICE_GAP)
  })

  it('slides along its side to stay inside the stage, with the line still leaving the element', () => {
    const layout = placeNotice({ x: 440, y: 200, w: 30, h: 30 }, LABEL, STAGE, 'top')
    expect(layout.side).toBe('top')
    expect(layout.left + LABEL.w).toBe(STAGE.w - NOTICE_INSET)
    expect(layout.line.x1).toBe(455)
    expect(layout.line.x2).toBe(455)
  })

  it('keeps clear of the caption at the bottom of the stage', () => {
    const layout = placeNotice({ x: 150, y: 330, w: 100, h: 30 }, LABEL, { ...STAGE, bottomInset: 48 }, 'bottom')
    expect(layout.side).toBe('top')
    expect(inside(layout, LABEL, STAGE, 48)).toBe(true)
  })

  it('stays inside the stage when no side has room', () => {
    const layout = placeNotice({ x: 0, y: 0, w: STAGE.w, h: STAGE.h }, LABEL, STAGE, 'top')
    expect(inside(layout)).toBe(true)
  })

  it('pins a label wider than the stage to the left inset', () => {
    expect(placeNotice({ x: 100, y: 100, w: 40, h: 40 }, { w: 600, h: 40 }, STAGE, 'bottom').left).toBe(NOTICE_INSET)
  })

  it('auto faces the middle of the stage', () => {
    expect(placeNotice({ x: 150, y: 300, w: 100, h: 30 }, LABEL, STAGE, 'auto').side).toBe('top')
    expect(placeNotice({ x: 150, y: 50, w: 100, h: 30 }, LABEL, STAGE, 'auto').side).toBe('bottom')
  })

  it('never leaves the stage and never covers its element when any side has room', () => {
    const label = { w: 220, h: 44 }
    const placements: Array<NoticeSide | 'auto'> = ['top', 'bottom', 'left', 'right', 'auto']
    let checked = 0
    for (const w of [20, 120, 300])
      for (const h of [20, 80])
        for (let x = 0; x <= STAGE.w - w; x += 23)
          for (let y = 0; y <= STAGE.h - h; y += 20)
            for (const placement of placements) {
              const target = { x, y, w, h }
              const layout = placeNotice(target, label, STAGE, placement)
              expect(inside(layout, label), `${placement} ${JSON.stringify(target)}`).toBe(true)
              expect(overlaps(layout, target, label), `${placement} ${JSON.stringify(target)}`).toBe(false)
              checked++
            }
    expect(checked).toBe(8325)
  })
})
