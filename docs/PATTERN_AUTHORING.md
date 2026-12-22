# Pattern Authoring Guide

Every entry in UI Live Dictionary is a self-contained folder in `src/patterns/<slug>/`. The registry
discovers it automatically (`import.meta.glob` in `src/registry/patterns.ts`) — no other file changes.

Reference implementation: `src/patterns/magnetic-button/` (read all three files before writing a new pattern).
Scaffold a new pattern: `npm run pattern:create -- "Elastic Dropdown"`.

```
src/patterns/<slug>/
├── index.ts      metadata, taxonomy, configuration schema, defaults, presets (eagerly loaded — keep it light)
├── demo.tsx      default export: demo component · `script` (automatic demonstration) · optional `steps` · `t`
├── docs.ts       named exports: documentation · implementation(config) · prompt(config) · optional css(config)
├── index.de.ts   German metadata
├── demo.de.ts    German texts of the demonstration
└── docs.de.ts    German documentation, example explanations and AI prompt
```

`demo.tsx` and `docs.ts` are lazy chunks. Never import them from `index.ts` except through
`demo: () => import('./demo')` / `docs: () => import('./docs')`.

English is written first and is the source; the three German files translate it and are required (the tests
fail without them). Section 4 and [I18N.md](I18N.md) describe them.

---

## 1. `index.ts`

```ts
import { definePattern } from '@/registry/types'

export type MyConfig = { duration: number; easing: string; showLabels: boolean }   // a `type`, not an `interface`
export const defaults: MyConfig = { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', showLabels: true }

export default definePattern<MyConfig>({ ... })
```

Field rules (see `src/registry/types.ts` for the full type):

| Field | Rule |
|---|---|
| `id` = `slug` | kebab-case, stable forever (it is the URL `/patterns/<slug>`). |
| `number` | Position in the collection: 1–38 for the original set; later patterns continue the sequence without gaps (the registry test checks 1…N). |
| `name` | Most widely recognised technical name. Never invent "official" terminology. |
| `nameStatus` | `established` (spec/platform term), `common` (industry term), `descriptive` (no accepted name exists), `scientific` (HCI law/model). |
| `originalName` | Only for the 38 entries of the original source list: the exact supplied name, including typos (e.g. `Delete collapase`). It is searchable. Patterns added later have no source name and omit the field. |
| `aliases` | Other names people really use. Include the corrected spelling of the original. Each alias must find this pattern among the top six search results (`src/features/search/search.test.ts`), so avoid generic one-word aliases that other patterns share. |
| `shortDescription` | One sentence, ≤ 110 characters. Shown on cards. |
| `description` | 2–3 sentences, precise. |
| `categories` | 1–4 ids from `src/registry/categories.ts` (19 categories in five sidebar groups). |
| `tags`, `searchKeywords` | Tags = single concepts. Keywords = natural-language phrases people type ("button follows mouse"). |
| `classification` | Only values that genuinely apply. `performanceNote` explains *why*. |
| `interactionLabel` | Short card label, e.g. `Pointer Interaction`, `Gesture`, `Scroll Interaction`, `State Transition`, `Data Update`, `Interactive Experiment`, `Keyboard Interaction`, `Component`, `Feedback`. |
| `difficulty` | Realistic implementation complexity. |
| `techniques`, `cssProperties`, `jsApis` | Real names (`clip-path`, `IntersectionObserver`, `Element.animate()`). Power search. |
| `parameters` | Only parameters that genuinely change the demo. Provide `description` (one sentence) and `urlKey` (short). |
| `presets` | 3–5 meaningful presets (Subtle, Balanced, Expressive, Snappy, Smooth, Bouncy…). One should equal the defaults. |
| `supports` | Be truthful: `manual` (real interaction possible), `comparison` (a `baseline` variant exists), `stepThrough` (`steps` exported), `seek` (timeline registered via `useDemoTimeline`), `responsivePreview` (demo reflows by width), `reducedMotionAlternative` (demo renders an alternative when `useReducedMotionAlternative()` is true). `playback` is always `true`. |
| `comparison` | Required when `supports.comparison`. Labels for left (baseline) and right (enhanced). |
| `instruction` | Manual-mode hint, imperative: "Press and hold the button for two seconds." |
| `relatedPatterns` | 3–5 `{ slug, reason }`. Slugs must exist (see the inventory in `PATTERN_CHECKLIST.md`). |
| `addedAt`, `updatedAt` | ISO date. |

