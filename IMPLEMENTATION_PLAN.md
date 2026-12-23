# Implementation Plan — UI Live Dictionary

Specification: `assignment.rtf` (49 sections, read with `textutil -convert txt -stdout assignment.rtf`).

## Architecture

```
src/
├── app/                 router (createBrowserRouter), App, layout (AppShell, Sidebar, PageHeader), dev harness
├── engine/              demonstration engine — no React UI
│   ├── clock.ts             global rAF loop + per-stage DemoClock (speed, pause)
│   ├── animation/           spring solver, easing (cubic-bezier, Penner, steps), FLIP
│   ├── pointer-simulation/  PointerSimulator (real Pointer/Mouse/Keyboard/Input events), overlay store
│   ├── script/              ScriptBuilder (declarative automatic demos with nominal durations)
│   ├── playback/            DemoController (play/pause/resume/replay/reset/loop/speed/seek/steps)
│   ├── configuration/       parameter validation, URL encoding
│   └── react/               hooks for demo authors (useDemoTimers, useDemoFrame, useTween, useSprings…)
├── registry/            taxonomy, categories, PatternDefinition types, auto-discovery (import.meta.glob)
├── patterns/<slug>/     index.ts (metadata) · demo.tsx (component + script + steps) · docs.ts (docs, code, prompt)
├── components/
│   ├── ui/              design-system primitives (Radix-based)
│   ├── preview/         DemoStage (canvas, shield, overlay, animation sync), demo/docs module loaders
│   └── glossary/        GlossaryTerm tooltip + term demos
├── features/            library, inspector, search, command-palette, quick-look, compare, collections,
│                        settings, about, learn, glossary, motion-lab, docs (RichText), shortcuts, assistant
├── content/glossary/    glossary entries (93)
├── i18n/                translator (English is the key), German texts, number and date formats, coverage tests
├── stores/              zustand: settings (persisted), library (persisted), filters (URL), ui (ephemeral)
├── lib/                 storage, clipboard, highlight, shortcuts, view transitions, calendar (day arithmetic), utils
└── styles/tokens.css    ecosystem design tokens (see DESIGN_SYSTEM.md)
server/assistant/        the Assistant's local server part (a Vite plugin on the dev and preview servers):
                         guard, credentials, request validation and relay, pattern requests, scripted mock
```

### Key decisions
- **One code path for automatic and manual interaction.** The simulated pointer dispatches genuine (untrusted)
  DOM events into the demo root; demos implement behaviour with ordinary event handlers. Global shortcuts ignore
  untrusted events and events from inside demo roots.
- **Time is owned by the stage.** Demos never call setTimeout/rAF directly; `DemoClock` scales JS time, and
  `useAnimationSync` sets `playbackRate`/pauses CSS & Web Animations inside the demo. Reset = remount (resetKey).
- **Honest controls.** Scrubbing only for demos that register a `useDemoTimeline`; Step Through only where steps are
  defined; Compare only where a baseline variant exists; responsive preview sizes only for responsive demos.
- **Lazy pattern code.** `index.ts` is eager (search/filters need metadata); demo and docs are separate chunks,
  thumbnails mount when cards approach the viewport and play only on hover (or while visible, by setting).
  The library and inspector stay in the main bundle (the card → inspector View Transition must not wait);
  the inspector's documentation UI and the glossary are lazy chunks, prefetched when the browser is idle.
- **State in the URL where it matters.** Library query/filters/sort, inspector configuration (`?strength=0.22`),
  mode and docs tab are encoded in the URL → shareable, reload-safe, back/forward-safe.
- **Local-only persistence.** zustand `persist` with sanitizing storage (corrupt JSON is backed up, not lost);
  JSON export/import merges without overwriting.
- **No Motion (framer) dependency.** Native CSS/WAAPI + an analytic spring solver. Implementation examples still
  show Motion for React where it is the idiomatic choice.

## Phases
1. ✅ Foundation — tooling, tokens, UI kit, engine, registry, stores, reference pattern (Magnetic Button).
2. ✅ Shell — router, sidebar, library (grid/list, search, filters, sort, saved filters), inspector (canvas,
   playback, modes, parameters, presets, docs tabs, Use This Pattern, notes), command palette, Quick Look.
3. ✅ Patterns — all 38 patterns (37 written by parallel agents from `docs/PATTERN_AUTHORING.md`, then
   reviewed and covered by the contract, e2e and axe suites). Inventory: `PATTERN_CHECKLIST.md`.
4. ✅ Secondary — Compare workspace, Collections, Settings (+ data import/export), Learning Paths, About,
   Glossary (agent), Motion Lab (agent).
5. ✅ Quality — unit tests (registry + pattern contract, search, engine, persistence, glossary), Playwright e2e
   (Chromium + WebKit): every demo, cards, library, persistence, the §49 journey, axe on every page and demo,
   responsive 320–2560 px, performance (idle loops, cleanup). Accessibility, responsive and bundle passes.
6. ✅ Delivery — README, `docs/ARCHITECTURE.md`, pattern template + `npm run pattern:create`, inventory,
   acceptance review, push to GitHub.
7. ✅ Expansion (second session) — 67 further patterns (39–105) from a survey of current product interfaces,
   beginner to expert: forms, overlays, navigation, data display, layout, feedback and loading, AI interfaces,
   collaboration, onboarding, accessibility and UX principles; written by parallel agents from
   `docs/PATTERN_AUTHORING.md` with only verified references, then integrated (cross-batch relations, links from
   the original 38) and covered by the same contract, e2e and axe suites. Seven categories added (19 in five
   main categories). Reduced-motion alternatives for the seven patterns that had none. Shell: collapsible main
   categories in the sidebar, a top bar with breadcrumbs, a single theme toggle (Light → Dark → System) with a
   Circular Theme Reveal, and a Contrast Checker tool. Engine: scripted Tab (`b.tab()`), right click, and
   scroll-driven animations exempt from playback-speed sync. Search scoring made ~14× faster with identical
   results.
