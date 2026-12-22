import { expect, test, type Locator, type Page } from '@playwright/test'
import { LIBRARY_KEY, QUIET, SETTINGS_KEY, seedSettings, trackErrors } from './helpers.ts'

/**
 * What a person does with the controls around the demonstrations, with a real mouse and a real keyboard: values that
 * are typed key by key, runs that are paused and changed in the middle, things that are deleted without a mouse. Each
 * of these had a fault that no other test could see, because it set values as a whole or let a script do the work.
 */
const stage = (page: Page) => page.locator('[data-stage-size="stage"]').first()

/** Replaces what is in a field the way somebody types: everything selected, then key by key. */
async function type(field: Locator, text: string) {
  await field.click()
  await field.press('ControlOrMeta+a')
  await field.pressSequentially(text, { delay: 15 })
}

test.describe('Motion Lab', () => {
  for (const tool of ['easing', 'curves']) {
    test(`the numbers of a cubic-bezier can be typed, with decimals and a minus (${tool})`, async ({ page }) => {
      await page.goto(`/playground?tool=${tool}`)
      const y1 = page.getByLabel('y1', { exact: true })
      for (const text of ['0.35', '-0.5', '1.25']) {
        await type(y1, text)
        await expect(y1).toHaveValue(text)
      }
      const x1 = page.getByLabel('x1', { exact: true })
      await type(x1, '0.4')
      await expect(x1).toHaveValue('0.4')
      // Beyond what a point in time can be: settled when the field is left.
      await type(x1, '7')
      await x1.blur()
      await expect(x1).toHaveValue('1')
      // An emptied field changes nothing.
      await type(y1, '0.8')
      await y1.press('ControlOrMeta+a')
      await y1.press('Backspace')
      await y1.blur()
      await expect(y1).toHaveValue('0.8')
      if (tool === 'easing') await expect(page.getByText('cubic-bezier(1, 0.8, 0.36, 1)').first()).toBeVisible()
    })
  }

  test('steps are always steps CSS takes', async ({ page }) => {
    await page.goto('/playground?tool=easing')
    await page.getByRole('button', { name: 'Steps', exact: true }).click()
    const count = page.getByRole('slider', { name: 'Steps' })
    await count.focus()
    await page.keyboard.press('Home')
    await page.getByRole('combobox', { name: 'Step position' }).click()
    await page.getByRole('option', { name: 'jump-none' }).click()
    await count.focus()
    await page.keyboard.press('Home')
    const css = await page.getByText(/^steps\(\d+, jump-none\)$/).first().innerText()
    expect(await page.evaluate((value) => CSS.supports('transition-timing-function', value), css), css).toBe(true)
  })

  test('a control point that is moved far away stays in the graph', async ({ page }) => {
    await page.goto('/playground?tool=easing')
    const point = page.getByRole('slider', { name: 'Control point 1' })
    const inGraph = () => point.evaluate((element) => {
      const [box, graph] = [element.getBoundingClientRect(), element.closest('svg')!.getBoundingClientRect()]
      return box.top >= graph.top && box.bottom <= graph.bottom && box.left >= graph.left && box.right <= graph.right
    })
    await point.focus()
    for (let press = 0; press < 25; press++) await page.keyboard.press('Shift+ArrowUp')
    await expect(page.getByLabel('y1', { exact: true })).toHaveValue('3')
    expect(await inGraph()).toBe(true)
    for (let press = 0; press < 55; press++) await page.keyboard.press('Shift+ArrowDown')
    await expect(page.getByLabel('y1', { exact: true })).toHaveValue('-2')
    expect(await inGraph()).toBe(true)
    // Dragged back with the mouse, it follows the pointer: the graph does not change its scale underneath.
    const from = (await point.boundingBox())!
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
    await page.mouse.down()
    await page.mouse.move(from.x + 60, from.y - 120, { steps: 8 })
    const to = (await point.boundingBox())!
    expect(Math.abs(to.x + to.width / 2 - (from.x + 60))).toBeLessThan(6)
    expect(Math.abs(to.y + to.height / 2 - (from.y - 120))).toBeLessThan(6)
    await page.mouse.up()
    expect(await inGraph()).toBe(true)
  })

  test('the curve charts show all of a spring that swings far beyond its end', async ({ page }) => {
    await page.goto('/playground?tool=curves')
    await page.getByRole('slider', { name: 'Damping' }).focus()
    await page.keyboard.press('Home')
    for (const name of ['Position over time for all five systems', 'Velocity over time for all five systems']) {
      const outside = await page.getByRole('img', { name }).evaluate((svg) => {
        const clip = svg.querySelector('clipPath rect')!
        const [top, bottom] = [Number(clip.getAttribute('y')), Number(clip.getAttribute('y')) + Number(clip.getAttribute('height'))]
        return [...svg.querySelectorAll<SVGGeometryElement>('[clip-path] path, [clip-path] polyline')].map((line) => line.getBBox()).filter((box) => box.y < top - 0.5 || box.y + box.height > bottom + 0.5).length
      })
      expect(outside, name).toBe(0)
      // The times under the chart do not run into each other.
      const labels = await page.getByRole('img', { name }).locator('text').evaluateAll((texts) => {
        const boxes = texts.map((text) => text.getBoundingClientRect()).filter((box) => box.width > 0)
        return boxes.some((a, i) => boxes.some((b, j) => i < j && a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5))
      })
      expect(labels, `${name}: labels overlap`).toBe(false)
    }
  })

  test('the transform playground says when the order makes no difference, and when it does', async ({ page }) => {
    await page.goto('/playground?tool=transform')
    await page.getByRole('button', { name: 'Clear' }).click()
    await page.getByRole('button', { name: '+ translateX' }).click()
    await page.getByRole('button', { name: '+ translateY' }).click()
    await expect(page.getByText(/^These functions commute for the current values/)).toBeVisible()
    await page.getByRole('button', { name: '+ rotate', exact: true }).click()
    await expect(page.getByText(/Only the order differs, and the result is different\.$/)).toBeVisible()
  })
})

