import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { WeekStripConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A week strip is a compact date selector that shows the seven days of one week in a row, as in the day views of mobile calendar apps. Each day shows its weekday letter, its number and a dot when it has entries; the selected day is highlighted and its entries appear below the strip.',
    howItWorks:
      'The strip renders the current week between its two neighbours, which wait just outside the visible area. Dragging moves all three with the pointer; on release, a drag past the threshold (or a quick flick) slides the neighbouring week in, and a shorter drag springs back. Previous and next buttons change the week with one click, and a Today button returns to the current week and day. The selected day is marked by an indicator that glides to the new day. From the keyboard the days are one tab stop: the arrow keys move by a day and continue into the neighbouring week, Page Up and Page Down move by a week, Home and End go to the first and last day of the week.',
    trigger: 'Tapping a day, dragging the strip sideways, the previous and next week buttons, the Today button, or the arrow, Page and Home/End keys on a focused day.',
    whyUseful:
      'It keeps the date context visible in a fraction of the height of a month calendar, so the content of the chosen day (an agenda, a list of bookings, a training log) gets most of the space. Neighbouring days are one tap away and neighbouring weeks one swipe.',
    userExperience:
      'The strip behaves like a physical band: it follows the finger, moves on to the next week when pulled far enough and settles back when let go early. The indicator travels with the selection, so the eye follows the change, and the month label above always names the month (or both months) of the visible week.',
    commonlyUsed: ['Mobile calendar and agenda apps', 'Appointment and booking apps', 'Fitness and habit trackers', 'Meal and shift planning tools'],
  },
  technical: {
    animationProperties: [
      'transform: translate3d() of the track for the drag, the week slide and the spring-back',
      'transform: translateX() of the indicator and, in the opposite direction, of its inverted copy',
      'background-color of the indicator (today or another day)',
      'opacity for the reduced-motion swap',
    ],
    implementationTechniques: [
      'Three weeks rendered side by side (previous, current, next); only the current one is in the accessibility tree, the neighbours are aria-hidden and inert',
      'Pointer Events with pointer capture once the pointer has moved, and touch-action: pan-y, so horizontal drags reach the strip while vertical scrolling keeps working',
      'On release, a distance threshold and a flick speed decide whether the week changes; a 4 px dead zone keeps taps from turning into drags',
      'The new week is rendered at once and animated from the offset where the drag ended (a FLIP-style slide with Element.animate()), so letting go never jumps',
      'The indicator is a clipped window onto an inverted copy of the row: window and copy move in opposite directions, so the white text inside stays aligned while the window glides',
      'Dates as integer UTC day numbers; labels from Intl.DateTimeFormat, ranges with formatRange()',
      'role="grid" with one row, aria-selected on the cells and a roving tabindex on the day buttons',
    ],
    suggestedTiming: 'About 250–400 ms for the week slide and the indicator; about 250 ms for the spring-back. During the drag the strip follows the pointer without delay.',
    suggestedEasing: 'A strong ease-out such as cubic-bezier(0.22, 1, 0.36, 1) for the slide and the indicator; a slight overshoot such as cubic-bezier(0.34, 1.36, 0.64, 1) for the spring-back; no easing while dragging.',
    performance: [
      'Write the drag offset straight to the track’s style.transform instead of React state, so a pointer move changes one element and renders nothing.',
      'Animate transform and opacity only. The strip has a fixed height, so the content below never moves when the week changes.',
      'Look up whether a day has entries in a Set or Map keyed by day instead of scanning every entry for each of the 21 cells.',
    ],
    accessibility: [
      'Dragging must not be the only way to change the week (WCAG 2.5.7 Dragging Movements): offer previous and next week buttons and keyboard navigation.',
      'Make the days one tab stop with a roving tabindex. Arrow keys move by a day and continue into the next or previous week, Page Up and Page Down move by a week, Home and End go to the first and last day of the week, following the date grid of the APG date picker example.',
      'Give each day a full accessible name (weekday, date, year, “today”, number of events): the single weekday letter is ambiguous (T, S). Keep the visible day number in that name (WCAG 2.5.3 Label in Name). Draw the weekday letters outside the day buttons, in a layer hidden from assistive technology (aria-hidden), since each name spells the weekday out.',
      'Announce a week change in a polite live region (“Week of 21 – 27 December 2026”), because the slide itself is not perceivable without sight.',
      'Mark today with aria-current="date" and in the text of the agenda heading, not with colour alone.',
      'Keep the Today button focusable while today is shown (aria-disabled instead of disabled), so keyboard focus is not lost when it is pressed.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'The content of one day matters most and nearby days are chosen often (agenda, bookings, workouts)',
      'Small screens or narrow panels where a month calendar would push that content out of view',
      'Days carry one simple state that fits a dot (has entries, completed, available)',
    ],
    whenNotToUse: [
      'Dates far away, such as a date of birth or an archive month: use a date picker or a typed date',
      'Selecting a period of several days: use a date range picker',
      'Views that compare all weeks of a month at a glance',
    ],
    recommendedBehavior: [
      'Let the strip follow the pointer one-to-one and decide only on release',
      'Choose a threshold large enough that a tap never changes the week, and accept a quick flick as well',
      'Slide the new week in from the side it comes from: later weeks from the right, earlier ones from the left',
      'Keep the month label in sync and name both months when a week spans two',
      'Offer a Today control that returns to the current week and day',
      'Keep the height of the strip fixed so the content below never jumps',
    ],
    commonMistakes: [
      'Changing the week on any small horizontal movement, so taps on days turn into accidental swipes',
      'Making the swipe the only way to change the week, with no buttons and no keyboard support',
      'Making every day a tab stop, or stopping the arrow keys at the ends of the week',
      'Naming only one month in the label for a week that spans two',
      'Using local-time Date arithmetic for days, which shifts dates around daylight saving changes',
      'Animating left or width instead of transform, which recalculates the layout on every frame',
    ],
    mobile: [
      'Set touch-action: pan-y on the strip so the page still scrolls vertically while horizontal drags change the week.',
      'Make the whole column (letter, number and dot) the tap target rather than the number alone.',
    ],
    reducedMotion:
      'With reduced motion the weeks swap without sliding (a short 120 ms fade), the indicator moves to the new day at once, and a drag released early returns without the spring. The drag itself still follows the pointer, because the person controls that movement.',
  },
  useCases: [
    { context: 'Calendar', example: 'The day view of a team calendar: the week on top, the meetings of the chosen day below.' },
    { context: 'Booking', example: 'Choosing the day of an appointment before the free times of that day are listed.' },
    { context: 'Fitness', example: 'A training log where dots mark the days with a completed workout.' },
  ],
  interpretationNote:
    '“Week strip” is a descriptive name; products and libraries also call it a calendar strip, a horizontal calendar or a week view. This entry shows the paged form, one week at a time with a swipe to the neighbouring week and a sliding selection. Some apps scroll the days continuously instead.',
  references: [
    { title: 'Understanding Success Criterion 2.5.7: Dragging Movements', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html', source: 'W3C' },
    { title: 'Date Picker Dialog Example', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/', source: 'WAI-ARIA APG' },
    { title: 'Grid (Interactive Tabular Data and Layout Containers) Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/grid/', source: 'WAI-ARIA APG' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'touch-action', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action', source: 'MDN' },
    { title: 'Intl.DateTimeFormat', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

function implementation(config: WeekStripConfig): ImplementationExample[] {
  const { weekStart, dragThreshold, slideDuration, swipeSelects, showDots, showWeekNumber } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A controlled week strip: the parent owns the selected day and the entries. Three weeks are rendered; the drag moves the track directly, and a week change slides the new week in from where the drag ended. Pair it with the stylesheet in the CSS tab.',
      code: `import { useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'

const WEEK_START = '${weekStart}' as 'monday' | 'sunday'
const DRAG_THRESHOLD = ${dragThreshold} // px the strip must travel before releasing changes the week
const FLICK_SPEED = 0.45 // px per ms: a quick flick changes the week below the threshold
const SLIDE_MS = ${slideDuration}
const SWIPE_SELECTS: 'same-weekday' | 'first-day' = '${swipeSelects}'
const SHOW_DOTS = ${showDots}
const SHOW_WEEK_NUMBER = ${showWeekNumber}
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

/* Days are integers (days since 1970-01-01, UTC): no time zone or daylight saving surprises. */
const DAY_MS = 86_400_000
export const toDay = (date: Date) => Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS)
const toDate = (day: number) => new Date(day * DAY_MS)
const weekday = (day: number) => toDate(day).getUTCDay()
const startOfWeek = (day: number) => day - ((weekday(day) - (WEEK_START === 'monday' ? 1 : 0) + 7) % 7)

/** ISO 8601 week: the week of the Thursday. A Sunday-first strip shows the week of its Monday (six of its days). */
function isoWeek(first: number) {
  const monday = WEEK_START === 'sunday' ? first + 1 : first
  const thursday = monday + 3
  const year = toDate(thursday).getUTCFullYear()
  return Math.floor((thursday - Math.round(Date.UTC(year, 0, 1) / DAY_MS)) / 7) + 1
}

const format = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' })
const letterFormat = format({ weekday: 'narrow' })
const dayFormat = format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const rangeFormat = format({ day: 'numeric', month: 'long', year: 'numeric' })

/** "December 2026", or both months of a week that spans two: "Nov – Dec 2026", "Dec 2026 – Jan 2027". */
function monthLabel(first: number) {
  const [a, b] = [toDate(first), toDate(first + 6)]
  return a.getUTCMonth() === b.getUTCMonth()
    ? format({ month: 'long', year: 'numeric' }).format(a)
    : format({ month: 'short', year: 'numeric' }).formatRange(a, b)
}
const weekRange = (first: number) => rangeFormat.formatRange(toDate(first), toDate(first + 6))

type Props = {
  selected: number
  onSelect: (day: number) => void
  /** Number of entries per day, for the dots and the accessible names. */
  countEntries: (day: number) => number
}

export function WeekStrip({ selected, onSelect, countEntries }: Props) {
  const today = toDay(new Date())
  const first = startOfWeek(selected)
  const column = selected - first
  const viewport = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const week = useRef<HTMLDivElement>(null)
  const slideFrom = useRef<number | null>(null)
  const focusAfter = useRef(false)
  const suppressClick = useRef(false)
  const drag = useRef<{ x0: number; dx: number; moved: boolean; samples: Array<{ t: number; x: number }> } | null>(null)
  const [message, setMessage] = useState('')
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

  /** Selects a day; a day in another week slides that week in from its side, starting at the current offset. */
  function go(day: number, from = 0) {
    const target = startOfWeek(day)
    const direction = Math.sign(target - first)
    if (direction !== 0) {
      slideFrom.current = direction * (viewport.current?.offsetWidth ?? 0) + from
      setMessage(\`Week of \${weekRange(target)}\`)
    }
    onSelect(day)
  }
  const changeWeek = (direction: 1 | -1, from = 0) =>
    go(SWIPE_SELECTS === 'first-day' ? first + direction * 7 : selected + direction * 7, from)

  useLayoutEffect(() => {
    const element = track.current
    const from = slideFrom.current
    slideFrom.current = null
    if (element && from !== null) {
      element.getAnimations().forEach((animation) => animation.cancel())
      element.style.transform = ''
      if (reduce) element.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 120 })
      else element.animate([{ transform: \`translateX(\${from}px)\` }, { transform: 'translateX(0)' }], { duration: SLIDE_MS, easing: EASE })
    }
    if (focusAfter.current) {
      focusAfter.current = false
      week.current?.querySelector<HTMLElement>(\`[data-day="\${selected}"]\`)?.focus({ preventScroll: true })
    }
  }, [selected, first, reduce])

  function springBack(from: number) {
    const element = track.current!
    element.style.transform = ''
    if (!reduce) element.animate([{ transform: \`translateX(\${from}px)\` }, { transform: 'translateX(0)' }], { duration: Math.max(220, SLIDE_MS), easing: 'cubic-bezier(0.34, 1.36, 0.64, 1)' })
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    // No capture yet: a press that stays a press must reach the day button's own click.
    suppressClick.current = false
    drag.current = { x0: event.clientX, dx: 0, moved: false, samples: [{ t: event.timeStamp, x: 0 }] }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const d = drag.current
    if (!d) return
    if (!d.moved && event.buttons === 0) return onPointerEnd(true) // released outside, before it was a drag
    const width = viewport.current!.offsetWidth
    d.dx = Math.max(-width, Math.min(width, event.clientX - d.x0))
    if (!d.moved && Math.abs(d.dx) < 4) return // a tap, not a drag
    if (!d.moved) event.currentTarget.setPointerCapture(event.pointerId) // only a drag takes the pointer
    d.moved = true
    d.samples.push({ t: event.timeStamp, x: d.dx })
    while (d.samples.length > 2 && event.timeStamp - d.samples[0].t > 100) d.samples.shift()
    track.current!.style.transform = \`translateX(\${d.dx}px)\`
  }

  function onPointerEnd(cancelled: boolean) {
    const d = drag.current
    drag.current = null
    if (!d?.moved) return
    suppressClick.current = true
    const [a, b] = [d.samples[0], d.samples[d.samples.length - 1]]
    const velocity = b.t - a.t >= 10 ? (b.x - a.x) / (b.t - a.t) : 0
    const flick = Math.abs(d.dx) >= 12 && Math.abs(velocity) >= FLICK_SPEED && Math.sign(velocity) === Math.sign(d.dx)
    if (!cancelled && (Math.abs(d.dx) >= DRAG_THRESHOLD || flick)) changeWeek(d.dx < 0 ? 1 : -1, d.dx)
    else springBack(d.dx)
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, day: number) {
    const keys: Record<string, number> = { ArrowRight: day + 1, ArrowLeft: day - 1, PageDown: day + 7, PageUp: day - 7, Home: first, End: first + 6 }
    const next = keys[event.key]
    if (next === undefined) return
    event.preventDefault()
    focusAfter.current = true
    go(next)
  }

  // The face of a day. The letters are drawn in a layer of their own and the number and the dot inside the day's
  // button; the indicator's copy shows all three. A part that is left out keeps its room, so the layers stay aligned.
  const face = (day: number, show: 'all' | 'letter' | 'date' = 'all') => (
    <>
      <span className="week-strip-letter">{show === 'date' ? null : letterFormat.format(toDate(day))}</span>
      <span className="week-strip-number">{show === 'letter' ? null : toDate(day).getUTCDate()}</span>
      {SHOW_DOTS ? <span className="week-strip-dot" data-on={(show !== 'letter' && countEntries(day) > 0) || undefined} /> : null}
    </>
  )

  const label = (day: number) => {
    const count = countEntries(day)
    return \`\${dayFormat.format(toDate(day))}\${day === today ? ', today' : ''}, \${count ? \`\${count} event\${count === 1 ? '' : 's'}\` : 'no events'}\`
  }

  const renderWeek = (start: number, offset: -1 | 0 | 1) => {
    const current = offset === 0
    const days = Array.from({ length: 7 }, (_, i) => start + i)
    return (
      <div
        key={start}
        ref={current ? week : undefined}
        className="week-strip-week"
        style={{ left: \`\${offset * 100}%\` }}
        role={current ? 'grid' : undefined}
        aria-label={current ? \`Week of \${weekRange(start)}\` : undefined}
        aria-hidden={current ? undefined : true}
        inert={!current}
      >
        {/* The weekday letters, over the days and outside their buttons: the name of a day spells the weekday out,
            and the visible text of its button is the number, which that name contains. */}
        <div aria-hidden className="week-strip-letters">
          {days.map((day) => (
            <div key={day} className="week-strip-cell" data-today={day === today || undefined}>{face(day, 'letter')}</div>
          ))}
        </div>
        <div role={current ? 'row' : undefined} className="week-strip-row">
          {days.map((day) => (
            <div key={day} role={current ? 'gridcell' : undefined} aria-selected={current ? day === selected : undefined} className="week-strip-cell">
              <button
                type="button"
                className="week-strip-day"
                data-day={day}
                tabIndex={current && day === selected ? 0 : -1}
                aria-current={day === today ? 'date' : undefined}
                aria-label={label(day)}
                onClick={() => go(day)}
                onKeyDown={(event) => onKeyDown(event, day)}
              >
                {face(day, 'date')}
              </button>
            </div>
          ))}
          {current ? (
            // A window onto an inverted copy of the row; both move by the same amount in opposite directions.
            <div aria-hidden className="week-strip-indicator" data-today={selected === today || undefined} style={{ transform: \`translateX(\${column * 100}%)\` }}>
              <div className="week-strip-copy" style={{ transform: \`translateX(\${(-column * 100) / 7}%)\` }}>
                {days.map((day) => (
                  <div key={day} className="week-strip-cell">{face(day)}</div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    )
  }

  return (
    <div className="week-strip">
      <div className="week-strip-header">
        <h2>{monthLabel(first)}</h2>
        {SHOW_WEEK_NUMBER ? <span className="week-strip-week-number">W{isoWeek(first)}</span> : null}
        <button type="button" aria-disabled={selected === today} onClick={() => selected !== today && go(today)}>Today</button>
        <button type="button" aria-label="Previous week" onClick={() => changeWeek(-1)}>‹</button>
        <button type="button" aria-label="Next week" onClick={() => changeWeek(1)}>›</button>
      </div>
      <div
        ref={viewport}
        className="week-strip-viewport"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => onPointerEnd(false)}
        onPointerCancel={() => onPointerEnd(true)}
        onClickCapture={(event) => {
          if (!suppressClick.current) return
          suppressClick.current = false
          event.preventDefault()
          event.stopPropagation()
        }}
      >
        <div ref={track} className="week-strip-track">
          {renderWeek(first - 7, -1)}
          {renderWeek(first, 0)}
          {renderWeek(first + 7, 1)}
        </div>
      </div>
      <div role="status" className="visually-hidden">{message}</div>
    </div>
  )
}`,
      notes: [
        'Use it controlled: const [day, setDay] = useState(() => toDay(new Date())), then <WeekStrip selected={day} onSelect={setDay} countEntries={(d) => entriesByDay.get(d)?.length ?? 0} /> and render the entries of day below it.',
        'Translate the visible and announced texts (“Today”, “Week of …”, “no events”) with the rest of your interface; the date texts already follow the locale through Intl.DateTimeFormat.',
        'With pointer capture the click after a drag lands on the strip, not on a day; the click guard covers browsers that still deliver it to the day.',
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'The stylesheet for the component: a fixed-height viewport that clips the neighbouring weeks, and the clipped indicator with its inverted copy.',
      code: `.week-strip {
  --week-strip-duration: ${slideDuration}ms;
  --week-strip-ease: cubic-bezier(0.22, 1, 0.36, 1);
}
.week-strip-header { display: flex; align-items: center; gap: 8px; }
.week-strip-header h2 { margin: 0 auto 0 0; font-size: 17px; }
.week-strip-week-number { font-size: 11px; font-weight: 600; font-variant-numeric: tabular-nums; }

/* Horizontal drags belong to the strip; vertical ones still scroll the page. */
.week-strip-viewport { position: relative; height: 64px; overflow: hidden; touch-action: pan-y; user-select: none; cursor: grab; }
.week-strip-track { position: absolute; inset: 0; }
.week-strip-week { position: absolute; top: 0; bottom: 0; width: 100%; }
.week-strip-letters { position: absolute; inset: 0; display: flex; pointer-events: none; }
.week-strip-row { position: relative; display: flex; height: 100%; }
.week-strip-cell { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }

.week-strip-day {
  all: unset;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 16px;
  cursor: pointer;
}
.week-strip-day:focus-visible { outline: 2px solid #2a78d6; outline-offset: -2px; }

/* Heights equal the line heights: a part that a layer leaves out is as tall as a written one. */
.week-strip-letter { height: 16px; font-size: 11px; line-height: 16px; color: #6b6b6b; }
.week-strip-number { height: 24px; margin-top: 2px; font-size: 18px; line-height: 24px; font-weight: 600; font-variant-numeric: tabular-nums; }
.week-strip-letters [data-today] .week-strip-letter,
.week-strip-day[aria-current='date'] .week-strip-number { color: #1f6ac6; }
.week-strip-dot { width: 5px; height: 5px; margin-top: 4px; border-radius: 50%; background: #2a78d6; visibility: hidden; }
.week-strip-dot[data-on] { visibility: visible; }

/* The indicator: one column wide, clipped to a capsule, above the days but transparent to the pointer. */
.week-strip-indicator {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: calc(100% / 7);
  overflow: hidden;
  pointer-events: none;
  background: #171717;
  clip-path: inset(2px 12% round 16px);
  transition: transform var(--week-strip-duration) var(--week-strip-ease), background-color var(--week-strip-duration) linear;
}
.week-strip-indicator[data-today] { background: #1f6ac6; }
.week-strip-copy { display: flex; width: 700%; height: 100%; transition: transform var(--week-strip-duration) var(--week-strip-ease); }
.week-strip-copy :is(.week-strip-letter, .week-strip-number) { color: #fff; }
.week-strip-copy .week-strip-dot { background: #fff; }

.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (prefers-reduced-motion: reduce) {
  .week-strip-indicator,
  .week-strip-copy { transition: none; }
}`,
    },
  ]
}

function prompt(config: WeekStripConfig): string {
  const weekStart = config.weekStart === 'monday' ? 'Monday' : 'Sunday'
  return `Build a week strip in React and TypeScript: a horizontal row with the seven days of one week, as in the day view of a mobile calendar, with the agenda of the selected day below it.

Layout: a header with the month label, ${config.showWeekNumber ? 'the ISO 8601 week number (for a Sunday-first week, the week of its Monday), ' : ''}a "Today" button and previous / next week buttons. Below it a fixed-height strip (about 64 px) with seven equal columns starting on ${weekStart}; each column shows the narrow weekday name, the day number${config.showDots ? ' and a small dot when the day has entries' : ''}. Today's letter and number use the accent colour. The month label names both months when the week spans two ("Nov – Dec 2026", "Dec 2026 – Jan 2027"); use Intl.DateTimeFormat and formatRange().

Selection: the selected day is marked by a capsule indicator that slides to the new day over ${config.slideDuration} ms with cubic-bezier(0.22, 1, 0.36, 1). Build it as a clipped window (one column wide, clip-path: inset(2px 12% round 16px), pointer-events: none) onto an inverted copy of the row that moves the opposite way, so the light text inside stays aligned while the window glides. The agenda below shows the entries of the selected day, or a calm empty state.

Weeks: render the previous, current and next week side by side; only the current one is in the accessibility tree (the others are aria-hidden and inert). Dragging the strip (Pointer Events, pointer capture, touch-action: pan-y, a 4 px dead zone; capture the pointer only once it has passed, so a tap still reaches the day button) moves the track with the pointer by writing transform directly. On release, a drag of at least ${config.dragThreshold} px or a quick flick (about 0.45 px/ms in the drag direction) changes the week; a shorter drag springs back with a slight overshoot. A week change renders the new week at once and slides it in from where the drag ended with Element.animate(), over ${config.slideDuration} ms. After a drag or a week button, select ${config.swipeSelects === 'first-day' ? 'the first day of the new week' : 'the same weekday in the new week'}. "Today" returns to the current week and day; while today is selected it stays focusable with aria-disabled. Suppress the click that can follow a drag.

Keyboard and semantics: role="grid" with one role="row", aria-selected on the role="gridcell" elements and a button per day with a roving tabindex (only the selected day is tabbable). ArrowRight / ArrowLeft move by one day and continue into the next or previous week, Page Down / Page Up move by a week, Home / End go to the first and last day of the week; the selection follows the focus. Every day has a full accessible name ("Friday, 18 December 2026, today, 3 events") and today has aria-current="date". The visible text of a day's button is its number, which that name contains; draw the weekday letters in an aria-hidden layer over the days, outside the buttons. Announce week changes in a polite live region ("Week of 21 – 27 December 2026"). Show a visible focus ring.

Dates are integer UTC day numbers (days since 1970-01-01), never local-time arithmetic. With prefers-reduced-motion: reduce, swap weeks with a 120 ms fade instead of sliding, move the indicator without a transition and drop the spring-back; the drag still follows the pointer. Animate only transform, opacity and background-color.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<WeekStripConfig>)
