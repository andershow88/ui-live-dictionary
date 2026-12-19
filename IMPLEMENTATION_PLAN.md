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
│                        settings, about, learn, glossary, motion-lab, docs (RichText), shortcuts
├── content/glossary/    glossary entries (93)
├── stores/              zustand: settings (persisted), library (persisted), filters (URL), ui (ephemeral)
├── lib/                 storage, clipboard, highlight, shortcuts, view transitions, utils
└── styles/tokens.css    ecosystem design tokens (see DESIGN_SYSTEM.md)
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
