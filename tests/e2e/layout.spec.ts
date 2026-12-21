import { expect, test } from '@playwright/test'
import { PATTERN_SLUGS, QUIET, seedSettings, settled } from './helpers.ts'
import { inspectStages } from './layout.ts'

/**
 * A stage can have any size from 480 × 400 px up to 1132 × 560 px outside of full screen
 * (docs/PATTERN_AUTHORING.md), and a layout that holds at the sizes it was written for can fail in between: a note
 * cut off at the lower edge in a window of 1440 × 900, a tab cut off at the side, a card lying on the controls of a
 * comparison, a disclaimer under the edge of a wide but low stage. None of that is an error in the console, and a
 * script still reaches its targets (patterns.spec.ts), so only a look at the drawn page finds it.
 *
 * Each demonstration is drawn here, both sides of its comparison, in the stage sizes of common windows and in sizes
 * between them, in English and in German, at rest, and looked at as `inspectStages` (layout.ts) describes: what is
 * cut off or covered, an area that scrolls sideways, and the parts listed in `WHOLE`. The size
 * changes while the demonstration stays open, as when somebody changes the size of the window: a layout that is
 * worked out once and then kept is found too. The sizes are set on the stages themselves, and the two stages stand
 * one below the other, so a wide one does not reach into its neighbour. Layout does not depend on the engine, so
 * Chromium covers it.
 */
const SIZES: Array<[width: number, height: number, window: string]> = [
  [482, 400, 'compare, 1280 × 720'],
  [656, 448, 'one stage, 1280 × 800'],
  [562, 468, 'compare, 1440 × 900'],
  [1132, 560, 'one stage, 2560 × 1440'],
  [482, 416, 'compare, 1280 × 800'],
  [816, 504, 'one stage, 1440 × 900'],
  [525, 400, 'compare, 1366 × 768'],
  [742, 430, 'one stage, 1366 × 768'],
  [562, 442, 'compare, 1440 × 850'],
  [960, 400, 'between'],
  [598, 511, 'compare, 1512 × 982'],
  [656, 403, 'one stage, 1280 × 720'],
  [706, 520, 'compare, 1728 × 1117'],
  [816, 448, 'one stage, 1440 × 800'],
  [520, 450, 'between'],
  [720, 520, 'compare, 1920 × 1080'],
  [600, 475, 'between'],
  [1132, 450, 'between'],
  [680, 425, 'between'],
  [642, 520, 'compare, 1600 × 1000'],
]

/**
 * What a demonstration shows on purpose and the check would take for a defect, with the reason. Each entry names
 * findings by a pattern over their text (`side kind: what`), so that a new finding of the same demonstration still
 * fails. Keep it short: a layout that does not fit is corrected, not listed.
 */
