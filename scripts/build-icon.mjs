#!/usr/bin/env node
/**
 * Builds the icon of the desktop application from its drawing:
 *
 *   desktop/resources/icon-<variant>.svg  →  desktop/resources/icon.icns
 *
 *   npm run app:icon            the variant the application ships with (c)
 *   npm run app:icon -- a       another variant (a, b or c)
 *
 * The drawings follow Apple's grid for a macOS icon: a canvas of 1024 with a tile of 824 that has a corner radius
 * of 185 and a soft shadow. Every size of the icon is rendered from the vector, not scaled down from the largest
 * one. Needs macOS (iconutil) and the Chromium that Playwright installed (npx playwright install chromium).
 *
 * The result is a classic icon file. macOS draws it with its own material; Apple's layered icon format needs
 * Xcode's Icon Composer and is not used here.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { chromium } from '@playwright/test'

const root = path.resolve(import.meta.dirname, '..')
const resources = path.join(root, 'desktop', 'resources')
const variant = process.argv[2] ?? 'c'
const drawing = path.join(resources, `icon-${variant}.svg`)

if (!/^[a-z]$/.test(variant) || !existsSync(drawing)) {
  console.error(`There is no drawing desktop/resources/icon-${variant}.svg.`)
  process.exit(1)
}
if (process.platform !== 'darwin') {
  console.error('The icon is built on macOS (it needs iconutil).')
  process.exit(1)
}

/** What an icon file holds: each size once, and once for displays with twice the pixels. */
const SIZES = [
  ['icon_16x16.png', 16],
  ['icon_16x16@2x.png', 32],
  ['icon_32x32.png', 32],
  ['icon_32x32@2x.png', 64],
  ['icon_128x128.png', 128],
  ['icon_128x128@2x.png', 256],
  ['icon_256x256.png', 256],
  ['icon_256x256@2x.png', 512],
  ['icon_512x512.png', 512],
  ['icon_512x512@2x.png', 1024],
]

const source = readFileSync(drawing, 'utf8')
if (!source.includes('width="1024" height="1024"')) {
  console.error(`${path.relative(root, drawing)} must be drawn on a canvas of 1024 (width="1024" height="1024").`)
  process.exit(1)
}

const work = mkdtempSync(path.join(os.tmpdir(), 'uld-icon-'))
const iconset = path.join(work, 'icon.iconset')
mkdirSync(iconset)
const browser = await chromium.launch()
try {
  for (const [name, pixels] of SIZES) {
    const page = await browser.newPage({ viewport: { width: pixels, height: pixels }, deviceScaleFactor: 1 })
    const sized = source.replace('width="1024" height="1024"', `width="${pixels}" height="${pixels}" style="display:block"`)
    await page.setContent(`<html><body style="margin:0;background:transparent">${sized}</body></html>`)
    await page.screenshot({ path: path.join(iconset, name), omitBackground: true })
    await page.close()
  }
  const target = path.join(resources, 'icon.icns')
  execFileSync('iconutil', ['-c', 'icns', iconset, '-o', target])
  console.log(`desktop/resources/icon.icns: variant ${variant}, ${Math.round(statSync(target).size / 1024)} kB`)
} finally {
  await browser.close()
  rmSync(work, { recursive: true, force: true })
}