Parameter types: `number` (min/max/step/unit), `select`/`segmented` (options), `boolean`, `color` (`#rrggbb`), `easing` (CSS easing string — offer values from `CSS_EASING_OPTIONS` in `@/engine`).

---

## 2. `demo.tsx`

```tsx
export default function MyDemo({ config, mode, variant, step, size }: DemoProps<MyConfig>) { … }
export const script: ScriptFactory<MyConfig> = (b, { config, variant, size }) => [ … ]
export const steps: StepDefinition[] = [ … ]   // only when supports.stepThrough
```

### Props
- `config` — current, validated configuration. Changes must update the live demo immediately.
- `mode` — `'automatic' | 'manual' | 'step' | 'thumbnail'`.
- `variant` — `'enhanced'` (the pattern) or `'baseline'` (the "without / abrupt / poor" version for comparison).
- `step` — Step Through index (render that stage when `mode === 'step'`).
- `size` — `'card'` (library card preview, ~320×190 px, non-interactive) or `'stage'` (inspector canvas, 816 px wide in a window of 1440 px and **up to 1132 px** in a large one, 420–560 px high; in Compare two stages sit side by side down to **480 × 400 px** each). Every stage layout must work from 480 × 400 px up to 1132 × 560 px (the largest stage outside of full screen, which makes it larger still: 1696 × 999 px on a screen of 1728 × 1117), at every size in between and not only at the two ends — no clipped controls, no overlapping content, no area that scrolls sideways: a comparison in a window of 1440 × 900 gives each stage 562 × 468 px, one stage there is 816 × 504, and a threshold written for one end can cut a note off in between (`tests/e2e/layout.spec.ts` draws every demonstration at 20 sizes in both languages and fails on what is cut off or covered; German texts are the longer ones). At 1132 px a script that drags by a fixed distance needs a layout with a largest width (`max-w-…`), or the drag changes nothing in a large window. Use `@container` queries on the `demo` container (width and height) to drop secondary text or compact the layout, and drop a note that says a result is simulated or illustrative last: it stays wherever there is room for it. Those two sizes are guaranteed: a stage smaller than 480 × 400 px (a phone, Quick Look in a short window) shows the 480 × 400 layout scaled down as a whole, and a card smaller than 300 × 187 px (compact density, a list row) does the same with the card layout, so a demo never has to cope with less (`STAGE_LAYOUT` and `CARD_LAYOUT` in `DemoStage.tsx`). The responsive preview is the exception: there the demo is laid out at the chosen viewport size and has to respond to it. A scaled stage is also why a demo never writes a distance measured on screen (`getBoundingClientRect()`, `clientX`/`clientY`) straight into a style or compares it with a pixel constant: take boxes from `layoutBox(element, root)` and pointer positions from `layoutPoint(event, root)` (both in layout pixels, from `@/engine`), and divide a distance between two pointer positions by `screenScale(root)`. Ratios of two screen measurements need no conversion. Check a demo that measures anything at zoom 50 % and 150 % (canvas toolbar). Card previews must be legible and informative **while idle**. Hide secondary chrome in card size.

The component fills its container (`className="relative flex size-full …"`). The container is a CSS
size container named `demo`, so `@container` queries work for responsive demos.

### Realistic content
Show the technique inside an authentic UI context (a real button, a settings row, a file list, a toast…),
with realistic English sample data — never Lorem Ipsum, never bare coloured rectangles.
Example data: `Design System.fig`, `Monthly Report.pdf`, `Product Roadmap.md`, `Project Assets`;
notifications `Changes saved successfully`, `Your export is ready`, `Update available`, `Connection restored`;
metrics `Monthly Usage`, `Active Sessions`, `API Requests`, `Storage Used`, `Remaining Balance`;
navigation `Overview`, `Activity`, `Analytics`, `Settings`.

