import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { isAppLanguage, type AppLanguage } from './labels.ts'

/**
 * What the window remembers between two starts: where it was and how large, and what the application looked
 * like (language and theme), so that the menu bar speaks the right language and the window has the right colour
 * before the application in it has loaded. Kept in the application's own data folder.
 */
export interface Rectangle {
  x: number
  y: number
  width: number
  height: number
}

export interface Appearance {
  language: AppLanguage
  theme: 'light' | 'dark'
}

export interface WindowState {
  bounds?: Rectangle
  appearance?: Appearance
}

export const WINDOW_STATE_FILE = 'window.json'
export const DEFAULT_SIZE = { width: 1440, height: 900 }
export const MIN_SIZE = { width: 480, height: 400 }
/** The colour behind the page (the token --background of each theme), shown while the window is resized. */
export const BACKGROUND: Record<Appearance['theme'], string> = { light: '#ffffff', dark: '#0a0a0a' }

/** The part of a window somebody needs to see in order to move it: its upper edge. */
const GRIP = { width: 120, height: 32 }
const LIMIT = 100_000

const isPixel = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && Math.abs(value) <= LIMIT

export function parseRectangle(value: unknown): Rectangle | undefined {
  if (!value || typeof value !== 'object') return undefined
  const { x, y, width, height } = value as Record<string, unknown>
  if (!isPixel(x) || !isPixel(y) || !isPixel(width) || !isPixel(height) || width < 1 || height < 1) return undefined
  return { x, y, width, height }
}

/** What the window sends about its appearance, or undefined when it is anything else. */
export function parseAppearance(value: unknown): Appearance | undefined {
  if (!value || typeof value !== 'object') return undefined
  const { language, theme } = value as Record<string, unknown>
  if (!isAppLanguage(language) || (theme !== 'light' && theme !== 'dark')) return undefined
  return { language, theme }
}

export function parseWindowState(text: string): WindowState {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return {}
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const { bounds, appearance } = value as Record<string, unknown>
  const state: WindowState = {}
  const rectangle = parseRectangle(bounds)
  if (rectangle) state.bounds = rectangle
  const look = parseAppearance(appearance)
  if (look) state.appearance = look
  return state
}

const overlap = (a: Rectangle, b: Rectangle) => ({
  width: Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x)),
  height: Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y)),
})

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max))

/**
 * Where the window opens. Where it was closed, if its upper edge can still be seen there (a display may have
 * been unplugged since); otherwise in the middle of the main display, which is what leaving out x and y means.
 * It is never larger than the display it opens on. `displays` and `primary` are the usable areas of the displays.
 */
export function placeWindow(saved: Rectangle | undefined, displays: Rectangle[], primary: Rectangle): { x?: number; y?: number; width: number; height: number } {
  if (saved) {
    const grip = { x: saved.x, y: saved.y, width: saved.width, height: GRIP.height }
    const seen = displays.map((area) => ({ area, visible: overlap(grip, area) })).sort((a, b) => b.visible.width * b.visible.height - a.visible.width * a.visible.height)[0]
    if (seen && seen.visible.width >= GRIP.width && seen.visible.height >= GRIP.height) {
      return { x: saved.x, y: saved.y, width: clamp(saved.width, MIN_SIZE.width, seen.area.width), height: clamp(saved.height, MIN_SIZE.height, seen.area.height) }
    }
  }
  return { width: clamp(DEFAULT_SIZE.width, MIN_SIZE.width, primary.width), height: clamp(DEFAULT_SIZE.height, MIN_SIZE.height, primary.height) }
}

/** The language of a first start, before the application has said which one it shows: that of the system. */
export function languageOf(locales: readonly string[]): AppLanguage {
  const first = locales[0]?.toLowerCase() ?? ''
  return first === 'de' || first.startsWith('de-') ? 'de' : 'en'
}

export interface WindowStateStore {
  get: () => WindowState
  /** Remembers a change. A failure to write is not an error of the application: the next start uses defaults. */
  set: (change: WindowState) => void
}

export function windowStateStore(directory: string): WindowStateStore {
  const file = path.join(directory, WINDOW_STATE_FILE)
  let state: WindowState = {}
  try {
    state = parseWindowState(readFileSync(file, 'utf8'))
  } catch {
    /* no file yet */
  }
  return {
    get: () => ({ ...state }),
    set(change) {
      state = { ...state, ...change }
      try {
        mkdirSync(directory, { recursive: true })
        // Written beside the file and moved into place: a start never finds half a file.
        writeFileSync(`${file}.tmp`, `${JSON.stringify(state, null, 2)}\n`)
        renameSync(`${file}.tmp`, file)
      } catch {
        /* kept for this run only */
      }
    },
  }
}
