import { mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { copyFile, rename, rm } from 'node:fs/promises'
import path from 'node:path'
import { ORIGIN } from './origin.ts'

/**
 * Files the application saves (a backup, the statistics as CSV, exported settings). The application in the
 * window hands them to the browser engine as a download, as it does in a browser. Here the file is first written
 * to a temporary place and then moved to where the person wants it: the question comes after the content is
 * complete, so nothing is lost however long the dialog stays open.
 *
 * Nothing else is ever downloaded: the application loads nothing from the web.
 */

/** Whether a download is one the application itself made: content it created in the window. */
export function isOwnDownload(url: string): boolean {
  return url.startsWith(`blob:${ORIGIN}/`)
}

/**
 * What a name does not hold: control characters, line breaks of any kind, and the characters that turn the
 * direction of a text around (with one of them a name can show another ending than the file has).
 */
const UNSEEN = /[\p{Cc}\p{Zl}\p{Zp}\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/gu
/**
 * How long a name may be, in bytes of UTF-8. The Mac's own file system takes 255 units of UTF-16 (measured on
 * macOS 27.4 with APFS: 255 times "ä" is a name, 128 emoji are not); a volume of another kind may count bytes
 * instead. Bytes are the stricter count (no character has fewer bytes than units), so a name that fits here fits
 * either way, and there is room left for the number that makes a name free ("name 2.json").
 */
const NAME_BYTES = 200
/** An ending that is longer than this is no ending: it is part of the name. */
const ENDING_BYTES = 16
const bytesOf = (text: string) => Buffer.byteLength(text, 'utf8')
/** Half of a character: a surrogate without its other half. */
const isHalf = (character: string) => character.length === 1 && character >= '\uD800' && character <= '\uDFFF'

/** The beginning of a text that fits into so many bytes. A character is kept whole or not at all. */
function fitting(text: string, limit: number): string {
  let fits = ''
  let size = 0
  for (const character of text) {
    size += bytesOf(character)
    if (size > limit) break
    fits += character
  }
  return fits
}

/**
 * A name for a file that is only a name: no folder, nothing that cannot be seen, never empty or hidden, and
 * short enough for a folder to take it. A name that is too long is cut before its ending: the ending says what
 * the file is.
 */
export function safeFileName(name: string): string {
  const visible = [...name]
    .filter((character) => !isHalf(character))
    .join('')
    .replace(UNSEEN, '')
  const last = visible.split(/[\\/]/).pop() ?? ''
  const whole = last.replace(/^[.\s]+/, '').trimEnd() || 'download'
  if (bytesOf(whole) <= NAME_BYTES) return whole
  const ending = path.extname(whole)
  const kept = bytesOf(ending) <= ENDING_BYTES ? ending : ''
  const stem = whole.slice(0, whole.length - kept.length)
  return (fitting(stem, NAME_BYTES - bytesOf(kept)).trimEnd() || 'download') + kept
}

/** A name that is free in a folder: "name.json", "name 2.json", "name 3.json"… */
export async function freeName(directory: string, name: string, taken: (file: string) => Promise<boolean>): Promise<string> {
  const extension = path.extname(name)
  const stem = name.slice(0, name.length - extension.length)
  for (let count = 1; ; count += 1) {
    const candidate = path.join(directory, count === 1 ? name : `${stem} ${count}${extension}`)
    if (!(await taken(candidate))) return candidate
  }
}

/** Moves a file, also to another volume (where it cannot simply be renamed). */
export async function moveFile(from: string, to: string): Promise<void> {
  try {
    await rename(from, to)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'EXDEV') throw error
    await copyFile(from, to)
    await rm(from, { force: true })
  }
}

/** The folders of files that are on their way start with this. */
const SAVING = 'saving-'

/**
 * Clears what a run left behind that ended in the middle of a save (a crash, a kill): the folders of files that
 * were on their way. Called once, at the start, for the folder that only this application writes; anything in it
 * that is not such a folder is left alone. It returns how many folders it removed.
 */
export function sweepDownloads(temporary: string): number {
  let removed = 0
  let names: string[]
  try {
    names = readdirSync(temporary)
  } catch {
    // Nothing was ever saved.
    return 0
  }
  for (const name of names) {
    if (!name.startsWith(SAVING)) continue
    try {
      rmSync(path.join(temporary, name), { recursive: true, force: true })
      removed += 1
    } catch {
      // It stays for the next start.
    }
  }
  return removed
}

/** What this needs of a download of the browser engine. */
export interface Download {
  getURL: () => string
  getFilename: () => string
  setSavePath: (file: string) => void
  once: (event: 'done', listener: (event: unknown, state: 'completed' | 'cancelled' | 'interrupted') => void) => unknown
}

export interface DownloadOptions {
  /** A folder for files that are on their way. */
  temporary: string
  /** Asks where a file goes: the path, or null when the person decides against saving it. */
  where: (suggested: string) => Promise<string | null>
  saved?: (file: string, suggested: string) => void
  failed?: (error: unknown) => void
}

/**
 * The listener for `will-download` of the window's session. The place of a download has to be named before the
 * listener gives control back, so the temporary folder is made at once. The promise it returns settles when the
 * file is where it belongs, or is given up (a test waits for it; the browser engine ignores it).
 */
export function downloadHandler(options: DownloadOptions): (event: { preventDefault: () => void }, item: Download) => Promise<void> {
  return (event, item) => {
    if (!isOwnDownload(item.getURL())) {
      event.preventDefault()
      return Promise.resolve()
    }
    const suggested = safeFileName(item.getFilename())
    let directory: string
    try {
      mkdirSync(options.temporary, { recursive: true })
      directory = mkdtempSync(path.join(options.temporary, SAVING))
    } catch (error) {
      event.preventDefault()
      options.failed?.(error)
      return Promise.resolve()
    }
    const file = path.join(directory, 'file')
    item.setSavePath(file)
    return new Promise<void>((resolve) => {
      item.once('done', (_event, state) => {
        void (async () => {
          try {
            // A file that did not arrive is not offered for saving. That it broke off is said (nobody asked for
            // that); one that was called off is not.
            if (state === 'interrupted') options.failed?.(new Error('The file did not arrive completely.'))
            if (state !== 'completed') return
            const target = await options.where(suggested)
            if (!target) return
            await moveFile(file, target)
            options.saved?.(target, suggested)
          } catch (error) {
            options.failed?.(error)
          } finally {
            await rm(directory, { recursive: true, force: true }).catch(() => undefined)
            resolve()
          }
        })()
      })
    })
  }
}