test.describe('inspector', () => {
  test('a colour can be typed, with and without #, and a comma is a decimal sign', async ({ page }) => {
    await page.goto('/patterns/liquid-heart')
    const colour = page.getByLabel('Liquid Colour hex value')
    await type(colour, '#ff0000')
    await expect(colour).toHaveValue('#ff0000')
    await expect(page).toHaveURL(/%23ff0000/)
    await type(colour, '0a9')
    await colour.press('Enter')
    await expect(colour).toHaveValue('#00aa99')
    // What is no colour is not taken, and the field says so while it stands there.
    await type(colour, 'red')
    await expect(colour).toHaveAttribute('aria-invalid', 'true')
    await colour.blur()
    await expect(colour).toHaveValue('#00aa99')

    await page.goto('/patterns/magnetic-button')
    const number = page.getByLabel('Attraction Strength value')
    for (const text of ['0,55', '0.7']) {
      await type(number, text)
      await number.press('Enter')
      await expect(number).toHaveValue(`${text.replace(',', '.')}0`.slice(0, 4))
    }
  })

  test('numbers are shown with the decimal sign of the language', async ({ page }) => {
    await seedSettings(page, { language: 'de' })
    await page.goto('/patterns/magnetic-button')
    await expect(page.locator('input[inputmode="decimal"]').first()).toBeVisible()
    const values = await page.locator('input[inputmode="decimal"]').evaluateAll((fields) => fields.map((field) => (field as HTMLInputElement).value))
    expect(values.length).toBeGreaterThan(0)
    expect(values.filter((value) => value.includes('.'))).toEqual([])
  })

  test('R plays the demonstration from Manual and from Step Through, and the page says so', async ({ page }) => {
    for (const mode of ['manual', 'step']) {
      await page.goto(`/patterns/streaming-response?mode=${mode}`)
      await expect(stage(page).locator('[data-demo-root]')).toBeVisible()
      await page.locator('body').click({ position: { x: 5, y: 5 } })
      await page.keyboard.press('r')
      await expect(stage(page)).toHaveAttribute('data-status', 'playing')
      await expect(page).not.toHaveURL(/mode=/)
      // It can be paused with the keyboard, as any run.
      await page.keyboard.press('Space')
      await expect(stage(page)).toHaveAttribute('data-status', 'paused')
    }
  })

  test('steps that play by themselves can be paused and resumed', async ({ page }) => {
    await page.goto('/patterns/streaming-response?mode=step')
    await page.getByRole('button', { name: 'Play All' }).click()
    await page.getByRole('button', { name: 'Pause', exact: true }).click()
    const at = page.getByText(/^Step \d of \d$/)
    const step = await at.innerText()
    await page.waitForTimeout(2500)
    await expect(at).toHaveText(step)
    await page.getByRole('button', { name: 'Resume', exact: true }).click()
    await expect(at).not.toHaveText(step, { timeout: 5000 })
  })

  test('a run starts afresh when the configuration asks for another demonstration, and goes on when it does not', async ({ page }) => {
    const progress = async () => Number(await stage(page).getAttribute('data-progress'))
    await page.goto('/patterns/otp-input')
    await page.getByTestId('primary-play').click()
    await expect.poll(progress).toBeGreaterThan(25)
    // Without it the script has to press the button: the run that began before does not.
    await page.getByRole('switch', { name: 'Auto-Submit' }).click()
    await expect.poll(progress, { timeout: 3000 }).toBeLessThan(15)
    await expect(stage(page)).toHaveAttribute('data-status', 'finished', { timeout: 60_000 })
    await expect(stage(page).locator('[data-script-miss]')).toHaveCount(0)

    // Whether days with entries carry dots changes nothing the script of the week strip does or says: it is seen in the
    // run that is going on.
    await page.goto('/patterns/week-strip')
    await page.getByTestId('primary-play').click()
    await expect.poll(progress).toBeGreaterThan(20)
    await page.getByRole('switch', { name: 'Entry dots' }).click()
    await page.waitForTimeout(1000)
    expect(await progress()).toBeGreaterThan(20)
  })

  test('a note is kept, however quickly the tab is left', async ({ page }) => {
    await page.goto('/patterns/accordion?tab=notes')
    const note = page.getByLabel('Personal notes')
    await note.pressSequentially('hello note')
    await page.getByRole('tab', { name: 'Overview' }).click()
    await page.getByRole('tab', { name: 'Notes' }).click()
    await expect(note).toHaveValue('hello note')
    // More than any earlier version kept, and still there after a reload.
    const long = 'word '.repeat(4000)
    await note.fill(long)
    await page.reload()
    await expect(note).toHaveValue(long)
  })
})