const INTENDED: Record<string, Array<{ finding: RegExp; why: string }>> = {
  'avatar-stack': [{ finding: /^enhanced control partly covered by avatar: (avatar|overflow)$/, why: 'the avatars of a stack overlap, each one still showing its initials' }],
  'bottom-sheet': [{ finding: /^enhanced text cut off: «.*» in scroller$/, why: 'at its peek height the sheet shows the start of its list; the rest comes up with the sheet' }],
  'container-query-card': [{ finding: /^baseline text cut off: «.*» in card$/, why: 'the baseline card does not adapt to its container: the cut text is what the comparison shows' }],
  'cover-flow': [
    {
      finding: /^(baseline|enhanced) (control (partly )?covered by cover-\d: cover-\d|control cut off: cover-\d|text (partly )?covered by cover-\d: «.*» in cover-\d|text cut off: «.*» in cover-\d|text on text: «.*» in cover-\d \/ «.*» in cover-\d)$/,
      why: 'the covers stand behind each other in perspective and go on beyond both edges',
    },
  ],
  'feature-hotspot': [{ finding: /^enhanced control partly covered by beacon: feature$/, why: 'the beacon sits on the corner of the feature it points to' }],
  'master-detail': [
    {
      finding: /^(baseline|enhanced) (control cut off: (back|detail-pane( “.*”)?)|text cut off: «.*» in (back|detail))$/,
      why: 'the detail view waits beside the list, outside the stage, until it slides in (the enhanced side does so in a narrow stage only)',
    },
  ],
  odometer: [{ finding: /^enhanced text cut off: «0 1 2 3 4 5 6 7 8 9.*» in (card|primary)$/, why: 'each digit is a column of all ten digits behind a window one digit high' }],
  'press-and-hold': [
    { finding: /^enhanced text (covered by hold-button: «.*» in hold-button|on text: «.*» in hold-button \/ «.*» in hold-button)$/, why: 'the label lies twice in the button: under the fill, and on it cut to the fill' },
  ],
  'rubber-band-overscroll': [{ finding: /^(baseline|enhanced) text cut off: «.*» in content$/, why: 'the list goes on below the edge of the phone; the demonstration moves it, not the browser' }],
  'scroll-shadows': [{ finding: /^(baseline|enhanced) scrolls sideways: scroller$/, why: 'the row of cards scrolls sideways: that is what the shadows at its edges show' }],
  'snap-carousel': [{ finding: /^(baseline|enhanced) scrolls sideways: scroller$/, why: 'a carousel moves its slides sideways' }],
  'typing-indicator': [{ finding: /^enhanced text cut off: «.*» in message$/, why: 'the conversation keeps its newest message at the bottom; in a low stage the oldest fades out at the top' }],
  'week-strip': [
    {
      finding: /^enhanced (control cut off: strip|text cut off: «.*» in (strip|indicator)|text on text: «.*» in (day-[\d-]+|letters) \/ «.*» in indicator)$/,
      why: 'the strip holds the weeks before and after the one in view, and the highlight draws the selected day once more on top',
    },
  ],
}

/**
 * Parts that must be in view whole at every size although an area that can scroll holds them: the area scrolls only
 * when the stage is lower than the layout expects. The Apply button of the faceted filters was cut at 15 of these
 * sizes (the comparison in a window of 1440 × 900 among them) after it had been made to fit the smallest stage.
 */
const WHOLE: Record<string, string[]> = {
  'faceted-filters': ['[data-demo="apply"]'],
}

test.describe('every demonstration at every stage size', () => {
  test.describe.configure({ timeout: 90_000 })
  test.skip(({ browserName }) => browserName !== 'chromium', 'layout check, Chromium only')

  for (const slug of PATTERN_SLUGS) {
    for (const language of ['en', 'de'] as const) {
      test(`${slug} fits its stage at every size (${language})`, async ({ page }) => {
        await seedSettings(page, { ...QUIET, language, theme: 'light' })
        // Room for the two stages one below the other, each up to 560 px high, below the head of the page.
        await page.setViewportSize({ width: 2560, height: 1800 })
        await page.goto(`/patterns/${slug}?mode=compare`)
        await expect(page.locator('[data-stage-size="stage"] [data-demo-root]').first()).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        const intended = INTENDED[slug] ?? []
        const found = new Map<string, string[]>()
        for (const [width, height, window] of SIZES) {
          await page.evaluate(
            ([w, h]) => {
              const stages = [...document.querySelectorAll<HTMLElement>('[data-stage-size="stage"]')]
              let shared = stages[0].parentElement!
              while (!shared.contains(stages[stages.length - 1])) shared = shared.parentElement!
              shared.style.setProperty('grid-template-columns', 'max-content', 'important')
              for (const stage of stages) {
                stage.parentElement!.style.setProperty('width', `${w}px`, 'important')
                stage.parentElement!.style.setProperty('height', `${h}px`, 'important')
              }
            },
            [width, height],
          )
          await settled(page)
          const { sizes, findings, outside } = await page.evaluate(inspectStages, WHOLE[slug] ?? [])
          expect(sizes, `the stages are ${width} × ${height} px`).toEqual(sizes.map(() => `${width}x${height}`))
          expect(outside, 'the whole stage is in the window').toEqual([])
          for (const finding of findings) {
            if (intended.some((entry) => entry.finding.test(finding))) continue
            found.set(finding, [...(found.get(finding) ?? []), `${width} × ${height} (${window})`])
          }
        }
        expect([...found].map(([finding, where]) => `${finding} — at ${where.join('; ')}`), 'nothing is cut off or covered').toEqual([])
      })
    }
  }
})
