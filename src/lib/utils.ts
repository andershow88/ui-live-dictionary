import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { translate } from '@/i18n/core'
import { formatDate } from '@/i18n/format'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)

/** Platform-aware modifier label: ⌘ on macOS, Ctrl elsewhere. */
export const MOD = isMac ? '⌘' : 'Ctrl'

/** Decodes one URL path segment; a malformed escape (`%zz`) is kept as typed instead of throwing a URIError. */
export function decodeSegment(segment: string) {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/** English only: for translated text use `t.n(count, '{count} pattern', '{count} patterns')`. */
export function plural(count: number, singular: string, pluralForm = `${singular}s`) {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

/** "3 min ago" in the active language (read when called, like `translate`). */
export function formatRelativeTime(timestamp: number, now = Date.now()) {
  const seconds = Math.round((now - timestamp) / 1000)
  if (seconds < 45) return translate('just now')
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return translate('{count} min ago', { count: minutes })
  const hours = Math.round(minutes / 60)
  if (hours < 24) return translate('{count} h ago', { count: hours })
  const days = Math.round(hours / 24)
  if (days < 7) return translate('{count} d ago', { count: days })
  return formatDate(timestamp, { month: 'short', day: 'numeric' })
}