test('two windows with the same note show what the other one writes, and never write their old text over it', async ({ context }) => {
  const [one, two] = [await context.newPage(), await context.newPage()]
  const note = (page: Page) => page.getByRole('textbox', { name: 'Personal notes' })
  for (const page of [one, two]) {
    await page.goto('/patterns/odometer?tab=notes')
    await expect(note(page)).toBeVisible()
  }
  const stored = () => one.evaluate((key) => (JSON.parse(localStorage.getItem(key) ?? '{}') as { state?: { notes: Record<string, { text: string }> } }).state?.notes.odometer?.text, LIBRARY_KEY)
  await note(one).pressSequentially('from one', { delay: 15 })
  await expect(note(two)).toHaveValue('from one')
  // Longer than either window waits before it stores what was typed.
  for (let look = 0; look < 6; look++) {
    await one.waitForTimeout(250)
    expect([await stored(), await note(one).inputValue(), await note(two).inputValue()]).toEqual(['from one', 'from one', 'from one'])
  }
  await note(two).press('End')
  await note(two).pressSequentially(', and two', { delay: 15 })
  await expect(note(one)).toHaveValue('from one, and two')
  expect(await stored()).toBe('from one, and two')
})

test('Compare: another pattern in the place of one that plays starts at rest', async ({ page }) => {
  await page.goto('/compare?a=magnetic-button&b=tilt-card')
  const stages = page.locator('[data-stage-size="stage"]')
  await page.getByRole('button', { name: 'Play Both', exact: true }).click()
  await expect.poll(async () => Number(await stages.first().getAttribute('data-progress'))).toBeGreaterThan(10)
  await page.getByRole('combobox', { name: 'Pattern' }).first().click()
  await page.getByRole('option', { name: 'Accordion', exact: true }).click()
  await expect(stages.first()).toHaveAttribute('data-status', 'idle')
  await expect(stages.nth(1)).toHaveAttribute('data-status', 'finished', { timeout: 60_000 })
  await page.getByRole('button', { name: /^(Play|Replay) Both$/ }).first().click()
  await expect(stages.first()).toHaveAttribute('data-status', 'playing')
})

