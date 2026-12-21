import { act, cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, useLocation } from 'react-router'
import { TooltipProvider } from '@/components/ui/tooltip'
import { closeFind } from '@/features/find'
import { getState as findState, resetFind } from '@/features/find/state'
import type { DesktopApp, DesktopCommand } from '@/lib/desktop-app'
import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings'
import { useUi } from '@/stores/ui'
import { DesktopIntegration, isRoute } from './DesktopIntegration'

/** The application around the window, as the page sees it: what it was told, and a way to send it what the menu bar would. */
function fakeApp() {
  const commandListeners = new Set<(command: DesktopCommand) => void>()
  const fullScreenListeners = new Set<(fullScreen: boolean) => void>()
  const appearances: Array<{ language: string; theme: string }> = []
  const app: DesktopApp = {
    platform: 'mac',
    build: null,
    setAppearance: (appearance) => void appearances.push({ ...appearance }),
    onCommand: (listener) => {
      commandListeners.add(listener)
      return () => void commandListeners.delete(listener)
    },
    onFullScreen: (listener) => {
      fullScreenListeners.add(listener)
      return () => void fullScreenListeners.delete(listener)
    },
    requestGivenUp() {},
    settings: {
      get: vi.fn(),
      chooseKeyFile: vi.fn(),
      clearKeyFile: vi.fn(),
      chooseProjectFolder: vi.fn(),
      clearProjectFolder: vi.fn(),
      showRequestsFolder: vi.fn(),
    },
  }
  return {
    app,
    appearances,
    listening: () => ({ commands: commandListeners.size, fullScreen: fullScreenListeners.size }),
    command: (command: DesktopCommand) => act(() => commandListeners.forEach((listener) => listener(command))),
    fullScreen: (value: boolean) => act(() => fullScreenListeners.forEach((listener) => listener(value))),
  }
}

function Where() {
  const location = useLocation()
  return <output data-testid="where">{`${location.pathname}${location.search}${location.hash}`}</output>
}

function mount(app: DesktopApp, start = '/patterns') {
  return render(
    <MemoryRouter initialEntries={[start]}>
      <TooltipProvider>
        <Where />
        <DesktopIntegration app={app} />
      </TooltipProvider>
    </MemoryRouter>,
  )
}

const where = () => screen.getByTestId('where').textContent

/** What the system prefers, for the "System" theme. */
function systemPrefersDark(dark: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: dark && query.includes('dark'), media: query, addEventListener() {}, removeEventListener() {} }))
}

beforeEach(() => {
  useSettings.setState({ ...DEFAULT_SETTINGS, language: 'en', theme: 'light' })
  useUi.setState({ paletteOpen: false, shortcutsOpen: false, mobileNavOpen: false, quickLook: null })
})

afterEach(() => {
  act(() => closeFind())
  cleanup()
  resetFind()
  document.body.innerHTML = ''
  document.documentElement.removeAttribute('data-window-fullscreen')
  vi.unstubAllGlobals()
})

describe('isRoute', () => {
  it('takes a page of the application', () => {
    for (const path of ['/', '/patterns', '/patterns/tooltip?speed=2#docs', '/assistant/statistics', '/settings']) expect(isRoute(path), path).toBe(true)
  })

  it('takes nothing that could lead elsewhere', () => {
    for (const path of ['', 'patterns', '//example.com', '//example.com/patterns', 'https://example.com', 'ui-live-dictionary://app/patterns', 'javascript:alert(1)', '/\\example.com', '\\\\example.com', null, undefined, 7, {}, ['/patterns']]) {
      expect(isRoute(path), String(path)).toBe(false)
    }
  })
})

describe('the appearance the page reports', () => {
  it('says its language and its theme when it starts and whenever one of them changes', () => {
    const { app, appearances } = fakeApp()
    mount(app)
    expect(appearances).toEqual([{ language: 'en', theme: 'light' }])
    act(() => useSettings.getState().update({ theme: 'dark' }))
    expect(appearances.at(-1)).toEqual({ language: 'en', theme: 'dark' })
    act(() => useSettings.getState().update({ language: 'de' }))
    expect(appearances.at(-1)).toEqual({ language: 'de', theme: 'dark' })
    expect(appearances).toHaveLength(3)
    // A setting that is neither says nothing new.
    act(() => useSettings.getState().update({ density: 'compact' }))
    expect(appearances).toHaveLength(3)
  })

  it('reports the theme that is shown, not the preference: "System" is light or dark', () => {
    for (const dark of [true, false]) {
      systemPrefersDark(dark)
      useSettings.setState({ ...DEFAULT_SETTINGS, language: 'en', theme: 'system' })
      const { app, appearances } = fakeApp()
      const view = mount(app)
      expect(appearances).toEqual([{ language: 'en', theme: dark ? 'dark' : 'light' }])
      view.unmount()
    }
  })
})

