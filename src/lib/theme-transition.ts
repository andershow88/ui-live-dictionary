import { flushSync } from 'react-dom'
import { useSettings, type ThemePreference } from '@/stores/settings'
import { msg } from '@/i18n/core'

/**
 * Theme changes for the application shell. A change of the effective theme is revealed as a circle that
 * grows from the control that was used to the farthest corner of the window: the library's own
 * Circular Theme Reveal pattern, implemented with a same-document View Transition. The circle is a CSS
 * animation on ::view-transition-new(root) (see "Theme change" in src/index.css).
 *
 * The change is instant (no circle) without the View Transition API, with reduced motion, in a hidden
 * document and on very large documents. Rapid repeated changes end in exactly one state: a wave that
 * has not applied its change yet applies the latest choice, and only the latest wave cleans up.
 */

export type ResolvedTheme = 'light' | 'dark'

/** The single toggle cycles through the preferences in this order. */
export const THEME_CYCLE: readonly ThemePreference[] = ['light', 'dark', 'system']

/** English; translated where shown: `t(THEME_LABELS[theme])`. */
export const THEME_LABELS: Record<ThemePreference, string> = { light: msg('Light'), dark: msg('Dark'), system: msg('System') }

export function nextThemePreference(current: ThemePreference): ThemePreference {
  const index = THEME_CYCLE.indexOf(current)
  return THEME_CYCLE[(index + 1) % THEME_CYCLE.length] ?? 'light'
}

export function systemPrefersDark(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function resolveTheme(preference: ThemePreference, prefersDark: boolean = systemPrefersDark()): ResolvedTheme {
  return preference === 'system' ? (prefersDark ? 'dark' : 'light') : preference
}

/** Writes an effective theme to <html>: the `dark` class, `color-scheme` and the browser UI colour. */
export function applyThemeToDocument(theme: ResolvedTheme) {
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.style.colorScheme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1c1c1c' : '#fafafa')
}

/** Above this many elements the change is instant: painting two full renderings would cost too much. */
const LARGE_DOCUMENT = 15_000

type Origin = Element | { x: number; y: number } | null | undefined
type ViewTransitionLike = { finished: Promise<void> }
type ViewTransitionDocument = Document & { startViewTransition?: (update: () => void) => ViewTransitionLike }

/** True from the start of a wave until its update has run: further choices only replace `latest`. */
let updatePending = false
/** The preference the pending update applies: the latest choice. */
let latest: ThemePreference | null = null
let run = 0
let toggle: HTMLElement | null = null

const displayedTheme = (): ResolvedTheme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

function commit(preference: ThemePreference) {
  flushSync(() => useSettings.getState().update({ theme: preference }))
  applyThemeToDocument(resolveTheme(preference))
}

function canAnimate(doc: ViewTransitionDocument) {
  return (
    typeof doc.startViewTransition === 'function' &&
    document.documentElement.dataset.reducedMotion !== 'true' &&
    document.visibilityState === 'visible' &&
    document.getElementsByTagName('*').length <= LARGE_DOCUMENT
  )
}

function originPoint(origin: Origin) {
  if (origin && 'getBoundingClientRect' in origin) {
    const rect = origin.getBoundingClientRect()
    if (rect.width || rect.height) return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  } else if (origin) {
    return origin
  }
  return { x: window.innerWidth - 28, y: 24 }
}

/** Instant change: the shell's transitions are muted for one frame so colours do not fade. */
function instant(preference: ThemePreference) {
  const root = document.documentElement
  root.classList.add('theme-instant')
  commit(preference)
  void root.offsetWidth
  requestAnimationFrame(() => root.classList.remove('theme-instant'))
}

/** Applies the pending choice once (from the View Transition update, or as a fallback). */
function applyPending() {
  if (!updatePending) return
  updatePending = false
  const preference = latest
  latest = null
  if (preference) commit(preference)
}

/**
 * While the wave runs, the View Transition overlay receives the pointer, so a click lands on <html>.
 * A click inside the toggle's box still counts (keyboard activation is unaffected), so a quick double
 * click moves on twice, as it would without the wave.
 */
function onClickDuringWave(event: MouseEvent) {
  if (event.target !== document.documentElement || !toggle?.isConnected) return
  const rect = toggle.getBoundingClientRect()
  const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom
  if (inside) cycleTheme(toggle)
}

type StartViewTransition = NonNullable<ViewTransitionDocument['startViewTransition']>

function wave(origin: Origin, start: StartViewTransition) {
  const root = document.documentElement
  const { x, y } = originPoint(origin)
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  root.style.setProperty('--theme-wave-x', `${x}px`)
  root.style.setProperty('--theme-wave-y', `${y}px`)
  root.style.setProperty('--theme-wave-r', `${Math.ceil(radius)}px`)
  // During the wave only the root is captured (named elements would morph on their own above the circle),
  // and the shell's transitions are muted so the new theme appears crisp inside the circle.
  root.classList.add('theme-wave')
  const id = ++run
  if (origin instanceof HTMLElement && origin.hasAttribute('data-theme-toggle')) {
    toggle = origin
    document.addEventListener('click', onClickDuringWave, true)
  }
  const cleanup = () => {
    if (id !== run) return
    applyPending()
    root.classList.remove('theme-wave')
    for (const property of ['--theme-wave-x', '--theme-wave-y', '--theme-wave-r']) root.style.removeProperty(property)
    document.removeEventListener('click', onClickDuringWave, true)
    toggle = null
  }
  updatePending = true
  try {
    // The update runs after the old state has been captured and applies the latest choice at that moment.
    start.call(document, applyPending).finished.then(cleanup, cleanup)
  } catch {
    cleanup()
  }
}

/**
 * Applies a theme preference. `origin` is the control that was used (or a point); the circle grows from
 * its centre. Without an origin the circle starts near the top-right corner.
 */
export function changeTheme(preference: ThemePreference, origin?: Origin) {
  if (updatePending) {
    // A wave has captured the current look but not applied its change yet: it applies this choice instead.
    latest = preference
    return
  }
  if (resolveTheme(preference) === displayedTheme()) {
    // Nothing to reveal, for example Dark → System on a dark system.
    commit(preference)
    return
  }
  const doc = document as ViewTransitionDocument
  if (!canAnimate(doc) || !doc.startViewTransition) {
    instant(preference)
    return
  }
  latest = preference
  wave(origin, doc.startViewTransition)
}

/** Moves to the next preference in the cycle Light → Dark → System and returns it. */
export function cycleTheme(origin?: Origin): ThemePreference {
  const current = (updatePending && latest) || useSettings.getState().theme
  const next = nextThemePreference(current)
  changeTheme(next, origin)
  return next
}
