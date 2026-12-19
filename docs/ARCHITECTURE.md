# UI Live Dictionary — Developer Documentation

This document explains how the application is built and how to extend it. For installation and the
command list see the [README](../README.md); for the rules of writing a pattern see
[PATTERN_AUTHORING.md](PATTERN_AUTHORING.md).

Contents:
[Overview](#overview) ·
[Architecture](#architecture) ·
[Pattern registry](#pattern-registry) ·
[Demonstration engine](#demonstration-engine) ·
[Configuration schema](#configuration-schema) ·
[Persistence model](#persistence-model) ·
[Design tokens](#design-tokens) ·
[Search](#search) ·
[Testing](#testing) ·
[How to…](#how-to) ·
[Future expansion](#future-expansion)

---

## Overview

UI Live Dictionary is a client-only single-page application (React 19, TypeScript, Vite). There is no
server component: the build output in `dist/` is static and can be served by any static file host.
The application consists of:

- an **application shell** (`src/app`) with sidebar, top bar (breadcrumbs, theme toggle), routing and
  global shortcuts,
- **features** (`src/features/*`), one folder per screen or capability,
- a **pattern registry** (`src/registry`) that discovers the pattern folders in `src/patterns`,
- a **demonstration engine** (`src/engine`) that plays, pauses, seeks and simulates input for demos,
- **stores** (`src/stores`) for settings and personal data, persisted to `localStorage`,
- **content** (`src/content/glossary`) for the glossary.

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
| `/settings` · `/about` | Settings (including data export/import/reset), About |
| `/__harness/:slug` | Development only: one demo in isolation |

The library and the inspector are part of the main bundle; the other screens (Motion Lab, Glossary,
Compare, Contrast Checker, Collections, Learn, Settings, About) are lazy route chunks, and each pattern's `demo.tsx` and
`docs.ts` are separate lazy chunks.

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
  positioning, no global listeners, no page scrolling, no theme changes. Card previews are `inert`.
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
The simulator hit-tests the demo (`document.elementsFromPoint`, restricted to the demo root) and dispatches
real `pointerover/enter/move/down/up/out/leave`, `mouse*`, `click`, `wheel`, `keydown/keyup` and `input`
events. Pointer capture is emulated so drag code works unchanged; every simulator uses the same pointer ids, so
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
blur handlers. `DemoStage`'s `isolateFocus` makes that stage's demo root `inert` during automatic playback only;
at rest and in manual mode it is an ordinary stage. The visible cursor, click
ripples, captions and "What to Notice" annotations are rendered by `DemoOverlay` from a small overlay
store; none of them intercept real input. The demo sits in its own stacking context, so z-indices inside a demo
stay below the input shield and the overlay. A notice label is measured once and placed by `placeNotice`
(`components/preview/notice-placement.ts`): on its preferred side if it fits, else the opposite side, else the
roomier side of the other axis, then kept inside the stage and clear of the caption, so no stage size cuts it off.
A notice whose target is missing, hidden at the current size or outside the demo shows as a general note at the top.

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
| `ui-live-dictionary:settings` | `src/stores/settings.ts` | Theme, density, canvas background, sidebar behaviour, default view, sorting, card details (difficulty, descriptions), preview autoplay, remember last category, default speed, looping, cursor, click indicators, captions, annotations, reduced motion, inspector panel width |
| `ui-live-dictionary:library` | `src/stores/library.ts` | Favourites, collections, notes, personal statuses, learning progress, recently viewed, view counts, custom presets, saved filters, per-pattern annotation overrides, last category |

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
cost grows with the vocabulary, not with the number of word occurrences: about 2–3 ms per query for the
105 patterns in the test environment. Scores are identical to scoring every occurrence.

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

## Testing

| Layer | Location | Notes |
|---|---|---|
| Unit / integration | `src/**/*.test.ts(x)` | Vitest + jsdom. `src/tests/setup.ts` provides jsdom stubs for layout and animation APIs. |
| Pattern contract | `src/tests/pattern-contract.tsx` | `describePatternContract(slug)` — run for every pattern by the registry test and by generated pattern tests. Use `renderDemo(slug, options)` for behaviour tests. |
| End-to-end | `tests/e2e/*.spec.ts` | Playwright, Chromium and WebKit, against the production build (`playwright.config.ts` builds and serves on port 5399). |

End-to-end suites: `patterns` (every demo: automatic playback, pause/resume, finish, reset, manual mode;
speed, loop, configuration, reduced motion, scroll-driven animations at 2×), `cards` (hover previews),
`library` (search, filters, shortcuts, palette, Quick Look), `shell` (theme toggle and circular reveal,
sidebar groups and rail menu, breadcrumbs, contrast checker), `compare` (side-by-side sizes, focus isolation, and
both sides of every comparison playing at their narrowest with every press landing — Chromium only), `persistence`,
`journey` (the complete user journey), `a11y` (axe audits
of every page and every demo in both themes, dialogs, focus), `responsive` (320–2560 px) and
`performance` (no frame loops while idle, cleanup after playback and navigation, off-screen pausing).

---

## How to…

### Add a pattern
1. `npm run pattern:create -- "Elastic Dropdown" --category microinteractions` (add `--dry-run` to preview).
   It writes `src/patterns/elastic-dropdown/{index.ts, demo.tsx, docs.ts, elastic-dropdown.test.tsx}` with a
   working starter demo, the next free pattern number, and a test that runs the pattern contract.
2. Edit the three files following [PATTERN_AUTHORING.md](PATTERN_AUTHORING.md).
3. Check the demo in isolation at `/__harness/elastic-dropdown` (dev server), then `npm test`.
4. Add related-pattern links in both directions where they help, and update `PATTERN_CHECKLIST.md`.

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
