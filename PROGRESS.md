# Progress — UI Live Dictionary

_Last updated: 2026-12-18_

## Current phase
All phases of `IMPLEMENTATION_PLAN.md` are complete. The application, its 38 patterns, the developer
documentation and the test suites are in place; the repository is pushed to GitHub (`main`). Future work is
expansion (new patterns, categories, glossary entries) — see "Next steps".

## Completed
- **Foundation:** Vite 8, React 19, TypeScript 6, Tailwind CSS 4, Radix UI, zustand, react-router 8, Vitest,
  Playwright, oxlint. Design system adopted from MyUsage / Agent Dashboard / News-Site (`DESIGN_SYSTEM.md`).
- **Demonstration engine:** shared frame loop, per-stage clock, closed-form springs, easing, FLIP, pointer
  simulator dispatching real events, script builder, playback controller (play/pause/resume/replay/reset/
  loop/speed/seek/steps), overlay (pointer, ripples, keycaps, captions, "What to Notice", step highlights),
  event-driven CSS/WAAPI animation sync.
- **Registry:** automatic discovery, taxonomy, 12 categories, lazy demo/docs chunks.
- **Library:** grid/list, live card previews, fuzzy natural-language search, filters, sorting, saved filters,
  URL state, Quick Look, Surprise Me, keyboard shortcuts.
- **Inspector:** live canvas with options (background, zoom, responsive sizes, annotations, cursor,
  reduced-motion alternative, reset) below the canvas, playback bar, modes (Automatic / Manual / Step
  Through / Compare), configuration with presets and saved presets, documentation tabs, AI prompt, notes.
- **Secondary screens:** command palette, Compare, Collections, Settings with export/import/reset, Learning
  Paths, About, Glossary (93 terms, 29 visual demos), Motion Lab (6 tools).
- **Patterns:** all 38 — see the inventory in `PATTERN_CHECKLIST.md`.
- **Developer experience:** `README.md`, `docs/ARCHITECTURE.md` (§40), `docs/PATTERN_AUTHORING.md`,
  `npm run pattern:create` (verified: scaffolds a pattern that typechecks and passes its tests; rejects
  duplicates and unknown categories).
- **Quality passes (this session):**
  - Accessibility: axe clean on every page and every demo (light + dark, baseline + enhanced); contrast tokens
    adjusted (documented in `DESIGN_SYSTEM.md`); label-in-name fixes; unique ids via `useId()` in demos;
    visible focus on every focusable element (Tailwind 4 `outline-hidden` pitfall fixed); target sizes; named
    scroll regions; status semantics for loading placeholders; contextual names for Settings data buttons.
  - Responsive: no horizontal overflow from 320 to 2560 px; inspector controls adapt via container queries.
  - Performance: idle pages run no frame loop (animation sync no longer polls while idle); Motion Lab loops
    pause when scrolled out of view; initial JavaScript reduced from ~1,060 kB to ~915 kB (gzip ~320 → ~275 kB)
    by lazy-loading the documentation UI and glossary (prefetched when idle) and splitting React/router into a
    cacheable chunk.

## Decisions
- `/playground` = Motion Lab. Extra routes: `/categories/:id`, `/compare`, `/learn(/:id)`, `/glossary(/:id)`, `/about`.
- Quick Look uses **Q** (Space stays play/pause, spec §29D "no conflict").
- Harness `/__harness/:slug` exists in development builds only.
- `color-mix()` with chart colours uses `in oklab` (mixing in oklch with the hue-0 white produced a pink tint).
- The library and inspector stay in the main bundle so the card → inspector View Transition never waits for
  a network request; the inspector's documentation UI and the glossary are lazy.
- Canvas options sit below the canvas: an overlay toolbar covered demo controls (axe target-size findings).
- Contrast: four token values deviate from the reference apps (see `DESIGN_SYSTEM.md`).
- `assignment.rtf` stays local (in `.gitignore`), so the user's specification is not published with the code.

## Verification (2026-12-18, final run)
| Check | Command | Result |
|---|---|---|
| Type check | `npm run typecheck` | Pass |
| Lint | `npm run lint` | 0 errors, 181 warnings (see Known limitations) |
| Unit / integration | `npm test` | 304 / 304 pass (5 files) |
| Production build | `npm run build` | Pass, no warnings |
| End-to-end | `npm run test:e2e` | 384 / 384 pass (see below) |

End-to-end (`npm run test:e2e -- --workers=6`, Playwright, against the production build): **384 / 384 pass**
— 192 tests in each of Chromium and WebKit, 8 spec files, 3.6 min. Suites: `patterns` (every demo plays,
pauses, resumes, finishes, resets and runs in manual mode; speed, loop, configuration and reset to defaults,
rapid commands, reduced motion), `cards`, `library`, `persistence` (incl. backup export → delete → import),
`journey` (§49 user journey), `a11y` (axe on every page and every demo in light and dark), `responsive`
(320–2560 px) and `performance` (no frame loops while idle, cleanup, off-screen pausing).

Also checked in Chromium with ad-hoc Playwright scripts (not part of the suites): screenshots of the library
and the inspector at 375 and 1440 px, and in the dark theme at 1440 px, reviewed visually; a keyboard-focus
audit of every page and demo (each focusable element shows a visible focus indicator); horizontal overflow
at 320/375/768/1024/1440 px; frame counting on idle pages with default settings (0 frames).

## Known limitations
- Browsers: automated tests run in Chromium and WebKit (Playwright's builds). Firefox and real mobile devices
  were not tested; mobile layouts were verified by viewport emulation only.
- Seven patterns have no separate reduced-motion rendering (pointer- or gesture-driven, or experiments);
  `swipe-actions` has no Compare mode. Reasons in `PATTERN_CHECKLIST.md`.
- Lint warnings (0 errors): mostly `jsx-a11y/prefer-tag-over-role` on intentional ARIA widgets (custom
  listboxes, menus, sliders that must stay inside the demo) and React-Compiler advisories (`react/refs`,
  `set-state-in-effect`) in animation code. The flagged accessibility cases were checked with axe at runtime;
  the compiler advisories were reviewed for the cases that could be bugs (none were), not one by one.
- The dev harness (`/__harness/:slug`) ignores URL configuration parameters (the inspector honours them).
- At playback speeds above 1×, simulated flick gestures are faster too, which can change momentum-based
  outcomes slightly.
- Pattern metadata (all `index.ts`, ~49 kB gzip) is in the initial bundle by design: search and filters need it.

## Next steps
1. Optional: reduced-motion renderings for the seven patterns listed above.
2. Optional: Firefox in the Playwright matrix.
3. New content via `npm run pattern:create`, `src/content/glossary/*`, `src/registry/categories.ts`
   (see `docs/ARCHITECTURE.md`).
