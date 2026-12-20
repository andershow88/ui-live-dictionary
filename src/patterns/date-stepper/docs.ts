import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { DateStepperConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A date stepper is the toolbar of a day view: a box that shows the current date, an arrow on each side to step one day back or forward, and a Today button. It moves an agenda, a timesheet or a daily report through time one day (or one week) at a time.',
    howItWorks:
      'The view keeps one date as an integer day number. The arrows subtract or add one day (seven in a week view), and Today sets it back. The box names the date relative to today (“Today”, “Yesterday”, “Tomorrow”, otherwise the weekday) and shows the full date below. The content re-renders for the new date and slides in from the side the date lies on: forward comes in from the right, back from the left. Holding an arrow repeats the step after a short pause, faster after a few steps. The box itself is a button that opens a compact month calendar for a jump to a distant date. While focus is in the toolbar, ArrowLeft and ArrowRight step and T returns to today, and a polite live region announces the new date and what it holds.',
    trigger: 'Clicking or holding an arrow, clicking Today or the date box, or ArrowLeft, ArrowRight and T while focus is in the toolbar.',
    whyUseful:
      'Most moves in a day view go to a neighbouring day or back to today. One click per step is faster than opening a picker every time, the relative name answers “which day am I looking at?” at a glance, and the direction of the slide confirms which way the view moved.',
    userExperience:
      'The date stays in place while the content moves underneath it. Stepping back slides the day out to the right and the earlier one in from the left; Today brings the view back at once and then rests, quiet, until the view leaves today again.',
    commonlyUsed: ['Calendar day and week views', 'Timesheets and time tracking', 'Daily reports and analytics dashboards', 'Activity and health trackers', 'Booking and shift schedules'],
  },
  technical: {
    animationProperties: ['transform: translateX() and opacity of the entering and the leaving content', 'opacity alone with reduced motion'],
    implementationTechniques: [
      'Dates as integer day numbers (days since 1970-01-01), so a step is plain addition and never lands on the wrong day around a daylight saving change',
      'Relative names from Intl.RelativeTimeFormat with numeric: "auto" (“yesterday”, “today”, “tomorrow”), the full date from Intl.DateTimeFormat, and the date in <time datetime>',
      'A directional slide with Element.animate(): the new content enters from the side of travel and the old content leaves the other way; the next step cancels a running slide',
      'Hold to repeat on pointerdown: one step at once, repeats after about 400 ms, faster after a few, stopped by pointerup, pointerleave, pointercancel or the limit',
      'aria-disabled instead of disabled for the Today button while today is shown and for the next arrow at the limit, so keyboard focus never falls out of the toolbar',
      'Keyboard handling on a role="group" around the controls: ArrowLeft, ArrowRight and T act only while focus is inside it',
      'A polite live region that announces “Thursday, 17 December 2026, yesterday. 4 entries, 4 h 15 min”; a held arrow or a repeating key announces only where it stopped',
    ],
    suggestedTiming: 'A slide of about 200–300 ms for a single step and a shorter one (about 160 ms) while an arrow is held; repeats after about 400 ms, then every 160 ms, then every 80 ms.',
    suggestedEasing: 'An ease-out curve such as cubic-bezier(0.22, 1, 0.36, 1) for the entering content; the leaving content fades out in a shorter time.',
    performance: [
      'Render only the shown period and derive its content from the date instead of keeping several days mounted.',
      'Cancel a running slide when the next step starts instead of queueing animations while an arrow is held.',
      'Animate only transform and opacity; the content area keeps its size, so nothing around it reflows.',
      'Load the data of a day on demand and prefetch the neighbouring days so that a step feels immediate.',
    ],
    accessibility: [
      'Name the arrows with their unit (“Previous day”, “Next day”); the date box keeps its visible text in its accessible name and adds “choose a date”.',
      'Use a labelled role="group", not role="toolbar": the APG toolbar pattern uses ArrowLeft and ArrowRight to move focus between controls, while here they change the date. Tab moves between the controls.',
      'Keep unavailable controls focusable with aria-disabled="true" (Today while today is shown, the next arrow at the limit) and announce why a step is blocked.',
      'Announce the new date in a polite live region; while an arrow is held or a key repeats, announce only the date where it stopped.',
      'Never make T or the arrow keys global shortcuts: they act only while focus is inside the toolbar.',
      'The calendar follows the APG date picker grid: one tab stop, arrows by day and week, Page Up and Page Down by month (with Shift by year), Enter or Space to choose, Escape to close with focus back on the date box.',
    ],
    compatibility: [
      'HTMLInputElement.showPicker(), used in the example to open the native date picker from the date box, is Baseline widely available. It needs a user gesture and throws in a cross-origin iframe, so keep a fallback.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'A view shows one day or one week at a time and people mostly move to neighbouring days',
      'Returning to today is a frequent action',
      'The date is the context of the content, not a value people fill into a form',
    ],
    whenNotToUse: [
      'Entering a date in a form, such as a date of birth or a delivery date: use a date field or a date picker',
      'Choosing a period with a start and an end: use a date range picker',
      'Entries that are sparse over long periods, where a list or a month overview finds them faster than stepping',
    ],
    recommendedBehavior: [
      'Give the date box a fixed width so the arrows never move under the pointer when the label changes length',
      'Name the day relative to today (Today, Yesterday, Tomorrow) and show the full date as well',
      'Slide the content in the direction of travel and keep the toolbar still',
      'Make Today quiet while today is shown, but keep it focusable',
      'Let a held arrow repeat, and stop at a limit instead of skipping past it',
      'Offer the jump to a distant date from the date box itself',
    ],
    commonMistakes: [
      'Stepping by adding 24 hours to a local Date, which lands on the wrong day around a daylight saving change',
      'Using the disabled attribute on Today or on the next arrow, so keyboard focus is lost the moment it becomes unavailable',
      'Binding ArrowLeft, ArrowRight or T on the whole page, where they break text fields and other keyboard use',
      'Announcing every intermediate day while an arrow is held',
      'Sliding the toolbar together with the content, so the date moves away from the arrows',
      'Showing only a weekday without the date, which becomes ambiguous a week later',
    ],
    mobile: [
      'Give the arrows touch targets of about 44 px and prevent the long-press menu, so that holding an arrow repeats instead.',
      'A horizontal swipe on the content is a common addition on touch screens; keep the arrows as the visible and accessible way.',
    ],
    reducedMotion:
      'The content changes with a short crossfade of about 140 ms and no sideways movement, and the calendar fades in without dropping. The date box and the announcement still show the new date, so the change never depends on motion.',
  },
  useCases: [
    { context: 'Time tracking', example: 'Stepping through the entries of the last few days and back to today.' },
    { context: 'Calendar', example: 'A day or week view of meetings with previous and next arrows and a Today button.' },
    { context: 'Reporting', example: 'A daily sales report that cannot go past today.' },
  ],
  interpretationNote:
    'There is no standard name for this control. “Date stepper” describes it; products also call it a date navigator, a day switcher or simply previous and next day buttons. It is not a stepper in the sense of a multi-step form, and not a numeric spin button.',
  references: [
    { title: 'Date Picker Dialog example', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/', source: 'WAI-ARIA APG' },
    { title: 'Toolbar pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/', source: 'WAI-ARIA APG' },
    { title: 'Developing a Keyboard Interface', url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/', source: 'WAI-ARIA APG' },
    { title: 'Intl.RelativeTimeFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat', source: 'MDN' },
    { title: 'Intl.DateTimeFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat', source: 'MDN' },
    { title: '<time>: The (Date) Time element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/time', source: 'MDN' },
    { title: 'HTMLInputElement: showPicker() method', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/showPicker', source: 'MDN' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'Understanding SC 4.1.3: Status Messages', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
  ],
}

function labelsCode(config: DateStepperConfig) {
  const week = config.unit === 'week'
  const period = week
    ? `export const STEP_DAYS = 7

/** Monday of the week that contains the day (weeks as in ISO 8601). */
export const periodOf = (day: number) => day - ((utc(day).getUTCDay() + 6) % 7)

/** ISO 8601 week number: week 1 is the week with the year's first Thursday. */
export function isoWeek(day: number) {
  const thursday = periodOf(day) + 3
  const year = utc(thursday).getUTCFullYear()
  return { year, week: Math.floor((thursday - Math.round(Date.UTC(year, 0, 1) / DAY_MS)) / 7) + 1 }
}

/** “This week · Week 51” above “14 – 20 Dec 2026”, and the text to announce. */
export function periodLabel(day: number, todayDay: number, locale: string) {
  const start = periodOf(day)
  const offset = (start - periodOf(todayDay)) / 7
  const relative = Math.abs(offset) <= 1 ? capitalize(new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(offset, 'week'), locale) : null
  const { year, week } = isoWeek(start)
  const secondary = \`Week \${week}\`
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).formatRange(utc(start), utc(start + 6))
  const spoken = relative ? \`\${secondary}, \${date}, \${relative.toLocaleLowerCase(locale)}\` : \`\${secondary}, \${date}\`
  return { relative, secondary, date, datetime: \`\${year}-W\${String(week).padStart(2, '0')}\`, spoken }
}`
    : `export const STEP_DAYS = 1

/** The period a day belongs to: the day itself (a week view would return its Monday). */
export const periodOf = (day: number) => day

/** “Yesterday · Thursday” above “17 December 2026”, and the text to announce. */
export function periodLabel(day: number, todayDay: number, locale: string) {
  const offset = day - todayDay
  const relative = Math.abs(offset) <= 1 ? capitalize(new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(offset, 'day'), locale) : null
  const secondary = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(utc(day))
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(utc(day))
  const full = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC' }).format(utc(day))
  return { relative, secondary, date, datetime: isoValue(day), spoken: relative ? \`\${full}, \${relative.toLocaleLowerCase(locale)}\` : full }
}`
  return `// date-labels.ts
const DAY_MS = 86_400_000

/** A calendar day as an integer (days since 1970-01-01): a step is plain addition, unaffected by daylight saving time. */
export const toDay = (date: Date) => Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS)
export const today = () => toDay(new Date())
/** Midnight UTC of the day: format it with timeZone: 'UTC'. */
const utc = (day: number) => new Date(day * DAY_MS)
const capitalize = (text: string, locale: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1)

/** “2026-12-18”, the value of <time datetime> and <input type="date">, and back. */
export const isoValue = (day: number) => utc(day).toISOString().slice(0, 10)
export function fromIsoValue(value: string): number | null {
  const match = /^(\\d{4})-(\\d{2})-(\\d{2})$/.exec(value)
  return match ? Math.round(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) / DAY_MS) : null
}

${period}
`
}

function reactCode(config: DateStepperConfig) {
  const { slide, duration, holdToRepeat, limitToToday, calendarJump } = config
  const unit = config.unit === 'week' ? 'week' : 'day'
  const constants = [
    slide ? `const SLIDE_MS = ${duration}` : null,
    holdToRepeat ? 'const HOLD_DELAY_MS = 400\nconst REPEAT_MS = [160, 80] // the first five repeats, then faster' : null,
  ]
    .filter(Boolean)
    .join('\n')
  const hooks = [...(holdToRepeat ? ['useEffect'] : []), ...(slide ? ['useLayoutEffect'] : []), 'useRef', 'useState']
  const types = ['KeyboardEvent', ...(holdToRepeat ? ['MouseEvent', 'PointerEvent'] : []), 'ReactNode']
  const limitCheck = limitToToday
    ? `
    // No dates after today, as in a report.
    if (periodOf(target) > periodOf(todayDay)) {
      setMessage('No dates after today')
      return false
    }
    target = Math.min(target, todayDay)`
    : ''
  const slideEffect = slide
    ? `

  // The new content enters from the side the date lies on: forward from the right, back from the left.
  useLayoutEffect(() => {
    const element = contentRef.current
    const dir = direction.current
    direction.current = 0
    if (!element || dir === 0) return
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const frames = reduce
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ opacity: 0, transform: \`translateX(\${dir * 32}px)\` }, { opacity: 1, transform: 'translateX(0)' }]
    const animation = element.animate(frames, { duration: reduce ? 140 : SLIDE_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
    return () => animation.cancel() // the next step replaces a running slide
  }, [day])`
    : ''
  const repeat = holdToRepeat
    ? `

  // Hold to repeat: one step on press, repeats after a pause, faster after the first few.
  function stopRepeat() {
    window.clearTimeout(repeat.current.timer)
    if (repeat.current.steps > 0) announce(dayRef.current)
    repeat.current = { timer: 0, steps: 0 }
  }
  function startRepeat(delta: number) {
    stopRepeat()
    if (!step(delta)) return
    const tick = () => {
      if (!step(delta, true)) return
      repeat.current.steps += 1
      repeat.current.timer = window.setTimeout(tick, REPEAT_MS[repeat.current.steps < 5 ? 0 : 1])
    }
    repeat.current.timer = window.setTimeout(tick, HOLD_DELAY_MS)
  }
  useEffect(() => () => window.clearTimeout(repeat.current.timer), [])

  const arrow = (delta: number) => ({
    onPointerDown: (event: PointerEvent) => {
      if (event.button === 0) startRepeat(delta)
    },
    onPointerUp: stopRepeat,
    onPointerLeave: stopRepeat,
    onPointerCancel: stopRepeat,
    onContextMenu: (event: MouseEvent) => event.preventDefault(),
    // A pointer press already stepped on pointerdown; Enter and Space arrive as a click without detail.
    onClick: (event: MouseEvent) => {
      if (event.detail === 0) step(delta)
    },
  })`
    : `

  const arrow = (delta: number) => ({ onClick: () => step(delta) })`
  const picker = calendarJump
    ? `

  // The date box opens the native date picker for a jump to a distant date.
  function openPicker() {
    try {
      pickerRef.current?.showPicker()
    } catch {
      // No picker here (for example in a cross-origin iframe): open your own calendar popover instead.
    }
  }`
    : ''
  const boxText = `<span className="block text-xs text-neutral-500">
              {label.relative ? (
                <>
                  <strong className="text-neutral-900">{label.relative}</strong> ·{' '}
                </>
              ) : null}
              {label.secondary}
            </span>
            <time dateTime={label.datetime} className="block font-semibold">
              {label.date}
            </time>`
  const box = calendarJump
    ? `<div className="relative w-[228px] border-x">
          <button type="button" onClick={openPicker} className="flex size-full flex-col justify-center px-3 text-left">
            ${boxText}
            <span className="sr-only">, choose a date</span>
          </button>
          <input
            ref={pickerRef}
            type="date"
            tabIndex={-1}
            aria-hidden="true"
            value={isoValue(day)}${limitToToday ? '\n            max={isoValue(todayDay)}' : ''}
            onChange={(event) => {
              const picked = fromIsoValue(event.target.value)
              if (picked !== null) go(picked)
            }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
          />
        </div>`
    : `<div className="flex w-[228px] flex-col justify-center border-x px-3">
          ${boxText}
        </div>`
  return `import { ${hooks.join(', ')} } from 'react'
import type { ${types.join(', ')} } from 'react'
import { STEP_DAYS, ${calendarJump ? 'fromIsoValue, isoValue, ' : ''}periodLabel, periodOf, today } from './date-labels'
${constants ? `\n${constants}\n` : ''}
type Props = {
  /** Renders the content of the shown ${unit}. */
  children: (day: number) => ReactNode
  locale?: string
}

export function DateStepper({ children, locale = navigator.language }: Props) {
  const [todayDay] = useState(today)
  const [day, setDay] = useState(todayDay)
  const [message, setMessage] = useState('')
  const dayRef = useRef(day) // the latest day, also between renders while a key repeats${slide ? '\n  const direction = useRef(0)\n  const contentRef = useRef<HTMLDivElement>(null)' : ''}${holdToRepeat ? '\n  const repeat = useRef({ timer: 0, steps: 0 })' : ''}${calendarJump ? '\n  const pickerRef = useRef<HTMLInputElement>(null)' : ''}
  const quietKeys = useRef(false)

  const label = periodLabel(day, todayDay, locale)
  const showsToday = periodOf(day) === periodOf(todayDay)
  const announce = (target: number) => setMessage(periodLabel(target, todayDay, locale).spoken)

  /** Shows the ${unit} of \`target\`; false when nothing changed${limitToToday ? ' or the limit stopped it' : ''}. */
  function go(target: number, quiet = false) {${limitCheck}
    if (target === dayRef.current) return false${slide ? '\n    direction.current = Math.sign(periodOf(target) - periodOf(dayRef.current))' : ''}
    dayRef.current = target
    setDay(target)
    if (!quiet) announce(target)
    return true
  }
  const step = (delta: number, quiet = false) => go(dayRef.current + delta * STEP_DAYS, quiet)${slideEffect}${repeat}${picker}

  // Keys act only while focus is inside the group: never as a global shortcut.
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      if (step(event.key === 'ArrowLeft' ? -1 : 1, event.repeat) && event.repeat) quietKeys.current = true
    } else if (event.key === 't' || event.key === 'T') {
      event.preventDefault()
      go(todayDay)
    }
  }
  function onKeyUp(event: KeyboardEvent<HTMLDivElement>) {
    if (quietKeys.current && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      quietKeys.current = false
      announce(dayRef.current)
    }
  }

  return (
    <section aria-label="Day view">
      <div role="group" aria-label="Date navigation" onKeyDown={onKeyDown} onKeyUp={onKeyUp} className="flex items-center gap-2">
        <div className="flex h-11 items-stretch rounded-xl border">
          <button type="button" aria-label="Previous ${unit}" {...arrow(-1)} className="w-10 touch-manipulation select-none">
            ‹
          </button>
        ${box}
          <button
            type="button"
            aria-label="Next ${unit}"${limitToToday ? '\n            aria-disabled={showsToday || undefined}' : ''}
            {...arrow(1)}
            className="w-10 touch-manipulation select-none aria-disabled:opacity-40"
          >
            ›
          </button>
        </div>
        <button
          type="button"
          aria-disabled={showsToday || undefined}
          onClick={() => {
            if (!showsToday) go(todayDay)
          }}
          className="h-11 rounded-xl border px-4 aria-disabled:text-neutral-400"
        >
          Today
        </button>
      </div>
      <div className="relative overflow-hidden">
        <div key={periodOf(day)}${slide ? ' ref={contentRef}' : ''}>{children(day)}</div>
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        {message}
      </div>
    </section>
  )
}`
}

function implementation(config: DateStepperConfig): ImplementationExample[] {
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'The stepper with the current configuration: arrows, date box and Today in a labelled group, keyboard handling inside the group, a polite announcement, and the content keyed by the shown period. It uses the real clock and the visitor’s locale.',
      code: reactCode(config),
      notes: [
        'The demo also slides the old content out while the new one comes in; that needs a second layer for the leaving content, removed when its animation finishes.',
        'If the page can stay open past midnight, refresh “today” when the tab becomes visible again (visibilitychange) or at midnight.',
      ],
    },
    {
      id: 'labels',
      label: 'date-labels.ts',
      language: 'ts',
      explanation: 'Integer day arithmetic and the labels of the date box from Intl.RelativeTimeFormat and Intl.DateTimeFormat, in any locale.',
      code: labelsCode(config),
    },
  ]
}

