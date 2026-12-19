# UI Live Dictionary

An interactive reference library of UI/UX patterns. Every entry is a **live, automatically playing
demonstration**: a simulated pointer performs the interaction with real browser events, you can take
over at any moment and try it yourself, tune its parameters, compare it with a version without the
pattern, and copy implementation code or a ready-to-paste prompt for an AI coding assistant.

The collection contains 106 patterns in 19 categories under five main categories, from beginner to expert
level: microinteractions (magnetic button, liquid like button), layout transitions (shared element
transition, FLIP reordering), forms (combobox, one-time code input, inline validation, floating label, date range picker),
overlays (modal dialog, bottom sheet, popover, tooltip), navigation (command palette, context menu,
breadcrumbs), data display (sortable table, virtualized list, tree view, faceted filters), feedback and
loading (optimistic UI, delayed spinner, connection status), AI interfaces (streaming response, ghost text,
diff review, inline citations), collaboration (live cursors), onboarding, accessibility (skip link, roving
tabindex, live regions, focus visibility) and UX principles (Fitts's law, Hick–Hyman law, the Doherty
threshold, chunking) as interactive experiments.

- **Library**: card grid or list, fuzzy natural-language search ("button follows mouse", "numbers
  rolling"), filters, sorting, favourites, collections, personal statuses, Quick Look.
- **Inspector**: automatic demo with play/pause/seek/speed/loop, manual interaction, Step Through,
  side-by-side comparison, live configuration with presets, documentation, implementation examples
  and an AI prompt that follow the current configuration.
- **Learning tools**: Motion Lab (duration, easing, spring, transform, stagger), a Contrast Checker (WCAG 2.2
  ratios, AA/AAA, the closest passing colour in the same hue), a glossary of 90+ terms with small visual
  demos, and curated learning paths.
- **Shell**: a sidebar with collapsible main categories, breadcrumbs, and one theme toggle (Light → Dark →
  System) that reveals the new theme as a circle growing from the button. Command palette (⌘K / Ctrl+K),
  keyboard shortcuts (press `?`), reduced-motion support, data export/import. No account, no backend, no
  tracking.

## Technology stack

| Area | Choice |
|---|---|
| UI | React 19, TypeScript 6, Vite 8 |
| Styling | Tailwind CSS 4 with design tokens (`src/styles/tokens.css`), Geist font, lucide-react icons |
| Components | Radix UI primitives (`radix-ui`), class-variance-authority, sonner (toasts) |
| Routing / state | react-router 8, zustand 5 with versioned, sanitised `localStorage` persistence |
| Tests | Vitest + Testing Library (jsdom), Playwright (Chromium + WebKit) with axe-core |
| Lint | oxlint |

## Requirements

- Node.js **22.13 or newer** (see `engines` in `package.json`)
- npm (the repository uses `package-lock.json`)
- For end-to-end tests only: Playwright's browsers — `npx playwright install chromium webkit`

## Getting started

```bash
npm install
npm run dev
```

The development server runs on **http://localhost:5317** (the next free port if 5317 is taken).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload (port 5317). |
| `npm run build` | Type-checks the project (`tsc -b`) and builds the production bundle into `dist/`. |
| `npm run preview` | Serves the production build from `dist/` (port 5318). Run `npm run build` first. |
| `npm run typecheck` | TypeScript only, no output. |
| `npm run lint` | oxlint over `src`, `scripts` and `tests`. |
| `npm test` | Unit and integration tests (Vitest, single run). `npm run test:watch` for watch mode. |
| `npm run test:e2e` | End-to-end tests (Playwright). Builds the app and serves it on port 5399 first. |
| `npm run pattern:create -- "Name"` | Scaffolds a new pattern (see [Adding a pattern](#adding-a-pattern)). |

During development, `/__harness/<slug>` renders one demo in isolation (stage and card size, with play,
reset and manual controls). The harness only exists in the development build.

## Project structure

```
src/
├── app/                 router, application shell (sidebar, header), dev harness
├── components/
│   ├── ui/              design-system components (Button, Dialog, Select, Slider, …)
│   ├── preview/         DemoStage (live demo canvas) and DemoOverlay (simulated pointer, captions, notices)
│   ├── glossary/        glossary term links and the small term demonstrations
│   └── motion-lab/      shared pieces of the Motion Lab
├── content/glossary/    glossary entries, one file per glossary category
├── engine/              the demonstration engine (clock, script, pointer simulation, playback, animation, config schema)
├── features/            one folder per screen or capability (library, inspector, compare, collections,
│                        command-palette, quick-look, motion-lab, glossary, learn, settings, search, shortcuts, about)
├── patterns/<slug>/     one folder per pattern: index.ts · demo.tsx · docs.ts · optional <slug>.test.tsx
├── registry/            pattern types, automatic discovery, categories and taxonomy
├── stores/              zustand stores: settings, library (favourites, collections, notes, presets…), filters, UI
├── styles/tokens.css    design tokens (light and dark)
└── tests/               test setup and the shared pattern contract test
scripts/create-pattern.mjs   the pattern generator
tests/e2e/                   Playwright suites
docs/                        developer documentation
```

## Architecture in brief

The full developer documentation is in **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)**.

- **Pattern registry.** Each pattern is a folder in `src/patterns/<slug>/`. `src/registry/patterns.ts`
  discovers every `index.ts` with `import.meta.glob`; the metadata (names, aliases, categories, taxonomy,
  configuration schema, presets) is loaded eagerly, while `demo.tsx` and `docs.ts` are lazy chunks. Adding a
  pattern needs no change anywhere else: library, search, categories, palette, routes, comparison and
  tests pick it up automatically.
- **Demonstration engine** (`src/engine`). Automatic demos are scripts built from timed steps
  (`moveTo`, `click`, `dragFromTo`, `type`, `scroll`, `notice`, …). A pointer simulator dispatches real
  pointer, mouse, keyboard and input events into the demo, so the automatic demo runs the same event
  handlers as manual use. A per-demo clock drives every timer, frame loop, tween, spring and CSS/WAAPI
  animation, which makes pause, playback speed, seeking and reset exact.
- **Configuration system.** A pattern declares typed parameters (number, select, segmented, boolean,
  colour, easing) with defaults and presets. Values are validated and clamped, synchronised with the URL
  (`/patterns/odometer?dur=1400`), and fed to the demo, the implementation examples and the AI prompt.
- **Persistence.** Settings and personal data (favourites, collections, notes, statuses, learning
  progress, custom presets, history) live in `localStorage` under the `ui-live-dictionary:` prefix. Stored
  data is versioned and sanitised on load; corrupt data is backed up and replaced with defaults instead of
  breaking the app. Everything can be exported, imported and reset in Settings.

## Adding a pattern

```bash
npm run pattern:create -- "Elastic Dropdown" --category microinteractions
```

This creates `src/patterns/elastic-dropdown/` with a working starter demo (`index.ts`, `demo.tsx`,
`docs.ts`) and a test file. It derives the slug, assigns the next pattern number, validates the
category, and refuses to overwrite an existing pattern. Use `--dry-run` to see what it would write. The
new pattern immediately appears in the library and in search. Replace the starter content following
**[docs/PATTERN_AUTHORING.md](docs/PATTERN_AUTHORING.md)**, then run `npm test`.

Glossary entries, categories, implementation examples, automatic sequences, comparisons and AI prompts
are covered step by step in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#how-to).

## Testing

```bash
npm test                                   # Vitest: unit, integration and pattern contract tests
npm run test:e2e                           # Playwright: all suites, Chromium and WebKit
npx playwright test tests/e2e/journey.spec.ts --project=chromium   # one suite, one browser
```

- **Unit / integration (Vitest):** search ranking and typo tolerance, registry integrity, a contract test
  for every pattern (metadata, configuration, documentation, generated code and prompt, scripts, and
  that the demo mounts in stage, card and comparison form), glossary integrity, the spring/easing
  maths and the demo clock, configuration validation and URL round-trips, store sanitising and import,
  sequential focus navigation for scripted Tab presses, the theme transition state machine and the
  WCAG contrast and OKLCH colour maths.
- **End-to-end (Playwright):** every pattern's automatic demo (play, pause, resume, finish, reset, every
  scripted press reaching its target) and manual mode; both sides of every comparison at the narrowest
  side-by-side size; card previews on hover; library search, filters, shortcuts, palette and Quick Look; the
  theme toggle and its circular reveal, sidebar groups, breadcrumbs and the contrast checker;
  persistence across reloads and recovery from corrupt storage; the full user journey from the
  specification; axe accessibility audits of every page and every demo in light and dark themes;
  layouts from 320 px to 2560 px wide; performance (idle pages run no frame loop, finished or abandoned
  demonstrations leave nothing running, playback speed and pause reach CSS and Web Animations).

## Documentation

| File | Contents |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Developer documentation: architecture, engine, registry, configuration, persistence, how-tos |
| [docs/PATTERN_AUTHORING.md](docs/PATTERN_AUTHORING.md) | Writing a pattern: metadata rules, demo rules, scripts, docs, quality bar |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Design tokens and conventions, and the design reference summary |
| [PATTERN_CHECKLIST.md](PATTERN_CHECKLIST.md) | Pattern inventory with the status of every pattern |
| [PROGRESS.md](PROGRESS.md) | Project status, decisions, verification results and known limitations |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | Architecture overview and implementation phases |

## Privacy

The application has no backend and makes no network requests beyond loading its own files. Nothing is
tracked. All personal data stays in your browser's `localStorage`; Settings → Data lets you export,
import and delete it.

## Browser support

Automated tests run in Chromium and WebKit (the engines Playwright ships). Other browsers have not been
tested. Pattern documentation states browser support for specific techniques only where it is well
established.
