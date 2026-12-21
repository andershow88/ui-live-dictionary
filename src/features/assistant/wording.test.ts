import { beforeEach, describe, expect, it, vi } from 'vitest'
import { translate } from '@/i18n'
import { notRunningText, restartText, serverErrorText } from './wording'

/** The application around the window, or null in a browser: each test says which. */
const around = vi.hoisted(() => ({ app: null as unknown }))
vi.mock('@/lib/desktop-app', () => ({
  get desktopApp() {
    return around.app
  },
}))

beforeEach(() => {
  around.app = null
})

describe('how a failure of the assistant is worded', () => {
  it('names the local server in a browser, where there is one to start', () => {
    expect(notRunningText(translate)).toBe('The assistant server is not running.')
    expect(serverErrorText(translate)).toBe('The assistant server reported an error.')
  })

  it('names no server in the desktop application, where there is none', () => {
    around.app = { platform: 'mac' }
    expect(notRunningText(translate)).toBe('The assistant could not be reached.')
    expect(serverErrorText(translate)).toBe('The assistant reported an error.')
    for (const text of [notRunningText(translate), serverErrorText(translate), restartText(translate)]) expect(text).not.toMatch(/server|npm|browser/i)
  })

  it('says what to do when the application does not answer', () => {
    expect(restartText(translate)).toBe('Quit the application and open it again.')
  })
})
