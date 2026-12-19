# Progress — UI Live Dictionary

_Last updated: 2026-12-19_

## Current phase
Phase 7 (expansion) of `IMPLEMENTATION_PLAN.md` is complete and reviewed in the working copy, together with the
additions of 2026-12-19 below: 106 patterns, a reorganised sidebar, a top bar with breadcrumbs and a theme toggle with a circular reveal, a Contrast Checker, and
the fixes of the review pass below; every check in Verification passes. The first release (38 patterns) is pushed
to GitHub (`main`, `fc8b681`); this phase is not committed yet.

## Phase 7 — expansion (2026-12-18, second session)
- **Patterns 39–105** (67 new; inventory in `PATTERN_CHECKLIST.md`): forms (one-time code, inline validation,
  password strength, combobox, tag input, inline editing, autosave status, file drop zone, range slider, date
  range picker, slash command menu, mentions, multi-step form), overlays (modal dialog, side drawer, bottom
  sheet, popover, tooltip, hover card), navigation (context menu, command palette, breadcrumbs, collapsible
  sidebar, bottom tab bar, scrollspy, split button), data display (infinite scroll, sortable table, virtualized
  list, bulk selection, tree view, faceted filters, resizable panels, master–detail, chart tooltip, accordion,
  snap carousel, container query card), feedback and loading (optimistic UI, notification center, connection
  status, error shake, delayed spinner, progressive image, empty state, pull to refresh), AI interfaces
  (streaming response, ghost text, diff review, inline citations, reasoning disclosure), collaboration (live
  cursors, typing indicator, new-content pill), onboarding (product tour, checklist, feature hotspot),
  accessibility (skip link, roving tabindex, live region, focus visible), scrolling (scroll progress, scroll
  shadows) and UX principles (Von Restorff effect, goal-gradient effect, law of proximity, chunking).
  Selection: widely used in current products and design systems, no dated patterns. Written by eleven parallel
  agents from `docs/PATTERN_AUTHORING.md`; references only from a list of URLs checked beforehand (HTTP 200, or
  an archived copy for w3.org, which refuses automated requests); claims about Laws of UX pages restricted to
  what those pages say.
- **Integration:** 66 cross-links between batches and from the original 38 to the new patterns; seven new
  categories (19), filed under five main categories; five new learning paths (Accessible Interactions, Forms
  That Help, Overlays and Menus, Working with Data, AI Interfaces) and four principles added to Human-Computer
  Interaction.
- **Reduced motion:** alternatives for `pointer-spotlight`, `swipe-actions`, `rubber-band-overscroll`,
  `cover-flow`, `fitts-law`, `hick-hyman-law` and `doherty-threshold` (101 of 105 patterns now have one).
- **Shell:** sidebar sections and main categories expand and collapse (persisted; the current category opens
  its group; rail mode shows a menu per main category); top bar with breadcrumbs; one theme toggle cycling
  Light → Dark → System, with icons on a turning wheel and a Circular Theme Reveal (View Transition, circle
  from the control to the farthest corner, instant with reduced motion); Settings and the command palette use
  the same transition. Contrast Checker (`/contrast`): any CSS colour, WCAG 2.2 ratio and AA/AAA/non-text
  results, translucent colours composited, closest passing colour in OKLCH with the same hue, state in the URL.
- **Engine:** `b.tab()` (sequential focus navigation), `b.rightClick()`; scroll-driven animations are no
  longer retimed or paused by the stage (a scroll-driven progress bar filled at half the scroll at 2×).
- **Search:** shared vocabulary and per-query score cache — the exhaustive alias test went from ~21 s to
  ~1.4 s; results verified identical to the previous implementation on 643 queries.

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

## Phase 7 — review pass (2026-12-18)
Code review, a scripted-press audit of every demo (stage, both Compare sides, card preview) and a geometry
check at the narrowest stage sizes found and fixed:
- **Scripted presses must land.** Clicks, taps, right clicks, presses, drags and swipes now check that the
  element under the pointer belongs to the element they name; a miss marks the demo root `data-script-miss`
  (the e2e suites fail on it) and is logged in development. A press whose element does not exist is skipped
  instead of acting on whatever is under the pointer. The audit found presses blocked by `data-sim-ignore`
  (`von-restorff-effect`, `chunking`, `law-of-proximity`), presses on controls a baseline lacks, and logic bugs:
  `bulk-selection`'s indeterminate header cleared the selection although its label said "Select all" (it now
  selects the page, like a native checkbox); `command-palette`'s baseline submenu closed on the click that
  should open it; `streaming-response` lost its "Jump to latest" pill when the stream ended (it now shows
  whenever the end is out of view, also with Follow Stream off, as its documentation said, and its script
  waits for states instead of a fixed schedule).