Every text the demo shows goes through its translator: `export const t = demoText({ de })` at the top of
`demo.tsx`, then `t('Send update')`, `t('{done} of {total} done', { done, total })`, `t.n(…)`, `t.rich(…)`.
The English text is the key of the German catalogue in `demo.de.ts` (section 4).

**Dates and times.** A demo never reads the real clock (`new Date()`, `Date.now()`): it would look different
every day and could not be tested. Use `src/lib/calendar.ts`: whole days as numbers (`dayIndex`, `dayParts`,
`addMonths`, `startOfWeek`, `monthWeeks`, `isoWeek`, `isoDate`, …) and `DEMO_TODAY`, which is Friday,
18 December 2026 in every date demo. Month and weekday names are texts like any other: English literals in
the demo, translated where they are shown, inside one sentence per date format ([I18N.md](I18N.md#dates-in-demonstrations)).

### Styling
- Tailwind classes with the semantic tokens: `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`,
  `bg-muted`, `bg-accent-blue`, `text-success-text`, `ring-card`, `shadow-md`, `rounded-xl`… The canvas can be forced
  light/dark, so **use tokens, not hard-coded greys**. Avoid `dark:` variants unless a token cannot express it.
- Demonstrations may be more expressive than the shell (colour, larger motion) — but stay tasteful: no neon, no
  heavy gradients, no flashing.
- Lucide icons (`lucide-react`) only.

### Interaction rules (critical — automatic demos use the real event handlers)
The simulated pointer dispatches **real** `pointerover/enter/move/down/up/out/leave`, `mouse*`, `click`,
`wheel`, `keydown/keyup` and `input` events into the demo. Therefore:
1. **Never rely on CSS `:hover`/`:active`** for the demonstrated behaviour. Track hover/press in state via
   `onPointerEnter/Leave/Down/Up` (or `data-*` attributes). `:focus-visible` is fine.
2. Use **Pointer Events** (`onPointerDown/Move/Up`), not touch/mouse-only events.
3. For drags use `capturePointer(event)` / `releasePointer(event)` from `@/engine` instead of
   `setPointerCapture` (the simulated pointer cannot be captured natively).
   - *Capture late.* A click goes to the element that holds the capture. Where the dragged area contains something to
     press (days in a strip, the handle of a sheet, a close button), capture only once the pointer has moved past the
     threshold of a drag (4 px), or leave presses on those controls alone. Captured with the press, the area takes the
     click away from its own buttons, for a mouse and for the script alike.
   - *Not captured, not told.* Until then a release outside the area reaches nobody. A move with `event.buttons === 0`
     means that the press is over: end the drag.
   - *The left button only*: `if (event.pointerType === 'mouse' && event.button !== 0) return`. The other button opens a
     menu of the system that keeps the release to itself, and what was picked up would stick to the pointer.
   - *The click after a drag* is not a press on what lies under the pointer: ignore the one that follows a drag, and
     only that one. A flag that waits for it may wait for ever (a touch sends none) and swallow the next real click.
4. For drop targets / hit testing during drags, use `document.elementFromPoint` or geometry — not
   `pointerenter` on the target (captured pointers do not fire it).
5. Keyboard handling: `onKeyDown` on focusable elements *inside* the demo. Never listen on `window`/`document`.
6. Scrolling demos scroll **their own container** (`overflow-y: auto`), never the page. Give the scroll
   container `data-demo="scroller"` (or similar) so the script can target it.
7. No portals, no `position: fixed` (it escapes the canvas), no global CSS, no `document.body` changes,
   no changes to the application theme. A theme demo toggles `.dark`/`.light` on its **own** element.
   An element whose children stand at different depths (`transform-style: preserve-3d`, `translateZ`) has no
   `overflow: hidden`, no `opacity` below 1 and no `filter`: each of them flattens it without a word, and the depth
   does nothing.
8. Add `data-demo="…"` attributes to elements the script or Step Through needs to target.
9. `data-sim-ignore` hides an element and its subtree from the simulated pointer's hit test (the overlay and the
   stage shield use it). Only put it on decoration the pointer should pass through — never on controls a script
   clicks: the click would land on whatever lies behind.
10. The clipboard is the person's. A demo whose "Copy" really copies writes to the clipboard for a person's press
    only: `if (event.isTrusted) void navigator.clipboard?.writeText(…)`. A press of the script shows everything
    else the copy does (the confirmation, the announcement). Without the check, a demonstration that plays would
    replace what the person copied somewhere else: a browser lets the page in front write to the clipboard
    unasked, and the desktop application always does. A demo never reads the clipboard
    (`src/registry/focus-conventions.test.ts` checks both).

### Accessibility checklist
Every demo is audited with axe in both themes and both variants (`tests/e2e/a11y.spec.ts`). The rules
that matter most in demo code:
1. **Label in name.** A control's accessible name must contain its visible text. Do not replace a visible
   label with a different `aria-label`; add extra context as `sr-only` text or via `aria-describedby`.
   Use `aria-label` only for controls without visible text (icon buttons, image-only thumbnails).
2. **Unique ids.** A demo can be mounted several times at once (card preview, Quick Look, Compare), so
   build every `id`, `aria-controls`, `aria-labelledby` and `aria-activedescendant` from `useId()`.
3. **Visible focus.** Every focusable element needs a `:focus-visible` indicator. An inline `boxShadow`
   overrides Tailwind's `ring-*`, so elements with animated shadows use `outline-*` utilities. If a demo
   shows focus rings only in a "keyboard mode", a real Tab into the demo must switch that mode on too.
   With `outline-none` on the element, `focus-visible:outline-2` alone draws nothing: write
   `focus-visible:outline-solid` next to it (`src/styles/focus-outline.test.ts` checks it). `tests/e2e/hands.spec.ts`
   walks through the demo with a real Tab key and compares each stop with and without the focus. A control that is
   not visible (it appears at the end, its panel is collapsed) is `inert`, or Tab stops at nothing.
4. **Target size.** Interactive targets are at least 24 × 24 px and are not covered by other elements.
5. **Contrast.** Text ≥ 4.5 : 1 (from 24 px, or from 18.66 px in bold, ≥ 3 : 1), in both themes and in every state
   the demonstration goes through.
   - A colour as text uses its text tone: `text-accent-blue-text`, `text-success-text`, `text-warning-text`,
     `text-error-text`. The plain tones (`accent-blue`, `success`, …) are for fills, borders and icons.
   - White text on the accent stands on `bg-accent-blue-solid`. Text on a surface filled with a status colour is
     `text-success-foreground`, `text-warning-foreground` or `text-error-foreground`: it is dark where the fill is
     light. Initials on a tint of a chart colour are `text-foreground`.
   - An element that holds text is not dimmed with `opacity`, which dims the text as well: let the fill, the border
     or the icon lose its colour instead.
   - Text on a picture or a gradient stands on a scrim that is dark enough at the height of the text.
   - A colour class names a colour of the theme (`@theme inline` in `src/index.css`). Tailwind writes no rule for any
     other name and says nothing (`src/styles/colour-classes.test.ts` does). A token without such a name is written
     out: `bg-[var(--highlight)]`.
   - A row that is highlighted or selected needs more than the faintest text tone: `text-tertiary` on `bg-chip-on`
     does not reach 4.5 : 1 in the light theme, `text-muted-foreground` does.
6. **State.** Toggles use `aria-pressed`/`aria-checked`; menus, tabs, listboxes follow the WAI-ARIA APG
   keyboard patterns; asynchronous results are announced through a polite live region inside the demo.

### Time — always through the engine
| Need | Use |
|---|---|
| timeout / interval | `const timers = useDemoTimers(); timers.after(ms, fn); timers.every(ms, fn)` |
| per-frame loop | `useDemoFrame((dt, time) => …, active)` — inactive = no loop |
| tween a number | `const tween = useTween(); await tween({ from, to, duration, easing, onUpdate }).promise` |
| spring values | `useSprings({ x: 0 }, { stiffness, damping, mass }, (v) => el.style.transform = …)` |
| layout animation | `captureLayout(container)` → change DOM → `snapshot.play(container, { duration, easing })` (FLIP via WAAPI; corrects for the stage zoom) |
| screen → demo pixels | divide positions from `getBoundingClientRect()` by `screenScale(container)` before applying them inside the demo (the stage may be zoomed) |
| scrubbable timeline | `useDemoTimeline(durationMs, (progress) => render(progress))` + `supports.seek: true` |
| expose actions to the script | `useDemoApi({ next: () => …, setValue: (n: number) => … })` |
| reduced-motion alternative | `useReducedMotionAlternative()` |

**Never** call `setTimeout`, `setInterval` or `requestAnimationFrame` directly. CSS transitions/animations and
`element.animate()` are fine: write them at real 1× durations — the stage applies playback speed and pause to
every animation inside the demo automatically. Do **not** divide durations by speed yourself. Scroll-driven
animations (`animation-timeline: scroll()` / `view()`) are the exception: they follow a scroll position, so the
stage leaves them alone (a scripted scroll is already timed by the clock), and they count as idle at rest.

No continuous loops while idle: a demo at rest must not run a frame loop. This includes infinite CSS animations:
a demo that is idle, finished or shown as a card preview runs no infinite animation. Pulses and attention cues use
a finite iteration count, or run only while the state they signal is active.

### Reduced motion
`useReducedMotionAlternative()` is true when the user prefers reduced motion (or turns on the inspector's
reduced-motion preview). Render the same behaviour without non-essential motion: replace movement, scaling,
parallax, rotation and springs with instant changes or short opacity crossfades (≤ 150 ms); keep direct
manipulation that follows the pointer (a drag is user-driven) but drop momentum, overshoot and bounce; never let
motion be the only signal of a state change. The automatic script runs unchanged. Every pattern that involves
motion provides this alternative: set `supports.reducedMotionAlternative: true` and describe it in
`documentation.bestPractices.reducedMotion`.

### The automatic demonstration (`script`)
Built with the `ScriptBuilder` (`src/engine/script/builder.ts`). Every step has a nominal duration, so
progress and chapter markers are exact. Use realistic pacing (total 5–12 s in the stage, 3–5 s in cards).

```ts
export const script: ScriptFactory<MyConfig> = (b, { config, size }) => [
  b.mark('Approach'),                                   // chapter marker on the progress bar
  b.caption('A pointer approaches the card'),           // instructional caption (stage only)
  b.pointer('mouse', { at: [0.85, 0.85] }),             // show pointer ('touch' for touch gestures)
  b.moveTo('[data-demo="card"]', { duration: 800 }),
  b.moveTo({ selector: '[data-demo="card"]', anchor: [0.9, 0.2] }),
  b.orbit('[data-demo="card"]', { radius: 40, duration: 1800 }),
  ...b.click('[data-demo="save"]'),                     // composite steps return arrays → spread them
  ...b.rightClick('[data-demo="file-2"]'),               // secondary click: fires contextmenu, no click
  ...b.press('[data-demo="hold"]'), b.hold(1500), b.release(),
  ...b.dragFromTo('[data-demo="item-2"]', '[data-demo="slot-4"]', { duration: 900 }),
  ...b.swipe('[data-demo="row-1"]', { dx: -160 }),      // touch swipe
  b.scroll('[data-demo="scroller"]', { to: 'end', duration: 2000 }),
  b.wheel(240),                                         // wheel events at the pointer
  b.type('[data-demo="search"]', 'roadmap'),
  b.key('ArrowDown'), b.key('Enter'),
  b.tab(), b.tab({ shift: true }),                      // sequential focus navigation (see below)
  b.tab({ to: '[data-demo="skip"]' }),                  // Tab that lands on a known element
  b.call(({ api }) => (api.increment as () => void)()), // data-driven demos
  b.waitFor((root) => !!root.querySelector('[data-state="done"]'), { timeout: 2000 }),
  b.timeline({ duration: 1600 }),                       // plays a registered useDemoTimeline
  b.notice('The remaining items reposition smoothly', { target: '[data-demo="list"]', placement: 'top' }),
  b.wait(800),
  b.hidePointer(),
  b.caption(null),
]
```

Targets: selector string, `{ selector, anchor: [fx, fy], offset: [px, py], index }`, `{ at: [fx, fy] }` (fractions of
the demo), `{ point: { x, y } }` (px in the demo) or `(root) => Element | Point`. Pixel values written in a script
(`offset`, `point`, the distances of `dragBy` and `swipe`) are layout pixels, the unit of the demo's own styles and
constants; the engine converts them where the stage is shown scaled. A `Point` returned by a target function is
different: it is measured on screen from the top-left corner of the demo root, never from the window, so a function
that computes a point from `getBoundingClientRect()` subtracts the root's own rectangle
(`rect.left - root.getBoundingClientRect().left`) and converts nothing, or simply returns the element. The page may
scroll while a demonstration plays; positions in the demo do not change.

**Presses must land.** `click`, `tap`, `rightClick`, `press`, `dragFromTo` and `swipe` check that the element under
the pointer belongs to the element they name. If it is covered, missing, not rendered, hidden from the simulator or
has moved, the step marks the demo root with `data-script-miss` and warns in the development console
(`[demo script] The click on … reached … instead of its target.`); the end-to-end suite fails on it. When the
named element does not exist at all, the press is skipped (the pointer never travelled, so it would act on whatever
is under it). Positions are not checked, nor are offsets and anchors outside an element that exists. Target the
clickable element itself, not an icon inside it with `pointer-events: none`, and wait for enter animations before
clicking what they move. The same script runs for both Compare sides: if the baseline lacks a control, branch on
`variant` instead of pressing it, and wait for states (`b.waitFor`) rather than assuming a schedule when timing
depends on configuration or stage size.

**Keyboard focus (`b.tab`).** Synthetic key events have no default action, so a scripted Tab would not move
focus by itself. `b.tab()` shows the key cap, dispatches `keydown` Tab to the focused element (or the demo root)
and, unless a handler called `preventDefault()`, moves focus to the next tabbable element inside the demo in the
browser's order: positive `tabindex` first, then document order; disabled, `inert`, hidden and invisible elements
are skipped, and a radio group is one stop (its checked radio). `shift: true` goes backwards; `to` names the
element when the demo knows where focus must land. Focus never leaves the demo (the order wraps around).

**Showing focus in scripted demos.** A focus that a script moves is programmatic, and for somebody who uses the
pointer a browser shows such a focus (`:focus-visible`) only on what is typed into: a text field, a `textarea`,
a `select`, editable content. A button, a link, a checkbox, a slider or an element with `tabindex` that a script
focuses gets no ring from the browser, whatever had the focus before. Demos that teach keyboard behaviour
therefore draw their focus ring from state: track the input modality (keyboard after `keydown`, pointer after
`pointerdown`) and the focused element, and render the ring for the keyboard case. Real Tab presses must produce
the same ring. Scripted Enter and Space likewise have no default action: activate on `!event.isTrusted`
Enter/Space in the handler and leave trusted keys to the native click.

**Real and emulated focus.** A script takes the real keyboard focus only for somebody who used the pointer last.
In a card preview, in Quick Look, in the second stage of a comparison, for somebody who works with the keyboard
and in any stage while the person's focus is in use (it is in a field outside the demo, a menu, a select, a
popover or a dialog of the application is open, the window is in the background) the demo root is `inert` and
the focus of the demonstration is emulated. A demonstration must run and look the same with either, and the
engine does its part: inside such a demo `element.focus()` and `element.blur()` move the emulated focus with the
events and the order of a real one, the `focus:`, `focus-visible:` and `focus-within:` variants (and their
`group-`/`peer-` forms) style the element that has it, and while a script drives a demo a click of the person
elsewhere does not blur the demo's field. A stage can change between real and emulated focus in the middle of a
run without the demo hearing of it. What a demo has to do:

