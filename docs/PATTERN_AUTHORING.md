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
| `number` | Position in the collection (1–38 for the initial set). |
| `name` | Most widely recognised technical name. Never invent "official" terminology. |
| `nameStatus` | `established` (spec/platform term), `common` (industry term), `descriptive` (no accepted name exists), `scientific` (HCI law/model). |
| `originalName` | The exact supplied source name, including typos (e.g. `Delete collapase`). It is searchable. |
| `aliases` | Other names people really use. Include the corrected spelling of the original. |
| `shortDescription` | One sentence, ≤ 110 characters. Shown on cards. |
| `description` | 2–3 sentences, precise. |
| `categories` | 1–4 ids from `src/registry/categories.ts`. |
| `tags`, `searchKeywords` | Tags = single concepts. Keywords = natural-language phrases people type ("button follows mouse"). |
| `classification` | Only values that genuinely apply. `performanceNote` explains *why*. |
| `interactionLabel` | Short card label, e.g. `Pointer Interaction`, `Gesture`, `Scroll Interaction`, `State Transition`, `Data Update`, `Interactive Experiment`. |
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
- `size` — `'card'` (library card preview, ~320×190 px, non-interactive) or `'stage'` (inspector canvas, ~600–1000 × 420–560 px). Card previews must be legible and informative **while idle**. Hide secondary chrome in card size.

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
| layout animation | `captureLayout(container)` → change DOM → `snapshot.play(container, { duration, easing })` (FLIP via WAAPI) |
| scrubbable timeline | `useDemoTimeline(durationMs, (progress) => render(progress))` + `supports.seek: true` |
| expose actions to the script | `useDemoApi({ next: () => …, setValue: (n: number) => … })` |
| reduced-motion alternative | `useReducedMotionAlternative()` |

**Never** call `setTimeout`, `setInterval` or `requestAnimationFrame` directly. CSS transitions/animations and
`element.animate()` are fine: write them at real 1× durations — the stage applies playback speed and pause to
every animation inside the demo automatically. Do **not** divide durations by speed yourself.

No continuous loops while idle: a demo at rest must not run a frame loop.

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
  ...b.press('[data-demo="hold"]'), b.hold(1500), b.release(),
  ...b.dragFromTo('[data-demo="item-2"]', '[data-demo="slot-4"]', { duration: 900 }),
  ...b.swipe('[data-demo="row-1"]', { dx: -160 }),      // touch swipe
  b.scroll('[data-demo="scroller"]', { to: 'end', duration: 2000 }),
  b.wheel(240),                                         // wheel events at the pointer
  b.type('[data-demo="search"]', 'roadmap'),
  b.key('ArrowDown'), b.key('Enter'),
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

"What to Notice" (`b.notice`) annotations: 2–4 per stage script, placed at the moment the effect is visible.
Captions describe *what happens*; notices explain *what to look at*. In `size === 'card'` keep the script short
and skip captions/notices.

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
  `@/tests/pattern-contract`.
- End-to-end: `npx playwright test tests/e2e/patterns.spec.ts tests/e2e/cards.spec.ts tests/e2e/a11y.spec.ts`
  plays the automatic demo to the end, exercises manual mode and the card preview, and runs axe on the demo.
- Visual check: open `http://127.0.0.1:<port>/__harness/<slug>` (dev server: `npm run dev`) — renders the stage and
  card sizes with Play / Reset / Manual controls; verify automatic playback, manual interaction, baseline variant,
  step mode and light/dark canvases.
- The demo looks like a component from a premium production app, centred and well-proportioned in both sizes.
- Rapid Play/Reset/Replay never breaks it (reset remounts the component — keep all state inside it).
