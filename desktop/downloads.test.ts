// @vitest-environment node
import { mkdir, mkdtemp, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { downloadHandler, freeName, isOwnDownload, moveFile, safeFileName, sweepDownloads, type Download } from './downloads.ts'

const exists = (file: string) => stat(file).then(
  () => true,
  () => false,
)

let base: string
let temporary: string
let downloads: string

beforeAll(async () => {
  base = await mkdtemp(path.join(os.tmpdir(), 'uld-downloads-'))
})

afterAll(async () => {
  await rm(base, { recursive: true, force: true })
})

beforeEach(async () => {
  temporary = path.join(base, 'temporary')
  downloads = path.join(base, 'downloads')
  await rm(temporary, { recursive: true, force: true })
  await rm(downloads, { recursive: true, force: true })
  await mkdir(downloads, { recursive: true })
})

/** A download as the browser engine announces it. `finish` writes the content to the named place and reports how it ended. */
function download(url: string, filename: string) {
  let place: string | null = null
  let done: ((event: unknown, state: 'completed' | 'cancelled' | 'interrupted') => void) | null = null
  let prevented = false
  const item: Download = {
    getURL: () => url,
    getFilename: () => filename,
    setSavePath: (file) => {
      place = file
    },
    once: (_event, listener) => {
      done = listener
    },
  }
  return {
    item,
    event: { preventDefault: () => (prevented = true) },
    get prevented() {
      return prevented
    },
    get place() {
      return place
    },
    async finish(content: string | null, state: 'completed' | 'cancelled' | 'interrupted' = 'completed') {
      if (content !== null && place) await writeFile(place, content)
      done?.({}, state)
    },
  }
}

const OWN = 'blob:ui-live-dictionary://app/0b1c2d3e-0000-4000-8000-000000000000'

describe('a file the application saves', () => {
  it('is complete before anybody is asked where it goes', async () => {
    const asked: string[] = []
    const saved: string[][] = []
    let complete = false
    const handler = downloadHandler({
      temporary,
      where: async (suggested) => {
        asked.push(suggested)
        // The content is on the disk already: the dialog may stay open for as long as it likes.
        complete = one.place !== null && (await readFile(one.place, 'utf8')) === '{"kind":"backup"}'
        return path.join(downloads, 'chosen name.json')
      },
      saved: (file, suggested) => saved.push([file, suggested]),
    })
    const one = download(OWN, 'ui-live-dictionary-backup.json')
    const settled = handler(one.event, one.item)
    expect(one.prevented).toBe(false)
    expect(one.place?.startsWith(temporary + path.sep)).toBe(true)
    await one.finish('{"kind":"backup"}')
    await settled
    expect(asked).toEqual(['ui-live-dictionary-backup.json'])
    expect(complete).toBe(true)
    expect(await readFile(path.join(downloads, 'chosen name.json'), 'utf8')).toBe('{"kind":"backup"}')
    expect(saved).toEqual([[path.join(downloads, 'chosen name.json'), 'ui-live-dictionary-backup.json']])
    // Nothing stays behind.
    expect(await readdir(temporary)).toEqual([])
  })

  it('is thrown away when the person decides against saving it', async () => {
    const saved: string[] = []
    const one = download(OWN, 'usage.csv')
    const settled = downloadHandler({ temporary, where: async () => null, saved: (file) => saved.push(file) })(one.event, one.item)
    await one.finish('a,b\n1,2\n')
    await settled
    expect(saved).toEqual([])
    expect(await readdir(downloads)).toEqual([])
    expect(await readdir(temporary)).toEqual([])
  })

  it('is given up, without a question, when it did not arrive completely', async () => {
    for (const state of ['cancelled', 'interrupted'] as const) {
      const asked: string[] = []
      const failures: unknown[] = []
      const one = download(OWN, 'usage.csv')
      const settled = downloadHandler({ temporary, where: async (suggested) => (asked.push(suggested), path.join(downloads, suggested)), failed: (error) => failures.push(error) })(one.event, one.item)
      await one.finish('half', state)
      await settled
      expect(asked, state).toEqual([])
      expect(await readdir(downloads), state).toEqual([])
      expect(await readdir(temporary), state).toEqual([])
      // One that broke off is reported: nobody asked for that. One that was called off is not.
      expect(failures, state).toHaveLength(state === 'interrupted' ? 1 : 0)
    }
  })

  it('does not stay behind when a run ended in the middle of saving it', async () => {
    // Nothing was ever saved: there is nothing to clear, and nothing is made.
    expect(sweepDownloads(temporary)).toBe(0)
    expect(await exists(temporary)).toBe(false)

    // A run that was killed between the arrival of a file and the answer to "where does it go?".
    const one = download(OWN, 'backup.json')
    void downloadHandler({ temporary, where: () => new Promise<string | null>(() => undefined) })(one.event, one.item)
    await one.finish('{"left":"behind"}')
    const left = await readdir(temporary)
    expect(left).toHaveLength(1)
    expect(left[0]).toMatch(/^saving-/)
    // Something in the folder that is not a file on its way is not this module's to remove.
    await writeFile(path.join(temporary, 'other.txt'), 'kept')
    await mkdir(path.join(temporary, 'other-folder'))

    expect(sweepDownloads(temporary)).toBe(1)
    expect((await readdir(temporary)).sort()).toEqual(['other-folder', 'other.txt'])
    // Clearing twice is harmless.
    expect(sweepDownloads(temporary)).toBe(0)
  })

  it('reports that it could not be saved, and still leaves nothing behind', async () => {
    const failures: unknown[] = []
    const saved: string[] = []
    const one = download(OWN, 'usage.csv')
    // A folder that does not exist.
    const settled = downloadHandler({ temporary, where: async () => path.join(base, 'missing', 'usage.csv'), saved: (file) => saved.push(file), failed: (error) => failures.push(error) })(one.event, one.item)
    await one.finish('a,b\n')
    await settled
    expect(failures).toHaveLength(1)
    expect(saved).toEqual([])
    expect(await readdir(temporary)).toEqual([])
  })

  it('gets a name that is only a name', async () => {
    const asked: string[] = []
    for (const filename of ['../../outside.json', '/etc/passwd', '.hidden', 'a\u0000b.json', 'C:\\temp\\x.csv', '']) {
      const one = download(OWN, filename)
      const settled = downloadHandler({ temporary, where: async (suggested) => (asked.push(suggested), null) })(one.event, one.item)
      await one.finish('x')
      await settled
    }
    expect(asked).toEqual(['outside.json', 'passwd', 'hidden', 'ab.json', 'x.csv', 'download'])
  })
})

describe('anything else', () => {
  it('is never downloaded', async () => {
    for (const url of ['https://example.com/file.zip', 'http://127.0.0.1:5317/data.json', 'file:///etc/passwd', 'data:text/plain,hello', 'blob:https://example.com/0b1c2d3e', 'blob:ui-live-dictionary://other/0b1c2d3e', 'ui-live-dictionary://app/assets/index.js', 'blob:ui-live-dictionary://app.evil.example/x', '']) {
      const asked: string[] = []
      const one = download(url, 'file.zip')
      await downloadHandler({ temporary, where: async (suggested) => (asked.push(suggested), null) })(one.event, one.item)
      expect(one.prevented, url).toBe(true)
      expect(one.place, url).toBeNull()
      expect(asked, url).toEqual([])
      expect(isOwnDownload(url), url).toBe(false)
    }
    expect(await exists(temporary)).toBe(false)
    expect(isOwnDownload(OWN)).toBe(true)
  })
})

describe('safeFileName', () => {
  it('keeps an ordinary name as it is', () => {
    for (const name of ['ui-live-dictionary-backup-2026-12-20.json', 'Nutzung 2026-12.csv', 'größe (2).txt', 'no-extension']) expect(safeFileName(name)).toBe(name)
  })

  it('never names a folder, a hidden file or nothing', () => {
    expect(safeFileName('a/b/c.json')).toBe('c.json')
    expect(safeFileName('..')).toBe('download')
    expect(safeFileName('...env')).toBe('env')
    expect(safeFileName('   ')).toBe('download')
    expect(safeFileName('line\nbreak.txt')).toBe('linebreak.txt')
    // Dots and spaces in turn are still a beginning that hides the file.
    expect(safeFileName('. .env')).toBe('env')
    expect(safeFileName(' .. . ')).toBe('download')
    expect(safeFileName('C:\\Users\\name\\notes.txt')).toBe('notes.txt')
  })

  it('holds nothing that cannot be seen', () => {
    // Control characters of both ranges, DEL, and the line breaks that are no control characters.
    expect(safeFileName('a\u0000b\u001Fc\u007Fd\u0085e\u009Ff\u2028g\u2029h.txt')).toBe('abcdefgh.txt')
    // A text that is turned around would show "reportexe.txt" for a file that ends in .exe.
    expect(safeFileName('report\u202Etxt.exe')).toBe('reporttxt.exe')
    for (const mark of ['\u061C', '\u200E', '\u200F', '\u202A', '\u202B', '\u202C', '\u202D', '\u202E', '\u2066', '\u2067', '\u2068', '\u2069', '\uFEFF']) {
      expect(safeFileName(`na${mark}me.json`), mark.codePointAt(0)!.toString(16)).toBe('name.json')
    }
    // Half of a character is none.
    expect(safeFileName('a\uD83Db.txt')).toBe('ab.txt')
    expect(safeFileName('a\uDE00b.txt')).toBe('ab.txt')
    // What can be seen stays, in any script: a family of four is one sign made of seven.
    for (const name of ['写真 2026.json', 'تقرير.csv', 'Отчёт.txt', '👨‍👩‍👧‍👦.json', 'e\u0301te\u0301.txt']) expect(safeFileName(name)).toBe(name)
  })

  it('is short enough for a folder, counted in bytes, and keeps its ending and whole characters', () => {
    const whole = (name: string) => Buffer.from(name, 'utf8').toString('utf8') === name
    // 200 bytes at most: that fits whether a volume counts 255 bytes or 255 units, with room for "name 2.json".
    expect(safeFileName(`${'x'.repeat(300)}.json`)).toBe(`${'x'.repeat(195)}.json`)
    expect(safeFileName(`${'x'.repeat(195)}.json`)).toBe(`${'x'.repeat(195)}.json`)
    // Two bytes each: 98 of them and the ending are 200 bytes, although the name has 102 characters only.
    expect(safeFileName(`${'ä'.repeat(300)}.csv`)).toBe(`${'ä'.repeat(98)}.csv`)
    // Four bytes each, two units each: none is cut in half.
    const faces = safeFileName(`${'😀'.repeat(100)}.json`)
    expect(faces).toBe(`${'😀'.repeat(48)}.json`)
    expect(whole(faces)).toBe(true)
    // Three bytes each: 200 units of them would be 600 bytes.
    const signs = safeFileName('写'.repeat(200))
    expect(signs).toBe('写'.repeat(66))
    expect(Buffer.byteLength(signs)).toBeLessThanOrEqual(200)
    // An ending that is no ending is cut like the rest, and a name that ends in a space after the cut loses it.
    expect(safeFileName(`report.${'y'.repeat(300)}`)).toBe(`report.${'y'.repeat(193)}`)
    expect(safeFileName(`${'x'.repeat(190)} ${'y'.repeat(50)}.json`)).toBe(`${'x'.repeat(190)} yyyy.json`)
    expect(safeFileName(`${'x'.repeat(194)} ${'y'.repeat(50)}.json`)).toBe(`${'x'.repeat(194)}.json`)
    for (const name of [`${'ä'.repeat(300)}.csv`, `${'😀'.repeat(100)}.json`, '写'.repeat(200), `${'x'.repeat(300)}.json`]) {
      // With a number that makes the name free, it still fits, in bytes and so in units too.
      const numbered = `${safeFileName(name)} 9999`
      expect(Buffer.byteLength(numbered), name.slice(0, 8)).toBeLessThanOrEqual(255)
      expect(numbered.length, name.slice(0, 8)).toBeLessThanOrEqual(Buffer.byteLength(numbered))
    }
  })
})

describe('freeName', () => {
  it('counts up until a name is free', async () => {
    const taken = new Set([path.join('/d', 'backup.json'), path.join('/d', 'backup 2.json'), path.join('/d', 'notes')])
    const isTaken = async (file: string) => taken.has(file)
    expect(await freeName('/d', 'usage.csv', isTaken)).toBe(path.join('/d', 'usage.csv'))
    expect(await freeName('/d', 'backup.json', isTaken)).toBe(path.join('/d', 'backup 3.json'))
    expect(await freeName('/d', 'notes', isTaken)).toBe(path.join('/d', 'notes 2'))
  })
})

describe('moveFile', () => {
  it('moves a file and replaces what was there, as the dialog asked', async () => {
    const from = path.join(base, 'from.txt')
    const to = path.join(downloads, 'to.txt')
    await writeFile(from, 'new')
    await writeFile(to, 'old')
    await moveFile(from, to)
    expect(await readFile(to, 'utf8')).toBe('new')
    expect(await exists(from)).toBe(false)
  })

  it('fails when the place does not exist', async () => {
    const from = path.join(base, 'stays.txt')
    await writeFile(from, 'content')
    await expect(moveFile(from, path.join(base, 'no-such-folder', 'x.txt'))).rejects.toMatchObject({ code: 'ENOENT' })
    expect(await readFile(from, 'utf8')).toBe('content')
  })
})
