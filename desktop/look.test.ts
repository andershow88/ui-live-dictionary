// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { DIALOG_LINGER, systemParts, type ThemeSwitch } from './look.ts'

/** Electron's switch: while a theme is forced, `shouldUseDarkColors` says the forced one. */
function fakeNative(systemDark: boolean) {
  const changes: string[] = []
  let source: ThemeSwitch['themeSource'] = 'system'
  const native: ThemeSwitch = {
    get themeSource() {
      return source
    },
    set themeSource(value) {
      source = value
      changes.push(value)
    },
    get shouldUseDarkColors() {
      return source === 'system' ? systemDark : source === 'dark'
    },
  }
  return { native, changes }
}

/** Collects what would run later, so a test decides when the time has passed. */
function fakeLater() {
  const waiting: { done: () => void; ms: number }[] = []
  return {
    later: (done: () => void, ms: number) => void waiting.push({ done, ms }),
    waiting,
    pass: () => {
      for (const entry of waiting.splice(0)) entry.done()
    },
  }
}

describe('the look of what the system draws for the application', () => {
  it('leaves the system alone when the application has the theme of the system', async () => {
    for (const dark of [true, false]) {
      const { native, changes } = fakeNative(dark)
      const clock = fakeLater()
      const parts = systemParts(native, () => (dark ? 'dark' : 'light'), clock.later)
      const close = parts.open()
      close()
      await parts.during(async () => 'done')
      clock.pass()
      expect(changes).toEqual([])
      expect(native.themeSource).toBe('system')
    }
  })

  it('shows a menu in the theme of the application and gives the look back when it is closed', () => {
    const { native, changes } = fakeNative(false)
    const parts = systemParts(native, () => 'dark')
    const close = parts.open()
    expect(native.themeSource).toBe('dark')
    close()
    expect(native.themeSource).toBe('system')
    // A menu that reports its end twice is closed once.
    close()
    expect(changes).toEqual(['dark', 'system'])
  })

  it('shows a light part on a dark system', () => {
    const { native, changes } = fakeNative(true)
    const parts = systemParts(native, () => 'light')
    parts.open()()
    expect(changes).toEqual(['light', 'system'])
  })

  it('keeps the look of a dialog until it has slid away', async () => {
    const { native } = fakeNative(false)
    const clock = fakeLater()
    const parts = systemParts(native, () => 'dark', clock.later)
    let answer: (value: string) => void = () => {}
    const result = parts.during(() => new Promise<string>((resolve) => (answer = resolve)))
    expect(native.themeSource).toBe('dark')
    answer('chosen')
    expect(await result).toBe('chosen')
    // It has answered and is on its way out: still dark.
    expect(native.themeSource).toBe('dark')
    expect(clock.waiting.map((entry) => entry.ms)).toEqual([DIALOG_LINGER])
    clock.pass()
    expect(native.themeSource).toBe('system')
  })

  it('gives the look back after a dialog that failed, and passes the failure on', async () => {
    const { native } = fakeNative(false)
    const clock = fakeLater()
    const parts = systemParts(native, () => 'dark', clock.later)
    await expect(parts.during(() => Promise.reject(new Error('no dialog')))).rejects.toThrow('no dialog')
    clock.pass()
    expect(native.themeSource).toBe('system')
    await expect(
      parts.during(() => {
        throw new Error('thrown at once')
      }),
    ).rejects.toThrow('thrown at once')
    expect(native.themeSource).toBe('dark')
    clock.pass()
    expect(native.themeSource).toBe('system')
  })

  it('gives the look back only when the last of several parts is gone', async () => {
    const { native, changes } = fakeNative(false)
    const clock = fakeLater()
    const parts = systemParts(native, () => 'dark', clock.later)
    const closeMenu = parts.open()
    await parts.during(async () => 'saved')
    closeMenu()
    // The dialog is still on its way out.
    expect(native.themeSource).toBe('dark')
    clock.pass()
    expect(native.themeSource).toBe('system')
    expect(changes).toEqual(['dark', 'system'])
  })

  it('asks for the theme each time, so a part follows a theme that changed in between', () => {
    const { native, changes } = fakeNative(false)
    let theme: 'light' | 'dark' = 'light'
    const parts = systemParts(native, () => theme)
    parts.open()()
    theme = 'dark'
    parts.open()()
    expect(changes).toEqual(['dark', 'system'])
  })
})
