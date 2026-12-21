import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import { PATTERN_SLUGS, seedSettings, settled, stage } from './helpers.ts'

/*
 * The contrast of the texts inside the stages as a person sees it, measured from pixels: one picture of the stage
 * with its texts and one in which every text is transparent. Where the two differ there is a glyph, and what the
 * second picture shows in its place is what lies behind it, whatever that is: a picture, a gradient, another element,
 * a faded ancestor. axe decides none of these. It lists them as undecided, which fails nothing, and it reported
 * neither the placeholder nor the dimmed initials that were too faint here.
 */

test.use({ deviceScaleFactor: 3 })

/** Cover Flow: the covers beside the front one are turned away and shaded. That is the pattern; the cover in front is named in text below. */
const SHADED = '[data-cover]:not([aria-current="true"])'

/** What the shell lays over a stage for a moment covers a text; it is no background of it. */
const UNCOVERED = `[data-demo-overlay], [data-testid='manual-hint'] { display: none !important }`

const NO_TEXT = `
[data-stage-size='stage'] *, [data-stage-size='stage'] *::before, [data-stage-size='stage'] *::after, [data-stage-size='stage'] *::placeholder {
  color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important;
}
[data-stage-size='stage'] svg :is(text, tspan) { fill: transparent !important; stroke: transparent !important }`

type Text = { text: string; size: number; needs: number; where: string; boxes: Array<{ x: number; y: number; w: number; h: number }> }

/** The texts of a stage a person can see, with their boxes relative to it. Runs in the page. */
function textsOf(root: Element, shaded: string): Text[] {
  const origin = root.getBoundingClientRect()
  const found: Text[] = []
  const add = (element: Element, text: string, rects: Iterable<DOMRect>) => {
    if (!text || element.closest(`.sr-only, :disabled, [aria-disabled='true'], [data-demo-overlay], ${shaded}`)) return
    if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return
    const boxes = [...rects].filter((r) => r.width >= 2 && r.height >= 4).map((r) => ({ x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height }))
    if (boxes.length === 0) return
    const style = getComputedStyle(element)
    const size = parseFloat(style.fontSize)
    const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700)
    found.push({ text: text.slice(0, 40), size, needs: large ? 3 : 4.5, where: `${element.tagName.toLowerCase()}.${[...element.classList].slice(0, 4).join('.')}`, boxes })
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const range = document.createRange()
    range.selectNodeContents(node)
    if (node.parentElement) add(node.parentElement, (node.textContent ?? '').replace(/\s+/g, ' ').trim(), range.getClientRects())
  }
  for (const field of root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input:not([type='checkbox'], [type='radio'], [type='range']), textarea")) {
    add(field, (field.value || field.placeholder).trim(), [field.getBoundingClientRect()])
  }
  return found
}

/** Compares the two pictures inside the boxes of every text. Runs in the page, which can decode a picture. */
async function compare({ shown, bare, texts, width }: { shown: string; bare: string; texts: Text[]; width: number }) {
  const pixels = async (base64: string) => {
    const image = new Image()
    image.src = `data:image/png;base64,${base64}`
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    const context = canvas.getContext('2d', { willReadFrequently: true })!
    context.drawImage(image, 0, 0)
    return context.getImageData(0, 0, canvas.width, canvas.height)
  }
  const [a, b] = [await pixels(shown), await pixels(bare)]
  const scale = a.width / width
  const channel = (value: number) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4)
  const luminance = (data: Uint8ClampedArray, i: number) => 0.2126 * channel(data[i]) + 0.7152 * channel(data[i + 1]) + 0.0722 * channel(data[i + 2])
  const hex = (data: Uint8ClampedArray, i: number) => `#${[0, 1, 2].map((c) => data[i + c].toString(16).padStart(2, '0')).join('')}`
  return texts.flatMap((item) => {
    const glyph: Array<{ difference: number; at: number }> = []
    for (const box of item.boxes) {
      const [left, right] = [Math.max(0, Math.floor(box.x * scale)), Math.min(a.width, Math.ceil((box.x + box.w) * scale))]
      const [top, bottom] = [Math.max(0, Math.floor(box.y * scale)), Math.min(a.height, Math.ceil((box.y + box.h) * scale))]
      for (let y = top; y < bottom; y++) {
        for (let x = left; x < right; x++) {
          const at = (y * a.width + x) * 4
          const difference = Math.max(...[0, 1, 2].map((c) => Math.abs(a.data[at + c] - b.data[at + c])))
          if (difference >= 12) glyph.push({ difference, at })
        }
      }
    }
    // Covered by something else, or scrolled out of sight.
    if (glyph.length < 8) return []
    // The middle of the strokes: the pixels that differ most from what is behind them. Their edges are blended.
    glyph.sort((p, q) => q.difference - p.difference)
    const core = glyph
      .slice(0, Math.max(4, Math.floor(glyph.length * 0.12)))
      .map(({ at }) => {
        const [light, dark] = [luminance(a.data, at), luminance(b.data, at)].sort((p, q) => q - p)
        return { ratio: (light + 0.05) / (dark + 0.05), at }
      })
      .sort((p, q) => p.ratio - q.ratio)
    const { ratio, at } = core[Math.floor(core.length / 2)]
    return [{ ...item, ratio, colours: `${hex(a.data, at)} on ${hex(b.data, at)}` }]
  })
}