function prompt(config: DateStepperConfig): string {
  const week = config.unit === 'week'
  const unit = week ? 'week' : 'day'
  return `Build a date stepper in React and TypeScript: the toolbar of a day view (for example a timesheet) whose content below changes with the date.

Layout: a date box in the middle shows the date relative to today on a small first line (${week ? '“This week”, “Last week”, “Next week”, otherwise “Week 49”' : '“Today”, “Yesterday”, “Tomorrow”, otherwise the weekday'}) and ${week ? 'the range below (“14 – 20 Dec 2026”); weeks start on Monday as in ISO 8601' : 'the full date below (“18 December 2026”)'}, inside <time datetime>. An arrow button on its left steps one ${unit} back, one on its right steps one ${unit} forward, and a “Today” button sits next to the right arrow. Give the box a fixed width so the arrows never move when the label changes length.

Dates: keep the shown date as an integer day number (days since 1970-01-01) and step by adding ${week ? '7' : '1'}; never add 24 hours to a local Date. Format the labels with Intl.DateTimeFormat and Intl.RelativeTimeFormat (numeric: "auto").

Today: while ${week ? 'the current week' : 'today'} is shown, the Today button is quiet and has aria-disabled="true" but stays focusable; anywhere else it returns at once.

${config.limitToToday ? 'Limit: nothing after today, as in a report. While today is shown the next arrow has aria-disabled="true", later days in the calendar are unavailable, and a blocked step announces “No dates after today”.' : 'No limit: the arrows can also move into the future.'}

Motion: ${config.slide ? `the content slides in the direction of travel over ${config.duration} ms with cubic-bezier(0.22, 1, 0.36, 1): forward brings the new ${unit} in from the right and moves the old one out to the left, back does the opposite. Animate only transform and opacity with Element.animate() and cancel a running slide when the next step starts. With prefers-reduced-motion: reduce, crossfade for about 140 ms without movement.` : 'no slide in this configuration: the content swaps at once.'}

${config.holdToRepeat ? `Hold to repeat: pressing an arrow steps at once; held, it repeats after 400 ms every 160 ms and after five repeats every 80 ms, and it stops on pointerup, pointerleave, pointercancel or at the limit. Prevent the context menu on a long press.${config.slide ? ' While holding, use a shorter slide (160 ms).' : ''} Announce only the final ${unit}.` : 'No hold to repeat: each click steps once.'}

${config.calendarJump ? 'Calendar jump: the date box is a button that opens a compact month calendar (or the native date picker through showPicker()) to jump to a distant date. Follow the APG date picker grid: one tab stop, arrows by day and week, Page Up and Page Down by month, Enter to choose, Escape to close with focus back on the date box.' : 'No calendar jump: the date box only shows the date.'}

Keyboard: wrap the arrows, the box and Today in role="group" with aria-label="Date navigation" (not role="toolbar", whose arrow keys move focus). While focus is inside it, ArrowLeft and ArrowRight step and T returns to today; never bind these keys globally. With key repeat, step quietly and announce on keyup.

Accessibility: name the arrows “Previous ${unit}” and “Next ${unit}”, keep the visible text of the date box in its name and add “choose a date”, and give every control a visible focus ring. Announce each new ${unit} in a polite live region together with what it holds, for example “Thursday, 17 December 2026, yesterday. 4 entries, 4 h 15 min”.

Expected result: one click per ${unit}, a date box that stays in place and names the ${unit} relative to today, content that moves the way the date moved, and Today one click away from anywhere.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<DateStepperConfig>)