- Ask `focusWithin(container)` from `@/engine` for the focused element, never `document.activeElement`: that
  knows nothing of an emulated focus.
- Ask `showsFocus(element)` from `@/engine` whether a focus is shown, never
  `element.matches(':focus-visible')`.
- Do not tell a real focus event from an emulated one (`isTrusted`) to decide what to show: a run that looks one
  way in the inspector and another way in a card is a defect. Decide by what moved the focus instead (inline
  editing shows the focus that its own Enter returns to the value).
- Write focus styles with the Tailwind variants. A selector written by hand (`:focus` in a style block, an
  arbitrary variant such as `[&:focus]:`) answers the real focus only.
- Never move the focus when the demo mounts: a demo at rest is an ordinary part of the page, and the focus is the
  reader's. An effect that reacts to a change (moves the focus, announces something, plays a transition) must
  not rely on a "mounted" flag to skip its first run. React runs the effects of a mount twice in development,
  and the flag is set by then: compare with the value the effect saw last. The pattern contract mounts every
  demo in strict mode and fails when one has taken the focus, or shows other text than the same demo mounted
  without strict mode.

`src/registry/focus-conventions.test.ts` reads the source of every demo and fails on the first, second and
fourth point.

The text cursor and the highlight of selected text exist with the real focus only; a demo cannot rely on them
to show where the focus is.

