import { isoDate } from '@/lib/calendar'
import type { UsageRecord } from '../protocol'
import type { DayRange } from './aggregate'

/** The columns of the CSV export, in this order. Names are English and stable, so a spreadsheet or a script can rely on them. */
export const CSV_COLUMNS = [
  'started',
  'model',
  'answered_by',
  'thinking_depth',
  'conversation',
  'input_tokens',
  'cache_read_tokens',
  'cache_write_tokens',
  'output_tokens',
  'thinking_tokens',
  'web_searches',
  'estimated_cost_usd',
  'duration_ms',
  'outcome',
  'stop_reason',
  'error',
  'incomplete',
] as const

/**
 * How a spreadsheet on this computer reads a CSV file: where the decimal sign is a comma, cells are separated by
 * semicolons. A file written the other way opens there as one single column. This follows the settings of the
 * computer, not the language of the application.
 */
export interface CsvStyle {
  separator: ',' | ';'
  decimal: '.' | ','
}
export const POINT_CSV: CsvStyle = { separator: ',', decimal: '.' }
export const COMMA_CSV: CsvStyle = { separator: ';', decimal: ',' }
export const csvStyleOf = (locale?: string): CsvStyle => (new Intl.NumberFormat(locale).formatToParts(1.5).some((part) => part.type === 'decimal' && part.value === ',') ? COMMA_CSV : POINT_CSV)

/** A cell: quoted when it has to be, and never the start of a formula in a spreadsheet. */
function cell(value: string | number | null | undefined, style: CsvStyle): string {
  if (value === null || value === undefined) return ''
  if (typeof value === 'number') return String(value).replace('.', style.decimal)
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  return /[",;\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** The requests as CSV (RFC 4180 with CRLF), one line per request, numbers without grouping. */
export function toCsv(records: readonly UsageRecord[], style: CsvStyle = POINT_CSV): string {
  const lines = records.map((record) =>
    [
      new Date(record.at).toISOString(),
      record.model,
      record.answeredBy,
      record.effort,
      record.conversation,
      record.input,
      record.cacheRead,
      record.cacheWrite,
      record.output,
      record.thinking,
      record.searches,
      record.cost,
      record.ms,
      record.outcome,
      record.stop,
      record.error,
      record.partial ? 'yes' : '',
    ]
      .map((value) => cell(value, style))
      .join(style.separator),
  )
  return `${[CSV_COLUMNS.join(style.separator), ...lines].join('\r\n')}\r\n`
}

/** `ai-usage_2026-11-20_2026-12-19.csv` */
export const exportName = (range: DayRange, extension: 'csv' | 'json') => `ai-usage_${isoDate(range.from)}_${isoDate(range.to)}.${extension}`