describe('a window that fills the screen', () => {
  it('marks the document while it does, and no longer when the integration is gone', () => {
    const { app, fullScreen, listening } = fakeApp()
    const view = mount(app)
    const root = document.documentElement
    expect(root.hasAttribute('data-window-fullscreen')).toBe(false)
    fullScreen(true)
    expect(root.hasAttribute('data-window-fullscreen')).toBe(true)
    fullScreen(true)
    expect(root.hasAttribute('data-window-fullscreen')).toBe(true)
    fullScreen(false)
    expect(root.hasAttribute('data-window-fullscreen')).toBe(false)
    fullScreen(true)
    view.unmount()
    expect(root.hasAttribute('data-window-fullscreen')).toBe(false)
    expect(listening()).toEqual({ commands: 0, fullScreen: 0 })
  })
})

describe('the commands of the menu bar', () => {
  it('shows the page that was asked for, with its query and fragment', () => {
    const { app, command } = fakeApp()
    mount(app)
    command({ type: 'navigate', path: '/settings' })
    expect(where()).toBe('/settings')
    command({ type: 'navigate', path: '/patterns/tooltip?speed=2#docs' })
    expect(where()).toBe('/patterns/tooltip?speed=2#docs')
  })

  it('goes nowhere for an address that is not a page of the application', () => {
    const { app, command } = fakeApp()
    mount(app, '/about')
    for (const path of ['//example.com', 'https://example.com', 'settings', '/\\example.com']) command({ type: 'navigate', path })
    command({ type: 'navigate', path: 7 as unknown as string })
    expect(where()).toBe('/about')
  })

  it('closes what is open over the page before it shows another page', () => {
    const { app, command } = fakeApp()
    mount(app)
    act(() => useUi.setState({ paletteOpen: true, quickLook: 'tooltip', shortcutsOpen: true, mobileNavOpen: true }))
    command({ type: 'navigate', path: '/glossary' })
    expect(where()).toBe('/glossary')
    expect(useUi.getState()).toMatchObject({ paletteOpen: false, quickLook: null, shortcutsOpen: false, mobileNavOpen: false })
  })

  it('leaves what is open alone when the address is refused', () => {
    const { app, command } = fakeApp()
    mount(app)
    act(() => useUi.setState({ paletteOpen: true }))
    command({ type: 'navigate', path: 'https://example.com' })
    expect(useUi.getState().paletteOpen).toBe(true)
  })

  it('opens the keyboard shortcuts and closes the other layers', () => {
    const { app, command } = fakeApp()
    mount(app)
    act(() => useUi.setState({ paletteOpen: true, quickLook: 'tooltip', mobileNavOpen: true }))
    command({ type: 'shortcuts' })
    expect(useUi.getState()).toMatchObject({ shortcutsOpen: true, paletteOpen: false, quickLook: null, mobileNavOpen: false })
  })

  it('opens the find bar, and "next" and "previous" open it too', () => {
    for (const type of ['find', 'find-next', 'find-previous'] as const) {
      const { app, command } = fakeApp()
      const view = mount(app)
      expect(findState().open).toBe(false)
      expect(screen.queryByRole('search')).toBeNull()
      command({ type })
      expect(findState().open, type).toBe(true)
      expect(screen.getByRole('search')).toBeTruthy()
      act(() => closeFind())
      view.unmount()
    }
  })

  it('does not open the find bar under a dialog or an open menu of the shell', () => {
    const { app, command } = fakeApp()
    mount(app)
    for (const role of ['dialog', 'alertdialog', 'menu', 'listbox']) {
      const layer = document.createElement('div')
      layer.setAttribute('role', role)
      layer.setAttribute('data-state', 'open')
      document.body.append(layer)
      for (const type of ['find', 'find-next', 'find-previous'] as const) command({ type })
      expect(findState().open, role).toBe(false)
      layer.remove()
    }
  })

  it('opens the find bar while a demonstration shows a dialog of its own', () => {
    const { app, command } = fakeApp()
    mount(app)
    const demo = document.createElement('div')
    demo.setAttribute('data-demo-root', '')
    demo.innerHTML = '<div role="dialog" data-state="open"></div>'
    document.body.append(demo)
    command({ type: 'find' })
    expect(findState().open).toBe(true)
  })

  it('ignores a command it does not know', () => {
    const { app, command } = fakeApp()
    mount(app, '/about')
    expect(() => command({ type: 'quit' } as unknown as DesktopCommand)).not.toThrow()
    expect(where()).toBe('/about')
    expect(findState().open).toBe(false)
  })

  it('stops listening when it is gone', () => {
    const { app, listening } = fakeApp()
    const view = mount(app)
    expect(listening()).toEqual({ commands: 1, fullScreen: 1 })
    view.unmount()
    expect(listening()).toEqual({ commands: 0, fullScreen: 0 })
  })
})
