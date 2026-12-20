import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { TimeSlotPickerConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A time slot picker books an appointment in two choices: a day from a short row of the next days, then one of that day’s time slots. The slots are generated from opening hours, the appointment length and the times that are already taken, so people can only choose what is actually available.',
    howItWorks:
      'Each day in the row shows how many slots are still free. Choosing a day lists its slots, grouped into morning, afternoon and evening; taken slots stay visible but cannot be chosen (or are hidden). Choosing a free slot fills in a summary with the day, the start and end time and the time zone, and enables Confirm. Changing the day keeps the chosen time only if the same slot is free on the new day; otherwise the choice is cleared and the change is announced. A day without free slots says so and offers the next free day. Days and slots each behave as one radio group: one tab stop, arrow keys move and select, taken slots are skipped.',
    trigger: 'Choosing a day and a time with the pointer or the arrow keys; Confirm books the chosen slot.',
    whyUseful:
      'People see what is possible before they choose, instead of guessing a time and learning afterwards that it is taken. The summary removes doubt about the end time and the time zone, which are the details most often misread in bookings.',
    userExperience:
      'The day row reads like a short calendar with a free count under each date. A click on a time shows the booking in words at the bottom; Confirm turns into a short pending state and then a calm confirmation that repeats what was booked.',
    commonlyUsed: ['Meeting and demo booking pages', 'Doctor, salon and service appointments', 'Delivery and pickup windows', 'Support call-back scheduling'],
  },
  technical: {
    animationProperties: ['transform: translateX() of the day indicator', 'opacity and transform of the slot list when the day changes', 'opacity and transform of the confirmation'],
    implementationTechniques: [
      'Slots generated from opening hours and the appointment length; a slot is free when no busy interval overlaps it',
      'Native radio buttons with a shared name (or role="radiogroup" with role="radio") for the days and for the slots: one tab stop, arrow keys move and check',
      'Taken slots rendered as disabled radios with “unavailable” in their accessible name, struck through and dashed, so the state does not rely on colour',
      'Grouping by part of the day with a heading per group (role="group" with aria-labelledby)',
      'Keeping the chosen time when the day changes only if that slot is free on the new day',
      'Times formatted with Intl.DateTimeFormat (hour12 from the setting) and the time zone named in the summary',
      'A polite live region for changes that are otherwise silent: the new day’s availability, a cleared choice, the confirmation',
    ],
    suggestedTiming: 'Slide the day indicator in about 250–300 ms and fade the new day’s slots in about 200–260 ms; selection feedback on a slot is immediate.',
    suggestedEasing: 'ease-out, for example cubic-bezier(0.22, 1, 0.36, 1); no easing on the slot selection itself.',
    performance: [
      'A day has a few dozen slots at most; generating them on every render is cheap, but memoise per day and length when availability comes from a large calendar.',
      'Load availability for the visible days in one request and keep it per day, so switching days needs no network round trip.',
      'Re-check the slot on the server when confirming: availability can change between loading and booking.',
    ],
    accessibility: [
      'Use radio semantics for the days and for the slots: one tab stop per group, arrow keys move and check, Space checks the focused radio. Native radio buttons with a shared name provide this without script.',
      'Mark taken slots as disabled and say so in the accessible name (“14:00, unavailable”); do not convey the state by colour alone.',
      'Label the slot group with the day it belongs to (“Times on Monday, 21 December”) and each part of the day with a heading.',
      'Announce in a polite live region what is not otherwise perceivable: how many times the new day has, that a chosen time was cleared, and the confirmed booking.',
      'Reference the summary from the Confirm button with aria-describedby so the full booking is read before it is confirmed; move focus to the confirmation heading afterwards.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Booking a fixed-length appointment in the next days or weeks',
      'Availability is limited and known in advance (calendars, staff schedules, delivery capacity)',
      'Choosing among a few dozen discrete times rather than any time of the day',
    ],
    whenNotToUse: [
      'Any time of the day is valid, as for a reminder or a log entry: use a time field',
      'The date may lie months away: start with a full calendar (a date picker) and show the slots of the chosen day',
      'The length is variable and chosen by the person: offer a start and an end instead of fixed slots',
    ],
    recommendedBehavior: [
      'Show the number of free slots under each day so empty days are visible before they are opened',
      'Keep taken slots visible but unavailable when their position helps orientation; hide them when the list gets long',
      'Say when a day is fully booked and offer the next free day instead of showing an empty area',
      'Keep the chosen time when the day changes only if it is free there, and announce when it is cleared',
      'State the time zone in words and show start and end time in the summary before confirming',
      'Hide slots that have already passed today, and respect a minimum notice period',
    ],
    commonMistakes: [
      'Letting people type any time and reporting only after submitting that it is taken',
      'Showing an empty area for a fully booked day, which reads like a loading error',
      'Making every slot a tab stop, so a keyboard user has to tab through dozens of buttons',
      'Silently moving the choice to another time when the day changes',
      'Omitting the time zone, or showing times in the business’s zone without saying so',
      'Showing taken slots only in a lighter colour',
    ],
    mobile: [
      'Let the day row scroll horizontally or page by week; keep the slots in two or three columns with targets of at least 44 px height.',
      'Keep the summary and Confirm in a bar at the bottom, within thumb reach.',
    ],
    reducedMotion:
      'The day indicator jumps to the chosen day without sliding, the slots of a new day appear with a short fade instead of sliding in, and the confirmation fades in without moving. The pending state shows text without a spinning icon. Every change is also visible as text (the summary, the free counts, the confirmation).',
  },
  useCases: [
    { context: 'SaaS sales', example: 'Booking a product demo with an account executive from a link in an email.' },
    { context: 'Healthcare', example: 'Choosing a consultation time at a practice that shows only free times.' },
    { context: 'Retail', example: 'Picking a pickup window for an online order on the next working days.' },
  ],
  references: [
    { title: 'Radio Group Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/radio/', source: 'WAI-ARIA APG' },
    { title: '<input type="radio">', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/radio', source: 'MDN' },
    { title: 'Intl.DateTimeFormat() constructor', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat', source: 'MDN' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'Understanding Success Criterion 1.4.1: Use of Color', url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html', source: 'W3C' },
    { title: '<input type="time">', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/time', source: 'MDN' },
  ],
}

function implementation(config: TimeSlotPickerConfig): ImplementationExample[] {
  const length = Number(config.slotLength) || 30
  const hour12 = config.clock === '12h'
  const { groupByPart, showTaken, columns } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A booking component built on native radio buttons: the browser provides the single tab stop, the arrow keys and the skipping of disabled (taken) slots. Slots are generated from opening hours and busy intervals; past slots of today are left out using the real clock.',
      code: `import { useEffect, useId, useMemo, useRef, useState } from 'react'

/** Minutes after midnight in TIME_ZONE, e.g. [600, 660] for 10:00–11:00. */
type Interval = readonly [start: number, end: number]
export type Day = { date: string /* YYYY-MM-DD in TIME_ZONE */; busy: Interval[] }
type Slot = { start: number; end: number; free: boolean }
export type Booking = { date: string; start: number; end: number }

const SLOT_MINUTES = ${length}
const HOUR12 = ${hour12}
const GROUP_BY_PART = ${groupByPart}
const SHOW_TAKEN = ${showTaken}
const COLUMNS = ${columns}
const TIME_ZONE = 'Europe/Berlin' // the zone of the opening hours and the busy intervals
const OPENING: Interval[] = [[9 * 60, 12 * 60], [13 * 60, 19 * 60]]
const PARTS = [
  { id: 'morning', label: 'Morning', until: 12 * 60 },
  { id: 'afternoon', label: 'Afternoon', until: 17 * 60 },
  { id: 'evening', label: 'Evening', until: 24 * 60 },
]

/** Back-to-back slots inside the opening hours; free when no busy interval overlaps. Slots before \`earliest\` are left out. */
export function buildSlots(busy: Interval[], earliest = 0): Slot[] {
  const slots: Slot[] = []
  for (const [from, to] of OPENING) {
    for (let start = from; start + SLOT_MINUTES <= to; start += SLOT_MINUTES) {
      const end = start + SLOT_MINUTES
      if (start < earliest) continue
      slots.push({ start, end, free: !busy.some(([a, b]) => a < end && b > start) })
    }
  }
  return slots
}

/** Today's date and the current minute in TIME_ZONE, from the real clock. */
function nowIn(timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date())
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '0'
  return { date: \`\${part('year')}-\${part('month')}-\${part('day')}\`, minute: Number(part('hour')) * 60 + Number(part('minute')) }
}

// Wall-clock times and calendar dates are formatted in UTC so that no conversion happens.
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', hour12: HOUR12, timeZone: 'UTC' })
const wall = (minute: number) => new Date(Date.UTC(1970, 0, 1, 0, minute))
const clock = (minute: number) => timeFormat.format(wall(minute))
const clockRange = (start: number, end: number) => timeFormat.formatRange(wall(start), wall(end))
const calendarDate = (date: string) => new Date(\`\${date}T00:00:00Z\`)
const dayFormat = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
const weekdayFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' })
const zoneName =
  new Intl.DateTimeFormat(undefined, { timeZone: TIME_ZONE, timeZoneName: 'long' }).formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value ?? TIME_ZONE

export function TimeSlotPicker({ days, onConfirm }: { days: Day[]; onConfirm: (booking: Booking) => Promise<void> }) {
  const id = useId()
  const now = nowIn(TIME_ZONE)
  const slotsByDay = useMemo(
    () => new Map(days.map((day) => [day.date, buildSlots(day.busy, day.date === now.date ? now.minute : 0)])),
    [days, now.date, now.minute],
  )
  const freeOf = (date: string) => (slotsByDay.get(date) ?? []).filter((slot) => slot.free)

  const [date, setDate] = useState(days[0]?.date ?? '')
  const [time, setTime] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [booking, setBooking] = useState<Booking | null>(null)
  const [message, setMessage] = useState('')
  const doneRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => doneRef.current?.focus(), [booking])

  const slots = slotsByDay.get(date) ?? []
  const free = slots.filter((slot) => slot.free)
  const selected = free.find((slot) => slot.start === time) ?? null
  const shown = SHOW_TAKEN ? slots : free
  const nextFreeDay = days.find((day) => day.date > date && freeOf(day.date).length > 0)

  function chooseDay(next: string) {
    const keep = time !== null && freeOf(next).some((slot) => slot.start === time)
    const count = freeOf(next).length
    const sentences = [count ? \`\${dayFormat.format(calendarDate(next))}: \${count} free times.\` : \`\${dayFormat.format(calendarDate(next))} is fully booked.\`]
    if (time !== null) sentences.push(keep ? \`\${clock(time)} is still selected.\` : \`\${clock(time)} is not free on this day, so it was cleared.\`)
    setDate(next)
    if (!keep) setTime(null)
    setMessage(sentences.join(' '))
  }

  async function confirm() {
    if (!selected) return
    const request = { date, start: selected.start, end: selected.end }
    setSaving(true)
    try {
      await onConfirm(request) // the server checks the slot again
      setBooking(request)
      setMessage(\`Booking confirmed: \${dayFormat.format(calendarDate(date))}, \${clockRange(request.start, request.end)}, \${zoneName}.\`)
    } catch {
      setTime(null)
      setMessage('That time was just taken. Please choose another one.')
    } finally {
      setSaving(false)
    }
  }

  const grid = (list: Slot[]) => (
    <div className="slot-grid" style={{ gridTemplateColumns: \`repeat(\${COLUMNS}, minmax(0, 1fr))\` }}>
      {list.map((slot) => (
        <label key={slot.start} className="slot">
          <input type="radio" name={\`\${id}-slot\`} value={slot.start} disabled={!slot.free} checked={slot.start === selected?.start} onChange={() => setTime(slot.start)} />
          <time dateTime={\`\${date}T\${String(Math.floor(slot.start / 60)).padStart(2, '0')}:\${String(slot.start % 60).padStart(2, '0')}\`}>{clock(slot.start)}</time>
          {slot.free ? null : <span className="visually-hidden">, unavailable</span>}
        </label>
      ))}
    </div>
  )

  if (booking) {
    return (
      <section className="slot-picker booked" aria-labelledby={\`\${id}-done\`}>
        <h3 id={\`\${id}-done\`} ref={doneRef} tabIndex={-1}>Booking confirmed</h3>
        <p>{dayFormat.format(calendarDate(booking.date))} · {clockRange(booking.start, booking.end)}</p>
        <p>{zoneName}</p>
        <p role="status" aria-live="polite" className="visually-hidden">{message}</p>
      </section>
    )
  }

  return (
    <div className="slot-picker">
      <fieldset className="days">
        <legend>Select a day</legend>
        {days.map((day) => {
          const count = freeOf(day.date).length
          return (
            <label key={day.date} className="day">
              <input type="radio" name={\`\${id}-day\`} value={day.date} checked={day.date === date} onChange={() => chooseDay(day.date)} />
              <span>{weekdayFormat.format(calendarDate(day.date))}</span>
              <strong>{Number(day.date.slice(8))}</strong>
              <span>{count ? \`\${count} free\` : 'Full'}</span>
            </label>
          )
        })}
      </fieldset>

      {free.length === 0 ? (
        <div className="day-full">
          <p>{dayFormat.format(calendarDate(date))} is fully booked.</p>
          {nextFreeDay ? <button type="button" onClick={() => chooseDay(nextFreeDay.date)}>Next free day</button> : null}
        </div>
      ) : (
        <fieldset className="slots">
          <legend>Times on {dayFormat.format(calendarDate(date))}</legend>
          {GROUP_BY_PART
            ? PARTS.map((part, index) => {
                const from = index === 0 ? 0 : PARTS[index - 1].until
                const list = shown.filter((slot) => slot.start >= from && slot.start < part.until)
                if (!list.length) return null
                return (
                  <div key={part.id} role="group" aria-labelledby={\`\${id}-\${part.id}\`}>
                    <h4 id={\`\${id}-\${part.id}\`}>{part.label}</h4>
                    {grid(list)}
                  </div>
                )
              })
            : grid(shown)}
        </fieldset>
      )}

      <div className="summary">
        <p id={\`\${id}-summary\`}>
          {selected ? (
            <>
              <strong>{dayFormat.format(calendarDate(date))} · {clockRange(selected.start, selected.end)}</strong>
              <br />
              {zoneName}
            </>
          ) : (
            'Choose a time'
          )}
        </p>
        <button type="button" disabled={!selected || saving} aria-describedby={\`\${id}-summary\`} onClick={confirm}>
          {saving ? 'Booking…' : 'Confirm'}
        </button>
      </div>
      <p role="status" aria-live="polite" className="visually-hidden">{message}</p>
    </div>
  )
}`,
      notes: [
        'Native radio buttons that share a name form one group across the part-of-day containers: Tab enters at the checked radio, the arrow keys move and check, and disabled radios are skipped.',
        'Let the server return busy intervals (or ready-made slots) for the visible days in one request, and check the slot again when booking: it can be taken in the meantime.',
        `Show the times in the zone the person is in when it differs from the business’s zone, and always name the zone in the summary.${showTaken ? '' : ' Taken slots are left out here; keep the free count under each day so a nearly full day is still recognisable.'}`,
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Styles for the component: the radio inputs cover their labels invisibly, so they stay clickable and focusable, and the labels are styled by the state of their input.',
      code: `.slot-picker { display: grid; gap: 16px; }
.days, .slots { margin: 0; padding: 0; border: 0; }
.days { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
.slots { display: grid; gap: 16px; }
.slot-grid { display: grid; gap: 6px; } /* columns: repeat(${columns}, minmax(0, 1fr)) */

.day, .slot {
  position: relative;
  display: grid;
  place-items: center;
  border: 1px solid var(--border, #e5e5e5);
  border-radius: 10px;
  cursor: pointer;
}
.day { gap: 4px; padding: 10px 4px; }
.slot { height: 36px; font-variant-numeric: tabular-nums; }

/* The real input sits on top of its label, invisible: clicks, focus and arrow keys reach it. */
.day input, .slot input { position: absolute; inset: 0; margin: 0; opacity: 0; cursor: inherit; }

.day:has(input:checked), .slot:has(input:checked) {
  background: var(--primary, #171717);
  border-color: var(--primary, #171717);
  color: var(--primary-foreground, #fff);
}
.day:has(input:focus-visible), .slot:has(input:focus-visible) { outline: 2px solid var(--focus, #2a78d6); outline-offset: 2px; }

/* Taken: dashed and struck through, not only lighter. */
.slot:has(input:disabled) { border-style: dashed; color: var(--muted-foreground, #737373); text-decoration: line-through; cursor: not-allowed; }

.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (prefers-reduced-motion: no-preference) {
  .day, .slot { transition: background-color 150ms, border-color 150ms, color 150ms; }
}`,
    },
  ]
}

