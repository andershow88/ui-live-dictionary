/**
 * What the system draws for the application (a context menu, a dialog for a file, a message) is light or dark like
 * the application, also when its theme was chosen in the application and is not the system's.
 *
 * The look is set only for as long as such a part is shown and is given back to the system afterwards. It is not
 * kept, because Electron has one switch for both (`nativeTheme.themeSource`): what it forces, the page also sees
 * as the system's preference (`prefers-color-scheme`), and the application resolves its "System" theme from
 * exactly that. A page that saw a forced value would compare a change to "System" with the wrong theme, and the
 * change would come without its reveal. While one of these parts is shown nobody can change the theme in the page.
 */

/** The part of Electron's `nativeTheme` this needs. */
export interface ThemeSwitch {
  themeSource: 'system' | 'light' | 'dark'
  /** With `themeSource` "system": whether the system prefers dark. */
  readonly shouldUseDarkColors: boolean
}

export interface SystemParts {
  /** For a part that is shown until a promise settles (a dialog). The look is given back `linger` ms later. */
  during<T>(show: () => Promise<T>): Promise<T>
  /** For a part that says when it was closed (a menu): returns what to call then. Calling it twice counts once. */
  open(): () => void
}

/**
 * A dialog that is attached to the window slides away after it has answered. The look is given back when that is
 * over, or it would change colour on its way out.
 */
export const DIALOG_LINGER = 450

export function systemParts(
  native: ThemeSwitch,
  /** The theme the application shows right now. */
  theme: () => 'light' | 'dark',
  /** Runs `done` after `ms`; replaced in tests. */
  later: (done: () => void, ms: number) => void = (done, ms) => void setTimeout(done, ms),
): SystemParts {
  /** How many parts are shown (or still on their way out). The first sets the look, the last gives it back. */
  let shown = 0

  const begin = () => {
    shown += 1
    if (shown > 1) return
    const wanted = theme()
    // Nothing is forced at this moment, so this is the system's own preference.
    if ((wanted === 'dark') !== native.shouldUseDarkColors) native.themeSource = wanted
  }
  const end = () => {
    shown -= 1
    if (shown === 0 && native.themeSource !== 'system') native.themeSource = 'system'
  }

  return {
    during(show) {
      begin()
      const settled = () => later(end, DIALOG_LINGER)
      let result: Promise<Awaited<ReturnType<typeof show>>>
      try {
        result = Promise.resolve(show())
      } catch (error) {
        settled()
        return Promise.reject(error)
      }
      void result.then(settled, settled)
      return result
    },
    open() {
      begin()
      let closed = false
      return () => {
        if (closed) return
        closed = true
        end()
      }
    },
  }
}
