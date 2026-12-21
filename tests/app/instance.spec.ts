import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { expect, spawnApp, test, open } from './fixtures.ts'

test('a second start with the same home quits by itself, and the first application keeps its one window', async ({ desktop }) => {
  const { page, electronApp } = await desktop.launch()
  const second = spawnApp(desktop.command())
  const exited = new Promise<number | null>((resolve) => second.once('exit', (code) => resolve(code)))
  try {
    const code = await Promise.race([exited, new Promise<'still running'>((resolve) => setTimeout(() => resolve('still running'), 20_000))])
    expect(code, 'the second instance should have quit by itself, normally, within a few seconds').toBe(0)
  } finally {
    if (second.exitCode === null) second.kill('SIGKILL')
  }
  // The first one is untouched: one window, and it still answers.
  expect(await electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length)).toBe(1)
  expect(electronApp.windows()).toHaveLength(1)
  await open(page, '/glossary')
  await expect(page.getByRole('heading', { level: 1, name: 'Glossary' })).toBeVisible()
  expect(await electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length)).toBe(1)
})

test('the size and place of the window are remembered, and a place that does not exist is not used', async ({ desktop }) => {
  // The only test that keeps the window in view (still without the keyboard focus).
  const file = path.join(desktop.home, 'profile', 'window.json')
  const first = await desktop.launch({ window: 'onscreen' })
  const area = await first.electronApp.evaluate(({ screen }) => screen.getPrimaryDisplay().workArea)
  const wanted = { x: area.x + 40, y: area.y + 40, width: Math.min(1000, area.width - 120), height: Math.min(700, area.height - 120) }
  await first.electronApp.evaluate(({ BrowserWindow }, bounds) => BrowserWindow.getAllWindows()[0].setBounds(bounds), wanted)
  await expect.poll(() => first.electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getBounds())).toEqual(wanted)
  await expect.poll(async () => JSON.parse(await readFile(file, 'utf8').catch(() => '{}')).bounds).toEqual(wanted)
  await first.quit()

  const second = await desktop.launch({ window: 'onscreen' })
  expect(await second.electronApp.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getBounds())).toEqual(wanted)
  await second.quit()

  // A display that is not there (it was unplugged): the window opens in view, at its default size.
  const remembered = JSON.parse(await readFile(file, 'utf8'))
  await writeFile(file, JSON.stringify({ ...remembered, bounds: { x: 50_000, y: 300, width: 1000, height: 700 } }))
  const third = await desktop.launch({ window: 'onscreen' })
  const { bounds, areas } = await third.electronApp.evaluate(({ BrowserWindow, screen }) => ({
    bounds: BrowserWindow.getAllWindows()[0].getBounds(),
    areas: screen.getAllDisplays().map((display) => display.workArea),
  }))
  const inView = areas.some((a) => bounds.x >= a.x && bounds.y >= a.y && bounds.x + bounds.width <= a.x + a.width && bounds.y + bounds.height <= a.y + a.height)
  expect(inView, `window ${JSON.stringify(bounds)} is not inside a display ${JSON.stringify(areas)}`).toBe(true)
  expect(bounds.x).toBeLessThan(50_000)
})