- **Hover previews loop again.** The simulated pointer reported "left the window" when it moved over nothing, so
  React fired the surrounding card's leave handler: hovered card previews reset instead of looping (since phase 1),
  and the dev harness could loop into "Maximum update depth exceeded". It now counts as over the element that
  holds the demo.
- **Compare.** Two stages side by side only while each gets ≥ 480 px (a container query); configuration opens
  from the Configure button in Compare, labels sit above the canvases instead of over the demos, and the baseline
  plays with emulated focus (`isolateFocus`) so the two scripts no longer take focus from each other.
- **Stability:** a malformed URL (`/patterns/%E0%A4%A`) crashed the whole app (now decoded safely); several demo
  timers could end a repeated highlight early (`otp-input`, `rubber-band-overscroll`, `skip-link`, `tag-input`,
  `streaming-response`); the Contrast Checker rounded 4.499 up to "4.50" next to a failing AA badge, ignored
  back/forward navigation while open, and the tree view's baseline scroller was not keyboard reachable.
- **Every demo works from 480 × 400 px.** The ~50 demos the geometry check flagged at Compare size were fixed with
  container queries (width and height): controls outside the stage (the date-range picker's Apply, the faceted
  filters' Apply, the sortable table's Amount column, the sliding indicator's last tab), text cut off or covered,
  and scripts that pressed controls a baseline or configuration does not have (`optimistic-ui`'s retry with no
  failing request, `ghost-text`'s baseline suggestion, `password-strength-meter`'s reveal toggle). Overlays covering
  the content behind them, peeking carousels and rows inside their own scrollers were judged intentional.
- **Two stages dragging at once.** Emulated pointer captures lived in one map keyed by pointer id, and every
  simulator uses the same ids, so in Compare one side's capture or release took over the other's: baseline drags
  went nowhere (`velocity-tilt`, `file-dropzone`). Captures now belong to the demo root they were made in; a unit
  test with two simulators dragging at once fails with the old shared map. `file-dropzone`'s baseline drags again.
- **Notices readable at every stage size.** At 482 × 416 px, 66 of 105 demos had a "What to Notice" label running
  past the stage edge (many entirely outside it): the overlay clamped only the label's anchor point. Labels are now
  measured and placed (preferred side, else the opposite, else the other axis, then kept inside the stage and clear
  of the caption; unit-tested over 8,325 positions), and a notice whose target is hidden at the current size shows
  as a general note. Afterwards no label left the stage in any of the 105 demos (both Compare sides, 1280 × 800).
- **Demo content no longer covers the overlay.** z-indices inside a demo (toasts at 50, menus at 30) painted over
  captions, notices and the simulated cursor, and over the input shield; the demo now has its own stacking context.
- **Captions true for every configuration.** `popover` described flipping and shifting even with the "No Collision
  Handling" preset; its script now derives what happens from the configuration (checked against the real placement
  for all 16 side/flip/shift combinations at the smallest and the largest stage) and skips controls that end up out
  of view. `swipe-actions` computes its full-swipe distance from the configuration.