function prompt(config: TimeSlotPickerConfig): string {
  const length = Number(config.slotLength) || 30
  const clockText = config.clock === '12h' ? '12-hour clock (2:00 PM)' : '24-hour clock (14:00)'
  return `Build a time slot picker for booking a ${length}-minute appointment in React and TypeScript.

Layout: a short row of the next five working days, each showing the weekday, the day of the month and the number of free slots ("8 free", or "Full"). Below it, the time slots of the chosen day in ${config.columns} columns${config.groupByPart ? ', grouped under the headings Morning, Afternoon and Evening' : ' as one list without headings'}. At the bottom a summary and a Confirm button.

Slots: generate them from the opening hours (9:00–12:00 and 13:00–19:00) in steps of ${length} minutes; a slot is free when no busy interval overlaps it. Show times on the ${clockText} with Intl.DateTimeFormat. ${config.showTaken ? 'Taken slots stay visible but unavailable: disabled, dashed and struck through, with "unavailable" in their accessible name.' : 'Taken slots are hidden; only free times are listed.'} Leave out slots of today that have already passed.

Behaviour: choosing a free slot fills the summary with the day, the start and end time and the time zone in words ("Monday, 21 December · 10:00 – 10:30, Central European Time") and enables Confirm. Changing the day keeps the chosen time only if the same slot is free on the new day; otherwise clear it and say so. A fully booked day shows a message and a "Next free day" button instead of an empty area. Confirm shows a short pending state, then a calm confirmation that repeats the booking and receives focus; if the server reports the slot as taken, return to the picker with a clear message.

Keyboard and accessibility: the days and the slots are each one radio group (native radio buttons with a shared name, or role="radiogroup" with role="radio"): one tab stop, arrow keys move and check, taken slots are skipped. Label the slot group with the day ("Times on Monday, 21 December"). Announce in a polite live region the new day's free count, a cleared choice and the confirmation. Confirm references the summary with aria-describedby. Visible focus rings on every control; never convey availability by colour alone.

Motion: slide the selected-day indicator in about 300 ms and fade the new day's slots in over about 250 ms with ease-out; with prefers-reduced-motion, change both instantly or with a short fade and drop the spinner.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<TimeSlotPickerConfig>)
