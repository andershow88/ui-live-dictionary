import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { changeLanguage } from '@/i18n'
import { dayIndex } from '@/lib/calendar'
import { stepsOf } from './aggregate'
import { average, compact, dayLabel, duration, money, moneyAxis, percent, rangeLabel, signedPercent, stepLabel, tickLabel, whole } from './format'

/** Intl separates with spaces of several kinds (no-break, narrow no-break, thin): for the eye they are one. */
const plain = (text: string) => text.replace(/[\u00a0\u202f\u2009]/g, ' ')
const day = (year: number, month: number, date: number) => dayIndex(year, month - 1, date)

describe('numbers of the statistics, in English', () => {
  beforeAll(() => changeLanguage('en'))

  it('writes money with two digits, and a third for less than ten cents', () => {
    expect(money(13.76)).toBe('$13.76')
    expect(money(0.1)).toBe('$0.10')
    expect(money(0.047)).toBe('$0.047')
    expect(money(0.05)).toBe('$0.05')
    expect(money(0)).toBe('$0.00')
    expect(money(1234.5)).toBe('$1,234.50')
  })

  it('gives every value of an axis the digits its steps need', () => {
    const steps = (ticks: number[]) => ticks.map((tick) => moneyAxis(tick, ticks))
    expect(steps([0, 0.5, 1, 1.5, 2])).toEqual(['$0', '$0.50', '$1.00', '$1.50', '$2.00'])
    expect(steps([0, 5, 10, 15])).toEqual(['$0', '$5', '$10', '$15'])
    // Not $3 · $5 · $8.
    expect(steps([0, 2.5, 5, 7.5, 10])).toEqual(['$0', '$2.50', '$5.00', '$7.50', '$10.00'])
    expect(steps([0, 0.005, 0.01, 0.015, 0.02])).toEqual(['$0', '$0.005', '$0.010', '$0.015', '$0.020'])
    expect(steps([0, 0.0001, 0.0002])).toEqual(['$0', '$0.0001', '$0.0002'])
  })

  it('shortens large counts and rounds small ones to whole numbers', () => {
    expect(compact(999)).toBe('999')
    expect(compact(15_696.4)).toBe('15.7K')
    expect(compact(1_700_000)).toBe('1.7M')
    expect(whole(182_727.4)).toBe('182,727')
    expect(average(3.26)).toBe('3.3')
    expect(average(12.6)).toBe('13')
  })

  it('writes shares and changes', () => {
    expect(percent(0.45)).toBe('45%')
    expect(percent(0.004)).toBe('0.4%')
    expect(percent(0)).toBe('0%')
    expect(signedPercent(0.81)).toBe('+81%')
    expect(signedPercent(-0.08)).toBe('-8%')
    expect(signedPercent(0)).toBe('0%')
    expect(signedPercent(13.59)).toBe('+1,359%')
  })

  it('writes how long something took in the unit that fits', () => {
    expect(plain(duration(850))).toBe('850 ms')
    expect(plain(duration(12_400))).toBe('12.4 sec')
    expect(plain(duration(126_000))).toBe('2.1 min')
  })

  it('names days and ranges', () => {
    expect(dayLabel(day(2026, 12, 5))).toBe('Dec 5, 2026')
    expect(plain(rangeLabel({ from: day(2026, 11, 20), to: day(2026, 12, 19) }))).toBe('Nov 20 – Dec 19, 2026')
    expect(plain(rangeLabel({ from: day(2026, 12, 1), to: day(2026, 12, 19) }))).toBe('Dec 1 – 19, 2026')
    expect(rangeLabel({ from: day(2026, 12, 19), to: day(2026, 12, 19) })).toBe('Dec 19, 2026')
  })

  it('names the steps of each length, short under the axis and in full in the readout', () => {
    const hours = stepsOf({ from: day(2026, 12, 19), to: day(2026, 12, 19) }, 'hour', 'sunday')
    expect(plain(tickLabel(hours[0], 'hour', false))).toBe('12 AM')
    expect(plain(tickLabel(hours[14], 'hour', false))).toBe('2 PM')
    expect(plain(stepLabel(hours[14], 'hour'))).toBe('Sat, Dec 19, 2 PM')

    const days = stepsOf({ from: day(2026, 12, 18), to: day(2026, 12, 19) }, 'day', 'sunday')
    expect(tickLabel(days[1], 'day', false)).toBe('Dec 19')
    expect(stepLabel(days[1], 'day')).toBe('Sat, Dec 19, 2026')

    // Weeks from Sunday; the first and the last one are cut to the range.
    const weeks = stepsOf({ from: day(2026, 12, 1), to: day(2026, 12, 19) }, 'week', 'sunday')
    expect(weeks.map((step) => plain(stepLabel(step, 'week')))).toEqual(['Dec 1 – 5, 2026', 'Dec 6 – 12, 2026', 'Dec 13 – 19, 2026'])
    expect(tickLabel(weeks[1], 'week', false)).toBe('Dec 6')

    // A month that lies in the range in full is named; a part of one is given by its days.
    const months = stepsOf({ from: day(2026, 10, 6), to: day(2026, 12, 19) }, 'month', 'sunday')
    expect(months.map((step) => plain(stepLabel(step, 'month')))).toEqual(['Oct 6 – 31, 2026', 'November 2026', 'Dec 1 – 19, 2026'])
    expect(months.map((step) => tickLabel(step, 'month', false))).toEqual(['Oct', 'Nov', 'Dec'])
    // Over more than one year the month carries its year.
    expect(tickLabel(months[1], 'month', true)).toBe('Nov ’26')
  })
})

describe('numbers of the statistics, in German', () => {
  beforeAll(() => changeLanguage('de'))
  afterAll(() => changeLanguage('en'))

  it('follows the German conventions for money, counts and shares', () => {
    expect(plain(money(13.76))).toBe('13,76 $')
    expect(plain(money(0.047))).toBe('0,047 $')
    expect(plain(moneyAxis(1.5, [0, 0.5, 1, 1.5, 2]))).toBe('1,50 $')
    expect(whole(182_727)).toBe('182.727')
    expect(plain(percent(0.45))).toBe('45 %')
    expect(plain(signedPercent(0.81))).toBe('+81 %')
  })

  it('never shows a fraction of a token: German writes thousands in full', () => {
    expect(compact(15_696.4)).toBe('15.696')
    expect(plain(compact(1_700_000))).toBe('1,7 Mio.')
  })

  it('names durations, days and steps in German', () => {
    expect(plain(duration(12_400))).toBe('12,4 Sek.')
    expect(dayLabel(day(2026, 12, 5))).toBe('5. Dez. 2026')
    expect(plain(rangeLabel({ from: day(2026, 11, 20), to: day(2026, 12, 19) }))).toBe('20. Nov. – 19. Dez. 2026')
    const hours = stepsOf({ from: day(2026, 12, 19), to: day(2026, 12, 19) }, 'hour', 'monday')
    expect(plain(tickLabel(hours[14], 'hour', false))).toBe('14 Uhr')
    const months = stepsOf({ from: day(2026, 11, 1), to: day(2026, 11, 30) }, 'month', 'monday')
    expect(stepLabel(months[0], 'month')).toBe('November 2026')
  })
})
