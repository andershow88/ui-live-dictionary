import type { ConfigValue, ParameterDefinition, PatternConfig } from '@/registry/types'
import { translate } from '@/i18n/core'
import { formatNumber } from '@/i18n/format'

/**
 * Configuration schema utilities: validation (clamping, option membership), formatting and the
 * shareable-URL encoding (spec §29H). Only keys declared in the parameter schema are accepted, so
 * a URL can never inject unrelated data.
 */

const COLOR = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i
const NUMBER = String.raw`\s*(-?(?:\d+(?:\.\d+)?|\.\d+))\s*`
const EASING_KEYWORD = /^(?:linear|ease|ease-in|ease-out|ease-in-out)$/
const CUBIC_BEZIER = new RegExp(String.raw`^cubic-bezier\(${NUMBER},${NUMBER},${NUMBER},${NUMBER}\)$`)
const STEPS = /^steps\(\s*(\d{1,4})\s*(?:,\s*(jump-start|jump-end|jump-none|jump-both|start|end)\s*)?\)$/

/**
 * Whether a text is an easing function that CSS accepts: one it does not accept would be dropped by the browser, and
 * it would stand in the code and the prompt people copy. The first and the third number of a cubic-bezier are moments
 * and lie between 0 and 1; steps() needs one step, or two if it stops at neither end.
 */
export function isCssEasing(text: string): boolean {
  if (EASING_KEYWORD.test(text)) return true
  const bezier = CUBIC_BEZIER.exec(text)
  if (bezier) return [bezier[1], bezier[3]].every((x) => Number(x) >= 0 && Number(x) <= 1)
  const steps = STEPS.exec(text)
  return !!steps && Number(steps[1]) >= (steps[2] === 'jump-none' ? 2 : 1)
}

export function validateValue(parameter: ParameterDefinition, value: unknown): ConfigValue | undefined {
  switch (parameter.type) {
    case 'number': {
      const n = typeof value === 'number' ? value : typeof value === 'string' ? Number.parseFloat(value) : Number.NaN
      if (!Number.isFinite(n)) return undefined
      const clamped = Math.min(parameter.max, Math.max(parameter.min, n))
      const decimals = precisionOf(parameter)
      return Number(clamped.toFixed(decimals))
    }
    case 'select':
    case 'segmented': {
      const s = String(value)
      return parameter.options.some((option) => option.value === s) ? s : undefined
    }
    case 'boolean': {
      if (typeof value === 'boolean') return value
      if (value === 'true' || value === '1') return true
      if (value === 'false' || value === '0') return false
      return undefined
    }
    case 'color': {
      const s = String(value).trim().toLowerCase()
      if (!COLOR.test(s)) return undefined
      // Always six digits: the colour field of a browser knows no other form and shows black for it.
      return s.length === 4 ? `#${[...s.slice(1)].map((digit) => digit + digit).join('')}` : s
    }
    case 'easing': {
      const s = String(value).trim()
      return isCssEasing(s) ? s : undefined
    }
  }
}

export function precisionOf(parameter: { step: number; precision?: number }) {
  if (parameter.precision !== undefined) return parameter.precision
  const text = String(parameter.step)
  const dot = text.indexOf('.')
  return dot === -1 ? 0 : text.length - dot - 1
}

/** Returns a complete, valid configuration: defaults overlaid with every valid value from `input`. */
export function sanitizeConfig<C extends PatternConfig>(schema: ParameterDefinition[], defaults: C, input: unknown): C {
  const out = { ...defaults } as Record<string, ConfigValue>
  if (!input || typeof input !== 'object') return out as C
  for (const parameter of schema) {
    const raw = (input as Record<string, unknown>)[parameter.key]
    if (raw === undefined) continue
    const value = validateValue(parameter, raw)
    if (value !== undefined) out[parameter.key] = value
  }
  return out as C
}

export function isDefaultConfig(schema: ParameterDefinition[], defaults: PatternConfig, config: PatternConfig) {
  return schema.every((parameter) => config[parameter.key] === defaults[parameter.key])
}

/** Changed values only, keyed by their URL key. */
export function encodeConfigToSearch(schema: ParameterDefinition[], defaults: PatternConfig, config: PatternConfig): URLSearchParams {
  const params = new URLSearchParams()
  for (const parameter of schema) {
    const value = config[parameter.key]
    if (value === undefined || value === defaults[parameter.key]) continue
    params.set(parameter.urlKey ?? parameter.key, String(value))
  }
  return params
}

/** Reads schema keys from a query string; unknown keys and invalid values are ignored. */
export function decodeConfigFromSearch<C extends PatternConfig>(schema: ParameterDefinition[], defaults: C, search: URLSearchParams): { config: C; hasValues: boolean } {
  const raw: Record<string, string> = {}
  let hasValues = false
  for (const parameter of schema) {
    const value = search.get(parameter.urlKey ?? parameter.key) ?? search.get(parameter.key)
    if (value !== null) {
      raw[parameter.key] = value
      hasValues = true
    }
  }
  return { config: sanitizeConfig(schema, defaults, raw), hasValues }
}

export function formatValue(parameter: ParameterDefinition, value: ConfigValue | undefined): string {
  if (value === undefined) return '—'
  switch (parameter.type) {
    case 'number': {
      const n = Number(value)
      const digits = precisionOf(parameter)
      // The decimal separator of the application language; otherwise exactly what toFixed() writes (no grouping, no "-0").
      const text = formatNumber(n === 0 ? 0 : n, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false })
      const unit = parameter.unit ?? ''
      if (unit === '' || unit === '×') return unit === '×' ? `${text}×` : text
      if (unit === '%') return translate('{value}%', { value: text })
      if (unit === 'deg') return `${text}°`
      if (unit === 'items') return text
      return `${text} ${unit}`
    }
    case 'select':
    case 'segmented':
      return parameter.options.find((option) => option.value === value)?.label ?? String(value)
    case 'boolean':
      return value ? translate('On') : translate('Off')
    default:
      return String(value)
  }
}

/** Readable "Label: value" list, used in prompts and "Copy Current Configuration". */
export function describeConfig(schema: ParameterDefinition[], config: PatternConfig): string[] {
  return schema.map((parameter) => `${parameter.label}: ${formatValue(parameter, config[parameter.key])}`)
}
