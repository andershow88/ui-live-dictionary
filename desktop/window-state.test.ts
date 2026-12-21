// @vitest-environment node
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { BACKGROUND, DEFAULT_SIZE, MIN_SIZE, WINDOW_STATE_FILE, languageOf, parseAppearance, parseRectangle, parseWindowState, placeWindow, windowStateStore } from './window-state.ts'

const laptop = { x: 0, y: 34, width: 1728, height: 1045 }
const external = { x: -1920, y: 34, width: 1920, height: 1046 }

describe('placeWindow', () => {
  it('opens a first window at its usual size, in the middle of the main display', () => {
    expect(placeWindow(undefined, [laptop], laptop)).toEqual(DEFAULT_SIZE)
  })

  it('opens where the window was closed', () => {
    const saved = { x: 120, y: 90, width: 1200, height: 800 }
    expect(placeWindow(saved, [laptop], laptop)).toEqual(saved)
    const onExternal = { x: -1800, y: 100, width: 1500, height: 900 }
    expect(placeWindow(onExternal, [laptop, external], laptop)).toEqual(onExternal)
  })

  it('keeps a window that reaches beyond the screen as long as its upper edge can be grabbed', () => {
    const half = { x: 1728 - 400, y: 600, width: 1200, height: 800 }
    expect(placeWindow(half, [laptop], laptop)).toEqual(half)
    const across = { x: -300, y: 100, width: 1200, height: 800 }
    expect(placeWindow(across, [laptop, external], laptop)).toEqual(across)
  })

  it('comes back to the main display when the place no longer exists', () => {
    // The external display was unplugged.
    expect(placeWindow({ x: -1800, y: 100, width: 1500, height: 900 }, [laptop], laptop)).toEqual(DEFAULT_SIZE)
    // Only a sliver of the upper edge would be visible.
    expect(placeWindow({ x: 1728 - 60, y: 100, width: 1200, height: 800 }, [laptop], laptop)).toEqual(DEFAULT_SIZE)
    expect(placeWindow({ x: 100, y: 34 + 1045 - 10, width: 1200, height: 800 }, [laptop], laptop)).toEqual(DEFAULT_SIZE)
    // Above the screen: the edge to grab is out of reach.
    expect(placeWindow({ x: 100, y: -500, width: 1200, height: 800 }, [laptop], laptop)).toEqual(DEFAULT_SIZE)
    expect(placeWindow({ x: 100, y: 100, width: 1200, height: 800 }, [], laptop)).toEqual(DEFAULT_SIZE)
  })

  it('is never larger than the display it opens on, and never smaller than the application can be', () => {
    const small = { x: 0, y: 25, width: 1280, height: 775 }
    expect(placeWindow(undefined, [small], small)).toEqual({ width: 1280, height: 775 })
    expect(placeWindow({ x: 10, y: 40, width: 3000, height: 2000 }, [small], small)).toEqual({ x: 10, y: 40, width: 1280, height: 775 })
    expect(placeWindow({ x: 10, y: 40, width: 200, height: 100 }, [laptop], laptop)).toEqual({ x: 10, y: 40, ...MIN_SIZE })
    // A display smaller than the smallest window: the smallest window.
    const tiny = { x: 0, y: 0, width: 320, height: 240 }
    expect(placeWindow(undefined, [tiny], tiny)).toEqual(MIN_SIZE)
  })
})