8. ✅ Additions (2026-12-19) — a list of ten interaction names checked against the library: pattern 106
   Floating Label (the one that was missing), an Underline sweep treatment in Hover Feedback, and an exit fade
   plus search keywords for Faceted Filters. FLIP offsets now account for the stage zoom (`screenScale`).
9. ✅ Languages, stability, date patterns and the Assistant (third session, 2026-12-19) — the whole application
   in English and German with a switch in the sidebar (`docs/I18N.md`); a search field that owns its text, with
   the address following once typing pauses; card previews that scale to their card; eight date and time
   patterns (107–114) on a shared day arithmetic (`src/lib/calendar.ts`); the Assistant, the one part that
   talks to an external service, through a local server part that keeps the API key out of the browser
   (`docs/ARCHITECTURE.md` § Assistant); a secrets check before every commit (`npm run check:secrets`). Engine:
   every position of a demonstration is measured from the demo root, so a page that scrolls during playback no
   longer makes scripted presses miss, and presses reach the part of a stage that is scrolled out of view.
10. ✅ Statistics of the Assistant (third session, 2026-12-19) — the local server part counts every request it
    sends to the API in a ledger of numbers outside the repository (never a message, an image or the key), and
    Assistant → Statistics shows requests, tokens and estimated cost for any period: key figures against the
    period before, cost and requests as line charts, tokens as a stacked bar chart, breakdowns by model,
    thinking mode and conversation, outcomes, a monthly budget, the list of requests, CSV and JSON export.
    The charts are the application's own SVG components with a table view and keyboard reading
    (`docs/ARCHITECTURE.md` § Statistics).
11. ✅ Final verification (third session, 2026-12-20) — complete runs of every check in both browsers. They found
    one accessibility finding in a new pattern and, through a test that failed only under load, a class of old
    defects: what the script of a demonstration did was taken for the person's input by the application around
    it (menus and popovers closed by themselves, Quick Look closed with the demo's Escape, shortcuts stopped,
    the keyboard focus was taken from a field). Following that class to its end showed its other half: what the
    person did was taken for part of the demonstration (a click on Loop blurred the field a script was typing
    into), and a demonstration whose focus was emulated skipped steps, because the demo's own `focus()` did
    nothing there (37 of 114 patterns showed other states than with the real focus). The engine now decides who
    gets the real focus, emulates a complete one for everybody else, and keeps the person's focus changes from a
    demo that is being driven. Corrected in the engine and the shell, each with tests
    (`PROGRESS.md` § Final verification, `docs/ARCHITECTURE.md` § Pointer simulation, The focus of a demonstration).
12. ✅ Desktop application for macOS (fourth session, 2026-12-20; committed as `be1f578`) — the ordinary build in
    one window, packaged with Electron for this Mac (Apple Silicon), signed locally and updated by building it
    again (`npm run app:build`). The window loads the application from a protocol of its own, so stored data
    survives restarts and new builds; the assistant's endpoints are the code of `server/assistant/` inside the
    main process, reached through a bridge, and nothing listens on a network port. The API key stays in the main
    process and is read from the shared key file chosen in the settings. Mac integration: integrated title bar,
    a menu bar in both languages, find on this page, a context menu, saving through the system's dialog, a
    remembered window, links that open the application. The complete backup now carries settings, the
    assistant's preferences and whole conversations, so everything can be moved from a browser. The package is
    hardened (it cannot be used as Node, no debugger attaches, it refuses a debugging port), names nobody, and
    is checked by `npm run app:check`; the automated tests run against a variant made for them, every start with
    a home of its own and the scripted assistant (`docs/ARCHITECTURE.md` § Desktop application,
    `PROGRESS.md` § Phase 12). Not included: Windows and Linux, the Mac App Store, automatic updates, an icon in
    the menu bar, a system-wide shortcut.
13. ✅ Models as data and a review of everything (fifth session, 2026-12-22) — Claude Opus 5.6 and Sonnet 5.6 in the
    assistant, and a list of models the owner changes in the settings instead of in the code (Settings → AI assistant →
    Models; an own list is a file in the configuration folder, and the endpoints ask no model that is not on it). A
    review of the whole code by ten readers with a part each, with everything confirmed corrected and tested. What it
    changed for good: the simulated pointer gives the click of a captured press to the capturing element, as a browser
    does; `tests/e2e/hands.spec.ts` uses every demonstration as a person does (a real press on each control, a real
    drag, the Tab key with a picture of every stop); a run starts afresh when a changed setting asks for another script;
    several windows of the assistant share its conversations without undoing each other; every code example is compiled
    for every setting (`src/registry/examples.test.ts`); what a script says holds for every setting; the packaging tool
    brings no known vulnerability along (`PROGRESS.md` § Phase 13, `docs/ARCHITECTURE.md`).
14. ✅ Two patterns of the library in the application itself (sixth session, 2026-12-22) — the sidebar scrolls with a
    soft edge (`rubber-band-overscroll`: a reusable scroll area, native scrolling untouched, every tuning value in one
    place), and every delete that asks can be held instead (`press-and-hold`: the dialog stays as the way without
    holding; the own API key, which went at once, asks now as well). `PROGRESS.md` § Phase 14,
    `docs/ARCHITECTURE.md` § Application shell.
