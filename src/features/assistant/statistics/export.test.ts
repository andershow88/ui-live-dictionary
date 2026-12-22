// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { dayIndex } from '@/lib/calendar'
import type { UsageRecord } from '../protocol'
import { COMMA_CSV, CSV_COLUMNS, POINT_CSV, csvStyleOf, exportName, toCsv } from './export'

const record = (extra: Partial<UsageRecord> = {}): UsageRecord => ({
  v: 1,
  id: 'a1',
  at: Date.UTC(2026, 11, 19, 12, 22, 5),
  ms: 6100,
  model: 'claude-fable-5-2',
  effort: 'xhigh',
  conversation: 'chat-1a2b3c4d',
  input: 5230,
  cacheRead: 11_153,
  cacheWrite: 0,
  output: 2436,
  thinking: 900,
  searches: 2,
  cost: 0.1312,
  outcome: 'ok',
  stop: 'end_turn',
  ...extra,
})

describe('CSV export', () => {
  it('writes one line per request under a header, with plain numbers', () => {
    const lines = toCsv([record()]).split('\r\n')
    expect(lines[0]).toBe(CSV_COLUMNS.join(','))
    expect(lines[1]).toBe('2026-12-19T12:22:05.000Z,claude-fable-5-2,,xhigh,chat-1a2b3c4d,5230,11153,0,2436,900,2,0.1312,6100,ok,end_turn,,')
    // Every line ends, the last one too (RFC 4180).
    expect(lines).toHaveLength(3)
    expect(lines[2]).toBe('')
  })

  it('leaves a field empty where there is nothing to say, and names what is incomplete', () => {
    const [, row] = toCsv([record({ answeredBy: 'claude-opus-5-5', cost: null, outcome: 'failed', stop: undefined, error: 'interrupted', partial: true, thinking: undefined, conversation: undefined })]).split('\r\n')
    expect(row).toBe('2026-12-19T12:22:05.000Z,claude-fable-5-2,claude-opus-5-5,xhigh,,5230,11153,0,2436,,2,,6100,failed,,interrupted,yes')
    expect(row.split(',')).toHaveLength(CSV_COLUMNS.length)
  })

  it('quotes a field that holds a comma, a quote or a line break', () => {
    expect(toCsv([record({ model: 'a,b' })])).toContain(',"a,b",')
    expect(toCsv([record({ model: 'say "hi"' })])).toContain(',"say ""hi""",')
    expect(toCsv([record({ model: 'two\nlines' })])).toContain(',"two\nlines",')
  })

  it('never lets a field start a formula in a spreadsheet', () => {
    for (const model of ['=1+1', '+1', '-1', '@sum']) expect(toCsv([record({ model })])).toContain(`,'${model},`)
  })

  it('gives an empty period a header and nothing else', () => {
    expect(toCsv([])).toBe(`${CSV_COLUMNS.join(',')}\r\n`)
  })

  it('names the file after the period', () => {
    const range = { from: dayIndex(2026, 10, 20), to: dayIndex(2026, 11, 19) }
    expect(exportName(range, 'csv')).toBe('ai-usage_2026-11-20_2026-12-19.csv')
    expect(exportName(range, 'json')).toBe('ai-usage_2026-11-20_2026-12-19.json')
  })
})

describe('CSV for a spreadsheet that writes decimals with a comma', () => {
  it('separates cells with semicolons, so that it opens in columns there', () => {
    const [head, row] = toCsv([record({ model: 'a;b' })], COMMA_CSV).split('\r\n')
    expect(head).toBe(CSV_COLUMNS.join(';'))
    expect(row).toBe('2026-12-19T12:22:05.000Z;"a;b";;xhigh;chat-1a2b3c4d;5230;11153;0;2436;900;2;0,1312;6100;ok;end_turn;;')
  })

  it('follows the settings of the computer', () => {
    expect(csvStyleOf('de-DE')).toEqual(COMMA_CSV)
    expect(csvStyleOf('en-US')).toEqual(POINT_CSV)
  })
})
