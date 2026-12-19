# Pattern Authoring Guide

Every entry in UI Live Dictionary is a self-contained folder in `src/patterns/<slug>/`. The registry
discovers it automatically (`import.meta.glob` in `src/registry/patterns.ts`) — no other file changes.

Reference implementation: `src/patterns/magnetic-button/` (read all three files before writing a new pattern).
Scaffold a new pattern: `npm run pattern:create -- "Elastic Dropdown"`.

```
src/patterns/<slug>/
├── index.ts    metadata, taxonomy, configuration schema, defaults, presets (eagerly loaded — keep it light)
├── demo.tsx    default export: demo component · `script` (automatic demonstration) · optional `steps`
└── docs.ts     named exports: documentation · implementation(config) · prompt(config) · optional css(config)
```

`demo.tsx` and `docs.ts` are lazy chunks. Never import them from `index.ts` except through
`demo: () => import('./demo')` / `docs: () => import('./docs')`.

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
- `size` — `'card'` (library card preview, ~320×190 px, non-interactive) or `'stage'` (inspector canvas, ~600–1000 × 420–560 px; in Compare two stages sit side by side down to **480 × 400 px** each). Every stage layout must work from 480 × 400 px up — no clipped controls, no overlapping content; use `@container` queries on the `demo` container (width and height) to drop secondary text or compact the layout. Card previews must be legible and informative **while idle**. Hide secondary chrome in card size.

The component fills its container (`className="relative flex size-full …"`). The container is a CSS
size container named `demo`, so `@container` queries work for responsive demos.

### Realistic content
Show the technique inside an authentic UI context (a real button, a settings row, a file list, a toast…),
with realistic English sample data — never Lorem Ipsum, never bare coloured rectangles.
Example data: `Design System.fig`, `Monthly Report.pdf`, `Product Roadmap.md`, `Project Assets`;
notifications `Changes saved successfully`, `Your export is ready`, `Update available`, `Connection restored`;
metrics `Monthly Usage`, `Active Sessions`, `API Requests`, `Storage Used`, `Remaining Balance`;
navigation `Overview`, `Activity`, `Analytics`, `Settings`.

### Styling
- Tailwind classes with the semantic tokens: `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`,
  `bg-muted`, `bg-accent-blue`, `text-success`, `ring-card`, `shadow-md`, `rounded-xl`… The canvas can be forced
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
4. For drop targets / hit testing during drags, use `document.elementFromPoint` or geometry — not
   `pointerenter` on the target (captured pointers do not fire it).
5. Keyboard handling: `onKeyDown` on focusable elements *inside* the demo. Never listen on `window`/`document`.
6. Scrolling demos scroll **their own container** (`overflow-y: auto`), never the page. Give the scroll
   container `data-demo="scroller"` (or similar) so the script can target it.
7. No portals, no `position: fixed` (it escapes the canvas), no global CSS, no `document.body` changes,
   no changes to the application theme. A theme demo toggles `.dark`/`.light` on its **own** element.
8. Add `data-demo="…"` attributes to elements the script or Step Through needs to target.
9. `data-sim-ignore` hides an element and its subtree from the simulated pointer's hit test (the overlay and the
   stage shield use it). Only put it on decoration the pointer should pass through — never on controls a script
   clicks: the click would land on whatever lies behind.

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
   With `outline-none` on the element, write `focus-visible:outline-solid` explicitly next to
   `focus-visible:outline-2`.
4. **Target size.** Interactive targets are at least 24 × 24 px and are not covered by other elements.
5. **Contrast.** Body text ≥ 4.5 : 1. For blue text use `text-accent-blue-text`; `accent-blue` is for fills,
   borders and icons.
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
the demo), `{ point: { x, y } }` (px in the demo) or `(root) => Element | Point`.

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

**Showing focus in scripted demos.** Focus moved by a script is programmatic, so browsers may not match
`:focus-visible`. Demos that teach keyboard behaviour therefore draw their focus ring from state: track the input
modality (keyboard after `keydown`, pointer after `pointerdown`) and the focused element, and render the ring for
the keyboard case. Real Tab presses must produce the same ring. Scripted Enter and Space likewise have no default
action: activate on `!event.isTrusted` Enter/Space in the handler and leave trusted keys to the native click.

"What to Notice" (`b.notice`) annotations: 2–4 per stage script, placed at the moment the effect is visible.
Captions describe *what happens*; notices explain *what to look at*. In `size === 'card'` keep the script short
and skip captions/notices. `placement` is a preference: the overlay moves a label that does not fit to another
side and keeps it inside the stage. A target that is hidden at the current stage size gets a general note instead,
so prefer targets that stay visible from 480 × 400 px up.

Captions and notices must be true for every configuration the script can run with, presets included: when a
parameter changes what happens (a control disappears, a popover no longer flips), branch on `config` and say
what actually happens instead of describing the default.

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
  `dependencies` (e.g. `['motion']`). Code must be correct and complete enough to run.
- `prompt(config)` — a professional, ready-to-paste prompt for AI coding assistants: correct technical name,
  visual behaviour, trigger, animation behaviour, timing, easing, the current parameter values, accessibility,
  performance, expected final behaviour. It must reflect the current configuration.
- `references` — only real, authoritative URLs you are certain exist (MDN, W3C/WHATWG specs, WCAG,
  WAI-ARIA APG, Apple HIG, Material Design, web.dev, motion.dev, React docs). **Never fabricate** citations,
  research results, statistics or browser-support data. When unsure, leave it out.
- `technical.compatibility` — only well-established facts (e.g. "View Transitions API: same-document
  transitions are supported in Chromium-based browsers and Safari 18+; provide a fallback").
- `interpretationNote` — required when the original name is informal or ambiguous: explain the interpretation.

UX laws (Fitts, Hick–Hyman, Doherty): present the model responsibly — state limitations; a personal in-browser
experiment is illustrative, not a scientific measurement. Implementation examples are design guidelines and
illustrative code, not "a CSS property".

---

## 4. Quality bar

- Typecheck: `npx tsc -p tsconfig.app.json --noEmit` must pass.
- Tests: `npm test` runs the pattern contract for every pattern (metadata, schema, presets, URL keys,
  documentation, config-driven code and prompt, scripts for every size and variant, and mounting in
  stage, card and baseline form). Add behaviour tests to `<slug>.test.tsx` with `renderDemo()` from
  `@/tests/pattern-contract` (options: `size`, `variant`, `config`, `reducedMotion`).
- End-to-end: `npx playwright test tests/e2e/patterns.spec.ts tests/e2e/cards.spec.ts tests/e2e/a11y.spec.ts`
  plays the automatic demo to the end, exercises manual mode and the card preview, and runs axe on the demo.
- Visual check: open `http://127.0.0.1:<port>/__harness/<slug>` (dev server: `npm run dev`) — renders the stage and
  card sizes with Play / Reset / Manual controls; verify automatic playback, manual interaction, baseline variant,
  step mode and light/dark canvases.
- The demo looks like a component from a premium production app, centred and well-proportioned in both sizes.
- Rapid Play/Reset/Replay never breaks it (reset remounts the component — keep all state inside it).
