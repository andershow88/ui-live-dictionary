# UI Live Dictionary — project instructions

Interactive reference library of UI/UX patterns with live, automatically playable demonstrations.
The authoritative specification is `assignment.rtf` (read with `textutil -convert txt -stdout assignment.rtf`).
Never modify or delete `assignment.rtf`. It is kept in the local working copy only (listed in `.gitignore`,
not published with the repository).

## Continuity files (keep updated)
- `PROGRESS.md` — current phase, completed/remaining work, decisions, known issues, test results, next steps.
- `PATTERN_CHECKLIST.md` — status matrix of every pattern (1–38 are the required set of the specification).
- `IMPLEMENTATION_PLAN.md` — architecture and phased plan.
- `DESIGN_SYSTEM.md` — tokens and conventions inherited from MyUsage / Agent Dashboard / News-Site.
- `docs/PATTERN_AUTHORING.md` — how to write a pattern (read before touching `src/patterns/`).
- `docs/ARCHITECTURE.md` — developer documentation (engine, registry, configuration, persistence, assistant, how-tos).
- `docs/I18N.md` — languages (English and German): how texts are translated, checks, German style and terms.
- `README.md` — overview, commands, testing; `PATTERN_CHECKLIST.md` doubles as the pattern inventory.

## Stack
React 19 · TypeScript ~6.0 · Vite 8 · Tailwind CSS 4 · Radix UI (`radix-ui`) · lucide-react · zustand (persist) ·
react-router 8 · sonner · Vitest + Testing Library · Playwright. Package manager: npm.
Assistant only: `@anthropic-ai/sdk` · react-markdown · remark-gfm.
Desktop application only (development dependencies): Electron · electron-builder.

No hosted backend, no tracking, no accounts. One exception, requested by the owner: the **Assistant**
(`src/features/assistant/`) talks to the Anthropic API through a local server part (`server/assistant/`, a Vite
plugin on the dev and preview servers, and the same code inside the desktop application). Nothing else may call
an external service, and the rest of the application must keep working without it.

## Commands
- `npm run dev` (port 5317) · `npm run build` · `npm run preview` · `npm run typecheck` · `npm run lint`
- `npm test` (Vitest) · `npm run test:e2e` (Playwright, builds first) · `npm run pattern:create -- "Name"`
- `npm run check:secrets` (before every commit; also runs as the pre-commit hook in `.githooks/`)
- Desktop application (macOS, Apple Silicon): `npm run app:build` (package into `release/`) · `npm run app:check`
  (checks the package) · `npm run app:dev` · `npm run app:test` · `npm run app:test:packaged` · `npm run app:compile`
- Dev harness for a single demo: `/__harness/<slug>`

## Architecture rules
- Patterns live in `src/patterns/<slug>/` (index.ts · demo.tsx · docs.ts, plus index.de.ts · demo.de.ts · docs.de.ts)
  and are discovered automatically.
- Demos never use setTimeout/setInterval/rAF directly — use the engine hooks (`@/engine`).
- Demos never rely on CSS `:hover` for the demonstrated behaviour (the simulated pointer dispatches real events).
- Demos are isolated: no portals, no fixed positioning, no global listeners, no page scrolling, no theme changes.
- A stage can be shown scaled (zoom, windows below 480 × 400 px, compact cards, list thumbnails). Demos never write a
  distance measured on screen (`getBoundingClientRect()`, `clientX`/`clientY`) into a style or compare it with a pixel
  constant: use `layoutBox`, `layoutPoint` and `screenScale` from `@/engine`. Pixel values in scripts (`offset`,
  `dragBy`, `swipe`) are layout pixels; the engine converts them.
- A stage layout holds at every size from 480 × 400 to 1132 × 560 px, not only at the two ends: nothing cut off
  or covered, no area that scrolls sideways (`tests/e2e/layout.spec.ts`, 20 sizes, both languages). A note that a
  result is simulated or illustrative is the last thing a small stage drops.