"What to Notice" (`b.notice`) annotations: 2–4 per stage script, placed at the moment the effect is visible.
Captions describe *what happens*; notices explain *what to look at*. In `size === 'card'` keep the script short
and skip captions/notices. `placement` is a preference: the overlay moves a label that does not fit to another
side and keeps it inside the stage. A target that is hidden at the current stage size gets a general note instead,
so prefer targets that stay visible from 480 × 400 px up.

Captions and notices must be true for every configuration the script can run with, presets included: when a
parameter changes what happens (a control disappears, a popover no longer flips), branch on `config` and say
what actually happens instead of describing the default. Go through every switch, every option and the zero of every
number (no stagger, no blur, no delay): a sentence about something that is switched off is left out or replaced.

They must also be true for the side they stand on. The baseline of a comparison runs the same script with
`variant === 'baseline'`, and what is said there is said about the baseline: `b.caption(plain ? 'From the keyboard,
nothing happens' : 'The same menu works from the keyboard')`. The contract fails when a baseline has no sentence of its
own.

One notice stands at a time: the next takes the place of the one before it. Leave each at least 1.2 s before the next
one, or the end of the script (the contract measures it at the default configuration), and let it be read before what
it points at moves on.

### Step Through (`steps`)
For patterns composed of distinct stages. Each step: `{ title, description, highlight?: selector, property?: 'transform: scale(0.96)' }`.
When `mode === 'step'` render the state for `step` deterministically (the same code paths as live interaction —
e.g. set the same state machine value). Transitions between steps should animate naturally.