async function measured(page: Page) {
  const box = stage(page)
  await page.addStyleTag({ content: UNCOVERED })
  await settled(page)
  const texts = await box.evaluate(textsOf, SHADED)
  const shown = await box.screenshot({ scale: 'device' })
  const hidden = await page.addStyleTag({ content: NO_TEXT })
  const bare = await box.screenshot({ scale: 'device' })
  await hidden.evaluate((node) => (node as Element).remove())
  const width = (await box.boundingBox())!.width
  return page.evaluate(compare, { shown: shown.toString('base64'), bare: bare.toString('base64'), texts, width })
}

/** The texts that are too faint, one line each. A tenth is left for the rounding of blended pixels. */
const faint = (texts: Awaited<ReturnType<typeof measured>>, when: string) =>
  texts.filter((item) => item.ratio < item.needs - 0.1).map((item) => `${when}: ${item.ratio.toFixed(2)} (needs ${item.needs}) ${item.colours} «${item.text}» ${item.where}`)

async function open(page: Page, slug: string, theme: 'light' | 'dark') {
  await page.emulateMedia({ colorScheme: theme })
  await page.goto(`/patterns/${slug}?mode=manual`)
  await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /dark/ : /^(?!.*dark)/)
  await expect(stage(page).locator('[data-demo]').first()).toBeAttached()
  await page.waitForLoadState('networkidle')
}

// The colours are the same in every engine; one measures them.
test.skip(({ browserName }) => browserName !== 'chromium', 'measured in one engine')

for (const slug of PATTERN_SLUGS) {
  test(`every text of the stage stands out from what is behind it: ${slug}`, async ({ page }) => {
    await seedSettings(page, { theme: 'system', previewAutoplay: 'off' })
    for (const theme of ['light', 'dark'] as const) {
      await open(page, slug, theme)
      // A demonstration may still be on its way to its state at rest (a list that appears item by item): what counts
      // is where it arrives. A text that is too faint there is too faint in every look.
      await expect(async () => {
        const texts = await measured(page)
        expect(texts.length).toBeGreaterThan(0)
        expect(faint(texts, theme)).toEqual([])
      }).toPass({ intervals: [250, 500, 1_000], timeout: 8_000 })
    }
  })
}

test('the texts of the Tilt Card stand out where its reflection lies, and so does the readout beside its shadow', async ({ page }) => {
  await seedSettings(page, { theme: 'system', previewAutoplay: 'off' })
  for (const theme of ['light', 'dark'] as const) {
    await open(page, 'tilt-card', theme)
    const [card, glare] = [stage(page).locator('[data-demo="card"]'), stage(page).locator('[data-demo="glare"]')]
    const area = (await stage(page).locator('[data-demo="tilt-area"]').boundingBox())!
    // Over the name of the bank, the holder and the date: the pointer carries the reflection there.
    for (const [x, y] of [[0.14, 0.16], [0.16, 0.9], [0.9, 0.9]]) {
      await page.mouse.move(area.x + area.width * x, area.y + area.height * y, { steps: 4 })
      await expect(glare).toHaveCSS('opacity', '1')
      // The spring has come to rest: two looks in a row find the same rotation.
      let last = ''
      await expect.poll(async () => { const now = (await card.getAttribute('style')) ?? ''; const same = now === last; last = now; return same }).toBe(true)
      const texts = await measured(page)
      expect(texts.map((item) => item.text)).toEqual(expect.arrayContaining(['Meridian', 'Alex Morgan', '12 / 29']))
      expect(faint(texts, `${theme}, pointer at ${x} · ${y}`)).toEqual([])
    }
  }
})
