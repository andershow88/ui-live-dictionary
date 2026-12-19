import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSettings } from '@/stores/settings'
import { THEME_CYCLE, applyThemeToDocument, changeTheme, cycleTheme, nextThemePreference, resolveTheme } from './theme-transition'

/*
 * jsdom has no View Transition API. A stand-in records each call; a test decides when the browser would
 * run the update callback (after capturing the old state) and when the animation finishes.
 */
interface Transition {
  update: () => void
  finish: () => void
}

const root = document.documentElement
const settle = () => new Promise((resolve) => setTimeout(resolve, 0))
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
const theme = () => useSettings.getState().theme
const isDark = () => root.classList.contains('dark')

let transitions: Transition[] = []
let start: ReturnType<typeof vi.fn>

function installViewTransitions() {
  start = vi.fn(function (this: Document, update: () => void) {
    let finish!: () => void
    const finished = new Promise<void>((resolve) => (finish = resolve))
    transitions.push({ update, finish })
    return { finished }
  })
  Object.defineProperty(document, 'startViewTransition', { value: start, configurable: true, writable: true })
}

function toggleAt(rect: { left: number; top: number; width: number; height: number }) {
  const button = document.createElement('button')
  button.setAttribute('data-theme-toggle', '')
  button.getBoundingClientRect = () => ({ ...rect, right: rect.left + rect.width, bottom: rect.top + rect.height, x: rect.left, y: rect.top, toJSON: () => ({}) })
  document.body.append(button)
  return button
}

/** Lets every recorded transition run its update and finish, so no wave stays pending between tests. */
async function finishAll() {
  for (const transition of transitions) {
    transition.update()
    transition.finish()
  }
  await settle()
}

beforeEach(() => {
  transitions = []
  useSettings.getState().update({ theme: 'light' })
  applyThemeToDocument('light')
  root.dataset.reducedMotion = 'false'
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible')
})

afterEach(async () => {
  await finishAll()
  Reflect.deleteProperty(document, 'startViewTransition')
  document.body.replaceChildren()
  root.className = ''
  root.removeAttribute('style')
  vi.restoreAllMocks()
})

describe('theme preferences', () => {
  it('cycles Light → Dark → System → Light', () => {
    expect(THEME_CYCLE).toEqual(['light', 'dark', 'system'])
    expect(nextThemePreference('light')).toBe('dark')
    expect(nextThemePreference('dark')).toBe('system')
    expect(nextThemePreference('system')).toBe('light')
  })

  it('resolves System from the operating system preference', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
    expect(resolveTheme('light', true)).toBe('light')
  })

  it('writes the effective theme to the document', () => {
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    document.head.append(meta)
    applyThemeToDocument('dark')
    expect(isDark()).toBe(true)
    expect(root.style.colorScheme).toBe('dark')
    expect(meta.content).toBe('#1c1c1c')
    applyThemeToDocument('light')
    expect(isDark()).toBe(false)
    expect(meta.content).toBe('#fafafa')
    meta.remove()
  })
})

describe('changeTheme without the View Transition API', () => {
  it('changes instantly and mutes transitions for one frame', async () => {
    changeTheme('dark', toggleAt({ left: 0, top: 0, width: 32, height: 32 }))
    expect(theme()).toBe('dark')
    expect(isDark()).toBe(true)
    expect(root.classList.contains('theme-instant')).toBe(true)
    await nextFrame()
    expect(root.classList.contains('theme-instant')).toBe(false)
  })
})

