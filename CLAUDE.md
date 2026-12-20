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

No hosted backend, no tracking, no accounts. One exception, requested by the owner: the **Assistant**
(`src/features/assistant/`) talks to the Anthropic API through a local server part (`server/assistant/`, a Vite
plugin on the dev and preview servers). Nothing else may call an external service, and the rest of the
application must keep working without it.

## Commands
- `npm run dev` (port 5317) · `npm run build` · `npm run preview` · `npm run typecheck` · `npm run lint`
- `npm test` (Vitest) · `npm run test:e2e` (Playwright, builds first) · `npm run pattern:create -- "Name"`
- `npm run check:secrets` (before every commit; also runs as the pre-commit hook in `.githooks/`)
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
- Use design tokens only (`src/styles/tokens.css`); no ad-hoc colours in the shell.
- The application is bilingual. English is the source language and the key; every application-facing text goes
  through the translator (`useT`, `translate`, `msg`, `demoText`) and has a German translation. The coverage tests
  fail on a text without one (`docs/I18N.md`). Code, identifiers and documentation files stay English.
- Do not fabricate references, standards, statistics or compatibility data.
- Date demos use the shared day arithmetic in `src/lib/calendar.ts` and treat 18 December 2026 as “today”.
- Do not modify the reference applications (MyUsage, Agent Dashboard, News-Site).

## Secrets and the assistant
- Never commit an API key, token, `.env` file or a path into somebody's home folder. `npm run check:secrets` scans
  what git would take; enable the hook once per working copy with `git config core.hooksPath .githooks`.
- The API key never reaches the browser, a log, a file of this repository or an error message. It is read at run
  time by `server/assistant/credentials.ts` (own key file outside the repository → `ANTHROPIC_API_KEY` → the file
  named by `ASSISTANT_ENV_FILE` in the uncommitted `.env.local`).
- The local endpoints answer only this application on this computer (`server/assistant/guard.ts`) and forward
  only what the application is built to send (`server/assistant/handler.ts`). Keep both strict when extending them.
- Automated tests never call the API: they run against the scripted server (`ASSISTANT_MOCK=1`, `server/assistant/mock.ts`).
- A conversation's history is append-only (`src/features/assistant/history.ts`); do not edit earlier turns, the
  system prompt or the tool list of a running conversation.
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