### Comparison (`variant === 'baseline'`)
Render the "without / abrupt / poor" version with the same content: e.g. content appears abruptly, the item vanishes
and the list jumps, no feedback after clicking, small distant targets. It must still be interactive and scripted —
the same `script` runs for both sides.

---

## 3. `docs.ts`

```ts
export const documentation: PatternDocumentation = { overview, technical, bestPractices, useCases, interpretationNote?, references }
export function implementation(config: MyConfig): ImplementationExample[] { … }
export function prompt(config: MyConfig): string { … }
export function css(config: MyConfig): string { … }   // only if CSS alone expresses the technique
```

- Clear language, understandable without animation expertise. No filler, no marketing tone.
- `implementation(config)` is **generated from the live configuration** — interpolate the values so the code
  always matches the preview. Offer only relevant technologies: CSS when CSS suffices; TypeScript/React when JS is
  required; a `Motion for React` variant only where it adds value; native APIs over libraries. List
  `dependencies` (e.g. `['motion']`). Code must be correct and complete enough to run: a name it uses is defined,
  imported or declared in it, and what the reader brings along is a parameter or a small stand-in. The examples are
  compiled for every setting (`src/registry/examples.test.ts`).
- `prompt(config)` — a professional, ready-to-paste prompt for AI coding assistants: correct technical name,
  visual behaviour, trigger, animation behaviour, timing, easing, the current parameter values, accessibility,
  performance, expected final behaviour. It must reflect the current configuration.
