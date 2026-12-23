# UI Live Dictionary

An interactive reference library of UI/UX patterns. Every entry is a **live, automatically playing
demonstration**: a simulated pointer performs the interaction with real browser events, you can take
over at any moment and try it yourself, tune its parameters, compare it with a version without the
pattern, and copy implementation code or a ready-to-paste prompt for an AI coding assistant.

The collection contains 114 patterns in 19 categories under five main categories, from beginner to expert
level: microinteractions (magnetic button, liquid like button), layout transitions (shared element
transition, FLIP reordering), forms (combobox, one-time code input, inline validation, floating label), dates
and times (date picker, date range picker, date stepper, segmented date field, week strip, month and year
picker, time slot picker, natural language date input, calendar heatmap),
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
- **Learning tools**: Motion Lab (easing, spring, duration, stagger, transform, curve comparison), a Contrast Checker (WCAG 2.2
  ratios, AA/AAA, the closest passing colour in the same hue), a glossary of 90+ terms with small visual
  demos, and curated learning paths.
- **Assistant**: ask about patterns in your own words or with a screenshot. It names what you saw, checks
  whether the library already has it, shows matching patterns as live cards, advises on interface questions,
  notes a new pattern for adding once you confirm it (with a check against duplicates), and writes prompts
  for Claude Code. It starts empty and answers only what you ask. It uses the Anthropic API with your own key
  and the models you choose, and is the only part of the application that needs a network connection (see [Assistant](#assistant)).
- **Two languages**: English and German for the whole application, including every pattern, its
  documentation and the glossary. The switch is in the sidebar above Settings.
- **Shell**: a sidebar with collapsible main categories, breadcrumbs, and one theme toggle (Light → Dark →
  System) that reveals the new theme as a circle growing from the button. Command palette (⌘K / Ctrl+K),
  keyboard shortcuts (press `?`), reduced-motion support, data export/import. No account, no tracking. Two
  patterns of the library are at work in the shell itself: the sidebar scrolls with a soft edge
  (`rubber-band-overscroll`), and a delete is held to run at once or clicked to be asked first
  (`press-and-hold`).
- **Desktop application**: the same application as a Mac app with its own window, menu bar and built-in
  assistant (see [Desktop application](#desktop-application-macos)).

## Technology stack

| Area | Choice |
|---|---|
| UI | React 19, TypeScript 6, Vite 8 |
| Styling | Tailwind CSS 4 with design tokens (`src/styles/tokens.css`), Geist font, lucide-react icons |
| Components | Radix UI primitives (`radix-ui`), class-variance-authority, sonner (toasts) |
| Routing / state | react-router 8, zustand 5 with versioned, sanitised `localStorage` persistence |
| Languages | English in the code, German as translation files next to it; no library (`src/i18n`) |
| Assistant | `@anthropic-ai/sdk` in a local server part (a Vite plugin), react-markdown with remark-gfm for answers, IndexedDB for conversations |
| Desktop application | Electron 45, packaged with electron-builder for macOS on Apple Silicon |
| Tests | Vitest + Testing Library (jsdom), Playwright (Chromium + WebKit, and the desktop application itself) with axe-core |
| Lint | oxlint |

## Requirements

- Node.js **22** (from 22.22.2), **24** (from 24.15) or **26 and newer**: the versions every package of the
  project accepts (`engines` in `package.json`)
- npm (the repository uses `package-lock.json`)
- For end-to-end tests only: Playwright's browsers — `npx playwright install chromium webkit`
- For the desktop application only: a Mac with Apple Silicon

## Getting started

```bash
npm install
npm run dev
```

The development server runs on **http://localhost:5317** (the next free port if 5317 is taken).

Everything except the assistant works right away. For the assistant see [Assistant](#assistant).

### On Windows

The browser version needs Node.js and a browser, nothing else (no .NET, and no Mac). It has **not been run on
Windows yet**. What was checked on a Mac: a fresh download from GitHub installs and starts, npm finds the Windows
builds of all native tools in the lock file, and no file has a name that Windows refuses.

1. Install Node.js in one of the versions above.
2. On GitHub choose **Code → Download ZIP** and extract the file (or clone the repository with git).
3. Open the **Command Prompt** in the folder that contains `package.json`, and run:

   ```bat
   npm ci
   npm run dev
   ```

   PowerShell refuses to start npm where the settings of the computer forbid scripts; the Command Prompt does not.
4. Open **http://localhost:5317**. From the second time on, `npm run dev` is enough.

- **Assistant:** enter the API key on that computer under Settings → AI assistant. It is stored as plain text in
  `%USERPROFILE%\.config\ui-live-dictionary\assistant.json`. On macOS the file is readable for your account only;
  on Windows that setting has no effect, and the permissions of your user folder apply.
- **Your data:** settings, favorites and conversations stay in the browser they were made in. "Export complete
  backup" and "Import complete backup" in the settings carry them over; the statistics of the assistant stay on
  each computer.
- The desktop application and the commands that start with `app:` are for macOS only.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server with hot reload (port 5317). |
| `npm run build` | Type-checks the project (`tsc -b`) and builds the production bundle into `dist/`. |
| `npm run preview` | Serves the production build from `dist/` (port 5318). Run `npm run build` first. |
| `npm run typecheck` | TypeScript only, no output. |
| `npm run lint` | oxlint over `src`, `server`, `desktop`, `scripts` and `tests`. |
| `npm test` | Unit and integration tests (Vitest, single run). `npm run test:watch` for watch mode. |
| `npm run test:e2e` | End-to-end tests (Playwright). Builds the app and serves it on port 5399 first, with the assistant in test mode (no API calls). |
| `npm run pattern:create -- "Name"` | Scaffolds a new pattern in both languages (see [Adding a pattern](#adding-a-pattern)). |
| `npm run check:secrets` | Scans every file git tracks or would add for keys, tokens, private paths and files that must not be committed. |
| `npm run app:build` | Builds the desktop application: `release/mac-arm64/UI Live Dictionary.app` and a disk image (`.dmg`) next to it. |
| `npm run app:check` | Checks that package: what it says it is, its signature, what is in it (no key, no private path), that it starts and works. |
| `npm run app:dev` | Builds and starts the desktop application from the project folder, with a profile of its own (the key, the statistics and the two settings of the application are shared with the installed one). |
| `npm run app:test` | End-to-end tests of the desktop application (Playwright), each with a home folder of its own and the assistant in test mode. `npm run app:test:packaged` runs them against a packaged variant. |
| `npm run app:icon -- <a\|b\|c>` | Rebuilds the application icon from one of the drawings in `desktop/resources/`. |

During development, `/__harness/<slug>` renders one demo in isolation (stage and card size, with play,
reset and manual controls). The harness only exists in the development build.

## Project structure

```
src/
├── app/                 router, application shell (sidebar, header), dev harness
├── components/
│   ├── ui/              design-system components (Button, Dialog, Select, Slider, …)
│   ├── preview/         DemoStage (live demo canvas) and DemoOverlay (simulated pointer, captions, notices)
│   └── glossary/        glossary term links and the small term demonstrations
├── content/glossary/    glossary entries, one file per glossary category
├── engine/              the demonstration engine (clock, script, pointer simulation, playback, animation, config schema)
├── features/            one folder per screen or capability (library, inspector, compare, collections,
│                        command-palette, quick-look, motion-lab, glossary, learn, assistant, settings, search,
│                        shortcuts, about)
├── i18n/                the translator, the German application texts (de/texts) and the language tests
├── patterns/<slug>/     one folder per pattern: index.ts · demo.tsx · docs.ts, their German counterparts
│                        index.de.ts · demo.de.ts · docs.de.ts, and an optional <slug>.test.tsx
├── registry/            pattern types, automatic discovery, categories, taxonomy and pattern translations
├── stores/              zustand stores: settings, library (favourites, collections, notes, presets…), filters, UI
├── styles/tokens.css    design tokens (light and dark)
└── tests/               test setup and the shared pattern contract test
server/assistant/            the assistant's local server part (a Vite plugin for the dev and preview servers,
                             and the same code inside the desktop application)
desktop/                     the desktop application around the build: window, menu bar, its own protocol,
                             the rules of the window, and resources/ with the icon
scripts/create-pattern.mjs   the pattern generator
scripts/check-secrets.mjs    the check for secrets (also the pre-commit hook in .githooks/)
scripts/build-desktop.mjs    bundles desktop/ into dist-desktop/ · package-desktop.mjs packages the application
                             into release/ · check-release.mjs checks the package · build-icon.mjs builds the icon
tests/e2e/                   Playwright suites (browser)
tests/app/                   Playwright suites (desktop application)
docs/                        developer documentation
pattern-requests/            patterns noted through the assistant, one file each (created on first use)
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
- **Languages** (`src/i18n`). English is the source and the key (`t('Settings')`); German is a set of
  translation files that load on demand. Tests fail on any text without a German translation. Details in
  [docs/I18N.md](docs/I18N.md).
- **Assistant** (`src/features/assistant`, `server/assistant`). The browser holds the conversation and runs
  the assistant's tools against the registry and the search; a local server part adds the API key and relays
  the request to the Anthropic API. Whether a proposed pattern already exists is decided by code, not by the
  model. The server part also counts what each request used; the statistics page draws it with the
  application's own SVG charts.

## Assistant

The assistant needs two things: something that carries its local server part, which is the dev or preview
server (`npm run dev`, `npm run preview`) or the [desktop application](#desktop-application-macos), and an
Anthropic API key. A build served from a static host has neither; the page then says that the assistant is not
available.

The key is looked for in this order:

1. a key saved under Settings → AI assistant (stored on your computer outside the project folder, never
   shown again),
2. the environment variable `ANTHROPIC_API_KEY`,
3. a dotenv file named by `ASSISTANT_ENV_FILE`, for a key you share with other tools. Put the line into
   `.env.local`, which git ignores: `ASSISTANT_ENV_FILE=/path/to/shared/.env`.

The key never reaches the browser, a log or this repository. Settings → AI assistant shows where it comes
from, tests the connection and holds the model (Claude Fable 5.2 by default), the thinking mode, the answer
language, web search and its limit. Model, thinking mode and web search can also be changed in the message
field for each message.

Answers are billed to the account behind the key; the line under each answer estimates what it cost.

**Models.** The assistant comes with Claude Fable 5.2, Opus 5.6, Sonnet 5.6 and Haiku 5.5. When Anthropic
releases another one, no update of the application is needed: Settings → AI assistant → Models → **Edit
models…** adds, changes, replaces and removes models. *Look up at Anthropic* lists what your key can use and
fills in the ID and the name; the prices come from Anthropic's price list (the API does not give them), and a
model without prices shows token counts instead of an estimated cost. An entry can take the place of an older
model, so that a choice made earlier moves on to it. Your list is a file on your computer outside the project
folder (`~/.config/ui-live-dictionary/models.json`) and holds for the browser version and the desktop
application alike; *Restore the built-in list…* deletes it. Only models on the list are ever asked.

**Statistics.** Assistant → Statistics shows what the assistant used: requests, tokens and estimated cost
over time as line and bar charts, key figures with their change against the period before, breakdowns by
model, thinking mode and conversation, how the requests ended, and a monthly budget to compare the month
with. Any period can be chosen (today, the last 7, 30 or 90 days, this month, this year, all time, or two
dates of your own) and shown in steps of an hour, a day, a week or a month; the requests of a period can be
exported as CSV or JSON. The local server counts every request it sends to the API in a file on your computer
outside the project folder (`~/.config/ui-live-dictionary/usage.jsonl`), starting with the first request
after this feature was added. A record holds numbers and settings only, never a message, a picture or the
key. Costs are estimates from list prices and the invoice is authoritative; the budget is a comparison and
never stops a request.

Conversations and their pictures stay in your browser. A pattern you confirm is saved as
`pattern-requests/<slug>.md` with a prompt for Claude Code that builds it; the application itself never
generates pattern code.

## Desktop application (macOS)

The same application as a Mac app: one window, a menu bar in the language of the application, and the
assistant built in, so there is no server to start.

```bash
npm run app:build      # release/mac-arm64/UI Live Dictionary.app, and a disk image next to it
npm run app:check      # optional: checks the package and starts it once, away from your data
```

Copy `UI Live Dictionary.app` into the Applications folder. The application is built for Apple Silicon and
signed locally, not with an Apple developer certificate, and it is not notarised: it is meant for the Mac it
was built on. There is no automatic update: after a change, build it again and replace the copy. It contains
the library as it was when it was built; About shows the version, the time of the build and the commit.

What is different from the browser:

- **Window and menu bar.** The window buttons sit in the head of the sidebar. The menu bar offers Settings
  (⌘,), Back and Forward (⌘[ and ⌘]), zoom, Find on this page (⌘F, ⌘G for the next match) and the keyboard
  shortcuts; ⌘K and ⌘B work as in the browser.
- **Links.** The share link of a pattern starts with `ui-live-dictionary://` and opens the application at that
  pattern. Links to the web open in your browser.
- **Assistant.** It needs only a key: one saved under Settings → AI assistant, or a **shared key file**
  chosen there once (a dotenv file with `ANTHROPIC_API_KEY` that other tools use too; only its place is
  remembered). With a **project folder** chosen there, a pattern you confirm is written into the
  `pattern-requests/` folder of your working copy; until then it is kept in the application's own data folder
  (Show in Finder).
- **Your data.** The application keeps its data in a profile of its own
  (`~/Library/Application Support/UI Live Dictionary`), apart from every browser. To take favourites,
  collections, notes, settings and the assistant's conversations from the browser into the application or
  back, use Settings → Data → Complete backup: export in one, import in the other. The statistics need no
  move: the application and the dev server count into the same file.

`npm run app:dev` starts the application from the project folder with a profile of its own, so trying out a
change never touches the favourites, settings and conversations of the installed application. What lies in the
configuration folder is shared, as with the dev server: the key, the statistics and the two settings under
AI assistant. A message sent to the assistant from there is a real request and is counted.

## Adding a pattern

```bash
npm run pattern:create -- "Elastic Dropdown" --category microinteractions
```

This creates `src/patterns/elastic-dropdown/` with a working starter demo in both languages (`index.ts`,
`demo.tsx`, `docs.ts` and their German counterparts `index.de.ts`, `demo.de.ts`, `docs.de.ts`) and a test
file. It derives the slug, assigns the next pattern number, validates the category, and refuses to overwrite
an existing pattern. Use `--dry-run` to see what it would write. The new pattern immediately appears in the
library and in search. Replace the starter content following
**[docs/PATTERN_AUTHORING.md](docs/PATTERN_AUTHORING.md)**, translate it following
**[docs/I18N.md](docs/I18N.md)**, then run `npm test`.

Glossary entries, categories, implementation examples, automatic sequences, comparisons and AI prompts
are covered step by step in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#how-to).

## Testing

```bash
npm test                                   # Vitest: unit, integration and pattern contract tests
npm run test:e2e                           # Playwright: all suites, Chromium and WebKit
npx playwright test tests/e2e/journey.spec.ts --project=chromium   # one suite, one browser
npm run app:test                           # Playwright: the desktop application (macOS), from the project folder
npm run app:test:packaged                  # the same tests against a packaged variant made for them
npm run app:check                          # checks the packaged application (after npm run app:build)
```

- **Unit / integration (Vitest):** search ranking and typo tolerance, registry integrity, a contract test
  for every pattern (metadata, configuration, documentation, generated code and prompt, scripts, and
  that the demo mounts in stage, card and comparison form), glossary integrity, the spring/easing
  maths and the demo clock, configuration validation and URL round-trips, store sanitising and import,
  sequential focus navigation for scripted Tab presses, the simulated pointer's positions (measured from
  the demo, so a scrolling page cannot move them) and its hit test for the part of a demo that is not on
  screen, the theme transition state machine, the WCAG contrast and OKLCH colour maths, the day arithmetic
  of the date patterns, and the search field's URL handling.
- **Languages (Vitest):** every application text has a German translation, every pattern's German files
  match its English ones (parameters, presets, lists, examples), every demo renders in German without an
  untranslated text, and every other name of every pattern finds it in both languages.
- **Assistant (Vitest):** the conversation history rules, one turn with tools, stops and failures, the
  duplicate check against every pattern name in both languages, tool input validation, the cost estimate
  and the saved request; the list of models (what is accepted as one, how an older choice moves on, the
  editor); on the server side the request guard, the request files, the list of models and the endpoints on a
  real local server, with temporary folders and without a key or an API call.
- **Statistics (Vitest):** what the server records for every way a request can end, and that a record
  holds numbers only; days, periods, steps, sums, the comparison with the period before and the budget;
  number and date formats in both languages; the CSV export; the charts (axis from zero, gaps instead of
  invented zeros, the readout under the pointer and the arrow keys, the table view) and the page with its
  states.
- **End-to-end (Playwright):** every pattern's automatic demo (play, pause, resume, finish, reset, every
  scripted press reaching its target) and manual mode; every demonstration in the hands of a person: a real
  press on each of its controls arrives there, everything that can be dragged follows a real mouse and ignores
  the other button, and Tab shows where it is at every stop; every demonstration in the widest stage (1132 px); both
  sides of every comparison at the narrowest side-by-side size; the layout of every demonstration at 20 stage
  sizes from 482 × 400 to 1132 × 560 px in both languages (nothing cut off or covered, no area that scrolls
  sideways); card previews on hover; library search, filters, shortcuts, palette and Quick Look; the
  theme toggle and its circular reveal, sidebar groups, breadcrumbs and the contrast checker;
  persistence across reloads and recovery from corrupt storage; the full user journey from the
  specification; axe accessibility audits of every page over its whole height, every documentation tab, every
  Motion Lab tool and every demo in light and dark themes, and of what is shown only for a while (a notice of a
  playing demonstration, the step mode, menus and dialogs); the visible keyboard focus on every page, compared
  as pictures with and without it; the contrast of every text inside the demos, measured
  from pixels (text on pictures and gradients, placeholders);
  layouts from 320 px to 2560 px wide; performance (idle pages run no frame loop, finished or abandoned
  demonstrations leave nothing running, playback speed and pause reach CSS and Web Animations); the
  assistant against a scripted server (conversations, tools, proposals and duplicates, prompts, images,
  models, settings, failures, two windows at once), which never calls the API and refuses a changed history as
  the API does; the statistics page with a ledger of its own per test
  (periods, steps, charts by pointer and keyboard, budget, export, delete, phone and desktop widths, axe);
  the complete backup (settings, preferences and conversations with their pictures through an export, a
  delete and an import, and files that are refused before anything changes); the clipboard while a
  demonstration plays (a scripted Copy writes nothing); Find on this page with a stand-in for the desktop
  application; and regressions (scripted presses while the page scrolls
  during playback, the calendar heatmap on narrow stages, fast typing in the search field, the language
  switch in the sidebar, the rail and the mobile drawer, stages in small windows and shown scaled, and the
  application's menus, popovers, the command palette, Quick Look and its keys, the shortcuts and the keyboard
  focus while a demonstration plays: whose it is, and that a demonstration shows the same with a real and with
  an emulated focus).
- **Desktop application (Vitest, Playwright, a check of the package):** the parts of the shell with stand-ins
  for Electron (the delivery of files and its refusal of everything outside the build, the rules for windows,
  links and permissions, the messages from the window, the menu bar in both languages, downloads, the two
  settings, the remembered window), and the assistant's endpoint tests a second time over the application's
  own delivery. Then the application itself, started for every test with a home of its own and the scripted
  assistant: start and addresses, the main pages in both themes and both languages, the menu bar and its
  commands, zoom, Find on this page, the title bar, links in and out, saving and reading files, the settings,
  the assistant (a streamed answer, Stop before and after the answer has begun, a closed and a reloaded
  window, a pasted and a dropped picture, a noted pattern, the statistics), a second start, what a page is
  refused (no Node, no network: by the policy of the page and by the application itself), and axe. These
  tests show no menu and no dialog of the system, open no browser and no Finder window, and leave the
  clipboard and the keyboard alone. `npm run app:check` examines the package that `npm run app:build` made:
  what it says it is, its signature, what is in it file by file (no key, no home path, nobody's name, also in
  the disk image), that it starts and works with a temporary home, that it does not start when it is asked
  for a debugging port, and that the configuration folder of whoever ran the check is as it was.

## Documentation

| File | Contents |
|---|---|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Developer documentation: architecture, engine, registry, configuration, persistence, languages, assistant, desktop application, how-tos |
| [docs/PATTERN_AUTHORING.md](docs/PATTERN_AUTHORING.md) | Writing a pattern: metadata rules, demo rules, scripts, docs, quality bar |
| [docs/I18N.md](docs/I18N.md) | Languages: how texts are translated, the checks, German style and terms |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Design tokens and conventions, and the design reference summary |
| [PATTERN_CHECKLIST.md](PATTERN_CHECKLIST.md) | Pattern inventory with the status of every pattern |
| [PROGRESS.md](PROGRESS.md) | Project status, decisions, verification results and known limitations |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | Architecture overview and implementation phases |

## Privacy

Nothing is tracked, and there is no account. Without the assistant the application makes no network
requests beyond loading its own files. All personal data stays in your browser (`localStorage`, and
IndexedDB for the assistant's conversations); Settings → Data lets you export, import and delete it. The
desktop application keeps the same data in a profile of its own on your Mac, and its window can reach no
address outside the application.

The assistant is the one exception: what you write and attach in a conversation is sent to the Anthropic
API, under your own API key, and is handled there under the terms of your Anthropic account. Web search is
off until you allow it. The key stays on your computer. What the assistant's requests used (tokens, estimated
cost, duration, never their content) is counted in a file on your computer; Assistant → Statistics shows and
deletes it.

## Browser support

Automated tests run in Chromium and WebKit (the engines Playwright ships). Other browsers have not been
tested. Pattern documentation states browser support for specific techniques only where it is well
established.