## Additions (2026-12-19)
Ten interaction names were checked against the library (registry search and the demos' code): Filter reflow,
Spotlight border, Bottom sheet spring, Floating label, Sticky header shrink, Accordion glide, Badge pop, Scroll
reveal stagger, OTP auto advance and Underline sweep. Eight were already covered (Faceted Filters' FLIP reflow,
Pointer Spotlight's border glow, Bottom Sheet's spring presets, Sticky Navigation's "Condensed" preset, Accordion,
Notification Center's badge, Scroll-Triggered Reveal's stagger, One-Time Code Input), the underline sweep only as
the "Underline" preset of Sliding Selection Indicator, and a floating label not at all. Search found the right
pattern first for 7 of the 10 names; it now does for all 10. Changes:
- **Pattern 106, Floating Label** (`floating-label`; Forms & Input, Microinteractions; beginner): outlined or
  filled field, duration, easing and floated size; five presets; Compare against a placeholder used as the only
  label. A real `<label for>` with `pointer-events: none` over the input; the floating state comes from React
  state, because CSS `:focus` does not match in inert previews. Reduced motion: the label changes place at once
  and fades in (120 ms, opacity). The documentation gives a CSS-only version (`placeholder=" "` with
  `:placeholder-shown`, a separate `:autofill` rule, the outlined notch, a reduced-motion fade), a React field
  with hint and error below the field, and the trade-offs, with references checked beforehand (Brad Frost, Adam
  Silver, NN/g, GOV.UK Design System, archived MDC, W3C WAI, MDN). First step of the "Forms That Help" path.
- **Hover Feedback, Underline sweep** treatment: navigation links whose underline sweeps in from the left
  (`scaleX` with `transform-origin`) and leaves to the right; the same underline on keyboard focus, with a focus
  ring (keyboard modality kept in state, as in Skip Link); links in running text keep their underline at rest
  (WCAG 1.4.1); thickness follows Intensity; reduced motion fades (≤ 150 ms). Code examples and the prompt follow
  the treatment. The existing script's captions now match the configuration: the baseline side no longer claims
  feedback, and "Press feedback" off and a duration of 0 are described as they look.
- **Faceted Filters:** results that drop out fade (copies in an overlay, 60 % of the duration, accelerating) while
  the rest glide into place (FLIP); search keywords such as "filter reflow"; documentation and example updated.
- **Engine fix, FLIP at stage zoom:** `captureLayout` measured positions on screen but applied the offsets inside
  the zoomed stage, so at any zoom other than 100 % items started from the wrong place (10 demos use it:
  `bulk-selection`, `context-menu`, `drag-lift`, `dropdown-menu`, `faceted-filters`, `list-item-removal`,
  `new-content-pill`, `notification-center`, `sortable-table`, `typing-indicator`). Offsets are now divided by the
  on-screen scale; `screenScale()` is exported for demos that position copies.
- **Tests:** `floating-label.test.tsx` (11), `hover-feedback.test.tsx` (8), `faceted-filters.test.tsx` (5), two
  FLIP tests in `engine.test.ts`; `renderDemo` accepts `reducedMotion`. Six deliberate breaks were each caught by
  these tests (label floating only while focused, no reduced-motion fade, missing `:autofill` rule, no exit fade,
  underline origin swapped, FLIP ignoring the zoom); the files were restored byte for byte.
- **Browser checks** (Chromium, real mouse and keyboard, not part of the suites; 34 checks): a click on the
  resting label focuses the input; Tab order; floated label at 75 % and centred on the border; form status;
  reduced-motion fade; underline sweep directions, keyboard focus with ring versus focus from a click, text link
  underline (light and dark); FLIP and the fading copies at zoom 75 %, 150 % and Fit start exactly where the cards
  were (0.00 px). Screenshots reviewed: stage at 1440 × 900 and Compare at 1280 × 800, light and dark, outlined and
  filled, and the card preview.

## Verification (2026-12-19, final run)
| Check | Command | Result |
|---|---|---|
| Type check | `npm run typecheck` | Pass |
| Lint | `npm run lint` | 0 errors, 444 warnings (see Known limitations) |
| Unit / integration | `npm test` | 791 / 791 pass (14 files) |
| Production build | `npm run build` | Pass, no warnings |
| End-to-end | `npm run test:e2e` | 935 pass, 105 skipped by design, 0 failed (see below) |

End-to-end (`npm run test:e2e`, Playwright, 9 workers, against the production build, 7.6 min): 1,040 tests in 10
spec files. Chromium 520 / 520 pass; WebKit 415 pass and 105 skipped: the "every comparison at its narrowest"
suite runs in Chromium only. Suites: `patterns` (every demo plays, pauses, resumes, finishes, resets and runs in
manual mode, with every scripted press reaching its target; speed, loop, configuration and reset to defaults,
rapid commands, reduced motion), `cards`, `compare` (the Compare layout, focus isolation, and both sides of all
105 comparisons at the narrowest side-by-side size), `shell` (theme toggle and circular reveal, expandable
sidebar, breadcrumbs, Contrast Checker, malformed addresses), `library`, `persistence` (incl. backup export →
delete → import), `journey` (§49 user journey), `a11y` (axe on every page and every demo in light and dark),
`responsive` (320–2560 px) and `performance` (no frame loops while idle, cleanup, off-screen pausing).

The `password-strength-meter` back-link to `floating-label` was added after that build; the patterns, cards, compare
and axe tests of both patterns were rerun on a fresh build: 14 pass, 2 skipped by design. Lint: the two warnings
added on 2026-12-19 are a `role="status"` live region (`prefer-tag-over-role`) and the keyboard-modality handlers
on the Hover Feedback container (`no-static-element-interactions`), the same kinds as in other demos (Skip Link).

Lint against the first release (181 warnings): of the 261 more, 258 are in the 67 new patterns, one in the shell
(`prefer-tag-over-role` on the theme toggle's `role="status"` live region) and two in older patterns (the
"latest value in a ref" idiom both files already used); all of the same kinds as before.

Ad-hoc Playwright checks in Chromium (not part of the suites), review pass of 2026-12-18 (for the 2026-12-19
additions see that section): scripted-press audits of all 105
demos (stage at 1440 × 900, both Compare sides at 1280 × 800, card previews) and of the configurations that add,
remove or move controls; a geometry check of all 105 (controls or text outside the stage or covered) at Compare
and stage sizes, with screenshots reviewed; notice labels of all 105 during playback in Compare at 1280 × 800
(66 demos with a label past the stage edge before the placement change, none after); drags on both Compare
sides (`velocity-tilt`, `file-dropzone`); the popover's real placement for all 16 side/flip/shift combinations at
482 × 416 and 1132 × 560 px. Earlier phases: screenshots of the library and the inspector at 375 and 1440 px and
in the dark theme, reviewed visually; a keyboard-focus audit of every page and demo (each focusable element shows
a visible focus indicator); horizontal overflow at 320/375/768/1024/1440 px; frame counting on idle pages with
default settings (0 frames).

## Known limitations
- Browsers: automated tests run in Chromium and WebKit (Playwright's builds). Firefox and real mobile devices
  were not tested; mobile layouts were verified by viewport emulation only.
- Four patterns have no separate reduced-motion rendering because they have essentially no motion
  (`virtualized-list`, `von-restorff-effect`, `goal-gradient-effect`, `chunking`); `swipe-actions` has no Compare
  mode. Reasons in `PATTERN_CHECKLIST.md`.
- Overlay patterns position their layers inside the demo and make the content behind them `inert` instead of
  using the top layer (`<dialog>`, Popover API), which would escape the preview; their documentation recommends
  the native features for production.
- Some stage demonstrations run longer than the 5–12 s guideline (up to ~19 s nominal, e.g. `autosave-status`,
  which walks through saving, offline and failure states); the contract test allows up to 30 s.
- Lint warnings (0 errors): mostly `jsx-a11y/prefer-tag-over-role` on intentional ARIA widgets (custom
  listboxes, menus, sliders that must stay inside the demo) and React-Compiler advisories (`react/refs`,
  `set-state-in-effect`) in animation code. The flagged accessibility cases were checked with axe at runtime;
  the compiler advisories were reviewed for the cases that could be bugs (none were), not one by one.
- The dev harness (`/__harness/:slug`) ignores URL configuration parameters (the inspector honours them).
- In Compare, the baseline plays `inert` (focus emulated) during automatic playback, so two scripts cannot take
  focus from each other; at rest and in manual mode both sides are ordinary. The "every comparison" e2e suite runs
  in Chromium only, to keep the run short; WebKit runs the other Compare tests and every other suite. Font and
  line-wrapping differences could still move a target in WebKit at the narrowest size.
- Captions and notices were checked against the configurations that remove or move controls (and for `popover`
  all 16 placement combinations), not every caption of every pattern against every parameter value.
- At playback speeds above 1×, simulated flick gestures are faster too, which can change momentum-based
  outcomes slightly.
- Pattern metadata (all `index.ts`) is in the initial bundle by design: search and filters need it. With 106
  patterns this chunk is ~481 kB (~131 kB gzip); splitting inspector-only metadata (parameters, presets,
  relation reasons) into lazy chunks would reduce it.

## Next steps
1. Commit and push phase 7 and the 2026-12-19 additions (after review).
2. Optional: split inspector-only pattern metadata out of the initial bundle (see Known limitations).
3. Optional: Firefox in the Playwright matrix.
4. New content via `npm run pattern:create`, `src/content/glossary/*`, `src/registry/categories.ts`
   (see `docs/ARCHITECTURE.md`).