- A demo works in the hands of a person, not only for its script: a drag captures the pointer once it has passed its
  threshold (a captured press takes the click away from every button inside), it listens to the left button only, and
  it ends when the pointer comes back with no button held (`docs/PATTERN_AUTHORING.md`, Interaction rules;
  `tests/e2e/hands.spec.ts`). The simulated pointer gives the click of a captured press to the capturing element, as a
  browser does: never change that back to make a script pass.
- What a script says is true for every setting and for the side it stands on: captions and notices branch on `config`
  and on `variant`. One notice stands at a time, long enough to be read (`src/tests/pattern-contract.tsx`).
- Global keyboard shortcuts ignore untrusted (synthetic) events and events from inputs/controls/demo roots.
- What a script does in a demo is never the person's input for the shell (`docs/ARCHITECTURE.md`, Pointer
  simulation): every scripted event is dispatched with `dispatchScripted` (it ends at the document's root element);
  every layer of the shell (dialog, menu, popover, select, tooltip) passes `ignoreScriptedEscape()` as its
  `onEscapeKeyDown`; `modalOpen()` and `focusInUse()` count the shell's own layers, not what a demo shows.
- A script takes the real keyboard focus only for somebody who used the pointer last; otherwise (keyboard users,
  cards, Quick Look, the second stage of a comparison, the focus in use elsewhere) the stage is `inert` and the
  focus is emulated. A demonstration runs and looks the same with either: demos ask `focusWithin()` instead of
  `document.activeElement` and `showsFocus()` instead of `:focus-visible`, style focus with the Tailwind variants
  only, and never decide by `isTrusted` what a focus looks like (`docs/ARCHITECTURE.md`, The focus of a
  demonstration).
- A demo at rest has done nothing yet: when it mounts it takes no focus and announces nothing. An effect that
  reacts to a change compares with the value it saw last instead of skipping its first run with a flag (React
  runs the effects of a mount twice on the development server). The pattern contract mounts every demo in strict
  mode and checks the focus and the text.
- A delete that asks before it deletes is a `HoldButton` or a `HoldMenuItem` (`src/components/ui/hold.tsx`): held, it
  runs; clicked, it opens its confirmation dialog. Keep the dialog: it is the way that needs no holding (keyboard,
  assistive technology), and a key that is let go asks, whenever it is let go. A delete that acts at once and offers
  Undo stays an ordinary button; a delete that can neither be taken back nor asks does not exist. A reset to built-in
  values is not a delete button and keeps its dialog. A hold is one press without a break: keep everything that ends
  it (`docs/ARCHITECTURE.md`, Deletes are held).
- A scroll area of the shell that should have the soft edge uses `EdgeBounceScroller` (`src/components/ui/edge-bounce.tsx`)
  and never handles the wheel itself: scrolling stays the browser's, listeners are passive, and how it feels is
  changed in `EDGE_BOUNCE` and the values beside it (`src/lib/edge-bounce.ts`) only. The area listens to the person's
  wheel alone (`isTrusted`): a unit test sends its wheel with `fromPerson` (`src/tests/person-events.ts`), and a
  browser test sends every gesture through `gesture` (`tests/e2e/edge-bounce.spec.ts`), which checks what the page
  heard of it (`docs/ARCHITECTURE.md`, A scroll area with a soft edge).
- Use design tokens only (`src/styles/tokens.css`); no ad-hoc colours in the shell.
- A status colour or the accent as text uses its text tone (`text-success-text`, `text-warning-text`,
  `text-error-text`, `text-accent-blue-text`), and a filled accent surface under white text is
  `bg-accent-blue-solid`: the base tokens are for marks, fills and icons and do not reach 4.5 : 1 as text
  (`DESIGN_SYSTEM.md`, Accessibility adjustments).
- A focus outline has its style beside its width (`focus-visible:outline-2 focus-visible:outline-solid`): after
  `outline-none` a width alone draws nothing (`src/styles/focus-outline.test.ts`).
- A colour class names a colour of the theme (`@theme inline` in `src/index.css`). For any other name Tailwind writes
  no rule and says nothing (`src/styles/colour-classes.test.ts`).
- Text on a picture or a gradient gets a dark part to stand on, and an element that holds text is never dimmed with
  `opacity` (`docs/PATTERN_AUTHORING.md`, Contrast).
- An accessibility audit makes the window as tall as the page first (`unfold` in `tests/e2e/helpers.ts`): axe
  leaves out, without a word, what a scrolling area hides. What a page shows only for a while (a notice, a menu,
  a dialog) is audited in that state, held still. A text axe cannot decide passes: inside the stages the overlay
  comes off first (`auditStages`), and `tests/e2e/contrast.spec.ts` measures pixels. A result of "no findings" says
  nothing until it is known how many texts were decided.
- `overflow: hidden` (also `opacity` below 1 and `filter`) on an element with `transform-style: preserve-3d` flattens
  it: `translateZ` of its children has no effect.
- The application is bilingual. English is the source language and the key; every application-facing text goes
  through the translator (`useT`, `translate`, `msg`, `demoText`) and has a German translation. The coverage tests
  fail on a text without one (`docs/I18N.md`). Code, identifiers and documentation files stay English.
- Do not fabricate references, standards, statistics or compatibility data.
- Date demos use the shared day arithmetic in `src/lib/calendar.ts` and treat 18 December 2026 as “today”.
- What comes from storage, from a file or from the address bar is checked before it is used: a time with
  `isTime`/`asTime`, the keys of a record with `entriesOf`/`isOwnKey`, a lookup by such a name with `ownValue`
  or `Object.hasOwn`, never with `record[name]` or `in` (`src/lib/storage.ts`; `constructor` is a name every
  object has). Dates are shown with `formatDate`/`formatTime`, which never throw.
- Do not modify the reference applications (MyUsage, Agent Dashboard, News-Site).

## Desktop application
The Mac application is the ordinary build (`dist/`) in one window (`docs/ARCHITECTURE.md`, Desktop application).
- Only `desktop/` imports `electron`. The application in the window asks `desktopApp` (`src/lib/desktop-app.ts`),
  which is `null` in a browser, and nothing else. The browser version stays as it is: a style that is meant for
  the application stands under `:root[data-desktop]` (`src/index.css`) or uses the `desktop:` variant.
- The window gets no Node, no path and no key. What it may ask for is listed in `desktop/preload.ts`, and every
  message is checked where it arrives (`desktop/ipc.ts`): it comes from the application's own page, and what it
  carries is parsed. A file or a folder is chosen with a dialog of the system, never named by the window.
- Keep `desktop/security.ts` strict: one window, nothing from outside is loaded, a link to the web opens in the
  person's browser (`https:`, `http:`, `mailto:` only), and a page is granted nothing but writing to the
  clipboard and filling the screen.
- Nothing listens on a network port. The assistant's endpoints are the code of `server/assistant/`, reached
  through `desktop/bridge.ts`; their tests (`server/assistant/endpoints.suite.ts`) run over both ways.
- The texts of the menu bar, the context menu and the dialogs of the system live in `desktop/labels.ts`, in both
  languages (`src/i18n/desktop-labels.test.ts` compares them with the application's own texts). ⌘K and ⌘B belong
  to the application in the window: the menu bar never claims them.
- Imports inside `desktop/` name the file with its extension (`./look.ts`). A test there starts with
  `// @vitest-environment node` and replaces `electron` where the module needs it.
- An automated test or a probe never touches what belongs to the person who uses the computer: every start of
  the application gets a home of its own (`ULD_TEST_HOME=<temporary folder>`) and the scripted assistant
  (`ASSISTANT_MOCK=1`). A packaged application is never started without one (the one exception is the release
  check's start with a debugging port, which the application must refuse: `refusesToBeDriven` in
  `scripts/check-release.mjs`, with a temporary `HOME` and profile). A run from the project folder without a
  test home (`npm run app:dev`) has a profile of its own ("UI Live Dictionary (Development)") and shares the
  configuration folder, so it works with the real key and the real statistics: it is for the person, never for
  a test. A test shows no menu and no dialog of the system, opens no browser and no Finder window, does not
  write the clipboard and does not take the keyboard: what the application would do outside its window is on
  record in `globalThis.__uldTest` (`desktop/test-hooks.ts`).
- A protocol of the application is never told that the page gave up a request it has not answered yet. The page
  says so itself (`requestGivenUp`), and the main process hangs up what is open when the window closes, is
  loaded again or the application quits (`docs/ARCHITECTURE.md`, When nobody waits any more). Keep both when
  changing the bridge or the chat: otherwise a request to the API runs on, and is paid for, after Stop.
- The package names nobody: it is signed locally (never with a certificate from the keychain), and it holds no
  author, no home path and no key. `npm run app:check` looks for all of them; run it after `npm run app:build`.
- `dist-desktop/` and `release/` are build output and are not committed.

## Secrets and the assistant
- Never commit an API key, token, `.env` file or a path into somebody's home folder. `npm run check:secrets` scans
  what git would take; enable the hook once per working copy with `git config core.hooksPath .githooks`.
- The API key never reaches the browser, a log, a file of this repository or an error message. It is read at run
  time by `server/assistant/credentials.ts` (own key file outside the repository → `ANTHROPIC_API_KEY` → the file
  named by `ASSISTANT_ENV_FILE` in the uncommitted `.env.local`).
- The local endpoints answer only this application on this computer (`server/assistant/guard.ts`) and forward
  only what the application is built to send (`server/assistant/handler.ts`). Keep both strict when extending them.
- Automated tests never call the API: they run against the scripted server (`ASSISTANT_MOCK=1`, `server/assistant/mock.ts`).
- A test never reaches the user's configuration folder (key file, usage ledger, list of models). Every folder the
  endpoints read or write is passed to them in the context (`configDirectory`, `ledger`, `models`,
  `requestsDirectory`): a test names temporary folders, and only the application itself names `CONFIG_DIRECTORY`
  (`server/assistant/plugin.ts`, `desktop/main.ts`).
  Never let code derive such a folder from the home folder on its own: a test cannot change the home folder of its
  process in every way of running (`--pool=threads` once wrote a test key into the real folder that way).
- The models are data. `MODELS` (`src/features/assistant/protocol.ts`) is the built-in list; a list the user keeps
  instead is `models.json` in the configuration folder (Settings → AI assistant → Models). The endpoints ask no model
  that is not on the list in use, and the page takes names, prices and colours from it. Code never asks for a certain
  model id (the one line about each built-in model in `modelNote` is the exception, for the built-in list only). A new
  model gets its prices and features from Anthropic's documentation, never from memory.
- Two windows of the application, and its two forms (browser and desktop), work on the same data at the same time. What
  is stored whole is stored only by the window that holds it (`src/features/assistant/windows.ts`), a list in a file is
  changed as it is at that moment and not as it was shown, and a field never writes back what another window has changed
  (`docs/ARCHITECTURE.md`, Several windows).
- A conversation's history is append-only (`src/features/assistant/history.ts`); do not edit earlier turns, the
  system prompt or the tool list of a running conversation. The scripted server refuses a changed history as the API
  does, and after every browser test of the assistant what it refused has to be nothing.
- Whether a proposed pattern already exists is decided by code (`src/features/assistant/duplicates.ts`), never
  by the model alone. The application notes a request (`pattern-requests/<slug>.md`); it does not generate pattern code.
- The usage ledger behind Assistant → Statistics (`server/assistant/usage.ts`) holds numbers and settings only:
  never a message, an image, a tool input or the key. It is a file outside the repository (the user's
  configuration folder). Test mode keeps its ledgers in memory and never touches that file, and records can be
  handed in (`PUT /api/assistant/usage`) in test mode only; a test that fills or deletes a ledger names its own
  (`x-assistant-ledger`).
- The statistics show what was counted and nothing else: no backfilled or invented data, time that was not
  counted stays empty instead of zero, costs are named as estimates. Their charts are the application's own SVG
  components (`src/features/assistant/statistics/charts/`), not a chart library, and every chart has a table
  with the same numbers.
