# UI Live Dictionary — project instructions

Interactive reference library of UI/UX patterns with live, automatically playable demonstrations.
The authoritative specification is `assignment.rtf` (read with `textutil -convert txt -stdout assignment.rtf`).
Never modify or delete `assignment.rtf`. It is kept in the local working copy only (listed in `.gitignore`,
not published with the repository).

## Continuity files (keep updated)
- `PROGRESS.md` — current phase, completed/remaining work, decisions, known issues, test results, next steps.
- `PATTERN_CHECKLIST.md` — status matrix for all 38 required patterns.
- `IMPLEMENTATION_PLAN.md` — architecture and phased plan.
- `DESIGN_SYSTEM.md` — tokens and conventions inherited from MyUsage / Agent Dashboard / News-Site.
- `docs/PATTERN_AUTHORING.md` — how to write a pattern (read before touching `src/patterns/`).
- `docs/ARCHITECTURE.md` — developer documentation (engine, registry, configuration, persistence, how-tos).
- `README.md` — overview, commands, testing; `PATTERN_CHECKLIST.md` doubles as the pattern inventory.

## Stack
React 19 · TypeScript ~6.0 · Vite 8 · Tailwind CSS 4 · Radix UI (`radix-ui`) · lucide-react · zustand (persist) ·
react-router 8 · sonner · Vitest + Testing Library · Playwright. Package manager: npm. No backend, no external services.

## Commands
- `npm run dev` (port 5317) · `npm run build` · `npm run preview` · `npm run typecheck` · `npm run lint`
- `npm test` (Vitest) · `npm run test:e2e` (Playwright, builds first) · `npm run pattern:create -- "Name"`
- Dev harness for a single demo: `/__harness/<slug>`

## Architecture rules
- Patterns live in `src/patterns/<slug>/` (index.ts · demo.tsx · docs.ts) and are discovered automatically.
- Demos never use setTimeout/setInterval/rAF directly — use the engine hooks (`@/engine`).
- Demos never rely on CSS `:hover` for the demonstrated behaviour (the simulated pointer dispatches real events).
- Demos are isolated: no portals, no fixed positioning, no global listeners, no page scrolling, no theme changes.
- Global keyboard shortcuts ignore untrusted (synthetic) events and events from inputs/controls/demo roots.
- Use design tokens only (`src/styles/tokens.css`); no ad-hoc colours in the shell.
- All application-facing text is English. Do not fabricate references, standards, statistics or compatibility data.
- Do not modify the reference applications (MyUsage, Agent Dashboard, News-Site).
