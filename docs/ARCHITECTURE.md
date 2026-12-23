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
[Desktop application](#desktop-application) ·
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
works as before. The same build also runs as a desktop application for macOS, which brings that server part
with it (see [Desktop application](#desktop-application)). The application consists of:

- an **application shell** (`src/app`) with sidebar, top bar (breadcrumbs, theme toggle), routing and
  global shortcuts,
- **features** (`src/features/*`), one folder per screen or capability,
- a **pattern registry** (`src/registry`) that discovers the pattern folders in `src/patterns`,
- a **demonstration engine** (`src/engine`) that plays, pauses, seeks and simulates input for demos,
- **stores** (`src/stores`) for settings and personal data, persisted to `localStorage`,
- **content** (`src/content/glossary`) for the glossary,
- **languages** (`src/i18n`): English in the code, German as a translation that is loaded on demand,
- the **assistant** (`src/features/assistant`) and its local server part (`server/assistant`),
- the **desktop application** (`desktop/`): the window, the menu bar and everything else around the same build.

Routes (`src/app/router.tsx`):

| Route | Screen |
|---|---|
| `/` | Redirects to the last category (if "Remember last category" is on) or `/patterns` |
| `/patterns` · `/categories/:categoryId` · `/favorites` · `/recent` · `/collections/:collectionId` | Library (grid or list) with search, filters and sorting |
| `/patterns/:slug` | Inspector: live demo, playback, configuration, documentation tabs |
| `/collections` | Collections overview |
| `/compare?a=…&b=…` | Two patterns side by side |
| `/playground?tool=…` | Motion Lab (easing, spring, duration, stagger, transform, curve comparison) |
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
cannot take over or release each other's capture. The click that follows a captured press goes to the element that
holds the capture, as in a browser: a demo that takes the click away from its own buttons misses in its automatic run
too, instead of only in the hands of a person. Over nothing, the pointer counts as being over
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

**A change of the configuration** is seen live by the demo, but a run keeps the script it started with. When the
new configuration asks for another script (`scriptOutline` in `script/builder.ts` says the same script the same
way), the run would press what is no longer there and say what is no longer true: it starts afresh once the change
has rested for 350 ms (a slider changes many times a second), a paused run when it is resumed. A change the script
does not depend on interrupts nothing. The settings of the application (speed, captions, the pointer) are read while
a run goes on, not at its start. A script that fails ends its run and cleans up behind it: pointer, captions and
notices are gone, and the next press on Play starts from a clean state.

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
- Two things a page would fail on are checked wherever data comes from storage or from a file, with the
  helpers of `src/lib/storage.ts`. A *time* is a number a date can hold (`isTime`, `asTime`: at most 8.64e15
  milliseconds either way; formatting any other number throws). A *key* is never a name that every object has
  already (`isOwnKey`, `entriesOf`: not `constructor`, not `__proto__`), and a record is asked for a key of its
  own (`ownValue`, `Object.hasOwn`) instead of with `record[key]` or `in` wherever the key comes from a file,
  from storage or from the address bar (`/assistant/constructor` is no conversation). `formatDate` and
  `formatTime` show a dash for a value that is no moment in time instead of throwing.
- Library filters and the search query live in the URL (`src/stores/filters.ts`), not in storage, so
  views are shareable.
- Two windows of the application share this storage. A store follows what another window saved
  (`followOtherWindows`), so the window that saves last does not undo what the other one changed. A field that shows a
  stored text (the personal notes) writes only what was typed in it, never a mere difference from the store.
- Settings → Data exports favourites, collections, notes or a complete backup as JSON
  (`{ kind, version, exportedAt, … }`, code in `src/features/settings/backup.ts`). Reset clears everything
  after confirmation.

### The complete backup

It exists so that everything can be moved to another browser or to the desktop app, which shows the application
at another address and therefore starts with empty storage.

| Version | Holds |
|---|---|
| 1 | `data`: favourites, collections, notes, statuses, learning progress, presets, saved filters |
| 2 | version 1, plus the optional parts `settings` (the settings store), `assistant.preferences` (the assistant's preferences) and `assistant.conversations` (whole conversations as `types.ts` defines them, images included) |

It does not hold recently viewed, view counts, an API key (the browser never has one) or the usage statistics (the
local server keeps them outside the browser). A file of version 1 imports as before; a file of a newer version is
refused with a message.

- Import checks the whole file before it changes anything (`prepareImport`). Settings and preferences go through the
  stores' own `sanitizeSettings` and `sanitize`. Conversations are checked structurally (messages, items, parts,
  images): the id against `CONVERSATION_ID_PATTERN`, every time as a moment a date can hold, every image against
  `LIMITS` (PNG, JPEG, WebP or GIF; at most `LIMITS.imageBytes` each), every source of an answer as an address of
  the web (`isWebAddress`, because a source is shown as a link). An id or the key of an image is never a name that
  every object has already, and a message refers only to an image the conversation holds itself. One conversation
  that does not hold refuses the whole file, with its number and the field. The confirmation dialog lists what the
  file holds.
- A backup the application wrote is one it reads. The import therefore has one limit, the size of the file
  (`BACKUP_LIMITS.fileBytes`, 300 MiB), and counts nothing else: not the conversations, and not the messages or
  the pictures of a conversation. The application caps none of them itself (a request that is refused for its
  size leaves its message and its pictures in the stored conversation), so a count here would refuse a file the
  application had written. For the same reason what the import demands of a conversation is demanded where a
  conversation is made: the runner takes only an address of the web as a source (`sourcesOf` and `webSearch` in
  `runner.ts`). `backup.test.ts` reads back a conversation in every state the application stores.
- Export asks the import (`importRefusal(backup, bytes)`: the size of the file, then `prepareImport`). The file
  is written all the same. If the import would refuse it, the page says so in the import's own words, and for a
  file that is too large it says what helps (delete conversations, export again). A backup over 300 MiB cannot
  be imported; the limit is one of the import, not of what can be stored.
- A notice about the safety of data (a backup that is incomplete, one that cannot be imported, conversations
  that were not stored) stays until it is closed (`lasting()` in `SettingsPage.tsx`); the others go by themselves.
- What a file says about a conversation is taken as it stands: its instructions (`system`) and its tools are part of
  an append-only history, and an older conversation rightly has older ones, so the application cannot tell them from
  its own. The tools are checked for their form only (a list of definitions with a name); what a tool may be is
  decided where a request is sent (the endpoints check every tool of every request). This is the boundary of what
  an import can promise, and the dialog says so when a file holds conversations: import only a backup you exported
  yourself.
- Conversations are stored first (`importConversations` in the assistant store): it is the one step that works with
  the device and takes time, and if it fails nothing else has been changed. When the id exists, the conversation
  with the later `updated` time wins (a tie keeps the one on the device, and so does a conversation whose turn is
  running); nothing inside a conversation is edited, so the append-only history stays intact. Then library data is
  merged as before (`mergeImport`; it also merges learning progress and saved filters, existing entries win), and
  settings and assistant preferences are replaced by the file's; the language changes through `changeLanguage`.
  The result reports how many conversations were added and kept, and whether the device stored them
  (`stored: false`: they are there for this session only, and the page says so).
- Export tells when it is short. If the database of the conversations cannot be read, the session goes on in
  memory (`createConversationStore`), and a list of "all conversations" is then a list of this session's only:
  `collectBackup()` returns `incomplete: true` (`failed()` of the store), the file is still written, and the page
  says that the backup is incomplete.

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
- **A scroll area with a soft edge** (`src/components/ui/edge-bounce.tsx`, model in `src/lib/edge-bounce.ts`): the
  sidebar's navigation is the first to use it (`EdgeBounceScroller`, or the hook `useEdgeBounce` for an area with
  markup of its own). Scrolling stays the browser's: nothing is prevented, replayed or smoothed, so find in page, the
  keyboard, a focus that scrolls into view and assistive technology work as in any scroll area. What is added happens
  beyond the two ends only.
  - *What it does.* A scroll of the wheel that arrives at an end faster than 600 px/s overshoots (a spring with half of
    that velocity, never further than 80 px) and comes back; a wheel that keeps pushing against an end stretches the
    content through the rubber-band function of the engine (`src/engine/animation/rubber-band.ts`, shared with the
    pattern `rubber-band-overscroll`) and lets go 110 ms after its last event. A scroll back the other way gives the
    stretch or the bounce up there and then: the browser scrolls, and what is left of the offset is gone within
    about a tenth of a second (in one frame it would jump). That tenth of a second is counted from frame to frame,
    not from the wheel's events: a wheel that goes on turning back sends one before every frame, and counted from
    each of them the offset would stay. A stretch is also let go when the content no longer stands at the end it is
    stretched at (there is more to scroll under it, because a group was opened or the window made smaller): the
    browser scrolls again, and the content is not held out for as long as the wheel is turned. Only a scroll the
    wheel drives bounces: the keyboard, the
    Tab key, a script and a finger never do, and nothing bounces when nothing can scroll. The wheel is the person's: a
    wheel event that a script dispatches (the pointer of a demonstration inside such an area) scrolls nothing, and
    the area does not listen to it (`isTrusted`).
  - *One gesture, one bounce.* A wheel event is a distance and a time and nothing else: no browser says whether the
    fingers still move or a trackpad only sends what is left of a flick, for up to a second. The model tells it from
    the events. The speed of the wheel is taken by time: each step counts for the time since the one before, so
    events that arrive evenly, far apart or close together measure the same.
    - After an arrival bounce the wheel is ignored in that direction until it was quiet or clearly grows again, and
      only what follows a tail can be a second gesture: a sweep of the fingers that arrives early, while it still
      gets faster, has one bounce. A turn ends that gesture at once, also while the content still moves: the wheel
      that turned is judged by itself from its first step on.
    - A push whose wheel was faster than 250 px/s, is down to three quarters of its fastest and has only got slower
      for 100 ms (a speed up to a twentieth above the slowest so far is no rise) is the tail of a flick. It is let
      go there and then, and springs back as after any push, instead of holding the content out until the tail
      ends. A slower push is followed to its end, however
      it eases off: its steps are a few whole pixels, too coarse to tell a tail by.
    - A mouse wheel that is turned notch by notch is slower at one notch and faster at the next: it is followed for
      as long as it is turned, and after its bounce it is ignored until it was quiet.
    - A wheel that only runs out has not been quiet. While its gesture is spent, a step that comes later than the
      quiet time still belongs to it when the wheel just goes on, or more slowly: 0.8 to 1.5 times as long after the
      last step as that one came after the one before, by no larger a step, less than half a second later. A wheel
      that spins freely ticks like that until it stands still, and so do the last pixels of a tail.

    Each of these is a case in `src/lib/edge-bounce.test.ts`, with two checks over 12,000 flicks each (brisk ones and
    gentle ones, with events that arrive once a frame, twice a frame, unevenly and in bunches): out once and back,
    never a second time, never held out by the tail.
  - *Where the events cannot tell.* The rules above are drawn where a line had to be: a flick slower than about
    300 px/s is followed like a slow push, and holds the content out for as long as its tail lasts (more than a
    second and a half for one that fades slowly); a push faster than 250 px/s that eases off by a quarter for a
    tenth of a second is let go while the fingers still move;
    the ticks of a free-spinning wheel that come more than half a second apart push one by one; and a pause of
    110 ms or more inside a tail that does not fit the pace it was running out at starts a second movement. The
    quiet time counts from the time an event carries, not from the moment the page was handed it: an event that a
    browser hands over later than the quiet time finds the content on its way back and stretches it again from
    where it is, as a wheel does that is turned more slowly than that, notch by notch. They are
    limits of what a wheel event says, and `GROWTH`, `FLICK`, `TAIL_DECAY`, `TAIL_WINDOW` and `RUN_OUT` beside
    `EDGE_BOUNCE` are where they are moved.
  - *Structure.* The element that scrolls (`overscroll-behavior: contain`) holds a frame that cuts off along the
    scroll axis, and the frame holds the one element that moves. Without the frame, moving the content would change
    the height that can be scrolled. The content has a transform that moves nothing from the start, so a bounce
    changes a value and causes no layout at any point; `will-change` is set while it moves, and frames run only then.
  - *Where it stays out of the way.* With reduced motion (the application's setting or the system's, followed while
    the page is open) nothing moves, and a thin bar marks the reached end for a moment. The bar fades in and out: the
    rule that cuts every transition short while motion is reduced leaves this one alone (`src/index.css`), because a
    fade moves nothing. A scroll position outside its range means that the platform bounces by itself: the effect
    switches itself off until the application is loaded again (no browser is asked for its name), in every scroll
    area: one that was open when another saw it gives way with the next event it hears, and takes away what it was
    showing. An area that is hidden with its effects and shown again (`Activity`) starts at rest, with the setting
    as it is then.
  - *The feel* is a set of named values at the top of `src/lib/edge-bounce.ts` (`EDGE_BOUNCE`): the limit, the
    resistance, the spring, the threshold, the share of the velocity and the times.
  - *Tests.* The model with exact times in `src/lib/edge-bounce.test.ts`, which also holds the numbers of the
    specification as they ship, the rubber band worked out by hand for three distances (the function itself has
    its own cases in `src/engine/animation/rubber-band.test.ts`) and, for every value of `EDGE_BOUNCE`, a case that
    changes it and finds what happens changed by a number worked out by hand: a value that the model did not read
    where it is used could be tuned without effect; the scroll area in
    `src/components/ui/edge-bounce.test.tsx` and, for the platform's own bounce, `edge-bounce.platform.test.tsx`
    (a test's wheel is sent as a person's with `fromPerson`, `src/tests/person-events.ts`: nothing a test dispatches
    is trusted); a real wheel in two browsers in `tests/e2e/edge-bounce.spec.ts`. A test's wheel comes from outside
    the browser, 30 to 100 ms an event and later on a busy machine, so every gesture there checks what the page
    heard of it (`gesture`: no pause as long as the quiet time, no frames lost) and is sent again otherwise. A
    push has to be one stretch as well (`letGo`): a browser hands an event to the page some time after the time the
    event carries (for a test's events on a quiet machine 1 to 13 ms in WebKit and 16 to 58 ms in Chromium, measured),
    the scroll area lets a stretch go at the first frame that comes 110 ms after the time of the last event, and an
    event that was handed over later than that may have found the content let go (no frame before it can have seen
    a quiet wheel otherwise: the time a frame carries is never later than the moment it runs, measured in both
    browsers). A
    gesture has six tries at least, and more for as long as its test is younger than 75 s (`PATIENCE`; a test of
    that file may take two minutes): after that the next try that says nothing fails the test with the words that
    the machine is too busy, which is what happens when something else keeps the machine busy for that long. From
    95 s into its test on (`LAST_TRY`), a try that says nothing fails the test however few tries its gesture has
    had: a test sends two gestures, a try takes a few seconds, and the words are said before the test's two minutes
    are over.
    Whether a try counts is decided by what went in (the events, the frames the page was given, the scrolling it
    was told of), never by what the content did. An
    arrival is fast by construction (a whole step of 120 px, or a last jump of 100 px or more); a push is slower
    than a flick by construction (`slowPush`). A turn of the wheel is timed by when the page was handed it
    (`atTheTurn`, which also answers the furthest out the content had been by then), and the content is looked at
    once it has had a tenth of a second of frames since then (`afterTheTurn`): what is given up runs back with the
    frames, and a frame counts for 64 ms at most, so that time is counted frame by frame and not read off the
    clock. Less than 3 % is left by then; a content that was not given up has 19 % left or more in every try
    that counts, and the bound stands between the two (`LEFT`, 8 %). That the content is in its place afterwards
    and stays there is looked for by the frames as well, from the row that shows a quarter of a second of them
    since the turn: a row shows what the frame before it made, and after a page was held up for a moment the
    first row a quarter of a second after the turn by the clock can show a content with half a pixel still to
    go. A browser scrolls a frame or
    three after it has handed out the event, so the test of a bounce turns back once the page shows the content on
    its way out (when to turn is taken from what the page shows; whether the try counts is not: a bounce begins at
    the time of the scroll event that tells of the arrival, which is the moment the page is handed the step that
    arrived in Chromium and 6 to 20 ms later in WebKit, measured, and a try that looks at the content more than a
    quarter of a second after that says nothing: left alone, a bounce is back to a fifth of its furthest by then),
    and the test of a stretch
    turns back in one step and in three (a stretch that was merely let go is still out by a fifth after 0.18 s of
    frames, and a try that looks later than that says nothing). A flick against an edge is sent to Chromium only: WebKit gets each
    event of a test after the page's next frame, a frame early or late for its distance, which is as far as the
    events of a flick are apart. What the browser tests cannot see is the wheel that turns back with an event before
    every frame (a test's events are 30 ms and more apart): that is a case of the model's tests. Nor do they say
    exactly how fast a turn clears the content: their bound (less than 8 % left after a tenth of a second of
    frames) is passed by a turn a third slower. A turn twice as slow failed both tests in all 60 runs in the two
    browsers (15 runs of each test in each, measured), but nothing binds it to: it can fail only where the content
    is looked at within 0.14 s of frames (0.11 to 0.14 s on a machine that gives the page its frames, measured),
    and it passes where the content had come back a good way from its furthest point when the wheel turned
    (simulations with assumed timings found that in two to twelve tries in a hundred). That time is the model's
    test, frame by frame to the thousandth. What nothing here can drive is a real trackpad, a platform that bounces by itself and the find
    bar of a browser.
- **Deletes are held** (`src/components/ui/hold.tsx`; the pattern is `/patterns/press-and-hold`). A delete that
  asks for confirmation is a `HoldButton`, or a `HoldMenuItem` in a menu: held to the end (`HOLD.permanent`, or
  `HOLD.undoable` where an Undo follows) the action runs without a dialog; a click, a tap, a key or an activation by
  assistive technology calls `onAsk`, which opens the confirmation dialog. The dialog is what makes the delete
  usable without holding, so it stays: both paths call the same function. A delete that acts at once and offers
  Undo is left as it is.
  - *Where.* All personal data, the history (Settings), all conversations, one conversation (menu), the statistics,
    a request for a pattern, a collection (its card and its page), a saved preset (menu), and the own API key, which
    used to go at once although nothing can bring it back.
  - *What is not held.* A delete that acts at once and offers Undo: the history on its own page, a saved filter, a
    model on the list. And what puts built-in values back, which is no delete button: "Reset application
    preferences" and "Restore the built-in list" ask in their dialog as before (the second does remove the person's
    own list of models: it is the one of these that could be held as well), "Reset AI settings" and "Remove budget"
    act at once as before. Nor is what only forgets a place: "Remove" beside the shared key file and beside the
    project folder (the desktop application) takes a remembered path out of the settings and deletes nothing. The
    file and the folder stay where they are, and choosing them again brings back what was there.
  - *A click or a hold.* A press that ends within `HOLD.click` is a click, by the times of the events themselves and
    not of their handling: a click on a page that was busy for a moment is still a click. A pointer that lets go
    later, before the end, has given up: nothing happens, and a note at the control says so. The note is a bubble
    of its own: a new bubble is kept out of the way until its own place beside the control is worked out, and is
    never shown at a place that was worked out for other words. Put into the bubble of the hint, which
    is open when the pointer came and pressed at once, its longer text lay where the shorter one stood until the
    next frame moved it: over the control, and a press that came then was the bubble's. A bubble that goes keeps its
    words until it is gone: the note does not turn into the hint while it fades. A key that is let go
    before the end asks, whenever it is let go: nobody is asked to time a key. An entry of a menu is held with the
    pointer; chosen with the keyboard it asks. A press is over when the pointer comes up, not at the click that may
    follow: the events of a finger come in the order down, up, leave, click, so a tap on an entry asks (the leave
    after the up is no slide off the entry), and a release that no click follows lets nothing run on.
  - *One press, without a break.* Every press starts from nothing: what an earlier press had filled is no head
    start. A hold ends without doing anything when the pointer leaves the control or slides off it (a finger keeps
    what it touched first as the target of its events, so its distance from the control decides), when the pointer
    is cancelled, when the focus or the window is lost, when the page is hidden, when the control is switched off,
    and on Escape. That Escape is the hold's own: it is taken on the window before any layer of the shell hears it,
    so the dialog or the menu around the control stays open (`endsHold`; a key that the script of a demonstration
    presses is not the person's). The release of a press that was given up, or that has run its action already,
    chooses nothing: an entry is still there while its menu fades out. The other mouse button never starts a hold,
    and a press of the mouse that brings up the menu of the system (Control and a click on a Mac) was never one: it
    is given up, and the menu is the person's. A finger or a pen brings that menu up by resting on the control:
    there it is kept away.
  - *What can go wrong under a hold.* The timer that empties the bar is set before the action runs: an action that
    throws leaves no full bar, and no control out of reach, behind. A control that is hidden with its effects in the
    middle of a hold, or while its bar is full (`Activity`), is at rest when it is shown again.
  - *The bar* is a second copy of the label in the colours of a filled error surface, revealed with `clip-path`, so
    the label is readable under the bar and beside it. It fills evenly (how much is left can be seen) and runs back
    when a hold is given up; with reduced motion it fills and does not run back. One late frame counts for a tenth
    of a second at most: a page that hung does not finish a hold. And no frame counts time from before the press:
    the frame a press is handed out in can have begun before it, and the hold is counted from the press.
  - *Tests.* The component with exact times in `src/components/ui/hold.test.tsx`; each place in the tests of its
    feature; a real mouse, keyboard and finger in two browsers in `tests/e2e/hold.spec.ts`. A hold never takes less
    than its time and can take longer on a busy machine, so no check there waits for a number of milliseconds and
    hopes: `holdToTheEnd` keeps the control pressed until the page says that the hold has run, and answers how long
    that took by the page's clock; `stopwatch` notes when each press went down and came up and the moment the data
    went, and asks for no frames of its own (a page that draws all the time hands a hold its first frame at once; a
    page at rest, as a person finds it, can hand it one that began before the press); `states` notes every state
    the control went through (`data-hold`: `idle`, `holding`, `rewinding`, `done`) with its time. The test of a
    second press while the bar still runs back counts a try by what went in: from the frames the page had it works
    out the least the bar was filled and the most it can have run back when the page was handed the second press,
    and a try that left less than a tenth of a second of the way back is given up with Escape and sent again. The
    lower bound of a hold (its time less 3 ms for the clocks) notices a hold that is clearly short: from the press
    to the write a page takes 1 to 23 ms longer than the hold on the machine these were written on, so one that
    ends a few milliseconds early passes there (that a hold does not end a millisecond before its time is a unit
    test's to show, with frames it hands out itself). Where the note lies is asked at the moment
    of the release itself, once the application has dealt with it: what a press would meet then is the button. What
    the bubble says is written down change by change, from the release until it is gone.
    That no time from before a press counts is the unit test's to show, with frames it hands out itself: in the
    two browsers of the tests a hold did not end early with the old counting either (measured, `PROGRESS.md`).
    That a bar does not run back with reduced motion is the difference of two such lists, one with
    motion and one without. The label's contrast under and beside the bar is measured from pixels, in the light and
    in the dark theme (the theme follows the system's colour scheme there: stored settings are not written twice).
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
 ModelSettings the list of models                models.ts       the list of models in use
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
application is built to send: a model from the list in use, an effort level, text and pictures of
the allowed types and sizes, the application's own tool definitions and the web search tool, and no system
message other than the web-search switch. The client that carries the key talks to `https://api.anthropic.com` and
nowhere else: the address is fixed in the code, so no variable of the environment can send the key to another
server. `protocol.ts` is shared by both sides and imports nothing.

**Models.** `MODELS` in `protocol.ts` is the built-in list: id, name, whether the API offers a fallback for the
model, its prices, and the older ids it took the place of (`replaces`). The user can keep a list of their own
instead (Settings → AI assistant → Models, `ModelSettings.tsx`); `server/assistant/models.ts` stores it as
`models.json` in the configuration folder, where it holds for the browser version at every address and for the
desktop application alike. The status names the list in use, and the page takes everything from it: pickers, names,
prices, the colours of the statistics (by the place in the list). The chat endpoint checks every request against the
same list and asks no other model.
- *An older choice moves on.* The preferences keep the id that was chosen. `resolveModel` finds the entry for it: the
  model itself, the one that replaced it, otherwise the default model. A conversation answered by a model that is no
  longer on the list goes on with the model chosen now; its history is accepted unchanged.
- *What the API can say.* **Look up at Anthropic** lists the models of the key (`GET /models/available`; asking is
  free). `describeModel` marks what the assistant needs and a model lacks (adaptive thinking with all five levels,
  pictures, web search); without the thinking modes it cannot be added. The API names no prices: they are typed in,
  with the prices of the model it replaces as a starting point, and they only feed the estimate.
- *Changed in two places.* The editor changes the list as it is at that moment, not the list it shows: it asks for the
  status first and applies the one change (add, replace, remove, put back), so what another window or the other form of
  the application has done stays. The page asks for the status again when its window gets the focus, and when a request
  was refused because the model is no longer on the list.
- *A file edited by hand* is read with `parseModels`, which accepts a complete, valid list or nothing. Otherwise the
  built-in list is used, Settings says so, and the file is left as it is.
- *A new model in the code*: add it to `MODELS` (with `replaces` when it takes over from another), check its prices
  and what it supports in Anthropic's documentation, and set `PRICES_AS_OF`.

**When a request fails**, the page gets one of the codes of `ErrorCode` (`protocol.ts`) and says what can be done
about it (`errorText` in `Thread.tsx`): no key, a refused key, a model the key does not reach (`unknown_model`), an
account without credit (`billing`), a rate limit, an overloaded API, a request that is too large, no connection. The
API also reports an error inside an answer that has already begun, without a status: `handler.ts` tells it by its type
(`STREAM_ERRORS`). A message of the API passes through `redact` before it leaves the server part.

| Endpoint | Purpose |
|---|---|
| `GET /api/assistant/status` | Is the server there, is a key configured, where does it come from, which models are on the list, is this test mode |
| `POST /api/assistant/chat` | One request to the model; the answer streams back as newline-delimited JSON |
| `POST /api/assistant/test` | A minimal request that checks the key |
| `PUT` · `DELETE /api/assistant/key` | Save or remove the own key |
| `GET /api/assistant/models/available` | The models the key can use, the newest first |
| `PUT` · `DELETE /api/assistant/models` | Save an own list of models, or go back to the built-in one |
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
answered may change. An answer the API paused (`pause_turn`) is such a turn as well: when it was interrupted, the next
attempt continues it instead of asking again. The scripted server enforces the rule as the API does: the signature of
its reasoning blocks is a hash of everything before them, and a request whose history was changed is refused
(`checkReasoning` in `mock.ts`), so every browser test of the assistant also tests this.

**The reasoning comes late.** The newer models send the summary of their reasoning only once it is complete; until
then the stream carries an empty piece about once a second. The runner takes such a piece for thinking (`silent`),
and the page shows it as such instead of nothing.

**Several windows** (`windows.ts`). Each window holds the conversations it shows in memory and stores them whole.
They tell each other over a `BroadcastChannel` what they stored or deleted, and a conversation in which a turn runs
belongs to the window that runs it, held by a lock (`navigator.locks`) the browser releases even when the window
crashes. Elsewhere the conversation can be read; its message field waits until the turn is over.
- *Asked at the same moment.* A window stores a question only once it holds the lock. The one that comes second waits,
  reads what the first has stored and puts its question behind that (`catchUp` in `store.ts`). Stop withdraws a
  question that still waits.
- *Every other change* (a new name, a decision about a proposal, an import) takes the same lock for a moment and is made
  to what is stored then (`amend`). While another window is answering, it is refused, and the page says so.
- *The end of a turn* is told when its last save is written, so nobody takes the answer for broken off; and another
  window lets somebody ask only once it has read that end. A turn never begins on a state older than the stored one,
  even if a message was lost.
- *What a window reads for another one's sake* is read again when it has stored something itself in the meantime.
- *Deleted elsewhere.* A window that was still writing something of a conversation another one deletes stops, and
  deletes it once more behind that.
- *Refused.* A browser that stores nothing for a site refuses locks and databases as well. A window is on its own then,
  and everything lives for the session.

**Storing** (`persistence.ts`). Reads and writes are done one after the other, in the order they were asked for: the
version saved last stays, also when an earlier save fails late. A save that fails is reported and concerns that
conversation only: it stays complete in memory and is tried again with the next change. A conversation counts as
deleted when the database has deleted it, or when the database never had it.

**Tools** (`tools.ts`): `search_library`, `get_pattern`, `show_patterns`, `propose_pattern`,
`deliver_prompt`, and Anthropic's web search (off unless the user allows it; its sources appear under the
answer). Tool input streams in while it is written and is validated by the application before anything acts
on it.
What a tool tells the model is the English source. Where the application speaks German, the names somebody sees on
their screen are added next to the English ones (`german_name`, `german_label`, `german_presets`): asked what can be
set, the model can name it as it stands there.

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

## Desktop application

`npm run app:build` turns the application into a Mac application: one window that shows the ordinary build
(`dist/`), with the assistant's endpoints running inside it. It is built with Electron, for this Mac (Apple
Silicon), signed locally, and updated by building it again. Nothing in `src/` is written twice: the page in
the window is the page a browser gets, and the few places where the two differ ask `desktopApp`
(`src/lib/desktop-app.ts`), which is `null` in a browser.

```
 window (the build in dist/)                    main process (desktop/, bundled into dist-desktop/main.cjs)
 ───────────────────────────                    ──────────────────────────────────────────────────────────
 ui-live-dictionary://app/patterns/tooltip  ──▶ protocol.ts   the application's own protocol
                                                 serve.ts        a file, a page, or an endpoint?
                                                 static.ts       files of dist/, the page with its policy
 fetch('/api/assistant/…')                  ──▶ bridge.ts     hands the request to server/assistant ──▶ Anthropic API
                                                 context.ts      key file, requests folder, "already there?"
 window.uldDesktop (preload.ts)             ──▶ ipc.ts        appearance, the two settings of the application
        ◀── commands of the menu bar ────────    menu.ts · labels.ts · context-menu.ts
                                                 security.ts     what the window may do
                                                 downloads.ts    saving a file the page hands over
                                                 leave.ts        the end: what is open is noted first
                                                 window-state.ts where the window was, language and theme
                                                 look.ts         dialogs and menus in the theme of the application
```

**One address.** The window loads `ui-live-dictionary://app/…`, a protocol that exists inside the application
only (`protocol.ts` registers it as a standard, secure scheme with fetch and streaming). The address never
changes, which is what keeps `localStorage` and IndexedDB across restarts and new builds. A request for a page
gets `index.html` and the router shows the route; a script, a font or data that is missing is a 404, never the
page (`static.ts`, `serve.ts`). The same address opens the application from outside: the share link the
inspector copies is `ui-live-dictionary://app/patterns/<slug>…`, the package claims the scheme, and
`routeOfLink` (`origin.ts`) reads the route of such a link (never an endpoint, never another host).

**No server, no port.** The assistant's endpoints are the code of `server/assistant`, unchanged. They are
written against the few parts of a request and an answer they use (`AssistantRequest`, `AssistantResponse` in
`guard.ts`); Node's HTTP objects have them, and so has `bridge.ts`, which turns a request of the protocol into
one and streams the answer back while it is written. `context.ts` answers what a project folder settles for
the dev server: the shared key file is the one chosen in the settings (instead of `ASSISTANT_ENV_FILE`),
pattern requests go into the chosen project folder or into the application's data folder, and "the library
already has this pattern" is answered by the list of patterns the application was built with
(`dist-desktop/patterns.json`) and, when a project folder is chosen, by that folder too. The key file, the
usage ledger and `desktop.json` (the two chosen places, no secret) share the user's configuration folder with
the dev server, so both count into one ledger. The endpoints' test suite
(`server/assistant/endpoints.suite.ts`) runs over both ways of delivery.

**When nobody waits any more.** On a web server a request that is given up closes its connection, and the
endpoints stop the request to the API (`close`). A protocol of this kind has no connection to close. Measured
with Electron 45: once an answer has begun, cancelling it reaches the handler (the stream of the answer is
cancelled); but while the handler has not answered yet (the assistant is still waiting for the first event of
the API), it is never told that the page gave the request up, not through the request's signal and not when
the window is destroyed, and the request to the API would run on and be paid for. So the page says it itself:

- `openChat` (`src/features/assistant/chat.ts`) names each chat request (`x-assistant-request`, a random id)
  and, when its signal aborts before the answer has begun, sends that name over the bridge
  (`desktopApp.requestGivenUp`, the one-way message `uld:assistant:given-up`, checked in `ipc.ts` like every
  other message).
- `serve.ts` keeps the answers that are still open by that name (`openAnswers()`): `hangUp(name)` ends one,
  `hangUp()` ends all of them, and a name that arrives before its request is remembered for a moment. The
  bridge (`passToAssistant`) turns a hang-up into what the endpoints know: the response is `destroyed` and
  emits `close`.
- `main.ts` hangs up everything when the window is closed, when its page stopped working and when the
  application quits, and what the page before had asked when the window is loaded again.
- The end of the application is `leave.ts`: the first request to quit is held up until what was open has its
  note in the usage ledger (three seconds at most), and so is every further one in the meantime (a second ⌘Q),
  because one that went through would take the process away while the note is written. Then the application
  asks itself to quit once more, and that time it does.

The chat endpoint (`chat()` in `handler.ts`) draws the line at the moment the request leaves for the API. A
request that is given up before that, while it is read or while the key is looked up, is not sent and not
counted: nothing was asked of the model, so there is nothing to stop and no cost that could be unknown. It
asks `destroyed` at both moments, because a `close` that has happened is not repeated for a listener that
comes later. From then on the request is on its way: giving it up stops it, and it is counted like any stopped
request (`outcome: 'stopped'`, nothing known about its tokens). `server/assistant/unsent.test.ts` holds both
sides of that line against a stand-in for the SDK. `globalThis.__uldTest.waiting()` tells a test how many
answers are open.

**Who may call** has a second form (`assertDesktopApplication`): the request must be for the application's
host and carry the application's header, and where the browser engine names an origin or a site it must be the
application's own. Measured with Electron 45 on a protocol of this kind: its handler gets neither `Host`,
`Origin` nor `Sec-Fetch-*` for any request, also not for one of the application's own page (which is why the
bridge names the host, and why `serve.ts` falls back to `Accept` to tell a page from a file); and a page of
another origin cannot send the application's header, because the preflight for it fails before the handler is
asked. So the promise rests on that header, on the protocol being unreachable for any other program or
website, and on the window showing nothing but the application.

**What the window may do** (`security.ts`, `static.ts`, the window's options in `main.ts`):

- The page runs sandboxed, without Node, with context isolation. All it knows of the application around it is
  `window.uldDesktop` (`preload.ts`): its build, its appearance to report, the commands of the menu bar to
  receive, and the settings below. Each message is checked where it arrives (`ipc.ts`): it must come from the
  top page of the application's own window, showing the application's own address, and what it carries is
  parsed. The window never names a path and never gets the key.
- The window never leaves the application. A link to the web or to mail opens in the person's browser or mail
  program (`https:`, `http:`, `mailto:` and nothing else); a page of the application that is asked for in a
  new window (a ⌘-click) is shown in the one window; a file dropped on the window is not opened; no second
  window, no embedded content.
- A page is granted nothing a website could ask for, with two exceptions for the application's own buttons:
  writing to the clipboard, and filling the screen (the full-screen view of a demonstration).
- It reaches no network: the content security policy of the page allows the application's own address only,
  and the session cancels every request to `http`, `https`, `ws`, `wss`, `ftp` and `file` addresses whatever a
  page says. The one connection of the application, to the Anthropic API, is made by the main process.
- A file the page saves (a backup, the statistics as CSV) arrives as a download of a `blob:` address of the
  application; `downloads.ts` writes it to a folder of the application's own data (`saving/`) and then asks
  where it should go. Anything else that tries to download is cancelled, a download that breaks off is reported,
  and what a run that ended in the middle left in that folder is removed at the next start. The name that is
  suggested is only a name (`safeFileName`): no folder, nothing that cannot be seen (control characters, and the
  characters that turn the direction of a text around and could show another ending than the file has), never
  hidden, and at most 200 bytes, cut before its ending and never inside a character.
- A page of the application is always `index.html` with its policy. No other file is served as a page: a
  request for `/Index.html` or any `.html` file gets the page like every route does (`static.ts`), so nothing
  in `dist/` can be shown without the content security policy. A picture in SVG format is served with a policy
  of its own that runs nothing in it.
- What a request over the bridge answers when it fails names no path: the real error goes to the log of the
  main process, the window gets one fixed sentence (`FAILED` in `ipc.ts`).

**Mac integration.**

- *Title bar.* The window has no title bar of its own (`titleBarStyle: 'hidden'`); the window buttons sit in
  the head of the sidebar. `src/main.tsx` sets `data-desktop="mac"` on `<html>`, and the section "Desktop
  application" of `src/index.css` does the rest: `--window-bar` (the height of the top bar) and
  `--window-controls-width` (96 px), a strip at the top of the sidebar, room for the buttons in the top bar
  when the sidebar is collapsed or absent, and what can be dragged (`data-window-drag`; controls and anything
  under an open dialog are not). While the window fills the screen (`data-window-fullscreen`) the buttons are
  hidden and the layout is the one of the browser. In a browser none of these attributes exist and no rule
  applies. Use the `desktop:` variant for a class that is meant for the application only.
- *Menu bar.* `menu.ts` builds it from `labels.ts` (English and German). It follows the language of the
  application: the page reports its language and its theme (`DesktopIntegration.tsx`), and the menu is rebuilt.
  Its items are what the system does for every application, or a way into the page: a destination, back and
  forward, zoom, find on this page, the keyboard shortcuts. A command reaches the page as a `DesktopCommand`
  (`uld:command`). The application's own shortcuts ⌘K and ⌘B have no key in the menu bar, because the menu
  would take the key before the page hears of it.
- *Find on this page* (`src/features/find/`) replaces what a browser brings: it collects the matches as ranges
  (what a person can read; see the limits documented in `search.ts`), colours them with the CSS Custom
  Highlight API and follows the page while the bar is open. It is mounted only in the desktop application.
  What the shell shows for a moment only is left out (`data-find-ignore`: the bar itself, every tooltip, the
  notices), so the count does not change while nothing on the page did. Only a new query and a step scroll the
  page; a change the page makes on its own (an answer that is being written) is counted and never moves it.
- *Context menu.* `context-menu.ts` offers what people expect in a text field, for a selection and for a link
  to the web, and nothing where there is nothing to offer.
- *Light and dark.* The colour behind the page follows the theme the page reports, so the window never
  flashes white. Menus and dialogs of the system are shown in the theme of the application for as long as they
  are open (`look.ts`). The look is not kept forced: Electron has one switch for it
  (`nativeTheme.themeSource`), and what it forces the page also sees as the system's preference, from which
  the application resolves its "System" theme.
- *Window.* `window-state.ts` remembers where the window was and how large (it comes back there if enough of
  it is on a display that still exists), and the language and theme, so that the menu bar and the background
  are right before the page has loaded. One window, one instance: a second start shows the first. A window
  whose page stopped working is loaded again; if that happens twice within half a minute the person is told
  instead. A start that fails ends the application with a message: it never runs on without a window, and no
  window is opened any more once the application is quitting. A command of the menu bar for a page that is
  still loading waits for it (`main.ts`, and once more in `preload.ts` for a page that does not listen yet).
- *About.* The About page shows version, build time and commit (`dist-desktop/build.json`), because the
  application contains the library as it was when it was built.

**The two settings of the application** (Settings → AI assistant, `DesktopSettings.tsx`, `settings.ts`,
`config.ts`): the *shared key file* (a dotenv file with `ANTHROPIC_API_KEY` that other tools use too; only its
place is remembered, the key is read from it for each request) and the *project folder* (the working copy of
the library; pattern requests are written into its `pattern-requests/`, where Claude Code finds them). Both
are chosen with a dialog of the system, checked in the main process (the file must hold a key, the folder must
be the project), and shown to the page with the home folder shortened to `~`. A key saved in the settings
works as in the browser.

**Build and package** (`scripts/`):

| Command | Does |
|---|---|
| `npm run app:compile` | `build-desktop.mjs`: bundles `desktop/main.ts` and `desktop/preload.ts` into `dist-desktop/` (CommonJS, everything inlined except Electron), and writes `patterns.json` and `build.json` |
| `npm run app:dev` | builds and starts the application from the project folder. It has a profile of its own ("UI Live Dictionary (Development)": favourites, settings, conversations), and it shares the configuration folder with the installed application and the dev server: the key file, the list of models, the statistics and the two settings of the application |
| `npm run app:build` | `package-desktop.mjs`: `release/mac-arm64/UI Live Dictionary.app` and a `.dmg`, signed locally |
| `npm run app:check` | `check-release.mjs`: checks that package (see [Testing](#testing)) |
| `npm run app:test` · `npm run app:test:packaged` | the application's end-to-end tests, from the project folder or against the packaged variant for tests |
| `npm run app:icon -- <a\|b\|c>` | `build-icon.mjs`: builds `desktop/resources/icon.icns` from one of the drawings next to it |

The package holds `dist/`, `dist-desktop/` and `package.json` in one archive, and no `node_modules`. Its
switches (Electron fuses) are set so that it cannot be used as Node (`ELECTRON_RUN_AS_NODE`, `NODE_OPTIONS`),
no debugger attaches (`--inspect`), it runs its own archive and nothing else, and it checks that the archive is
unchanged. The installed application is not driven from outside either: asked for a debugging port
(`--remote-debugging-port`, `--remote-debugging-pipe`, `--remote-debugging-address`), it drops the switch and
ends at once with a message instead of starting (`mayBeDriven` and `DRIVING_SWITCHES` in `security.ts`, the
first lines of `main.ts`). Because the automated tests
need a debugger, there is a second package for them (`--test`): the same application with that one switch the
other way, under a name and an identifier of its own, claiming no links, and starting only with a home of its
own (`desktop/test-entry.cjs`).

The description of the application (`Info.plist`) claims only what the application uses. An Electron
application says by default that it may ask for the camera, the microphone, audio capture and Bluetooth, and
claims exceptions from the system's rules for connections; the packaging script removes all of these before
the application is signed. No file for automatic updates is written beside the disk image.

The signature is a local one ("ad hoc"): the application runs on the Mac that built it, without an Apple
account. It is not signed for distribution and not notarised.

`overrides` in `package.json` give the packaging tool newer versions of a few packages than it asks for itself (`tar`,
`minimatch`, `plist`, `semver`), because the ones it brings along have known vulnerabilities. None of them is part of
the application. Where older packages of the same tree need the older interface, the override names the major version it
applies to (`minimatch@9`, `semver@7`). After an update of electron-builder: take them out, run `npm audit`, and keep only
what is still needed; then `npm run app:build` and `npm run app:check`.

**Tests never touch a person's data.** With `ULD_TEST_HOME=<folder>` (`test-home.ts`) the application takes
that folder as its home: the configuration folder with the key file and the ledger, its profile and its
downloads live there, and every `ANTHROPIC_*` variable of the environment is dropped. The folder must be one
of a test's own: an absolute path to a folder that exists, and neither the home folder of the person who uses
the computer nor a folder that holds it (`refusedTestHome`; otherwise the application ends with a message).
Its window then opens without taking the keyboard and all but a corner of it beyond the edge of the screen
(`ULD_TEST_WINDOW=onscreen` keeps it in view, `ULD_TEST_FOREGROUND=1` makes it an ordinary window). What the
application would do outside its window is recorded instead of done (`test-hooks.ts`, `globalThis.__uldTest`
in the main process): opened links, shown folders, saved files, context menus and messages; the answers of
the file dialogs come from there too. `ASSISTANT_MOCK=1` selects the scripted assistant, as on the preview
server. The tests' own start (`tests/app/fixtures.ts`) hands the application no `ANTHROPIC_*`, `ASSISTANT_*`
or `ULD_*` variable but the ones it sets.

One start has no home of a test, because it has to be the application as people start it: the release check
asks the installed application for a debugging port, which it must refuse. Its `HOME` and its profile are
temporary folders all the same, and the check compares the person's configuration folder with what it was
before (names, sizes and times; nothing in it is opened) and makes sure that no profile of the installed
application appeared.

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
| Server | `server/**/*.test.ts` | Vitest in Node (`// @vitest-environment node`): the guard, request files, the usage ledger and the endpoints on a real local server, with temporary folders, without a key and without the API. Every folder the endpoints read or write is named in the context a test builds (`configDirectory`, `ledger`, `requestsDirectory`), so a test cannot reach the user's configuration folder whatever the home folder of its process is. The home folder is set only for how paths are shown (`~/…`), which is why the tests run with one process per file (`pool: 'forks'`). |
| Desktop application | `desktop/**/*.test.ts` | Vitest in Node: the modules of the main process that decide something (what the protocol answers, the bridge, the two settings, downloads, menu bar, context menu and labels, window state, the rules of the window, the look of system parts, links that open the application), and the endpoints' suite once more through the bridge. Electron is replaced where a module needs it. `main.ts`, `preload.ts` and `protocol.ts` only connect these modules to Electron; the end-to-end tests of the application run them. |
| Languages | `src/i18n/*.test.ts(x)` | Every text has a German translation; every pattern's German files match its English ones (see [I18N.md](I18N.md#checks)). |
| Pattern contract | `src/tests/pattern-contract.tsx` | `describePatternContract(slug)` — run for every pattern by the registry test and by generated pattern tests. Builds the script for every single setting (`singleSettings`): each step has a duration, and no notice repeats the caption below it. Mounts each demo in strict mode (as the development server does): it must not take the focus, and must show the same text as without strict mode. Use `renderDemo(slug, options)` for behaviour tests. |
| Styles | `src/styles/*.test.ts` | Reads every class of the application: a colour class names a colour of the theme, and a focus outline has a style beside its width. Tailwind writes no rule for the one and an invisible outline for the other, and says nothing about either. |
| Code examples | `src/registry/examples.test.ts` | Compiles every TypeScript example of the documentation, strictly, for the defaults and for every single setting (in memory, about three seconds). An example that imports from another tab finds it there. |
| Demo conventions | `src/registry/focus-conventions.test.ts` | Reads the source of every demo: none asks the browser for the focus directly (`document.activeElement`, `matches(':focus-visible')`, a focus selector written by hand), and none writes to the clipboard except for a press of the person (`event.isTrusted`), reads it or copies through the document. |
| End-to-end | `tests/e2e/*.spec.ts` | Playwright, Chromium and WebKit, against the production build (`playwright.config.ts` builds and serves on port 5399, with `ASSISTANT_MOCK=1`). |
| End-to-end, desktop | `tests/app/*.spec.ts` | Playwright drives the application itself (`playwright.app.config.ts`, `npm run app:test`), each test with a home of its own and the scripted assistant. `npm run app:test:packaged` runs the same tests against the packaged variant for tests. |
| The package | `scripts/check-release.mjs` | `npm run app:check`, after `npm run app:build`. It first tries its searches on files made for it (a search that finds nothing proves nothing otherwise), then checks what the packaged application says it is (name, identifier, links, no claim it does not use), its signature and switches, what is in it file by file (the two builds of this working copy and nothing else; no key, no home path, nobody's name, in the package, the whole application and the disk image), every link in it (each leads to something inside the application; the one link of the disk image that leaves it is the one to the Applications folder), that it starts with a temporary home and works (114 patterns, the scripted assistant, nothing reached outside, a demonstration plays), that the switches hold (`--inspect`, `ELECTRON_RUN_AS_NODE`, `NODE_OPTIONS`, and no start with a debugging port), and at the end that the configuration folder of the person who ran the check is as it was and that the check made no profile of the installed application. |

An audit sees only what is on the screen. axe decides the colour contrast and the size of a target only for what
is visible, and the pages scroll inside the shell (`main`), so an audit of a page as it loads covers the first
screen and says nothing about the rest. Every audit therefore calls `unfold` (`tests/e2e/helpers.ts`) first: it
makes the window as tall as the page, lets an area with a height of its own (a code block, the list of the
command palette) show all it holds, waits for what is mounted only near the window and until nothing fades or
changes colour any more (`settled`), and puts everything back afterwards. The application's own audits
(`tests/app/a11y.spec.ts`) do the same after giving the window a size Playwright knows. What a page shows only for a
while is audited in that state and held there: a demonstration is
paused while its notice is up, a menu is audited with the keyboard on its item, a dialog while it is open. A
status colour that is used as text has a text tone of its own for the same reason (`DESIGN_SYSTEM.md`,
Accessibility adjustments).

Inside a stage axe needs more help, because the layer of the simulated pointer covers everything and the canvas has
a pattern: a text with either behind or over it is *undecided*, which fails nothing. `auditStages` (`a11y.spec.ts`)
takes both away and lets axe decide the contrast of every demonstration. What axe never decides is measured from
pixels in `contrast.spec.ts`: text on a picture or a gradient, behind a faded ancestor, a placeholder. It takes one
picture of the stage with its texts and one with the texts transparent; where they differ there is a glyph, and the
second picture shows what lies behind it. `src/styles/colour-classes.test.ts` fails on a class whose colour the theme
does not have: Tailwind writes no rule for it and says nothing. The tests look at a demonstration at rest (and at the
Tilt Card under the pointer). What it shows while it plays was measured the same way once, every 600 ms in both
themes (`DESIGN_SYSTEM.md`), and is not part of the tests.

A script proves only that a demonstration works for the script. A strip that captured the pointer with every press
took the click away from the days in it: nobody could choose a day with the mouse while every test was green. `hands`
therefore uses the mouse and the keyboard as a person does. It presses up to 24 controls of every pattern and asks
where the click went (a control that nothing covers and that is not switched off has to get it); it drags everything
that can be dragged, first with the other mouse button, which must do nothing; and it walks through every pattern with
Tab. Whether a stop shows the focus is measured, not read from the styles (`walkWithTab`): one picture of the place
with the focus and one without must differ. `a11y` walks through every page of the application the same way,
`assistant` and `statistics` through theirs.

End-to-end suites: `patterns` (every demo: automatic playback, pause/resume, finish, reset, manual mode;
speed, loop, configuration, reduced motion, scroll-driven animations at 2×; every demonstration played in the widest
stage, 1132 px, with every press landing — Chromium only), `hands` (every control pressed with a real mouse, every
drag in both browsers, the Tab key through every demonstration), `controls` (the inspector's own controls while a
demonstration runs: a changed parameter, Manual and Step Through, notes, colours, the browser's keys), `layout` (every demonstration, both sides of its
comparison, drawn at 20 stage sizes from 482 × 400 to 1132 × 560 px in both languages and looked at by
`inspectStages` (`layout.ts`): a control or a text cut off or covered, two texts on each other, an area that scrolls
sideways, a part that must show whole; what a demonstration shows on purpose is listed with its reason —
Chromium only), `cards` (hover previews),
`library` (search, filters, shortcuts, palette, Quick Look), `shell` (theme toggle and circular reveal,
sidebar groups and rail menu, breadcrumbs, contrast checker), `compare` (side-by-side sizes, focus isolation, and
both sides of every comparison playing at their narrowest with every press landing — Chromium only), `persistence`,
`journey` (the complete user journey), `a11y` (the visible keyboard focus and axe audits
of every page, every tab of the documentation, every tool of the Motion Lab and every demo in both themes; the
notice of a playing demonstration and Quick Look, both held still; the step mode; dialogs; focus), `contrast` (the
texts inside every stage measured from pixels, both themes, Chromium only),
`responsive` (320–2560 px),
`performance` (no frame loops while idle, cleanup after playback and navigation, off-screen pausing),
`backup` (settings, preferences and conversations with their pictures through a backup and a delete; files that
are refused before anything changes), `clipboard` (a Copy that the script of a demonstration presses shows the
copy and writes nothing, the person's own press copies; what the page would write is recorded, never written),
`find` (find on this page, with a stand-in for the desktop application: counting, stepping, what is not
searched, tooltips and notices left out, no scrolling for a change the page made on its own, axe),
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
requests the API would reject for their structure or for a changed history. What it refused is on record, and after
every test of the assistant the record has to be empty. A keyword in the message chooses the script
(`mock:search`, `mock:propose`, `mock:web`, `mock:error`, `mock:wait` for an answer that does not begin, …; the file lists them); any other message is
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
2. Add the German entry under the same id in `src/content/glossary/de/` (the file with the same name; see
   [I18N.md](I18N.md)).
3. Optional: add a small visual demonstration to `src/components/glossary/term-demos.tsx` (register it in
   `DEMOS`) and set `demo` to its id.
4. `npm test` — `src/content/glossary/glossary.test.ts` checks ids, completeness, sorting, links, demos
   and references, `glossary.de.test.ts` the German entries. The entry appears in the glossary, the command
   palette and wherever its term or aliases occur in pattern documentation.
5. To add a glossary **category**, extend `GLOSSARY_CATEGORIES` in `types.ts`, create its file in both languages and
   add them to `entries.ts` and `de/index.ts`, and give it a colour in `CATEGORY_DOT` (`GlossaryPage.tsx`).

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
