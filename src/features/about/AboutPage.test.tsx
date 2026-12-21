import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router'
import { TooltipProvider } from '@/components/ui/tooltip'
import type { DesktopApp, DesktopBuild } from '@/lib/desktop-app'
import { DEFAULT_SETTINGS, useSettings } from '@/stores/settings'
import { AboutPage } from './AboutPage'

/** The application around the window, or null in a browser: each test says which. */
const around = vi.hoisted(() => ({ app: null as unknown }))
vi.mock('@/lib/desktop-app', () => ({
  get desktopApp() {
    return around.app
  },
}))

const inApp = (build: DesktopBuild | null) => {
  const app: DesktopApp = {
    platform: 'mac',
    build,
    setAppearance() {},
    onCommand: () => () => {},
    onFullScreen: () => () => {},
    requestGivenUp() {},
    settings: { get: vi.fn(), chooseKeyFile: vi.fn(), clearKeyFile: vi.fn(), chooseProjectFolder: vi.fn(), clearProjectFolder: vi.fn(), showRequestsFolder: vi.fn() },
  }
  around.app = app
}

function mount() {
  return render(
    <MemoryRouter>
      <TooltipProvider>
        <AboutPage />
      </TooltipProvider>
    </MemoryRouter>,
  )
}

/** The rows of the build card: label → value. */
function buildRows() {
  const list = document.querySelector('[data-build]')
  if (!list) return null
  const rows: Record<string, string> = {}
  for (const term of list.querySelectorAll('dt')) rows[term.textContent ?? ''] = term.nextElementSibling?.textContent ?? ''
  return rows
}

beforeEach(() => {
  around.app = null
  useSettings.setState({ ...DEFAULT_SETTINGS, language: 'en' })
})
afterEach(cleanup)

describe('About, in a browser', () => {
  it('says nothing about a build', () => {
    mount()
    expect(screen.queryByRole('heading', { name: 'This application' })).toBeNull()
    expect(buildRows()).toBeNull()
  })

  it('says where the data is kept and what leaves the computer', () => {
    mount()
    const privacy = screen.getByRole('heading', { name: 'Privacy & data' }).parentElement!
    expect(privacy.textContent).toContain('Everything runs locally in your browser.')
    expect(privacy.textContent).toContain('the conversations with the assistant are stored in this browser')
    expect(privacy.textContent).toContain('The one exception is the assistant: what you send to it, and the images you attach, go to the Anthropic API to be answered. Nothing else leaves this computer.')
    expect(within(privacy).getByRole('link', { name: 'Settings → Data' }).getAttribute('href')).toBe('/settings')
    expect(document.body.textContent).toContain('Simulated events are marked as untrusted by the browser,')
  })
})

describe('About, in the desktop application', () => {
  it('shows the version, when it was built and the commit', () => {
    inApp({ version: '1.2.3', commit: 'abc1234', built: '2026-12-20T12:44:54.598Z' })
    mount()
    expect(screen.getByRole('heading', { name: 'This application' })).toBeTruthy()
    const rows = buildRows()
    expect(rows).not.toBeNull()
    expect(Object.keys(rows!)).toEqual(['Version', 'Built on', 'Commit'])
    expect(rows!.Version).toBe('1.2.3')
    expect(rows!.Commit).toBe('abc1234')
    // The day and the time of the build in the language of the application (the time zone is the computer's).
    expect(rows!['Built on']).toBe(new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeStyle: 'short' }).format(new Date('2026-12-20T12:44:54.598Z')))
    expect(rows!['Built on']).toMatch(/^December (20|21), 2026 at \d{1,2}:\d{2}/)
  })

  it('says when the build was made from a working copy with changes', () => {
    inApp({ version: '1.0.0', commit: 'abc1234+', built: '2026-12-20T12:44:54.598Z' })
    mount()
    expect(buildRows()!.Commit).toBe('abc1234, with changes that were not committed')
  })

  it('leaves out what is not known', () => {
    inApp({ version: '1.0.0', commit: null, built: 'not a date' })
    mount()
    expect(buildRows()).toEqual({ Version: '1.0.0' })
  })

  it('says so when nothing is known about the build', () => {
    inApp(null)
    mount()
    expect(screen.getByRole('heading', { name: 'This application' })).toBeTruthy()
    expect(buildRows()).toBeNull()
    expect(screen.getByText('Nothing is known about this build.')).toBeTruthy()
  })

  it('names the application, not the browser, as the place of the data', () => {
    inApp(null)
    mount()
    const privacy = screen.getByRole('heading', { name: 'Privacy & data' }).parentElement!
    expect(privacy.textContent).toContain('Everything runs locally in this application.')
    expect(privacy.textContent).toContain('are stored on this computer')
    expect(privacy.textContent).not.toContain('browser')
    expect(privacy.textContent).toContain('Nothing else leaves this computer.')
    expect(document.body.textContent).toContain('Simulated events are marked as untrusted by the browser engine,')
  })
})