describe('changeTheme with the View Transition API', () => {
  beforeEach(installViewTransitions)

  it('grows the circle from the centre of the control to the farthest corner', async () => {
    const button = toggleAt({ left: 900, top: 10, width: 32, height: 32 })
    changeTheme('dark', button)

    expect(start).toHaveBeenCalledTimes(1)
    // startViewTransition must be called on the document (an unbound call throws in browsers).
    expect(start.mock.contexts[0]).toBe(document)
    expect(root.classList.contains('theme-wave')).toBe(true)
    expect(root.style.getPropertyValue('--theme-wave-x')).toBe('916px')
    expect(root.style.getPropertyValue('--theme-wave-y')).toBe('26px')
    const radius = Math.ceil(Math.hypot(916, window.innerHeight - 26))
    expect(root.style.getPropertyValue('--theme-wave-r')).toBe(`${radius}px`)

    // The old look is captured before the change: nothing has changed yet.
    expect(theme()).toBe('light')
    expect(isDark()).toBe(false)

    transitions[0]!.update()
    expect(theme()).toBe('dark')
    expect(isDark()).toBe(true)
    expect(root.classList.contains('theme-wave')).toBe(true)

    transitions[0]!.finish()
    await settle()
    expect(root.classList.contains('theme-wave')).toBe(false)
    expect(root.style.getPropertyValue('--theme-wave-r')).toBe('')
  })

  it('starts near the top-right corner without an origin', () => {
    changeTheme('dark')
    expect(root.style.getPropertyValue('--theme-wave-x')).toBe(`${window.innerWidth - 28}px`)
    expect(root.style.getPropertyValue('--theme-wave-y')).toBe('24px')
  })

  it('applies only the latest of several quick choices, in one wave', async () => {
    changeTheme('dark', toggleAt({ left: 900, top: 10, width: 32, height: 32 }))
    expect(cycleTheme()).toBe('system')
    expect(cycleTheme()).toBe('light')
    expect(cycleTheme()).toBe('dark')
    expect(start).toHaveBeenCalledTimes(1)

    transitions[0]!.update()
    expect(theme()).toBe('dark')
    expect(isDark()).toBe(true)
    transitions[0]!.finish()
    await settle()
    expect(root.classList.contains('theme-wave')).toBe(false)
  })

  it('keeps the circle of a newer wave when an older one finishes', async () => {
    const button = toggleAt({ left: 900, top: 10, width: 32, height: 32 })
    changeTheme('dark', button)
    transitions[0]!.update()
    changeTheme('light', button)
    expect(start).toHaveBeenCalledTimes(2)

    transitions[0]!.finish()
    await settle()
    expect(root.classList.contains('theme-wave')).toBe(true)

    transitions[1]!.update()
    transitions[1]!.finish()
    await settle()
    expect(theme()).toBe('light')
    expect(isDark()).toBe(false)
    expect(root.classList.contains('theme-wave')).toBe(false)
  })

  it('still applies the change when the update callback never ran', async () => {
    changeTheme('dark')
    transitions[0]!.finish()
    await settle()
    expect(theme()).toBe('dark')
    expect(isDark()).toBe(true)
    expect(root.classList.contains('theme-wave')).toBe(false)
  })

  it('still applies the change when startViewTransition throws', () => {
    start.mockImplementation(() => {
      throw new Error('InvalidStateError')
    })
    changeTheme('dark')
    expect(theme()).toBe('dark')
    expect(isDark()).toBe(true)
    expect(root.classList.contains('theme-wave')).toBe(false)
  })

  it('commits without a wave when the effective theme does not change', () => {
    // System resolves to light here (jsdom reports no dark preference).
    changeTheme('system')
    expect(start).not.toHaveBeenCalled()
    expect(theme()).toBe('system')
    expect(isDark()).toBe(false)
  })

  it('changes instantly with reduced motion', () => {
    root.dataset.reducedMotion = 'true'
    changeTheme('dark')
    expect(start).not.toHaveBeenCalled()
    expect(theme()).toBe('dark')
    expect(isDark()).toBe(true)
  })

  it('changes instantly in a hidden document', () => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden')
    changeTheme('dark')
    expect(start).not.toHaveBeenCalled()
    expect(isDark()).toBe(true)
  })

  it('counts a click on the toggle while the wave covers the page', async () => {
    const button = toggleAt({ left: 900, top: 10, width: 32, height: 32 })
    changeTheme('dark', button)
    transitions[0]!.update()

    // Outside the toggle: ignored.
    root.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 100, clientY: 100 }))
    expect(start).toHaveBeenCalledTimes(1)

    // Inside the toggle's box: moves on to System (light here), which starts the next wave.
    root.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 910, clientY: 20 }))
    expect(start).toHaveBeenCalledTimes(2)
    transitions[1]!.update()
    expect(theme()).toBe('system')
    expect(isDark()).toBe(false)

    await finishAll()
    root.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 910, clientY: 20 }))
    expect(start).toHaveBeenCalledTimes(2)
  })
})