describe('what is read back', () => {
  it('is a rectangle of whole pixels', () => {
    expect(parseRectangle({ x: -1800, y: 100, width: 1500, height: 900 })).toEqual({ x: -1800, y: 100, width: 1500, height: 900 })
    expect(parseRectangle({ x: 1, y: 2, width: 3, height: 4, more: 5 })).toEqual({ x: 1, y: 2, width: 3, height: 4 })
    for (const value of [null, 'text', 42, [], {}, { x: 0, y: 0, width: 0, height: 10 }, { x: 0, y: 0, width: 10, height: -1 }, { x: 0.5, y: 0, width: 10, height: 10 }, { x: '0', y: 0, width: 10, height: 10 }, { x: 0, y: 0, width: 1e9, height: 10 }, { x: Number.NaN, y: 0, width: 10, height: 10 }, { x: 0, y: 0, width: 10 }]) {
      expect(parseRectangle(value), JSON.stringify(value)).toBeUndefined()
    }
  })

  it('is an appearance the application has', () => {
    expect(parseAppearance({ language: 'de', theme: 'dark' })).toEqual({ language: 'de', theme: 'dark' })
    expect(parseAppearance({ language: 'en', theme: 'light', more: true })).toEqual({ language: 'en', theme: 'light' })
    for (const value of [null, 'de', {}, { language: 'de' }, { theme: 'dark' }, { language: 'fr', theme: 'dark' }, { language: 'de', theme: 'system' }, { language: 'de', theme: '#000' }, { language: 1, theme: 2 }]) {
      expect(parseAppearance(value), JSON.stringify(value)).toBeUndefined()
    }
  })

  it('keeps what is valid and drops the rest', () => {
    expect(parseWindowState('{"bounds":{"x":1,"y":2,"width":900,"height":700},"appearance":{"language":"de","theme":"dark"}}')).toEqual({ bounds: { x: 1, y: 2, width: 900, height: 700 }, appearance: { language: 'de', theme: 'dark' } })
    expect(parseWindowState('{"bounds":{"x":1,"y":2,"width":"wide","height":700},"appearance":{"language":"de","theme":"dark"},"other":1}')).toEqual({ appearance: { language: 'de', theme: 'dark' } })
    for (const text of ['', 'not json', '[]', 'null', '42', '{"bounds":']) expect(parseWindowState(text), text).toEqual({})
  })
})

describe('the colour behind the page', () => {
  it('is the background of each theme', () => {
    expect(BACKGROUND).toEqual({ light: '#ffffff', dark: '#0a0a0a' })
  })
})

describe('languageOf', () => {
  it('is German for a system in German, and English for every other', () => {
    for (const locales of [['de'], ['de-DE', 'en-US'], ['de-AT'], ['de-CH', 'fr-CH'], ['DE-de']]) expect(languageOf(locales), locales.join()).toBe('de')
    for (const locales of [['en-US'], ['en-GB', 'de-DE'], ['fr-FR'], ['pt-BR', 'de'], ['den'], [], ['']]) expect(languageOf(locales), locales.join()).toBe('en')
  })
})

describe('windowStateStore', () => {
  let base: string
  let directory: string

  beforeAll(async () => {
    base = await mkdtemp(path.join(os.tmpdir(), 'uld-window-'))
  })

  afterAll(async () => {
    await rm(base, { recursive: true, force: true })
  })

  beforeEach(async () => {
    directory = path.join(base, 'profile')
    await rm(directory, { recursive: true, force: true })
  })

  it('starts empty and remembers across starts', async () => {
    const store = windowStateStore(directory)
    expect(store.get()).toEqual({})
    store.set({ bounds: { x: 10, y: 20, width: 1000, height: 700 } })
    store.set({ appearance: { language: 'de', theme: 'dark' } })
    expect(store.get()).toEqual({ bounds: { x: 10, y: 20, width: 1000, height: 700 }, appearance: { language: 'de', theme: 'dark' } })
    expect(windowStateStore(directory).get()).toEqual(store.get())
    expect(JSON.parse(await readFile(path.join(directory, WINDOW_STATE_FILE), 'utf8'))).toEqual(store.get())
    // Nothing is left beside the file.
    expect(await readdir(directory)).toEqual([WINDOW_STATE_FILE])
  })

  it('starts empty when the file is damaged, and repairs it with the next change', async () => {
    await mkdir(directory, { recursive: true })
    await writeFile(path.join(directory, WINDOW_STATE_FILE), '{"bounds":')
    const store = windowStateStore(directory)
    expect(store.get()).toEqual({})
    store.set({ appearance: { language: 'en', theme: 'light' } })
    expect(windowStateStore(directory).get()).toEqual({ appearance: { language: 'en', theme: 'light' } })
  })

  it('goes on without the file when it cannot be written', async () => {
    // A file stands where the folder should be.
    await writeFile(path.join(base, 'blocked'), 'in the way')
    const store = windowStateStore(path.join(base, 'blocked', 'profile'))
    expect(() => store.set({ appearance: { language: 'de', theme: 'dark' } })).not.toThrow()
    expect(store.get()).toEqual({ appearance: { language: 'de', theme: 'dark' } })
  })
})