test.describe('library and shell', () => {
  test('a saved filter is deleted with the keyboard, and the deletion is taken back', async ({ page }) => {
    await page.goto('/patterns?q=magnetic')
    const menu = page.getByRole('button', { name: 'Saved filters' })
    await menu.click()
    await page.getByRole('menuitem', { name: /Save current filters/ }).click()
    await page.getByLabel('Filter name').fill('Mine')
    await page.keyboard.press('Enter')
    await menu.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('menuitem', { name: 'Mine', exact: true })).toBeVisible()
    const remove = page.getByRole('menuitem', { name: 'Delete saved filter Mine' })
    for (let press = 0; press < 5 && !(await remove.evaluate((element) => element === document.activeElement)); press++) await page.keyboard.press('ArrowDown')
    await expect(remove).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByText('No saved filters yet.')).toBeVisible()
    await page.keyboard.press('Escape')
    await page.locator('[data-sonner-toast]').getByRole('button', { name: 'Undo' }).click()
    await menu.click()
    await expect(page.getByRole('menuitem', { name: 'Mine', exact: true })).toBeVisible()
  })

  test('two windows keep each other’s favourites, and follow the theme', async ({ context }) => {
    const [one, two] = [await context.newPage(), await context.newPage()]
    for (const page of [one, two]) await page.goto('/patterns/accordion')
    await one.locator('body').click({ position: { x: 5, y: 5 } })
    await one.keyboard.press('f')
    await expect(two.getByRole('button', { name: /Remove Accordion from favorites/ })).toBeVisible()
    // The second window writes something of its own: a visit.
    await two.getByRole('link', { name: /^All Patterns/ }).first().click()
    await two.locator('[data-pattern-card]').first().getByRole('link').first().click()
    await expect(two).toHaveURL(/\/patterns\/magnetic-button/)
    const favourites = await two.evaluate((key) => Object.keys((JSON.parse(localStorage.getItem(key)!) as { state: { favorites: object } }).state.favorites), LIBRARY_KEY)
    expect(favourites).toEqual(['accordion'])
    await one.evaluate((key) => {
      const stored = JSON.parse(localStorage.getItem(key) ?? '{"state":{},"version":1}') as { state: Record<string, unknown> }
      localStorage.setItem(key, JSON.stringify({ ...stored, state: { ...stored.state, theme: 'dark' } }))
    }, SETTINGS_KEY)
    await expect(two.locator('html')).toHaveClass(/dark/)
  })

  test('a key of the system is no shortcut: Ctrl+F leaves the favourites alone', async ({ page }) => {
    await page.goto('/patterns/accordion')
    await page.locator('body').click({ position: { x: 5, y: 5 } })
    await page.keyboard.press('Control+f')
    await expect(page.getByRole('button', { name: /Add Accordion to favorites/ })).toBeVisible()
    await page.keyboard.press('f')
    await expect(page.getByRole('button', { name: /Remove Accordion from favorites/ })).toBeVisible()
  })

  test('a page of text pasted into the command palette does not freeze the window', async ({ page }) => {
    const errors = trackErrors(page)
    await seedSettings(page, QUIET)
    await page.goto('/patterns')
    await page.keyboard.press('ControlOrMeta+k')
    const field = page.getByRole('combobox')
    await field.fill('tooltip')
    await expect(page.getByRole('option', { name: /Tooltip/ }).first()).toBeVisible()
    const started = Date.now()
    await field.fill('magnetic button with a spring '.repeat(6000))
    await expect(page.getByRole('option', { name: /Magnetic Button/ }).first()).toBeVisible()
    // It takes a fraction of a second; a window that freezes does not come back at all.
    expect(Date.now() - started).toBeLessThan(10_000)
    expect(errors).toEqual([])
  })
})