- `references` — only real, authoritative URLs you are certain exist (MDN, W3C/WHATWG specs, WCAG,
  WAI-ARIA APG, Apple HIG, Material Design, web.dev, motion.dev, React docs). **Never fabricate** citations,
  research results, statistics or browser-support data. When unsure, leave it out.
- `technical.compatibility` — only well-established facts (e.g. "View Transitions API: same-document
  transitions are supported in Chromium-based browsers, Safari 18+ and Firefox 144+; provide a fallback"). Look them
  up (MDN, caniuse) and write in a comment beside the sentence where and when: they change, and what nobody checks
  again is out of date within a year.
- `interpretationNote` — required when the original name is informal or ambiguous: explain the interpretation.

UX laws (Fitts, Hick–Hyman, Doherty): present the model responsibly — state limitations; a personal in-browser
experiment is illustrative, not a scientific measurement. Implementation examples are design guidelines and
illustrative code, not "a CSS property".

---

## 4. The German files

[I18N.md](I18N.md) has the details, the German style and the list of terms. In short:

- **`index.de.ts`** default-exports `definePatternTranslation({ … })`: the texts of `index.ts`, addressed by
  the same parameter keys, option values, preset ids and related slugs. Set `name` only when German has its
  own established term (Accordion → Akkordeon); otherwise the English name stays and a German description
  goes into `aliases`, where the search finds it. Never coin a German name.
- **`demo.de.ts`** default-exports the catalogue of the demonstration (`English text → German text`),
  including captions, notices, chapter marks and Step Through texts, and exports `keep` for what is shown
  identically in both languages (names, file names, code, computed values).
- **`docs.de.ts`** exports `documentation` (everything except `references`), `implementation(config)` (the
  explanation and notes of each example by id; the code is shared) and `prompt(config)`. Every list has the
  same number of entries in the same order as in `docs.ts`.

German texts in a card preview have to fit the same space as the English ones: prefer the short word, and
check the card in both languages.

---

## 5. Quality bar

- Typecheck: `npx tsc -p tsconfig.app.json --noEmit` must pass.
- Tests: `npm test` runs the pattern contract for every pattern (metadata, schema, presets, URL keys,
  documentation, config-driven code and prompt, scripts for every size and variant, and mounting in
  stage, card and baseline form: in strict mode, without taking the focus, and with the same text as
  without strict mode). Add behaviour tests to `<slug>.test.tsx` with `renderDemo()` from
  `@/tests/pattern-contract` (options: `size`, `variant`, `config`, `reducedMotion`).
- Languages: `I18N_PATTERNS=<slug> npx vitest run src/i18n/patterns.test.tsx` checks that the German files
  match the English ones and that the German demonstration shows no untranslated text;
  `npx vitest run src/features/search` checks that every name and other name finds the pattern in both languages.
- End-to-end: `npx playwright test tests/e2e/patterns.spec.ts tests/e2e/cards.spec.ts tests/e2e/a11y.spec.ts`
  plays the automatic demo to the end, exercises manual mode and the card preview, and runs axe on the demo.
  `npx playwright test tests/e2e/hands.spec.ts -g <slug>` presses its controls with a real mouse and walks through it
  with Tab. A demo with something to drag gets an entry in `DRAGS` there.
- Visual check: open `http://127.0.0.1:<port>/__harness/<slug>` (dev server: `npm run dev`) — renders the stage and
  card sizes with Play / Reset / Manual controls; verify automatic playback, manual interaction, baseline variant,
  step mode and light/dark canvases, in English and in German (the language switch is in the sidebar).
- The demo looks like a component from a premium production app, centred and well-proportioned in both sizes.
- Rapid Play/Reset/Replay never breaks it (reset remounts the component — keep all state inside it).
