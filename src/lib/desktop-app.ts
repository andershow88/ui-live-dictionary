/**
 * The desktop application (macOS) around the window, when there is one.
 *
 * In a browser `desktopApp` is null and nothing here does anything. In the desktop application the window still
 * has no access to the computer: what it may ask of the application around it is this short list, handed over
 * by desktop/preload.ts and checked where it arrives (desktop/ipc.ts).
 */
export type DesktopCommand =
  /** A destination chosen in the menu bar, or a link that opened the application. */
  | { type: 'navigate'; path: string }
  | { type: 'find' }
  | { type: 'find-next' }
  | { type: 'find-previous' }
  | { type: 'shortcuts' }

/** What the application around the window was told once. Paths are for display (the home folder shortened to ~). */
export interface DesktopSettings {
  /** The dotenv file with the API key that is shared with other tools, or null. */
  keyFile: string | null
  /** The working copy of the library, or null. */
  projectFolder: string | null
  /** Where pattern requests are written. */
  requestsFolder: string
  /** Test mode: nothing here is read from or written to the user's configuration. */
  test: boolean
}

export type DesktopChoice =
  | { status: 'chosen'; settings: DesktopSettings }
  | { status: 'cancelled' }
  /** The chosen file holds no API key or cannot be read; the chosen folder is not a working copy of the library. */
  | { status: 'refused'; reason: 'no-key' | 'unreadable' | 'not-a-project' }

export interface DesktopBuild {
  version: string
  /** Short commit hash, with a plus sign when the working copy had changes. null when unknown. */
  commit: string | null
  /** ISO time of the build. */
  built: string
}

export interface DesktopApp {
  readonly platform: 'mac'
  readonly build: DesktopBuild | null
  /**
   * What the application looks like: the menu bar speaks its language, and what the system draws for the window
   * (the colour behind the page, context menus, the dialogs for opening and saving) is light or dark like its theme.
   */
  setAppearance: (appearance: { language: 'en' | 'de'; theme: 'light' | 'dark' }) => void
  /** Commands of the menu bar. Returns a function that stops listening. */
  onCommand: (listener: (command: DesktopCommand) => void) => () => void
  /** Whether the window fills the screen (the window buttons are hidden then). Returns a function that stops listening. */
  onFullScreen: (listener: (fullScreen: boolean) => void) => () => void
  /**
   * The page gave up a request to the assistant (the person pressed Stop). The application's own protocol has no
   * connection that would close, so the page says so; `id` is the name the request gave itself (`REQUEST_HEADER`).
   */
  requestGivenUp: (id: string) => void
  settings: {
    get: () => Promise<DesktopSettings>
    chooseKeyFile: () => Promise<DesktopChoice>
    clearKeyFile: () => Promise<DesktopSettings>
    chooseProjectFolder: () => Promise<DesktopChoice>
    clearProjectFolder: () => Promise<DesktopSettings>
    showRequestsFolder: () => Promise<void>
  }
}

declare global {
  interface Window {
    uldDesktop?: DesktopApp
  }
}

/** The desktop application around this window, or null in a browser. */
export const desktopApp: DesktopApp | null = typeof window !== 'undefined' && window.uldDesktop?.platform === 'mac' ? window.uldDesktop : null
