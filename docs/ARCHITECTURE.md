# UI Live Dictionary — Developer Documentation

This document explains how the application is built and how to extend it. For installation and the
command list see the [README](../README.md); for the rules of writing a pattern see
[PATTERN_AUTHORING.md](PATTERN_AUTHORING.md); for the two languages see [I18N.md](I18N.md).

Contents:
[Overview](#overview) ·
[Architecture](#architecture) ·
[Pattern registry](#pattern-registry) ·
[Demonstration engine](#demonstration-engine) ·
[Configuration schema](#configuration-schema) ·
[Persistence model](#persistence-model) ·
[Design tokens](#design-tokens) ·
[Search](#search) ·
[Application shell](#application-shell) ·
[Languages](#languages) ·
[Assistant](#assistant) ·
[Secrets](#secrets) ·
[Testing](#testing) ·
[How to…](#how-to) ·
[Future expansion](#future-expansion)

---

## Overview

UI Live Dictionary is a single-page application (React 19, TypeScript, Vite). Everything except the
assistant runs in the browser alone: the build output in `dist/` is static and can be served by any static
file host. The assistant additionally needs a small local server part, which the dev and preview servers
provide (see [Assistant](#assistant)); on a static host its page says that it is not available, and the rest
works as before. The application consists of:

- an **application shell** (`src/app`) with sidebar, top bar (breadcrumbs, theme toggle), routing and
  global shortcuts,
- **features** (`src/features/*`), one folder per screen or capability,
- a **pattern registry** (`src/registry`) that discovers the pattern folders in `src/patterns`,
- a **demonstration engine** (`src/engine`) that plays, pauses, seeks and simulates input for demos,
- **stores** (`src/stores`) for settings and personal data, persisted to `localStorage`,
- **content** (`src/content/glossary`) for the glossary,
- **languages** (`src/i18n`): English in the code, German as a translation that is loaded on demand,
- the **assistant** (`src/features/assistant`) and its local server part (`server/assistant`).

Routes (`src/app/router.tsx`):

| Route | Screen |
|---|---|
| `/` | Redirects to the last category (if "Remember last category" is on) or `/patterns` |
| `/patterns` · `/categories/:categoryId` · `/favorites` · `/recent` · `/collections/:collectionId` | Library (grid or list) with search, filters and sorting |
| `/patterns/:slug` | Inspector: live demo, playback, configuration, documentation tabs |
| `/collections` | Collections overview |
| `/compare?a=…&b=…` | Two patterns side by side |
| `/playground?tool=…` | Motion Lab (duration, easing, spring, transform, stagger) |
| `/glossary` · `/glossary/:termId` | Glossary |
| `/learn` · `/learn/:pathId` | Learning paths |
| `/contrast?fg=…&bg=…` | Contrast Checker (WCAG 2.2 contrast ratio, AA/AAA, closest passing colour) |
| `/assistant` · `/assistant/:conversationId` | Assistant: an empty start or a stored conversation. `/assistant?q=…` puts a text into the message field without sending it |
| `/settings` · `/about` | Settings (including data export/import/reset), About |
| `/__harness/:slug` | Development only: one demo in isolation |

The library and the inspector are part of the main bundle; the other screens (Motion Lab, Glossary,
Compare, Contrast Checker, Collections, Learn, Assistant, Settings, About) are lazy route chunks, and each
pattern's `demo.tsx` and `docs.ts` are separate lazy chunks. The German texts are one more lazy chunk, loaded
when the language is German. The part of the Anthropic SDK that reads an answer stream belongs to the
Assistant chunk, so no other page loads it.

## Architecture

```
            ┌──────────────── src/app ────────────────┐
            │ router · AppShell · Sidebar · shortcuts │
            └───────────────────┬─────────────────────┘
                                │
  ┌──────────── src/features ───┴──────────────────────────────┐
  │ library · inspector · compare · quick-look · command-palette │
  │ collections · motion-lab · glossary · learn · settings · …   │
  └──────┬───────────────────┬──────────────────────┬──────────┘
         │                   │                      │
  src/registry        src/components/preview   src/stores
  (pattern metadata,  DemoStage + DemoOverlay  (settings, library data,
   categories,               │                  filters ⇄ URL, UI state)
   taxonomy)                 │
         │            src/engine
  src/patterns/<slug>  clock · script builder · pointer simulator ·
  index · demo · docs  playback controller · springs/easing/FLIP · config schema
```

Key decisions:

- **Real events, not puppetry.** The automatic demonstration drives the demo through the same event
  handlers a person uses. Nothing in a demo knows whether a human or the script is interacting, so the
  automatic and manual modes cannot drift apart.
- **One clock per stage.** All time inside a demo (timers, frame loops, tweens, springs, CSS transitions,
  CSS animations and Web Animations) is tied to the stage's clock. Pause, speed and seek therefore
  apply to everything at once.
- **Isolation.** A demo renders inside its stage and touches nothing outside it: no portals, no fixed
  positioning, no global listeners, no page scrolling, no theme changes. Card previews are `inert`. The other
  way round, what a script does in a demo is not taken for the person's input by the application around it
  (see [Pointer simulation](#pointer-simulation-pointer-simulationsimulatorts)).
- **Data-driven integration.** Patterns, categories and glossary entries are data. Screens derive from
  them, so adding content never requires editing UI components.

## Pattern registry

`src/registry/patterns.ts` loads every `src/patterns/*/index.ts` with `import.meta.glob(…, { eager: true })`,
sorts the patterns by `number`, and exposes `PATTERNS`, `getPattern(slug)`, `patternsInCategory(id)` and
`categoryCounts()`. Each `index.ts` default-exports a `definePattern({...})` object
(`src/registry/types.ts`) containing:

- **Identity:** `id`/`slug`, `number`, `name`, `nameStatus`, `originalName` (the exact source name, typos
  included), `aliases`, descriptions.
- **Classification:** `categories` (ids from `src/registry/categories.ts`), `classification` (pattern
  types, triggers, motion types, platforms, performance, environments — vocabularies in
  `src/registry/taxonomy.ts`), `difficulty`, `techniques`, `cssProperties`, `jsApis`, `tags`,
  `searchKeywords`.
- **Configuration:** `parameters`, `defaults`, `presets` (see [Configuration schema](#configuration-schema)).
- **Capabilities:** `supports` — `manual`, `comparison`, `stepThrough`, `seek`, `responsivePreview`,
  `reducedMotionAlternative`. Screens only offer what a pattern declares.
- **Relations:** `relatedPatterns` (slug + reason), `comparison` (baseline/enhanced labels and a
  description), `instruction` (manual-mode hint).
- **Lazy modules:** `demo: () => import('./demo')` and `docs: () => import('./docs')`.

`demo.tsx` exports the demo component (default), `script` (the automatic demonstration) and optionally
`steps` (Step Through). `docs.ts` exports `documentation`, `implementation(config)`, `prompt(config)` and
optionally `css(config)`.

Integrity is enforced by tests: `src/registry/registry.test.ts` checks unique ids, numbers and names,
resolvable related patterns, valid taxonomy values and category assignments, and runs the shared
pattern contract (`src/tests/pattern-contract.tsx`) for every pattern.

## Demonstration engine

The engine lives in `src/engine`; pattern code imports it only through `@/engine` (`src/engine/index.ts`).

### Clock (`clock.ts`)
A single global `requestAnimationFrame` loop serves all subscribers and stops completely when nobody is
subscribed, so idle demos cost nothing. Every stage owns a `DemoClock`: its time advances by real frame
time × playback speed and stands still while paused.

### Hooks for demos (`react/hooks.ts`)
| Hook | Purpose |
|---|---|
| `useDemoTimers()` | `after(ms, fn)` / `every(ms, fn)` on the demo clock (replaces `setTimeout`/`setInterval`) |
| `useDemoFrame(fn, active)` | Per-frame callback on the demo clock; runs only while `active` |
| `useTween()` | Promise-based number tween with an easing |
| `useSprings(initial, config, onUpdate)` | Physically based springs, stepped in closed form (frame-rate independent) |
| `useDemoTimeline(duration, render)` | Registers a scrubbable timeline; enables seeking for that pattern |
| `useDemoApi({...})` | Exposes functions to the script (`b.call(({ api }) => …)`) for data-driven demos |
| `useReducedMotionAlternative()` | `true` when the demo should render its reduced-motion alternative |
| `capturePointer` / `releasePointer` | Pointer capture that works for both real and simulated pointers |
| `captureLayout(container)` | FLIP layout animation (`animation/flip.ts`) via the Web Animations API. Offsets are divided by the container's on-screen scale, so items glide correctly at any stage zoom |
| `screenScale(element)` | The on-screen scale of an element (stage zoom or fit scale): use it for any position measured with `getBoundingClientRect()` and applied inside the demo |

CSS transitions, CSS animations and `element.animate()` need no hook: `DemoStage` keeps every animation
inside the demo root — and in the overlay that visualises the demonstration (pointer, ripples, keys,
captions) — in sync with the clock (its `playbackRate` follows the speed; pause pauses it). The sync is
event-driven (`transitionrun`, `animationstart`, input events); it polls once per frame only while a
script plays at a non-default speed, so an idle stage runs no frame loop at all.

### Scripts (`script/builder.ts`, `script/types.ts`)
A pattern's `script` is a factory `(builder, { config, variant, size }) => ScriptItem[]`. Each step has
a nominal duration, so total length, progress and chapter markers are known before playback starts.
The builder provides pointer movement (`pointer`, `moveTo`, `orbit`, `hidePointer`), input (`click`,
`rightClick`, `press`/`hold`/`release`, `dragFromTo`, `swipe`, `scroll`, `wheel`, `type`, `key`, `tab`,
`focus`), flow
control (`wait`, `waitFor`, `call`, `timeline`) and instruction (`mark`, `caption`, `notice`). Targets are
CSS selectors scoped to the demo root, anchored selectors, fractions of the demo or functions. Because
synthetic key events have no default action, `tab()` performs sequential focus navigation itself
(`nextTabbable` in the simulator: positive `tabindex` first, then document order; disabled, `inert`,
hidden and invisible elements skipped; one stop per radio group; wrapping inside the demo) unless a
handler prevented the Tab.

### Pointer simulation (`pointer-simulation/simulator.ts`)
**One coordinate space.** Every position of the demonstration is measured in screen pixels from the top-left
corner of the demo root: the simulated pointer's `x`/`y`, the points `resolveTargetPoint` returns
(`playback/controller.ts`), the anchor of a notice and everything in the overlay store. Only at the moment an
event is dispatched or an element is looked up does the simulator add the root's current position in the window
(`client()`). The page can therefore scroll, and the stage can move, while a demonstration plays: the pointer
stays where it is in the demo, and a press still reaches the element it was moved to. `DemoOverlay` converts
from the demo's space to its own with the two rectangles it measures anyway.

**Two units.** A stage can be shown scaled (the zoom menu, a window smaller than the guaranteed room, compact
cards, list thumbnails), so screen pixels and *layout pixels*, the unit a demo's styles, sizes and constants
are written in, are not the same thing. What an author writes is always layout pixels: the `offset` and `point`
of a script target, the distance of `dragBy` and `swipe`. The engine converts them with `screenScale(root)`
when it resolves a target or moves the pointer, so a script means the same place and the same distance at
every scale. In the other direction a demo that places or sizes something from a measurement converts it itself:
`layoutBox(element, origin)` and `layoutPoint(event, origin)` (`animation/flip.ts`) return layout pixels, and a
distance between two pointer positions is divided by `screenScale(root)` before it becomes a translate, a
width, a scroll offset or is compared with a pixel threshold. `getBoundingClientRect()` and
`clientX`/`clientY` always report the screen.

The simulator hit-tests the demo (`document.elementsFromPoint`, restricted to the demo root) and dispatches
real `pointerover/enter/move/down/up/out/leave`, `mouse*`, `click`, `wheel`, `keydown/keyup` and `input`
events. `elementsFromPoint` only knows what is on screen. Where the browser finds nothing of the demo at the
pointer, because that part of the stage is scrolled out of view or clipped by the window (a short window, a
phone-sized one), the simulator finds the element from the layout instead (`hitByLayout`): the innermost
element whose box holds the point, skipping `data-sim-ignore`, `pointer-events: none`, hidden and `inert`
elements and anything clipped away by a scrolling or clipping ancestor, preferring the higher `z-index` and
then the later element. It is an approximation of the browser's own answer and is used only in that case.
Pointer capture is emulated so drag code works unchanged; every simulator uses the same pointer ids, so
emulated captures belong to the demo root they were made in, and two stages that drag at the same time (Compare)
cannot take over or release each other's capture. Over nothing, the pointer counts as being over
the element that holds the demo (never `relatedTarget: null`): React derives enter/leave handlers from out/over
events, so a null related target would make the application around the demo see the real pointer leave or enter
(a library card would stop its looping preview). Scripted presses verify that they reach their target, and a
press whose element does not exist is skipped rather than landing on whatever is under the pointer (see
[PATTERN_AUTHORING.md § The automatic demonstration](PATTERN_AUTHORING.md#the-automatic-demonstration-script)). In `inert` card previews, focus is
emulated with synthetic focus events, so the reader's real focus never moves. The same applies to the second of
two stages that play at the same time (the baseline in Compare, the right column of `/compare`): a page has
one focused element, so two scripts that focus fields would take focus from each other and fire each other's
blur handlers. It also applies to Quick Look, whose keys (Space, ↵, ← →, Q) are the dialog's and must not end
up in the demonstration. `DemoStage`'s `isolateFocus` makes such a stage's demo root `inert` during automatic
playback only; at rest and in manual mode it is an ordinary stage. How the emulated focus works, and who gets the
real one, is described under *The focus of a demonstration* below. The visible cursor, click
ripples, captions and "What to Notice" annotations are rendered by `DemoOverlay` from a small overlay
store; none of them intercept real input. The demo sits in its own stacking context, so z-indices inside a demo
stay below the input shield and the overlay. A notice label is measured once and placed by `placeNotice`
(`components/preview/notice-placement.ts`): on its preferred side if it fits, else the opposite side, else the
roomier side of the other axis, then kept inside the stage and clear of the caption, so no stage size cuts it off.
A notice whose target is missing, hidden at the current size or outside the demo shows as a general note at the top.

**Events of a script end inside the application.** A scripted event is a real event that bubbles, and the browser
gives a script's `element.focus()` the same `focusin` as a person's. The layers of the shell (menus, selects,
popovers, dialogs, the command palette, Quick Look) are Radix layers, and those decide on `document` what is a
press or a focus outside them, without asking who caused it. Five rules keep a demonstration and the shell apart:

- Every event of a script goes through `dispatchScripted(target, event)`. It lets the event bubble through the
  demo and the application (React listens on `#root` and on the portal containers in `<body>`, so every React
  handler runs as before) and ends it at the document's root element. Listeners on `document` and `window` never
  hear a scripted press, key, wheel, input or emulated focus. A new kind of scripted event must be dispatched
  the same way, never with `element.dispatchEvent` directly.
- Radix listens for Escape on `document` in the capture phase, before the event reaches the demo, so the boundary
  cannot hold it back. Every layer of the shell therefore passes `ignoreScriptedEscape()` (`src/lib/shortcuts.ts`)
  as its `onEscapeKeyDown`: an Escape that is not the person's (`isTrusted` is false) leaves the layer open. The
  wrappers in `src/components/ui/` (`menu.tsx`, `dialog.tsx`, `controls.tsx`, `tooltip.tsx`) do it for their
  content; a layer built from a Radix primitive directly (the mobile drawer, the configuration sheet, Quick Look,
  the command palette) passes it itself, and so must a new one.
- The shortcuts ask `modalOpen()` whether a layer is open, and that counts the layers of the shell only: a dialog,
  menu or listbox inside a `[data-demo-root]` is content of a demonstration (Space still pauses the popover or
  date-picker demo while its own layer is open). Quick Look is a layer of the shell that holds a demo, and counts.
- The keyboard focus is the person's while they use it: see *The focus of a demonstration* below.
- A modal layer of the shell switches pointer events off for the page under it (`pointer-events: none` on the
  body). That is meant for the person's pointer. `hitTest` lifts it for the demo root during its own look-up, so
  a demonstration that plays under an open menu keeps landing its presses.

Unit tests: `simulator.test.tsx` ("events of a script end inside the application", "the script's pointer under a
layer of the shell"), `src/lib/shortcuts.test.ts`; end-to-end: `regressions` ("the shell while a demonstration
plays").

**The focus of a demonstration.** A page has one keyboard focus, and it is the person's place in the page. A
script that types into a field, tabs on or opens a menu needs a focus too. Three rules decide between them.

*Who gets the real focus.* A script takes the real focus only for somebody who used the pointer last, in a window
that is in front. `focusInUse(root)` is true, and the script emulates its focus,

- for everybody else: somebody who works with the keyboard (`notePersonInput` follows `keydown` and `pointerdown`
  on the window; a key with ⌘, Ctrl or Alt and a modifier alone do not count) and whoever has opened the page and
  done nothing yet. Their focus stays where it is (on Play, after Enter), a screen reader does not read out the
  fields of the demonstration, and Tab moves on. A run that holds the real focus when a key other than Tab
  follows keeps it (Space pauses without blurring the field the script types into); Tab asks for the focus, and
  one press leaves the demonstration;
- while the focus is in a field or on a value control outside the demo (`HELD_FOCUS`: a number typed into a
  parameter, a slider moved with the arrow keys), also after a click on it;
- while a layer of the shell is open that does not hold the demo (a menu, a select, a popover, a dialog),
  wherever in it the focus is: a popover would close as on a focus outside it (the Configure popover of the
  Compare page did);
- while the window is in the background (`document.hasFocus()` is false): a browser sends no focus events there,
  so a real focus would tell the demo nothing.

`DemoStage` makes the demo root `inert` for that time (`useFocusInUse`, which the engine notifies through
`watchFocusInUse`), exactly as in a card preview. Quick Look puts the focus on the dialog itself when it opens
(not on its first button, whose tooltip would take the first Escape and which Space and ↵ would press) and
hears its keys on the dialog, so they work from the first moment and after ← → as well.

*The emulated focus is complete.* It is not enough to send focus events for the steps of a script: 62 of the 114 demos
move the focus themselves (`element.focus()` in a handler or an effect), and inside an inert part of the page that
call does nothing. A later key of the script then went to the wrong element and steps were skipped without an error.
The engine therefore wraps `HTMLElement.prototype.focus` and `blur` once (`focusPatch`). The wrappers and the engine's
listeners on the window are installed a single time and kept on the prototype under
`Symbol.for('ui-live-dictionary.focus')`: when the development server loads the module again, the new instance takes
them over, and the old one hears nothing any more. Inside a demo root that emulates (an inert one, or a driven one
while the focus is in use) a call becomes the emulated focus: `blur` and `focusout` for the element that had it,
`focus` and `focusin` for the new one, with `relatedTarget`, in a browser's order, and with a browser's rule that a
handler which moves the focus itself ends the change under way. What a browser would not focus is left alone
(`canTakeFocus`: not focusable, disabled, hidden, or inside a part the demo has made inert). Everywhere else the call
is the browser's own. Three things let a demo treat both kinds of focus alike:

- `focusWithin(container)` (`@/engine`) returns the element inside `container` that has the focus, real or
  emulated. Demos ask it instead of `document.activeElement`.
- `showsFocus(element)` answers whether that focus is shown. Demos ask it instead of
  `element.matches(':focus-visible')`.
- The element carries `data-emulated-focus`, with the value `visible` where a real focus would be shown. The
  `focus`, `focus-visible` and `focus-within` variants of the stylesheet (and so their `group-` and `peer-`
  forms) and the base outline rule answer the mark like the real focus (`src/index.css`). An emulated focus counts
  as *focus within* for elements inside the same demo only: a library card does not show its own controls
  because its preview types into a field.

"Shown" follows what a browser does with a focus that a script moves for somebody who uses the pointer: it shows
it on what is typed into (`input` for text, `textarea`, `select`, `contenteditable`) and on nothing else,
whatever had the focus before. That was measured in Chromium and WebKit and is the list `ALWAYS_FOCUS_VISIBLE`.
A demo that wants to show a focus its own keys have moved draws it from its own state (inline editing shows
the focus that Enter returns to the value).

*While a script drives a demo, the demo hears of the changes of focus that the demonstration makes, and of no other.*
The demonstration's own changes are the script's steps (`simulateFocus`), the demo's `focus()` and `blur()`, what a
scripted event sets off, and the return of the focus when the run ends (`returnFocus`). What the person or the window
does to the real focus meanwhile is not part of it: a click on Loop or Pause, a Tab, another window in front. Without
this the field a script was typing into heard a blur, and saved, closed or validated in the middle of its
demonstration (after a click on Loop, inline editing showed 19 of its 37 states). Listeners on the window (capture
phase, `onRealFocusEvent`) keep such a `blur` and `focusout` from the demo, and the element keeps the focus as an
emulated one (`carryFocus`); a focus that the window hands back when it returns to the front is taken as the real one
again if the demonstration is still there, and dropped without a word if it has moved on. The same happens when a
stage becomes inert while it holds the real focus, which a browser drops without an event. An element that the demo
itself has disabled, hidden or removed loses the focus for real. At rest and in manual mode nothing is held back: the
demo is an ordinary part of the page.

What remains different between the two kinds of focus is what only a browser draws: the text cursor and the
highlight of selected text exist with the real focus only. And after a key of a person who had started the run
with the pointer (Space to pause), the browser shows the real focus on every element the script focuses next,
as it does for anybody who uses the keyboard.

Checked with: `simulator.test.tsx` ("the keyboard focus of the person", "a demo that moves the focus itself",
"the focus of a demo while a script drives it"), `simulator.fresh.test.tsx`; end-to-end `regressions` ("the
shell while a demonstration plays": Quick Look's keys, a run started with the keyboard, the look of an emulated
focus, a click on a control of the shell, the favourite button of a card).

### Playback controller (`playback/controller.ts`)
`DemoController` owns the state machine (`idle → playing ⇄ paused → finished`) and the mode
(`automatic`, `manual`, `step`, `thumbnail`). Its API: `play`, `pause`, `resume`, `togglePlay`, `replay`,
`reset`, `stop`, `seek`, `setSpeed`, `setLoop`, `setMode`, `setStep`/`nextStep`/`previousStep`. Reset
remounts the demo (a new React key), which guarantees a clean state. While a script plays, the stage
shields the demo from real pointer input; any click on the canvas hands control to the reader (manual
mode). After automatic playback, focus returns to where the reader left it.

### Stage (`components/preview/DemoStage.tsx`)
`DemoStage` binds a controller to a demo: it lazy-loads `demo.tsx`, mounts the component with
`config`/`mode`/`variant`/`step`/`size`, builds the script, provides the clock, syncs CSS/WAAPI
animations (playback speed and pause; scroll-driven animations are left alone because they follow a
scroll position, not time), applies the canvas background, zoom and responsive viewport, renders the overlay and
reports errors in place without breaking the page. The same stage is used by the inspector, the
library cards, Quick Look and the Compare page.

**Guaranteed room.** A demonstration is written for a stage of at least 480 × 400 px and a card of at least
300 × 187 px (`STAGE_LAYOUT`, `CARD_LAYOUT`). Where the box on the page is smaller (the inspector on a phone
or an upright tablet, Quick Look in a short window, a card in compact density, the thumbnail of a list row),
the stage measures itself before the demonstration mounts, lays the demonstration out at that minimum and
shows it scaled down as a whole (`data-layout-scale` on the stage element). A stage that is short by less
than 3 % is left alone, because scaling by a few percent only blurs text. So no layout has to cope with less
room than it was written and tested for, no control is cut off, and a script presses what it names; the
price is size on small screens. The inspector and the Compare page also never make a canvas shorter than
400 px: in a short window the page scrolls instead. The responsive preview (a chosen viewport size) is the
exception by design: there the demonstration is laid out at exactly that size and has to respond to it. The
overlay (pointer, captions, notices) lies outside the scaled layer and keeps its size on a stage; in a card
the pointer shrinks with the preview.

## Configuration schema

Parameters are declared in `index.ts` (`ParameterDefinition` in `src/registry/types.ts`):

| Type | Fields | Control |
|---|---|---|
| `number` | `min`, `max`, `step`, `unit`, optional `precision` | Slider with an editable value field |
| `select` / `segmented` | `options: [{ value, label }]` | Select or segmented control |
| `boolean` | — | Switch |
| `color` | `#rrggbb` default | Colour picker + hex field |
| `easing` | CSS easing string | Easing picker (offers `CSS_EASING_OPTIONS`) |

Every parameter has a `key`, `label`, `description`, optional `group` and a short `urlKey`.
`src/engine/configuration/schema.ts` provides:

- `validateValue` / `sanitizeConfig`: clamp numbers to range and step, reject unknown options and
  malformed values, and fall back to the defaults.
- `encodeConfigToSearch` / `decodeConfigFromSearch`: only values that differ from the defaults go into
  the URL (`?strength=0.22&mode=b`), so shared links reproduce the exact configuration.
- `formatValue` / `describeConfig`: human-readable values (`120 px`, `Off`) used in the prompt and UI.

Presets are named partial configurations in `index.ts`. Readers can save their own presets per pattern
(stored in the library store, see below).

## Persistence model

All persistent state is in `localStorage` under the `ui-live-dictionary:` prefix, managed by zustand's
`persist` middleware with a custom storage (`src/lib/storage.ts`):

| Key | Store | Contents |
|---|---|---|
| `ui-live-dictionary:settings` | `src/stores/settings.ts` | Language, theme, density, canvas background, sidebar behaviour, default view, sorting, card details (difficulty, descriptions), preview autoplay, remember last category, default speed, looping, cursor, click indicators, captions, annotations, reduced motion, inspector panel width |
| `ui-live-dictionary:library` | `src/stores/library.ts` | Favourites, collections, notes, personal statuses, learning progress, recently viewed, view counts, custom presets, saved filters, per-pattern annotation overrides, last category |
| `ui-live-dictionary:assistant` | `src/features/assistant/preferences.ts` | The assistant's settings: model, thinking mode, answer language, web search and its limit, reasoning summaries, fallback model, whether the conversation list is open; and what the statistics page was set to: period, step, monthly budget |

The assistant's conversations and their pictures are too large for `localStorage`. They are stored in
IndexedDB (database `ui-live-dictionary-assistant`, `src/features/assistant/persistence.ts`), pictures once
and apart from the conversations; where IndexedDB is missing they are kept in memory for the session. The API
key is never stored in the browser (see [Assistant](#assistant)). What the assistant's requests used is
counted by the local server in a file on the computer, not in the browser (see [Statistics](#statistics)).

Rules:

- Each store has a `version` and a `sanitize` function. Every value read from storage is validated; an
  unknown enum falls back to its default, numbers are clamped, malformed entries are dropped, collection
  ids are de-duplicated.
- If stored JSON cannot be parsed, the raw value is copied to a `…:backup-<timestamp>` key and the store
  starts from defaults. The app never fails to start because of stored data.
- Library filters and the search query live in the URL (`src/stores/filters.ts`), not in storage, so
  views are shareable.
- Settings → Data exports favourites, collections, notes or a full backup as JSON
  (`{ kind, version, exportedAt, … }`) and imports them by **merging** (`mergeImport` never overwrites
  existing data). Reset clears everything after confirmation.

## Design tokens

Tokens are CSS custom properties in `src/styles/tokens.css` (light and `.dark`), mapped to Tailwind
utilities in `src/index.css` (`@theme inline`). Use semantic utilities (`bg-card`, `text-muted-foreground`,
`border-border`, `ring-focus`, `text-accent-blue-text`, `shadow-popover`, …), never raw colours.
[DESIGN_SYSTEM.md](../DESIGN_SYSTEM.md) lists every token, its origin in the reference applications,
the typography and spacing scales, motion tokens and the documented deviations.

## Search

`src/features/search/search.ts` implements the library, palette and glossary search without a
dependency: normalisation (case, diacritics, punctuation), a light English stemmer, stop words, a synonym
table, typo tolerance (optimal string alignment distance), prefix matching and weighted fields (name,
original name, aliases, keywords, tags, techniques, CSS properties, JS APIs, descriptions). Results carry
the matched field so the UI can explain *why* a pattern matched. Queries and expected results from the
specification are covered by `src/features/search/search.test.ts`.

Indexing records every distinct word once in a shared vocabulary with its stem, and each field keeps its
distinct word ids. A query scores each vocabulary word at most once per query word (and synonym), so the
cost grows with the vocabulary, not with the number of word occurrences: about 2–3 ms per query in the
test environment (measured with 105 patterns). Scores are identical to scoring every occurrence.

In German the index is built from the German texts plus the English names and other names, so both
languages' terms find a pattern (`src/features/search/search.de.test.ts`). Every other name of every pattern
has to find its pattern among the first six results, in both languages.

The search field owns its text and the URL follows once typing pauses (`src/hooks/use-url-state.ts`): the
page never reads back a URL it wrote itself, so the address can lag behind fast typing without overwriting
newer input, and it is written at most a few times per second (Safari rejects more than 100 history updates
in 10 seconds). The inspector's configuration and the contrast checker use the same two hooks.

## Application shell

- **Sidebar** (`src/app/layout/Sidebar.tsx`): Library, Categories and Tools sections with collapsible
  headings. Categories are filed under five main categories (`CATEGORY_GROUPS` in
  `src/registry/categories.ts`), each a disclosure button with its pattern count. Open state persists in
  settings (`sidebarOpen`, sanitised on load); a category route opens its main category. In the 64 px
  rail, a main category is an icon button with a menu of its categories.
- **Top bar** (`src/app/layout/TopBar.tsx`, desktop): breadcrumbs derived from the route (section ›
  main category › category › page, `aria-current="page"` on the last item) and the theme toggle. On
  narrow screens the mobile header carries the toggle.
- **Theme** (`src/lib/theme-transition.ts`): `changeTheme(preference, origin)` and `cycleTheme(origin)`
  (Light → Dark → System). A change of the effective theme starts a same-document View Transition; the
  new root snapshot is revealed by an expanding `clip-path: circle()` from the centre of `origin` to the
  farthest corner ("Theme change" in `src/index.css`). The update callback applies the latest choice, so
  rapid changes end in exactly one state; only the latest transition cleans up; clicks that land on the
  transition overlay inside the toggle still count. Without the API, with reduced motion, in a hidden tab
  or above 15,000 elements the change is instant (shell transitions muted for one frame). Unit tests:
  `src/lib/theme-transition.test.ts`; end-to-end: `tests/e2e/shell.spec.ts`.
- **Language** (`src/app/layout/Sidebar.tsx`, above Settings): two buttons (Deutsch, English) in the open
  sidebar, one button that shows the current language and switches to the other in the rail. Settings →
  Appearance has the same choice.
- **Keyboard shortcuts** (`src/lib/shortcuts.ts`): `useShortcuts` handles a key only when a person pressed it
  (`isTrusted`), outside inputs, controls and demo roots, and while no layer of the shell is open (`modalOpen()`;
  a shortcut that belongs to an open layer sets `allowInModal`). Layers that a demonstration shows do not count.
- **Parts that load later.** Pages, the documentation tabs, the glossary, the German texts and every demo are
  chunks of their own. Each load has an owner for its failure: a page or the documentation tabs fail into the
  route's error page, a demo into its stage (with Retry), the German texts and the glossary into a console warning
  and the English or term-less text, and a failed glossary or language load is tried again on the next use. The
  shell fetches the documentation tabs ahead when the first screen is idle (`AppShell.tsx`); that fetch may fail
  without consequence, for example when the page is left while it is on its way.

## Languages

English is the source language and lives in the code; German is a translation in files next to it
(`src/i18n/de/texts/*.ts` for the application, `index.de.ts` · `docs.de.ts` · `demo.de.ts` for each pattern,
`src/content/glossary/de/` for the glossary). The English text is the key, so English can never be
incomplete, and tests fail on a text without a German translation. [I18N.md](I18N.md) describes the
mechanism, the checks, and the German style and terms.

## Assistant

The assistant (`/assistant`) answers questions about patterns: it names a pattern from a screenshot or a
description, checks whether the library has it, shows library patterns as live cards, advises on interface
questions, notes a new pattern for adding after the user confirmed it, and writes prompts for Claude Code.
It is the only part of the application that talks to an external service (the Anthropic API), at the owner's
request.

```
 browser                                        local server part                  Anthropic API
 src/features/assistant                         server/assistant (Vite plugin)
 ───────────────────────                        ─────────────────────────────
 store.ts      conversations, running turn
 runner.ts     one turn: request → tools → …   ── POST /api/assistant/chat ──▶ handler.ts ──▶ Messages API
 tools.ts      the five tools, run here         ◀── answer as lines of JSON ───  (adds the key, validates,
 duplicates.ts is it already in the library?                                      relays the stream)
 history.ts    the conversation as the API sees it
 persistence.ts IndexedDB                        guard.ts        who may call
 Thread · Composer · EffortGauge · cards         credentials.ts  where the key comes from
 statistics/   what the requests used            requests.ts     pattern-requests/<slug>.md
               ◀── GET /api/assistant/usage ──   usage.ts        one line of numbers per request
                                                 mock.ts         scripted answers for tests
```

**The key stays on the server side.** `credentials.ts` looks for it at run time, in this order: a key saved
through Settings (a file in the user's configuration folder, outside the repository, readable by the user
only), the environment variable `ANTHROPIC_API_KEY`, and the dotenv file named by `ASSISTANT_ENV_FILE`
(for a key shared with other tools; set it in `.env.local`, which is not committed, for example
`ASSISTANT_ENV_FILE=/path/to/shared/.env`). The status endpoint reports whether a key exists and where it
comes from, never the key; error messages pass through `redact`.

**Who may call.** `guard.ts` answers only requests from this computer, for a loopback host name, from the
application's own origin, with the header `x-assistant-client`. `handler.ts` forwards only what the
application is built to send: a model from the list in `protocol.ts`, an effort level, text and pictures of
the allowed types and sizes, the application's own tool definitions and the web search tool, and no system
message other than the web-search switch. `protocol.ts` is shared by both sides and imports nothing.

| Endpoint | Purpose |
|---|---|
| `GET /api/assistant/status` | Is the server there, is a key configured, where does it come from, is this test mode |
| `POST /api/assistant/chat` | One request to the model; the answer streams back as newline-delimited JSON |
| `POST /api/assistant/test` | A minimal request that checks the key |
| `PUT` · `DELETE /api/assistant/key` | Save or remove the own key |
| `GET` · `POST /api/assistant/requests` · `DELETE /api/assistant/requests/<slug>` | Pattern requests |
| `GET` · `DELETE /api/assistant/usage` | Read or delete the usage ledger (see [Statistics](#statistics)) |
| `PUT /api/assistant/usage` | Test mode only: replace the ledger with the given records. Refused otherwise |

**A turn** (`runner.ts`) is the requests it takes until the model has answered: the model may call tools,
the browser runs them against the registry, the search and the documentation, and sends the results back.
Every finished round is stored before the next starts. A turn stops after 12 tool rounds. Thinking is always
on with the offered models; its depth is the *thinking mode* (`output_config.effort`, five levels, the gauge
in the message field). Instructions, catalogue and conversation are cached by the API.

**The history is append-only** (`history.ts`). With these models a reasoning block is only valid behind the
exact instructions, tools and messages it was produced with. So instructions and tools are fixed with the
first request of a conversation, assistant turns are sent back exactly as they arrived, web search is
switched with `tool_addition` / `tool_removal` messages instead of editing the tool list, and whatever the
application wants to tell the model travels in the newest user message (`context.ts`: the application
language, a fixed answer language, the date, what the user did meanwhile). Only a turn the model has not
answered may change.

**Tools** (`tools.ts`): `search_library`, `get_pattern`, `show_patterns`, `propose_pattern`,
`deliver_prompt`, and Anthropic's web search (off unless the user allows it; its sources appear under the
answer). Tool input streams in while it is written and is validated by the application before anything acts
on it.

**Web search, as the API really behaves** (each point was found with a real request and is reproduced by the
scripted server):
- The tool is declared with `allowed_callers: ['direct']`: the model calls the search itself. Left to its
  default, this version of the tool is only callable from code the model runs on the server, and the API refuses
  to offer such a tool with a `tool_addition` message. A conversation stored with the earlier declaration must
  not change its tool list, so it defines the tool in the message instead (`webSearchAddition` in
  `history.ts`); `handler.ts` accepts exactly these two forms.
- A search that the model calls together with one of the application's tools is not run in that answer: its
  call comes without a result, and the result is the first block of the answer to the tool results. For the
  reader both answers are one, so the runner keeps such an answer open (`awaitsServerTool`), as it does for a
  paused turn (`pause_turn`).
- A text with citations arrives in pieces: every cited passage is a block of its own, the words between two
  passages are others. `partsOf` joins consecutive pieces into one text, writes the numbers of the sources
  behind each cited passage (`citationMark`, a Markdown link whose text is a number; `Markdown.tsx` renders
  it as a small raised mark) and lists the sources once under the text.

**No duplicates.** The model sees a catalogue of the whole library (`prompt.ts`) and is told to search before
it proposes anything. Whether a proposal is a duplicate is then decided by code (`duplicates.ts`): the same
slug or the same name as a pattern's name or other names, in English or German, ignoring case, punctuation,
word order, plural endings and filler words, blocks the proposal; so does a request that is already noted.
Anything merely similar is shown next to the proposal as live cards, and the user decides. Confirming saves a
request: `pattern-requests/<slug>.md` with the description and a build prompt for Claude Code, written from a
fixed template (`request-template.ts`). The application does not generate pattern code; the pattern is built
from the request and has to pass the same tests as every other pattern.

**Configuration** (process environment or `.env.local`):

| Variable | Meaning |
|---|---|
| `ASSISTANT_ENV_FILE` | A dotenv file that holds `ANTHROPIC_API_KEY` |
| `ASSISTANT_MOCK=1` | Scripted answers instead of the API. The key cannot be changed, pattern requests go to a temporary folder, and the usage ledger is kept in memory |
| `ASSISTANT_REQUESTS_DIR` | Another folder for pattern requests |

**Costs.** Every answer is billed to the account behind the key. The line under an answer estimates its cost
from the list prices in `protocol.ts` (`PRICES_AS_OF`); the invoice is authoritative. The first question of
a conversation writes the instructions and the catalogue to the cache, later ones read them.

### Statistics

Assistant → Statistics (`/assistant/statistics`, a sub-item of the assistant in the sidebar) shows what the
assistant used: requests, tokens and estimated cost over time, for any period.

**The ledger** (`server/assistant/usage.ts`). `handler.ts` passes every event of an answer through a tap
(`usageTap`) that reads numbers and nothing else: the model and the input tokens from `message_start`, the
final totals from `message_delta` (they are totals of the whole answer, so a later value replaces an earlier
one), the model that took an answer over, and the stop reason. When the request has ended, however it ended,
one record is appended to the usage ledger:

| Field | Meaning |
|---|---|
| `at`, `ms` | When the request started and how long it took |
| `model`, `answeredBy`, `effort` | The model that was asked, another model that answered instead, the thinking mode |
| `conversation` | The id of the conversation. Its title is known to the browser that keeps the conversation, not to the ledger |
| `input`, `cacheRead`, `cacheWrite`, `output`, `thinking` | Tokens by how they are billed; `thinking` is the part of the output spent on reasoning |
| `searches` | Web searches |
| `cost` | The estimate in USD from `countUsage` in `protocol.ts`, the function behind the line under an answer. `null` where there is no list price to go by (an answer another model took over, a model without a price in the table) |
| `outcome`, `stop`, `error` | `ok`, `declined`, `stopped` or `failed`, with the stop reason or the error code |
| `partial` | The request was stopped or broke off before the final totals: its output is not known, and its cost is the cost of its input |

A record never holds a message, an image, a tool input or the key. `parseUsageRecord` rebuilds every record
from these fields, when the file is read and when a test hands one in, so nothing else can travel in one. A
ledger that cannot be written is logged and never costs the user the answer.

In normal use the ledger is a file of JSON lines in the user's configuration folder, next to the key file
(`~/.config/ui-live-dictionary/usage.jsonl`, readable by the user only). The server keeps it, not the
browser: a browser keeps its data per address, so the same application on another port would count from zero.
A line that is not a complete record (cut off by a crash, edited by hand) is skipped, and a line that was cut
off is closed before the next record is appended, so that record is not lost with it. Counting starts with
the first request after the feature was added; nothing is backfilled or estimated. In test mode
(`ASSISTANT_MOCK=1`) the server never touches that file: it keeps ledgers in memory, one per name, and a test
names its own in the header `x-assistant-ledger`, which is read in test mode only.

**The page** (`src/features/assistant/statistics/`):

| File | Purpose |
|---|---|
| `use-usage.ts` | Reads the ledger when the page opens, when the window comes back to the front, when the day changes, and on request. A reading that fails leaves the numbers on screen. "Now" is the moment of the last reading |
| `aggregate.ts` | Pure and tested: calendar days, periods and their presets, steps of an hour, a day, a week or a month, sums, series, rankings, the state of the budget |
| `view.ts` | What one period shows: its records, steps and series, the period before, and which steps hold counted time |
| `format.ts` | Money, counts, durations and dates in the application language |
| `export.ts` | The requests of a period as CSV (RFC 4180; a cell that could start a formula in a spreadsheet is defused) |
| `charts/` | The application's own SVG charts, without a chart library: `scale.ts` (an axis from zero in round steps), `Surface.tsx` (axis, gridlines, the readout of one step), `LineChart.tsx`, `BarChart.tsx` (stacked), `ChartCard.tsx` (title, legend, table view), `Figures.tsx` (key figure, ranking, segmented bar, meter) |
| `sections.tsx`, `StatisticsPage.tsx` | The page: period and step, key figures, cost, tokens and requests over time, breakdowns, outcomes, budget, the list of requests, export and delete |

Rules the page follows:

- **Nothing is invented.** Days are the calendar days of this computer; weeks begin on Monday in German and
  on Sunday in English. On a day with a clock change, an hour the clock skips is no step and an hour it
  repeats is one step. Time before the first counted request, and time that has not begun, is left empty in
  every chart and table instead of being drawn as zero (`since` and `begun` in `view.ts`). A period is
  compared with the one before only when that one was counted in full: counting began at some moment of the
  day of the oldest request, so that day does not count as a full one. Costs are estimates and are named as
  such; requests without an estimate and requests with unknown output are counted and named, not hidden. A
  sum that leaves requests out because they have no estimate says how many, in the key figures, the rankings
  and the budget.
- **One period for everything.** The period and the step are chosen in one row above all they apply to. A
  step that does not fit a period (fewer than two or more than 200 steps) cannot be chosen. The choice, and the
  budget, are kept in the assistant's preferences and survive "Reset AI settings".
- **A chart is never the only way to a number.** Every chart has the same numbers as a table, the pointer only
  has to be over the column of a step, and the arrow keys walk the steps and announce each one. A model keeps
  its colour wherever it appears; colours come from the chart tokens, text stays in the colours of text.
- **The budget compares.** It is drawn into the running total of the current month and never stops a request.

## Secrets

Nothing secret belongs in the repository. `.gitignore` excludes `.env`, `.env.*` (except `.env.example`),
`*.local` and `*.pem`. `npm run check:secrets` scans every file git tracks or would add for keys and tokens
of common services, private key blocks, credentials in URLs, values assigned to secret-looking names,
absolute home paths and file names that should never be committed; `--staged` checks the staged content, and
`--self-test` checks the rules themselves. The same check runs as a pre-commit hook once it is enabled for a
working copy: `git config core.hooksPath .githooks`.

## Testing

| Layer | Location | Notes |
|---|---|---|
| Unit / integration | `src/**/*.test.ts(x)` | Vitest + jsdom. `src/tests/setup.ts` provides jsdom stubs for layout and animation APIs. |
| Server | `server/**/*.test.ts` | Vitest in Node (`// @vitest-environment node`): the guard, request files, the usage ledger and the endpoints on a real local server, with temporary folders, without a key and without the API. |
| Languages | `src/i18n/*.test.ts(x)` | Every text has a German translation; every pattern's German files match its English ones (see [I18N.md](I18N.md#checks)). |
| Pattern contract | `src/tests/pattern-contract.tsx` | `describePatternContract(slug)` — run for every pattern by the registry test and by generated pattern tests. Mounts each demo in strict mode (as the development server does): it must not take the focus, and must show the same text as without strict mode. Use `renderDemo(slug, options)` for behaviour tests. |
| Demo conventions | `src/registry/focus-conventions.test.ts` | Reads the source of every demo: none asks the browser for the focus directly (`document.activeElement`, `matches(':focus-visible')`, a focus selector written by hand). |
| End-to-end | `tests/e2e/*.spec.ts` | Playwright, Chromium and WebKit, against the production build (`playwright.config.ts` builds and serves on port 5399, with `ASSISTANT_MOCK=1`). |

End-to-end suites: `patterns` (every demo: automatic playback, pause/resume, finish, reset, manual mode;
speed, loop, configuration, reduced motion, scroll-driven animations at 2×), `cards` (hover previews),
`library` (search, filters, shortcuts, palette, Quick Look), `shell` (theme toggle and circular reveal,
sidebar groups and rail menu, breadcrumbs, contrast checker), `compare` (side-by-side sizes, focus isolation, and
both sides of every comparison playing at their narrowest with every press landing — Chromium only), `persistence`,
`journey` (the complete user journey), `a11y` (axe audits
of every page and every demo in both themes, dialogs, focus), `responsive` (320–2560 px),
`performance` (no frame loops while idle, cleanup after playback and navigation, off-screen pausing),
`assistant` (the whole assistant against the scripted server; it skips itself when the server is not in test
mode, so it can never run against a real key), `statistics` (the statistics page with a ledger of its own per
test and a pinned clock and time zone: the ways in, key figures and charts, the readout under the pointer and
the keyboard, table views, periods and steps, budget, export, delete, failures, axe in both themes, phone and
desktop widths; it skips itself outside test mode as well, because it fills and deletes a ledger) and `regressions` (behaviours that were broken once: scripted
presses while the page scrolls during playback, also with the stage partly out of view and in Compare; the
calendar heatmap on narrow stages; fast typing and corrections in the library search and a layout that stays
still afterwards; the language switch in the open sidebar, the rail and the mobile drawer, with persistence,
a German inspector page and a German search term; stages in short and narrow windows; demonstrations shown
scaled by the zoom menu, in compact cards and in list thumbnails; the layers and shortcuts of the shell while a
demonstration plays: menus, the select, the filter popover, the command palette and Quick Look stay open through
scripted presses and a scripted Escape and still close on the person's, Space works while a demo shows a layer
of its own, a demonstration under an open menu lands its presses, a number typed into a parameter arrives while
the script focuses its own fields, and the Configure popover of the Compare page keeps the keyboard; the focus of
a demonstration: somebody who starts a run with the keyboard keeps their place and Tabs on, a run started with a
click keeps the real focus through Space and gives it up on one Tab, Quick Look takes the keys its footer names
from the moment it opens and closes with one Escape, a run started with the keyboard shows every step that one
started with a click shows, an emulated focus looks like the real one and stays inside its preview, and a click
on a control of the shell does not blur the field a demonstration is typing into; a part that is fetched ahead
failing without an error of the page).

The scripted server (`server/assistant/mock.ts`) answers in the wire format of the Messages API and rejects
requests the API would reject for their structure. A keyword in the message chooses the script
(`mock:search`, `mock:propose`, `mock:web`, `mock:error`, …; the file lists them); any other message is
answered with what arrived: model, thinking mode, web search and its limit, and the context note.

---

## How to…

### Add a pattern
1. `npm run pattern:create -- "Elastic Dropdown" --category microinteractions` (add `--dry-run` to preview).
   It writes `src/patterns/elastic-dropdown/` with a working starter demo in both languages (`index.ts`,
   `demo.tsx`, `docs.ts`, their German counterparts `index.de.ts`, `demo.de.ts`, `docs.de.ts`), the next free
   pattern number, and a test that runs the pattern contract.
2. Edit the English files following [PATTERN_AUTHORING.md](PATTERN_AUTHORING.md), then the German ones
   following [I18N.md](I18N.md).
3. Check the demo in isolation at `/__harness/elastic-dropdown` (dev server), in both languages, then
   `npm test`.
4. Add related-pattern links in both directions where they help (with the German reason in the other
   pattern's `index.de.ts`), and update `PATTERN_CHECKLIST.md`.

A pattern the assistant noted (`pattern-requests/<slug>.md`) carries its own build prompt; delete the request
file once the pattern exists.

### Add a glossary entry
1. Pick the file for the glossary category in `src/content/glossary/` (`animation.ts`, `visual.ts`,
   `development.ts`, `performance.ts`, `interaction.ts`) and append a `GlossaryEntry` (`types.ts`): a
   kebab-case `id`, the correct `term`, `aliases` (used for automatic term linking), a one-sentence
   `short`, a `detail` of 2–4 short paragraphs, a practical `example`, `relatedPatterns` (slugs),
   `relatedTerms` (glossary ids) and `references` (only real, authoritative URLs; helpers in `refs.ts`).
2. Optional: add a small visual demonstration to `src/components/glossary/term-demos.tsx` (register it in
   `DEMOS`) and set `demo` to its id.
3. `npm test` — `src/content/glossary/glossary.test.ts` checks ids, completeness, sorting, links, demos
   and references. The entry appears in the glossary, the command palette and wherever its term or aliases
   occur in pattern documentation.
4. To add a glossary **category**, extend `GLOSSARY_CATEGORIES` in `types.ts` and create its file.

### Add a category
1. Append `{ id, label, icon, description }` to `CATEGORIES` in `src/registry/categories.ts` (icons from
   `lucide-react`) and add its id to exactly one main category in `CATEGORY_GROUPS` (the registry test
   checks this).
2. Assign patterns to it via their `categories` field. The sidebar, library filters, category route
   (`/categories/<id>`), command palette and counts pick it up automatically; a category without patterns
   stays hidden.
3. If tests pin category counts (`src/registry/registry.test.ts`), update the expected numbers.

### Add implementation examples
In the pattern's `docs.ts`, `implementation(config)` returns `ImplementationExample[]`:
`{ id, label, language, code, explanation, dependencies?, notes? }`. Interpolate the live configuration
into the code (durations, easings, distances) so the snippet always matches the preview; the
implementation tab and its copy button use it directly. Offer only technologies that fit
(CSS when CSS suffices; React + TypeScript when JavaScript is required; Motion for React only where it
adds value). The contract test checks that changing the configuration changes the generated code.

### Create an automatic demonstration sequence
Export `script` from `demo.tsx`: `(b, { config, variant, size }) => [ …steps ]`. Write separate pacing for
`size === 'card'` (3–5 s, no captions) and the stage (5–12 s, with `mark` chapters, `caption`s and 2–4
`notice` annotations). Add `data-demo="…"` attributes to elements the script targets. Never use timers
directly — the builder's steps and the engine hooks run on the stage clock. Full reference:
[PATTERN_AUTHORING.md § The automatic demonstration](PATTERN_AUTHORING.md#the-automatic-demonstration-script).
The contract test checks that every size and variant produces a script of sensible length, and the
e2e `patterns` suite plays every script to the end in both browsers.

### Implement a comparison
Two kinds exist:
- **Within a pattern** (inspector → Compare): set `supports.comparison: true` and `comparison:
  { baselineLabel, enhancedLabel, description }`, and render the "without the pattern" version when
  `variant === 'baseline'` (same content, same `script`, e.g. abrupt instead of animated). The script receives
  the variant: branch on it instead of pressing controls the baseline lacks, and keep captions honest for each
  side. A shared control replays both canvases together; when unsynchronised each canvas has its own play button
  in the label row above it. The two canvases sit side by side only while each gets at least 480 px (a container
  query on the preview area), and in Compare the configuration opens from the Configure button instead of the
  side panel, so demos must work from 480 × 400 px.
- **Between patterns** (`/compare?a=<slug>&b=<slug>`): works for any two patterns automatically. To add a
  suggested pair to the Compare page, extend the suggestion list in `src/features/compare/ComparePage.tsx`.

### Generate AI prompts
`prompt(config)` in `docs.ts` returns the text shown in the inspector's "Use This Pattern" tab. Write it
as a professional brief for a coding assistant: the correct technical name (and the original name if it
differs), the visual behaviour, trigger, timing and easing **with the current parameter values**,
accessibility (including reduced motion), performance constraints and the expected final behaviour.
`describeConfig(schema, config)` from `@/engine/configuration/schema` formats parameter values
consistently. The contract test checks that the prompt changes with the configuration.

---

## Future expansion

The structure anticipates further collections without architectural change:

- **New collections** such as page transitions, scroll-driven animations, view transitions, form
  interactions, mobile gestures, advanced loading or accessibility patterns are new categories plus
  pattern folders. The taxonomy (`src/registry/taxonomy.ts`) already covers these triggers and motion
  types; extend its vocabularies when a genuinely new value is needed.
- **New input types** for scripts belong in the script builder and the pointer simulator, so every
  pattern can use them.
- **New Motion Lab tools** are components in `src/features/motion-lab` registered in its tool list.
- **Learning paths** are data in `src/features/learn/paths.ts`.
