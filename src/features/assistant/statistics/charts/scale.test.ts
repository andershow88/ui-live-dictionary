// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { barPath, frameOf, niceTicks, runsOf } from './scale'

describe('niceTicks', () => {
  it('counts in round numbers from zero to the first one at or above the largest value', () => {
    expect(niceTicks(1.6)).toEqual([0, 0.5, 1, 1.5, 2])
    expect(niceTicks(10)).toEqual([0, 2.5, 5, 7.5, 10])
    expect(niceTicks(8)).toEqual([0, 2, 4, 6, 8])
    expect(niceTicks(182_727)).toEqual([0, 50_000, 100_000, 150_000, 200_000])
  })

  it('never ends below the largest value and never a whole step above it', () => {
    for (const max of [0.0004, 0.013, 0.3, 0.77, 1, 1.2, 3.3, 9.99, 12, 47, 100, 101, 999, 1234, 56_789, 4_200_000]) {
      for (const integer of [false, true]) {
        const ticks = niceTicks(max, 4, integer)
        const step = ticks[1] - ticks[0]
        expect(ticks[0]).toBe(0)
        expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(max)
        expect(ticks[ticks.length - 2]).toBeLessThan(max)
        expect(ticks.length).toBeLessThanOrEqual(8)
        // Equal steps, without the dust of floating point (0.30000000000000004).
        ticks.forEach((tick, index) => expect(tick).toBeCloseTo(index * step, 9))
        if (integer) expect(ticks.every(Number.isInteger)).toBe(true)
      }
    }
  })

  it('counts whole things in whole steps', () => {
    expect(niceTicks(1, 4, true)).toEqual([0, 1])
    expect(niceTicks(3, 4, true)).toEqual([0, 1, 2, 3])
    expect(niceTicks(10, 4, true)).toEqual([0, 5, 10])
    expect(niceTicks(12, 4, true)).toEqual([0, 5, 10, 15])
  })

  it('writes 0.3 and not 0.30000000000000004', () => {
    expect(niceTicks(0.3)).toEqual([0, 0.1, 0.2, 0.3])
  })

  it('gives an empty chart an axis all the same', () => {
    expect(niceTicks(0)).toEqual([0, 1])
    expect(niceTicks(-5)).toEqual([0, 1])
    expect(niceTicks(Number.NaN)).toEqual([0, 1])
    expect(niceTicks(Number.POSITIVE_INFINITY)).toEqual([0, 1])
  })
})

describe('frameOf', () => {
  const dollars = (value: number) => `$${value.toFixed(2)}`
  const frame = frameOf({ width: 640, height: 240, count: 30, max: 1.6, formatAxis: dollars })

  it('makes room on the left for the longest label of the axis', () => {
    // "$2.00": five figures of about 6.3 px, and 12 px between the labels and the plot.
    expect(frame.left).toBe(44)
    expect(frame.plotWidth).toBe(640 - 44 - 10)
    expect(frameOf({ width: 640, height: 240, count: 30, max: 1.6, formatAxis: () => '9' }).left).toBe(30)
    expect(frameOf({ width: 640, height: 240, count: 30, max: 1.6, formatAxis: () => 'a very long label that would eat the plot' }).left).toBe(84)
  })

  it('hands every value of the axis to the formatter, so that all can share their digits', () => {
    const seen: Array<readonly number[]> = []
    frameOf({ width: 640, height: 240, count: 4, max: 10, formatAxis: (value, ticks) => (seen.push(ticks), String(value)) })
    expect(seen.length).toBeGreaterThan(0)
    expect(seen.every((ticks) => ticks.join() === '0,2.5,5,7.5,10')).toBe(true)
  })

  it('starts the axis at zero, on the floor of the plot', () => {
    expect(frame.ticks).toEqual([0, 0.5, 1, 1.5, 2])
    expect(frame.y(0)).toBe(frame.top + frame.plotHeight)
    expect(frame.y(2)).toBeCloseTo(frame.top, 9)
    expect(frame.y(1)).toBeCloseTo(frame.top + frame.plotHeight / 2, 9)
  })

  it('gives every step a band of the same width and finds the step under a position', () => {
    expect(frame.band).toBeCloseTo(frame.plotWidth / 30, 9)
    expect(frame.x(0)).toBeCloseTo(frame.left + frame.band / 2, 9)
    expect(frame.x(29)).toBeCloseTo(frame.left + frame.plotWidth - frame.band / 2, 9)
    expect(frame.stepAt(frame.left - 1)).toBeNull()
    expect(frame.stepAt(frame.left)).toBe(0)
    expect(frame.stepAt(frame.x(7))).toBe(7)
    expect(frame.stepAt(frame.left + frame.plotWidth)).toBe(29)
    expect(frame.stepAt(frame.left + frame.plotWidth + 1)).toBeNull()
  })

  it('labels about every 76 px of the time axis, and fewer steps on a narrow chart', () => {
    expect(frame.marked).toEqual([0, 5, 10, 15, 20, 25])
    expect(frameOf({ width: 330, height: 240, count: 30, max: 1.6, formatAxis: dollars }).marked).toEqual([0, 10, 20])
    expect(frameOf({ width: 640, height: 240, count: 3, max: 1.6, formatAxis: dollars }).marked).toEqual([0, 1, 2])
  })

  it('survives a chart without steps or without room', () => {
    const empty = frameOf({ width: 640, height: 240, count: 0, max: 0, formatAxis: dollars })
    expect(empty.marked).toEqual([])
    expect(empty.stepAt(300)).toBeNull()
    const tiny = frameOf({ width: 20, height: 10, count: 5, max: 3, formatAxis: dollars })
    expect(tiny.plotWidth).toBeGreaterThan(0)
    expect(tiny.plotHeight).toBeGreaterThan(0)
  })
})

describe('barPath', () => {
  it('rounds the data end and leaves the foot square', () => {
    expect(barPath(10, 20, 8, 30, 4)).toBe('M10,50V24Q10,20 14,20H14Q18,20 18,24V50Z')
  })

  it('cuts the rounding to what a short or thin bar has room for', () => {
    // 2 px tall: a radius of 2. 3 px wide: a radius of 1.5.
    expect(barPath(0, 0, 8, 2, 4)).toBe('M0,2V2Q0,0 2,0H6Q8,0 8,2V2Z')
    expect(barPath(0, 0, 3, 30, 4)).toBe('M0,30V1.5Q0,0 1.5,0H1.5Q3,0 3,1.5V30Z')
  })
})

describe('runsOf', () => {
  it('cuts a series at its gaps', () => {
    expect(runsOf([1, null, 2, 3, null, null, 4])).toEqual([[[0, 1]], [[2, 2], [3, 3]], [[6, 4]]])
    expect(runsOf([null, null])).toEqual([])
    expect(runsOf([])).toEqual([])
    expect(runsOf([5, 6])).toEqual([[[0, 5], [1, 6]]])
  })

  it('treats a value that is not a number as a gap', () => {
    expect(runsOf([1, Number.NaN, 2, Number.POSITIVE_INFINITY])).toEqual([[[0, 1]], [[2, 2]]])
  })
})
