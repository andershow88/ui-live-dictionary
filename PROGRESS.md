# Progress — UI Live Dictionary

_Last updated: 2026-12-23_

## Current phase
Phase 14 of `IMPLEMENTATION_PLAN.md`: hold to delete, and a soft edge for the sidebar's scrolling ("Phase 14"
below). It is the commit on top of `d1814c8` on `main`; both features were reviewed six times and checked once more,
and its section begins with what was checked on the final state. The application in the Applications folder is
still the build of `d1814c8`: a build of this commit replaces it when the owner says so.

Before it, Phase 13: the models of the assistant as a list the owner changes in the settings, with Claude Opus 5.6
and Sonnet 5.6, and a review of the whole code with its corrections ("Phase 13" and "Verification (2026-12-22)"
below), the commit on top of `757d624`. Both new models have answered a real question (Phase 13, Real requests).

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

## Phase 9 — languages, stability, date patterns and the Assistant (2026-12-19, third session)
Requested by the owner, in this order: a language switch (English and German) for the whole application; a
stable search (typing made the page jitter and lost input); a review of the display when searching for "date";
card previews that overlapped (`date-range-picker`, `von-restorff-effect`); further modern date patterns; an AI
assistant; and that no secret may reach GitHub.

- **Two languages** (`docs/I18N.md`). English is the source language and the key of every text; German lives in
  files next to it (`src/i18n/de/texts/*.ts` for the application, `index.de.ts` · `docs.de.ts` · `demo.de.ts` for
  each pattern, `src/content/glossary/de/` for the glossary) and is loaded as its own chunk. The switch sits in
  the sidebar above Settings: two buttons (Deutsch, English) in the open sidebar, one button that shows the
  current language and switches to the other in the rail; Settings → Appearance has the same choice. The first
  visit follows the browser's language; the choice persists; `<html lang>` follows it. Numbers, dates and plurals
  go through `src/i18n/format.ts`. All 114 patterns (metadata, documentation, prompts, demonstrations, captions),
  the shell, every page and the glossary are translated; the German interface uses the informal "du". Tests fail
  on an application text without a German translation, on a German entry that nothing uses, on a pattern whose
  German files do not match its English ones, and on a demonstration that renders an untranslated text.
- **Search.** The search field owns its text and the address follows once typing pauses
  (`src/hooks/use-url-state.ts`); the page never reads back an address it wrote itself, so fast typing can no
  longer be overwritten by an older state, and the address is written a few times per second at most. The
  library keeps its layout steady while results change. In German the search index holds the German texts plus
  the English names, so terms of both languages find a pattern.
- **Card previews.** Every demonstration can count on 300 × 187 px as a card (`CARD_LAYOUT` in
  `components/preview/DemoStage.tsx`). A smaller preview (compact density, the thumbnail of a list row) shows
  that same layout scaled down as a whole, instead of squeezing it until its parts overlap, and the demonstration
  mounts once its size is known. `date-range-picker`, `von-restorff-effect` and the other previews that
  overlapped were reworked for the card size.
- **Patterns 107–114, dates and times** (inventory in `PATTERN_CHECKLIST.md`): `date-stepper` (a date box with
  previous, next and Today, the owner's own example), `date-picker`, `segmented-date-field`, `week-strip`,
  `month-year-picker`, `time-slot-picker`, `natural-language-date-input` and `calendar-heatmap`. All of them use
  one day arithmetic (`src/lib/calendar.ts`: a day is a whole number, the days since 1970-01-01 in UTC, so nothing
  depends on the time zone or the clock of the machine; months, week starts and ISO weeks are computed from it) and
  treat 18 December 2026 as "today", so every demonstration shows the same dates on any day and in both languages.
  Written by parallel agents from `docs/PATTERN_AUTHORING.md`, each with documentation, code examples, an AI
  prompt, presets, a comparison, a reduced-motion alternative, German files and its own behaviour tests;
  references only from a list of URLs checked beforehand (38 URLs, all answered with HTTP 200). Then reviewed in
  the inspector at three window sizes, in the comparison view and at phone size, in both languages: notice
  placements, a band kept free for the caption, long captions split in two, the date stepper's toolbar on a
  phone-sized stage, the heatmap's position on narrow stages (below).
- **Assistant** (`/assistant`, `docs/ARCHITECTURE.md` § Assistant; the one part of the application that talks to
  an external service, at the owner's request). It starts empty and answers what is asked: it names a pattern
  from a screenshot or a description, checks whether the library has it, shows library patterns as live cards,
  advises on interface questions, notes a new pattern for adding after the user confirmed it, and writes prompts
  for Claude Code in the application's language. The browser holds the conversations (IndexedDB) and runs the
  tools; a local server part (`server/assistant/`, a Vite plugin on the dev and preview servers) adds the API key
  and relays the answer, answers only this application on this computer and forwards only what the application
  is built to send. Model (Claude Fable 5.2 by default), thinking mode (a gauge with five levels) and web search
  are chosen in the message field for each message and as defaults under Settings → AI assistant, together with
  the key's source, a connection test, the answer language and the number of web searches per request. Whether a
  proposal already exists is decided by code (`duplicates.ts`: slug, names and other names in both languages,
  ignoring case, punctuation, word order, plural endings and filler words), never by the model alone; a confirmed
  proposal is saved as `pattern-requests/<slug>.md` with a build prompt for Claude Code. The application does
  not generate pattern code.
- **Secrets.** The API key is read at run time (own key file outside the repository → `ANTHROPIC_API_KEY` → the
  dotenv file named by `ASSISTANT_ENV_FILE` in the uncommitted `.env.local`) and never reaches the browser, a
  log, a file of the repository or an error message. `npm run check:secrets` scans what git would take (keys and
  tokens of common services, private key blocks, credentials in URLs, values assigned to secret-looking names,
  absolute home paths, file names that must not be committed); `.githooks/pre-commit` runs it once a working copy
  enables it (`git config core.hooksPath .githooks`). `assignment.rtf` stays in the local working copy only.
- **Engine: positions belong to the demo, not to the window.** The simulated pointer kept window coordinates, so
  a page that scrolled while a demonstration played made every later press miss: the pointer was drawn where it
  had been, and the press went to whatever had moved under it. Found when a screenshot scrolled the page during
  playback; reproduced in 12 of 12 runs, and with a page scrolled by 60 px every 700 ms in `combobox`,
  `tag-input` and `date-picker` (2 of 2 runs each). Every position is now measured from the top-left corner of
  the demo root (`simulator.ts`, `resolveTargetPoint` in `controller.ts`, notice anchors in `builder.ts`, the
  overlay store and `DemoOverlay`), and the window position is added only when an event is dispatched. This had
  been so since the first release and affected every pattern.
- **Engine: the part of a stage that is not on screen.** `document.elementsFromPoint` knows only what is visible.
  In a short or phone-sized window, where the lower part of the stage is scrolled out of view, presses there
  reached nothing. The simulator now finds the element from the layout in exactly that case (`hitByLayout`).
- **Engine: the click ring** was drawn 18 px up and to the left of the click in every pattern (moved twice, by
  its utility classes and by its keyframes); the keyframes now only scale it.
- **`calendar-heatmap` on narrow stages** (the comparison view at 1280 × 760, phone widths): a hidden selection
  ring kept the position of the first render and widened the scroll area, the grid scrolled to that end and stayed
  there, out of sight. The ring is collapsed while hidden, and the scroll position follows the table's width.
- **Scaffold.** `npm run pattern:create` writes the German files as well. A real run was checked: the pattern
  it creates type-checks, passes its own tests (7), the language test (3), the registry contract (6) and the
  coverage test, lints without a warning and plays in the browser in both languages; it was deleted afterwards.
- **Card previews, measured while they play.** Every card was played at five widths (272–540 px) in the grid at
  both densities and in the list view, in both languages, and every scripted press that missed was recorded.
  `inline-citations`: the preview of one chip covered the next chip, so the following click reached the preview
  (English at every width, German at three); its scripts now visit the chips from the last to the first, because a
  preview opens below its chip, and the compact preview is narrower. Engine: where the browser's own hit test sees
  nothing (a card scrolled out of view), `hitByLayout` took the rectangle around all lines of a wrapped inline
  element as its box and so found the sentence instead of the chip at the end of its first line; it now tests
  line by line (`getClientRects()`), with a unit test that fails against the earlier code.
- **The room a demonstration can count on.** Stage layouts are written for 480 × 400 px and up. The canvas of the
  inspector, of the comparison and of the Compare page could get lower than that in short windows (340, 320 and
  300 px): six patterns in English and seven in German missed a press at 1280 × 600. No canvas is lower than
  400 px now; the page scrolls instead. A stage that is still smaller than 480 × 400 px (phones, an upright
  tablet, Quick Look in a short window) lays the demonstration out at that minimum and shows it scaled as a whole
  (`STAGE_LAYOUT` in `DemoStage.tsx`, the same mechanism compact cards and list thumbnails use), instead of
  cutting controls off: before, 17–18 patterns missed a press at 320 × 568, 9–10 at 375 × 812 and 4–6 at
  430 × 932. Two layouts were tightened for the smallest stage as well (`swipe-actions`: lower rows on a short
  stage, so its Undo bar stays above the caption; `faceted-filters`: the baseline's Apply button was cut by 12 px
  at 482 × 400).
- **Two units: what is measured on screen and what a demo writes.** `getBoundingClientRect()` and
  `clientX`/`clientY` are screen pixels; styles, `offsetWidth`, `scrollLeft` and constants are layout pixels. They
  are the same only on an unscaled stage, and a stage is scaled at every zoom other than 100 %, in a small window,
  in a compact card (about 0.9) and in the thumbnail of a list row (about 0.37). Found through the popover's
  thumbnail, whose panel lay outside its box so that the click on a link in it missed. A probe that plays a pattern
  at zoom 100 % and 50 % and compares, in layout pixels, where every part comes to rest listed 17 of 114 patterns
  before any change and 25 of the 36 measuring demos once the engine converted script distances.
  Engine: the pixel values of a script (`offset`, `point`, `dragBy`, `swipe`) are layout pixels and are converted
  for the simulated pointer, which like a real one moves on screen (a function target returns a point measured on
  screen and is taken as it is); new helpers `layoutBox`, `layoutPoint` and the exported `screenScale` do the
  conversion for a demo; unit tests at scales 1, 0.6 and 1.5, two of which fail without the conversion.
  Demos: 32 of the 36 that measure were corrected (four only form ratios of two measurements, which need nothing):
  floating parts placed from their trigger (`popover`, `tooltip`, `hover-card`, `dropdown-menu`, `context-menu`,
  `origin-aware-menu`, `split-button`, `mention-autocomplete`, `product-tour`, `collapsible-sidebar`,
  `chart-tooltip`, `focus-visible`), parts that follow the pointer (`custom-cursor`, `pointer-spotlight`,
  `magnetic-button`, `velocity-tilt`, `fitts-law`, `circular-theme-reveal`), drags and gestures, where a distance
  between two pointer positions became a translate, a size or a scroll offset or was compared with a threshold
  (`bottom-sheet`, `drag-lift`, `resizable-panels`, `swipe-actions`, `toast-stack`, `pull-to-refresh`,
  `rubber-band-overscroll`, `snap-carousel`, `cover-flow`, `container-query-card`, `breadcrumbs`,
  `file-dropzone`), and `shared-element-transition` (the inverted transform and the Step Through guides) and
  `scroll-reveal` (a row tolerance). Nothing changes at the normal size: each pattern's resting places at 100 %
  were stored before the change and compared after it. The rule is in `CLAUDE.md`, `docs/ARCHITECTURE.md` and
  `docs/PATTERN_AUTHORING.md`.
- **Assistant, checked against the real API a second time (web search switched on).** Three defects that the
  scripted server could not show, because it had been written from the same assumptions as the application:
  (1) The API rejected every request that switched web search on: `web_search_20260318` is by default only
  callable from code the model runs on Anthropic's servers, and a tool like that cannot be offered with a
  `tool_addition` message. It is now declared with `allowed_callers: ['direct']` (the documented way to have the
  model call the search itself); a conversation that began with the earlier declaration defines the tool in the
  message instead of referring to it, so its tool list stays untouched; the scripted server enforces the same
  rule with the API's wording, and the handler accepts exactly these two forms. (2) A web search called together
  with a library search stayed "searching" for ever and lost its sources: the API runs such a search with the
  next request and answers it at the start of the next answer. The runner now keeps an answer like that open
  across the tool results (`awaitsServerTool`), as it already did for a paused turn. (3) A text with citations
  arrives as one block per cited passage and was shown as fragments with a source list under each; the pieces are
  now joined into one text, a cited passage is followed by the numbers of its sources (small raised marks that
  open the source), and the sources are listed once. Each has a unit test that fails without the correction, the
  scripted server reproduces all three situations (`mock:web`, `mock:mixed`, the earlier declaration), and the
  end-to-end suite covers them. Real requests made for this: two answers with web search (22 s each, about
  $0.25 each) and one small request in the shape of an earlier conversation (about $0.15), after the first
  real test of the day (about $0.26); two rejected requests cost nothing.
- **Regression suite** (`tests/e2e/regressions.spec.ts`): scrolling while a demonstration plays (also in the
  comparison), the calendar heatmap on narrow stages, the library search (fast typing, corrections, steady
  layout, clearing), the language switch (open sidebar, rail, phone drawer, German inspector and search), the
  minimum canvas height, the scaled stage on a phone, the zoomed popover and scaled card previews.
- **Smaller corrections from the review.** `password-strength-meter` describes its five segments correctly;
  `snap-carousel` and `cover-flow` keep their English names in German (the German wording is an alias);
  `origin-aware-menu` quotes the chosen item with the quotation marks of the language; four demos format rounded
  numbers through the language's number format; the scaffold (`npm run pattern:create`) no longer produces a
  lint warning.
- **Decisions.** The owner approved the whole plan; four points had no separate answer and follow the plan's
  recommendation: (1) adding a pattern means a saved request with a ready prompt, not code generated inside the
  application; (2) the Assistant shares an API key with the owner's other tools through `ASSISTANT_ENV_FILE`;
  (3) one small test with the real key (a few requests), every automated test against the scripted server;
  (4) all eight proposed date patterns.

## Phase 10 — statistics of the Assistant (2026-12-19, third session)
Requested by the owner: a sub-item of the AI part with its statistics (requests, tokens, cost and so on) "for a
clear control", shown in a modern way with line charts over time, a bar chart over time, freely chosen periods
and the important key figures.

- **Where.** Assistant → Statistics (`/assistant/statistics`): a sub-item under the Assistant in the open
  sidebar and an icon of its own in the rail, a command in the palette, a link in the Assistant's header and a
  row under Settings → AI assistant.
- **What is counted.** The local server part writes one record per request it sends to the API
  (`server/assistant/usage.ts`, fields in `docs/ARCHITECTURE.md` § Statistics): when, how long, which model and
  thinking mode, the tokens by how they are billed, web searches, the estimated cost and how the request ended.
  A record holds numbers and settings only: never a message, an image, a tool input or the key. The ledger is a
  file in the user's configuration folder, outside the repository and readable by the user only; test mode keeps
  its ledgers in memory and never touches that file. Counting starts with the first request after the feature
  was added. Nothing was backfilled: the real test requests of phase 9 are not in it.
- **What the page shows.** Eight key figures (estimated cost, requests, tokens, cost per request, share read
  from the cache, web searches, conversations, response time), the first four with their change against the
  period before and a small trend line. Cost over time as a line chart, per step or as a running total, with the
  period before as a dashed line and the monthly budget as a limit line. Tokens over time as a stacked bar chart
  by how they are billed. Requests over time as a line per model. Rankings by model, thinking mode and
  conversation, for cost, tokens or requests. How the requests ended. A monthly budget with a projection; it
  compares and never stops a request. The requests of the period as a list, as CSV and as JSON. Delete after a
  confirmation.
- **Periods and steps.** Today, the last 7, 30 or 90 days, this month, this year, all time, or two dates chosen
  by hand; in steps of an hour, a day, a week or a month, as far as a step fits the period (2 to 200 steps). The
  choice and the budget persist. Days are the calendar days of this computer; weeks begin on Monday in German
  and on Sunday in English.
- **Charts.** The application's own SVG components (`src/features/assistant/statistics/charts/`), no chart
  library: one axis from zero in round steps, the readout of a whole step under the pointer (the column is the
  target, not the mark), arrow keys that walk the steps and announce each one, and a table with the same numbers
  for every chart. A model keeps its colour wherever it appears. The four chart colours were run through the
  palette validator of the chart guideline on the card surface of both themes: no check fails; two of the light
  colours have less than 3:1 against the card, which the legend, the names in the readout and the table view
  answer.
- **Numbers that say what they are.** Time before the first counted request and time that has not begun stays
  empty in every chart and table instead of being drawn as zero. A period is compared with the one before only
  when that one was counted in full. Costs are estimates from list prices and are named as such; a sum that
  leaves requests out because they have no estimate (an answer another model took over, a model without a list
  price) says how many. A request that was stopped or broke off counts with the input that is known, and its
  cost is marked as a lower bound.
- **Independent review.** A second agent read the finished feature without changing anything, with the task to
  find defects in privacy, the separation of test mode and real use, the ledger file, the counting, the time
  arithmetic and the tests. It found no path by which content or the key could reach the ledger, a log or an
  answer of the server, and none by which test mode could reach the real file. What it did find was corrected,
  each with a test: a ledger line cut off by a crash swallowed the record written after it (the line is closed
  first now); the rankings, the budget and the average per request did not say that requests without an estimate
  were missing in their sums; a delete reported success while the page kept the old numbers if the reading after
  it failed (the server's confirmation empties the page now); "today" stayed yesterday on a page left open
  overnight (the ledger is read again when the day changes); the period before counted as complete when counting
  had begun in the middle of its first day; an hour that a clock change skips appeared as an empty step with the
  name of the next one. Left as they are, on purpose: a ledger write that hangs delays the end of an answer (a
  write that fails does not, and is logged); the server returns the whole ledger at once (about 250 bytes per
  request).
- **One request against the real API (2026-12-20, final build, normal mode).** A short question to Claude
  Fable 5.2 in the lowest thinking mode, sent through the application: answered after 1.2 s; 16,784 input tokens
  (16,780 of them written to the cache), 44 output tokens, estimated at $0.17, which is what the list prices give
  for these numbers. The ledger went from no record to one, with the fields named above and nothing else; the
  file can be read and written by its owner only (mode 600, its folder 700). The page showed the request in the
  key figures, the three charts and the list. That record is the owner's first and stays where it is. The test
  found one slip in the wording: an average of exactly one read "1 requests per conversation"; it is singular
  now, in both languages, with a test.

## Phase 11 — final verification (2026-12-20, third session)
Every check was run on the whole working copy, the browser suites completely and in both browsers, seven times
(the runs are listed under Verification). What they found, and what was done about it:

- **Week strip: the visible text of a day was not part of its name.** axe (`label-content-name-mismatch`) on the
  seven day buttons: each showed the weekday letter and the number, and was named with the full date. The letters
  are now a layer of their own outside the buttons, hidden from assistive technology; a button shows the day
  number, which its name contains (WCAG 2.5.3). The rendering is unchanged (compared pixel by pixel in both
  browsers, six views each); the code example and the accessibility notes of the pattern say the same in both
  languages.
- **Two tests pressed faster than a person can.** One opened a popover before the zoom menu had handed the focus
  back to its button (the menu's return of the focus then closed the popover); one reloaded the Contrast Checker
  before the address had followed the swap of the colours (it follows after a pause of 250 ms). Both tests now
  wait for what a person would see. The application was right in both cases.
- **A test that failed only in WebKit and only under load led to a class of old defects.** What the script of a
  demonstration did was taken for the person's input by the application around it. All of these are in the
  committed version (`00e75be`) as well:
  - A menu, the sort select, the filter popover or the command palette that was open while a demonstration played
    closed with the script's next press, as on a press outside it (measured on the old build: after 0.5 to
    0.7 s). One had to open it again, sometimes several times. Scripted events now end at the root element of
    the document (`dispatchScripted`): React still delivers them to the demo, and what listens on `document` or
    `window` hears the person only.
  - Quick Look closed as soon as the demonstration inside it pressed Escape (`popover`: after 6 s), and so did an
    open menu. Every layer of the shell now ignores an Escape that is not the person's (`ignoreScriptedEscape`).
  - The shortcuts did nothing while a demonstration showed a dialog, a menu or a listbox of its own: Space did not
    pause `date-range-picker` or `dropdown-menu`, Q did not open Quick Look on a page of results with such cards.
    `modalOpen()` now counts the layers of the shell only.
  - The script took the keyboard focus from the person. A number typed into a parameter field while the
    demonstration played was committed half-typed or thrown away (the field lost the focus after 1.0 to 2.2 s),
    the Configure popover of the Compare page closed (after 0.7 to 2.0 s), and somebody who started a
    demonstration with Enter on Play lost their place and could not Tab on until the run was over. A script now
    takes the real focus only for somebody who used the pointer last, in a window that is in front. For everybody
    else (somebody who works with the keyboard, the focus in a field or on a value control outside the demo, a
    layer of the shell open, the window in the background) a stage is driven like a card preview: it is `inert`
    and the focus of the demonstration is emulated (`focusInUse`, `useFocusInUse`). A run that holds the real
    focus keeps it through a key such as Space; one Tab leaves it.
  - Quick Look did not do what its footer says. It opened with the focus on its favourite button: Space and ↵
    marked the pattern as a favourite instead of pausing and opening the inspector, and the tooltip of that
    button took the first Escape, so closing needed two. Once the demonstration inside had taken the focus, the
    keys did nothing at all. Quick Look now puts the focus on the dialog, hears its keys there (also after ← →),
    and its stage always emulates the focus. Measured in both browsers, also after a click inside the dialog.
    A crawl of 13 pages that opened 64 layers with the keyboard found no other layer that one Escape did not
    close.
  - Under an open menu, select or dialog every press of the script missed its target: such a layer switches
    pointer events off for the page under it. The script's own hit test now looks past that.
- **The other half of the same class: a demonstration whose focus was emulated was not the same demonstration.**
  Emulated focus existed before (card previews, the second stage of a comparison) and the corrections above use
  it far more. It was incomplete: only the steps of a script sent focus events. 62 of the 114 demos move the
  focus themselves (`element.focus()`), and inside an inert part of the page that call does nothing, so later
  keys of the script went to the wrong element and steps were skipped without an error. Measured on the build
  before the correction, by recording every state of a demo's content over a whole run, started once with a
  click (real focus) and once with Enter on Play (emulated focus): 37 of 114 patterns differed. 11 of those
  differ between any two runs (a measured time, a percentage or an offset in their text); in 26 the difference
  was repeatable and came from the focus. The command palette showed 6 of its 33 states, the context menu 12
  of 27, the dropdown menu 7 of 18, the segmented date field 3 of 12, and inline editing never showed "Title
  can't be empty.". The same was true of every card preview and of the second stage of every comparison in the
  committed version. Corrected in the engine, not in 62 demos:
  - The emulated focus is complete. Inside a demo that emulates, `element.focus()` and `element.blur()` move the
    emulated focus with the events and the order of a real change of focus. Demos ask the engine for the focused
    element (`focusWithin`, 8 demos) and whether a focus is shown (`showsFocus`, 27 demos) instead of
    `document.activeElement` and `:focus-visible`; a test reads the source of every demo and fails on either.
  - It looks the same. The element with the emulated focus carries a mark that the `focus`, `focus-visible` and
    `focus-within` variants of the stylesheet answer like the real focus. Before, CSS focus styles were missing
    wherever the focus was emulated. "Shown" follows what Chromium and WebKit were measured to do with a focus
    that a script moves for somebody who uses the pointer: shown on what is typed into, on nothing else. Inline
    editing drew the focus that Enter returns to the value in previews only; it now draws it in both cases.
  - While a script drives a demo, what the person does to the real focus is kept from the demo. A click on Loop
    or Pause during a run blurred the field the script was typing into, and the field saved or closed (inline
    editing showed 19 of its 37 states after two clicks on Loop; also in the committed version). The field now
    keeps the focus of the demonstration as an emulated one, also when the person tabs away or the window goes
    to the back.
  After the corrections, the same measurement extended by the look of every element in every state (outline,
  shadow, border colour, background, colour, opacity), on the final build with nothing else running: 101 of 114
  patterns show the same states and look the same in every state with either focus. The other 13 have text
  that depends on timing (a measured time, a percentage, an offset) and differ between two runs with the real
  focus as well; their sequence of focused elements is the same with either focus, and 10 of them never focus
  anything. In WebKit the 26 patterns that used to differ were compared: 25 show the same states and look, and
  the text of `resizable-panels` follows its drag there and differs between two runs with the real focus too
  (same sequence of focused elements). A measurement made while other checks were running reported more
  differences of the timing kind (18 instead of 13); it was repeated alone. One mistake of mine on the way was
  caught by the same care: the first version of the new `focus-within` rule made a library card show its
  favourite button whenever its preview typed into a field. It now counts an emulated focus inside its demo
  only, and a test holds that.
- **Three demos that did something when their page loaded, on the development server only.** The multi-step
  form moves the focus to its heading when the step changes, and skipped the first run of that effect with a
  flag. React runs the effects of a mount twice in development, which defeated the flag:
  `/patterns/multi-step-form` opened with the focus on the demo's heading (also in the committed version; the
  production build, which the browser suites test, was not affected). Found by loading all 114 patterns on the
  development server and reading where the focus is. A search for the same kind of flag, and a comparison of
  every demo mounted with and without strict mode, found two more: the empty state announced "Create your first
  project." in its status region on load, and the like count of the liquid heart slid in once. The three effects
  now compare with the value they saw last. The pattern contract mounts every demo in strict mode and fails
  when one takes the focus or starts with other text than without strict mode (both checks fail on the old
  code).
- **A failed load that nobody handled.** The shell fetches the documentation tabs ahead when the first screen is
  idle. Leaving the page while that fetch was on its way was reported as an error of the page in WebKit (the cause
  of the second test that failed under load); the same happened when the server did not answer. The fetch ahead
  now fails without consequence. The glossary of the command palette kept a load that had failed for good; it is
  tried again the next time the palette opens.

Tests added with these corrections: `simulator.test.tsx` (events of a script end inside the application; the
keyboard focus of the person; a demo that moves the focus itself; the focus of a demo while a script drives it;
the script's pointer under a layer of the shell), `simulator.fresh.test.tsx`, `src/lib/shortcuts.test.ts`,
`src/registry/focus-conventions.test.ts`, `src/content/glossary/lazy.test.tsx`, a test of the week strip, and two
groups in `tests/e2e/regressions.spec.ts` (the shell while a demonstration plays, 20 tests in each browser; a
part of the application that is fetched ahead). The tests of the glossary loader and of the fetch ahead were run
against the old code as well and fail there.

## Phase 12 — desktop application for macOS (2026-12-20, fourth session)
The application as a program for the Mac: `npm run app:build` packages the ordinary build (`dist/`) with
Electron 45 into `release/mac-arm64/UI Live Dictionary.app` and a disk image. Architecture and rules:
`docs/ARCHITECTURE.md` § Desktop application and `CLAUDE.md` § Desktop application. The owner approved the plan
before anything was built; its five decisions were taken as recommended:

1. For the owner, on this Mac: signed locally (ad hoc), no Apple account, not notarised.
2. The API key as before: read for each request from the shared key file, whose place is chosen once in the
   settings with a dialog of the system. A key of one's own in the settings still works.
3. Pattern requests go into `pattern-requests/` of the project folder chosen in the settings; without one, into
   the application's data folder.
4. An integrated title bar: the window buttons sit in the head of the sidebar.
5. Updates by building again; no automatic update.

**What was built**
- `desktop/`, the only code that imports `electron`: the application's own protocol and the files it serves
  (`protocol.ts`, `serve.ts`, `static.ts`), the bridge to the assistant's endpoints without a network port
  (`bridge.ts`, `context.ts`), what the window may do (`security.ts`), the preload script and the checked
  messages (`preload.ts`, `ipc.ts`, `channels.ts`), the menu bar, the context menu and their texts in both
  languages, saving files, the remembered window, the look of the system's dialogs, the two settings of the
  application, the end of the application (`leave.ts`), and the home and the hooks of the tests.
- The page: `src/lib/desktop-app.ts` (`desktopApp`, `null` in a browser), `src/features/desktop/` (reports
  language and theme, receives the commands of the menu bar), `src/features/find/` (find on this page, mounted in
  the application only), `DesktopSettings.tsx`, the title bar in `src/index.css`, the build card on the About page.
- The server part: the endpoints get every folder from their context and are written against the few parts of a
  request and an answer they use. Their tests are one suite that runs over both ways of delivery
  (`server/assistant/endpoints.suite.ts`: a local server, and the application's protocol).
- The complete backup, version 2: settings, the assistant's preferences and whole conversations with their
  images, so that everything can be moved from a browser into the application (`src/features/settings/backup.ts`).
- Scripts and commands: `build-desktop.mjs` (`app:compile`), `package-desktop.mjs` (`app:build`),
  `build-icon.mjs` (`app:icon`), `check-release.mjs` (`app:check`), and `app:dev`, `app:test`,
  `app:test:packaged`.
- Tests: unit tests beside every module of `desktop/`, and `tests/app/` (13 files), which drives the real
  application with Playwright, from the project folder and against a packaged variant for tests.

The three risks the plan named were settled before the rest was built: what is stored survives a restart (the
address of the page never changes); an answer arrives in steps, and Stop reaches the endpoints (the part that
did not work by itself is the first finding below); every pattern plays in the application's window without a
press that misses.

**What the work found, and what was done about it**
- **Stop before the first word did not reach the endpoints.** Measured with Electron 45: while a handler of the
  application's protocol has not answered yet, it is never told that the page gave the request up. The request
  to the API would have run on, and been paid for, after Stop, after a closed window and after a reload. The
  page now says so itself (`requestGivenUp`), and the main process hangs up what is open when the window closes,
  is loaded again or the application quits (`docs/ARCHITECTURE.md`, When nobody waits any more).
- **An incident with the tests, corrected.** A unit run of mine used worker threads (`--pool=threads`), where a
  test cannot change the home folder of its process. A test that saves a key through the endpoints wrote its
  made-up key into the real configuration folder (`assistant.json`), and two tests of the mode without the
  scripted assistant then reached the API with it: a few requests with a made-up key and the tests' own text,
  all refused (401), no cost, nothing in the usage ledger, nothing of the owner's overwritten. The file was
  deleted 2 min 45 s after it appeared. Since then no code derives a folder from the home folder on its own:
  every folder the endpoints read or write is in their context (`configDirectory`, `ledger`,
  `requestsDirectory`), the tests name temporary ones, the pool is pinned to `forks`, a regression test holds
  the rule, no test of the mode without the scripted assistant has a key any more, and after every run of these
  tests the real folder was compared with what it was before (see Verification).
- **A name every object has.** A conversation whose id was `constructor`, or a time from storage that no date
  can hold, broke the page that showed it: `record[name]` finds what every object inherits, and `new Date()` of
  such a number throws when it is formatted. What comes from storage, from a file or from the address bar is now
  checked where it enters (`isTime`, `asTime`, `entriesOf`, `isOwnKey`, `ownValue` in `src/lib/storage.ts`),
  dates are shown by functions that never throw, and the rule is in `CLAUDE.md`. The last place of this kind was
  the language of a code block in an answer (`Markdown.tsx`).
- **The backup.** Reading a file changes nothing until the whole file has been checked; conversations are
  stored first, and the page says when the device did not store them; an export says when it is short (the
  database could not be read); the dialog says that the assistant continues a conversation with the
  instructions the file holds for it. The independent review at the end found that the application could write
  a backup its own import refused (the import counted conversations, messages and pictures; the application
  caps none of them). The import now has one limit, the size of the file (100 MiB), the export asks the import
  whether it would read the file and says so if not, and a notice about the safety of data stays until it is
  closed.
- **What the window may load and save.** No file of `dist/` is served as a page but `index.html` with its
  policy; a picture in SVG format runs nothing; a failed request over the bridge names no path; a file that is
  saved is complete before the dialog asks where it goes, a download that breaks off is reported, and what a
  run left behind is removed at the next start. The suggested name is only a name (measured on this Mac: APFS
  takes 255 units of UTF-16; the name is kept to 200 bytes, which fits either way of counting).
- **The package does not let itself be driven.** The installed application ends at once when it is asked for a
  debugging port; it cannot be used as Node, and no debugger attaches. The automated tests need a debugger, so
  they have a variant of their own, which starts only with a home of its own. The description of the
  application claims nothing it does not use (camera, microphone, audio capture, Bluetooth and the exceptions
  for connections that Electron adds by default are removed before signing).
- **Find on this page** counted what the shell shows only for a moment (its own bar, tooltips, notices), and a
  change the page made on its own moved the page. Both corrected (`data-find-ignore`; only a new query and a
  step scroll).
- **The end of the application.** A request that is cut off by quitting is noted in the usage ledger first. A
  second ⌘Q in that moment went through and would have taken the process away while the note was written; every
  request to quit now waits with the first (`leave.ts`).
- **A request that was never sent was counted.** A request given up while it was still read, or while the key
  was looked up, was handed to the SDK, stopped at once and noted as stopped with unknown numbers. It is now
  not sent and not counted (`chat()` in `handler.ts`; `server/assistant/unsent.test.ts` holds both sides of the
  line against a stand-in for the SDK).
- **Two demonstrations wrote the clipboard when their script pressed Copy** (`chunking`,
  `streaming-response`): in a browser nobody notices, because a browser refuses a page without a person's
  press; the application's window does not. A press of the script now shows the copy and leaves the clipboard
  alone (`tests/e2e/clipboard.spec.ts`).
- **The About page said that everything runs locally and that there is no server.** It did not name the
  assistant, whose messages and images go to the Anthropic API, nor the conversations among what is stored.
  Corrected for the browser and for the application.
- **The accessibility audits had seen very little.** A complete run of the browser suites failed in one audit of a
  playing stage (the label of a notice, 4.37 : 1), and the question why no audit had ever reported it led further
  than the label. axe decides the contrast and the size of a target only for what is on the screen. The pages
  scroll inside the shell, so every audit so far had covered the first screen of a page; what is shown only for a
  while (a notice, a step label, a menu, a dialog) had not been audited at all; and inside the stages, under the
  layer of the simulated pointer, axe had decided 26 of about 11,700 texts and filed the others as undecided, which
  fails nothing. "No findings" was true and said little. Now the window is made as tall as the page (`unfold`),
  passing states are held still and audited, the layer comes off for the audit of a stage (`auditStages`), and what
  axe never decides is measured from pixels (`tests/e2e/contrast.spec.ts`). What this found and what was corrected:
  - In the shell: the notice and the step label of a stage, status colours and the accent as text, white on the
    accent (4.42 : 1, in the dark theme 3.64), the destructive button, the comments in code, the links to the
    categories (lower than 24 px), the parameter table and the comparison table that could not be scrolled with the
    keyboard, and a group of the stagger tool that was dimmed together with the words that explain it.
  - In 27 of the 114 demonstrations, 160 texts: the accent or a status colour as text on its own tint, white on the
    accent, and a class without a rule. By pixels in five more: text on a picture or a gradient (Tilt Card, Custom
    Cursor, Cover Flow), people dimmed as a whole (Live Cursors), and placeholders, which Tailwind shows in half the
    colour of the text. While they play in two more: the shortcut on the highlighted row of the context menu, and the
    source a citation leads to.
  - New tokens for text on these colours and new numbers for three old ones; the reasons and the ratios are in
    `DESIGN_SYSTEM.md`. Visible: the accent under white text is a deeper blue (most of all in the dark theme), blue
    links, green and the status texts are a little darker in the light theme, badges and swipe actions carry dark
    text where their fill is light, and the tilt card is a dark card.
- **Two classes without a rule.** Tailwind writes nothing for a colour the theme does not have, and says nothing.
  `text-accent-blue-foreground` left dark text on the accent in ten demonstrations, and `bg-highlight` made the flash
  of the Segmented Date Field invisible, which is meant to show that the day was corrected. A test now compares
  every colour class with the theme (`src/styles/colour-classes.test.ts`).
- **An option that did nothing.** "Depth Layers" of the Tilt Card had no effect in either browser: `overflow: hidden`
  on the card flattens what stands in it, so logo, number and name stayed in its plane with and without depth.
  Found while the card was measured; corrected, and held by a test that compares their places on the screen.
- **Layouts between the sizes they were written for.** The demonstrations had been laid out for the smallest
  stage (480 × 400) and the usual one, and played to the end at both. A stage takes every size in between, and the
  window decides which: the comparison in a window of 1440 × 900 gives each side 562 × 468 px. Drawn at sizes in
  between (a sweep in steps of about 40 px, 15,960 views), 47 of 114 demonstrations showed something cut off or
  covered somewhere; 18 of them had real defects, the rest show it on purpose (covers behind each other, a list
  that goes on under an edge) or were limits of the measurement. The defects: a note cut off at the lower edge
  (Chunking, in the comparison of a 1440 × 900 window), a tab, a toggle or a summary cut off at the side or
  below, a readout lying on the text it reports on (Back to Top, Sticky Navigation), "Jump to latest" lying on a
  button after the stage changed its size (Streaming Response), cards lying on each other in a narrow lane
  (Velocity Tilt). In wide windows three more: the box of the Breadcrumbs stayed so wide after the drag that
  nothing collapsed, the Apply button of the faceted filters was cut at most sizes above the smallest, and the
  badge of the Von Restorff demonstration lay on a grey item. The permanent test made from it
  (`tests/e2e/layout.spec.ts`: 20 sizes, both languages, the size changed while the demonstration stays open)
  found three more on its first runs: the panes of Resizable Panels did not take their size back when the stage
  grew again; the sortable table could be scrolled sideways, its amounts cut off, in the comparison of a
  1440 × 900 window (more so in German); and the hidden "(unread)" of Master–Detail let its list move sideways by
  4 px. All corrected; where a stage is too small for everything, secondary text goes first, and the notes that a
  result is simulated or illustrative stay. Against the demonstrations as they were before, the test fails for
  all 22 of these that a drawing shows; the Breadcrumbs, whose layout was right and whose drag led nowhere, are
  caught by playing every demonstration in the widest stage (`patterns.spec.ts`).

Each correction has a test, with one exception: what a demonstration shows only while it plays (the context menu's
shortcut, the cited source) was measured, and is not measured again by the tests. For the corrections of the last
review and for what the audits found it was checked that the tests fail without them: 55 defects were put
back, one at a time, and every one was caught. The other way round, two audits were made blind again (without
`unfold`, and with the layer over the stages in place): they passed with the defects on the page.

**Deviations from the plan**
- A link to the web opens in the person's browser for `https:`, `http:` and `mailto:` (the plan said `https`
  only); nothing else opens anything.
- Menus and dialogs of the system follow the theme of the application only while they are shown. Electron has
  one switch for it, and what it forces the page would also see as the system's preference.
- The tests run against a variant of the package made for them; the package itself refuses to be driven. The
  release check starts the real one, with a home of its own and a temporary profile.
- Added without being planned: a context menu (text fields, a selection, a link to the web), the notices of
  the backup, and the classic icon format (`.icns`) from one of three drawings (`release/icon-variants.png`
  shows them; C is built in, the owner's choice is open).
- "Export downloaded" is not shown in the application: whether a file was saved is decided in the system's
  dialog. The commands for finding on the page do nothing while a dialog or a menu of the application is open
  (the bar could not be reached under it).
- No file for automatic updates is written beside the disk image.

**Not exercised** (said so that nobody takes it as checked)
- Nothing was done with a real mouse and keyboard: the shortcuts of the menu bar, dragging the window by its
  bar, the look of the system's menus and dialogs, a file dropped from the Finder, and a
  `ui-live-dictionary://` link opened from another program are covered by the code paths behind them
  (the menu's commands, the handlers, `routeOfLink`), not at the level of the system. This pass needs the
  owner's approval.
- No request from the application went to the API: every test runs against the scripted assistant.
- The application was not copied to `/Applications`, and it was built and run on macOS 27.4 (Apple Silicon)
  only. Logging out or shutting down while it runs was not tried.

## Phase 13 — models as data, and a review of everything (2026-12-22, fifth session)
The owner asked for the Mac application in the Applications folder, for Claude Opus 5.6 and Sonnet 5.6 in the
assistant with a way to change the models without a new version, and for a review of the whole code for errors,
vulnerabilities and mistakes, with everything found corrected and tested.

**Models** (`docs/ARCHITECTURE.md` § Assistant, Models)
- Opus 5.6 and Sonnet 5.6 took the place of 5.5 in the built-in list; a choice of the older ones moves on by itself.
  Prices and features were taken from Anthropic's documentation (22 December 2026).
- The list is data: Settings → AI assistant → Models adds, changes, replaces and removes models, and *Look up at
  Anthropic* lists what the key can use. An own list is a file in the configuration folder, valid for the browser
  version and the Mac application alike; the endpoints ask no model that is not on it.
- What is new in these models is handled: the summary of the reasoning that comes only at its end, the refusal of a
  history that was changed, longer requests.

**Real requests** (22 December, with the owner's word and key, through the assistant's page with its settings as they
come: thinking mode High, fallback on). One question each to Claude Opus 5.6 and Claude Sonnet 5.6, one that makes the
model read a pattern with `get_pattern`: two requests each, all four accepted, the answer correct, about five seconds.
Each question took 37,890 tokens of input, 16,801 of them read from the cache by its second request, and 101 (Opus) and
164 (Sonnet) tokens of output: estimated at $0.11 and $0.056. Sonnet showed its reasoning; Opus did not reason about so
small a question. The four requests are counted in the owner's statistics, as every real request is.
- One thing showed that no scripted answer could: asked in German what can be set, both models named the parameters in
  English, as the tool had told them, while the German application shows German names. `get_pattern` now adds the names
  the German application shows, for the pattern, its parameters and its presets, as `search_library` did for the name.
  The real models were not asked again after that change.

**The review.** Ten reviewers went through the code with a part each (the server part; the desktop application and the
scripts; the assistant's page and its statistics; the engine and the inspector; the shell; the remaining screens; the
114 patterns in four parts, with their documentation and examples), reproduced what they found and wrote it down. What
they reported was corrected by the author and, for the patterns, by four helpers, each correction with a test that
fails without it wherever a test can show it; the author read every patch before taking it over, and then looked for
what the reviewers had missed. No way in for an outsider and no path for the key to leave the server part was found.
The faults that mattered most:
- *A person could not do what the script did.* In the week strip a click on a day did nothing: the strip captured the
  pointer with every press, and a browser gives the click of a captured press to whoever captured it. The simulated
  pointer did not, so every test was green. The same took the click from the handle of the bottom sheet; in the cover
  flow an invisible plane lay before every cover but the first; a row opened by a mouse drag closed again at once.
  The simulator now behaves as a browser does, and `tests/e2e/hands.spec.ts` presses, drags and walks through
  every demonstration as a person.
- *The keyboard focus could not be seen* on ten controls, three of them in the assistant: `outline-none` with
  `focus-visible:outline-2` draws nothing. No reviewer and no audit had noticed; a walk with Tab that compares two
  pictures of every stop did.
- *Two windows of the assistant* undid each other's work, and an answer that was cut off while the API had paused it
  could make a conversation unusable.
- *The page and the run disagreed*: Play from Manual, a pause in Play All, a pattern changed while it played in
  Compare, a parameter changed in the middle of a run, notes left within half a second.
- *Input was refused or misread*: hex colours, decimal commas, minus signs in the curve editor.
- *Code to copy was wrong* in many examples: a dismiss button that a captured press kept from working, a frame loop that
  ran twice, an aborted request in strict mode, CSS a browser rejects, a comment that swallowed the closing brace behind
  it, names that were defined nowhere. All 922 TypeScript examples are compiled now, for every setting, by a test of
  their own; the 405 CSS and 61 HTML examples were parsed once. Three statements about browser support were out of date.
- *What a demonstration says was not true everywhere.* Every one of the 760 single settings was tried: about sixty
  captions and notices in 45 patterns described something that was switched off, and under five settings a scripted
  press missed. In 29 comparisons the weak side said the sentences of the good one ("The same menu works from the
  keyboard" next to a menu that does not), and ten weak sides said nothing. All of them now say what happens there, in
  both languages.
- *Notices could not be read*: in thirty scripts they lay on each other or stood for half a second. One stands at a time
  now, for at least 1.2 seconds.
- The check for secrets missed several kinds of tokens and very long lines; it knows them now (52 samples).
- Ten known vulnerabilities (5 high, 5 moderate) in what the packaging tool brings along, none of them in the
  application itself: closed with newer versions (`overrides` in `package.json`). `npm audit` finds none.

**The corrections were reviewed as well**, by four reviewers who had not seen the work and, after what they found had
been corrected, by two more. It was worth it: most of what they found had come in with the corrections.
- A question after a declined one took the answer before it out of what the model sees.
- Two windows with the notes of the same pattern wrote their texts over each other twice a second.
- The assistant did not answer at all in a browser that stores nothing for a site: it refuses locks as well.
- Two windows of the assistant could still lose something in a moment of a few milliseconds: a question asked in both at
  once, one that was asked before the end of the other window's answer had been read, a new name, a decision about a
  proposal, a conversation deleted while the other one was writing it. Each of these is a test now, and every one of the
  tests was shown to fail without its correction.
- Undo in the list of models brought back a whole older list; the list is changed as it is at that moment now, whoever
  has changed it in between.
- The arrow keys in a number field changed the value but not the field, which put the old value back when it was left.
- A file of tests (`date-picker`) had been replaced instead of extended: 31 tests were gone, and nothing said so. They
  are back; the number of tests in every other changed file was compared with the last commit.
- The walk with Tab took a tooltip for a mark of the focus. Without tooltips it finds nothing missing either.
- Sentences that were still not true for one setting or one side: in the toast stack, the menu that grows from its
  trigger, the live region (a text that is announced again unchanged is not announced), the delayed spinner and others.

## Phase 14 — hold to delete, and a soft edge for the sidebar's scrolling (2026-12-22 and 23, sixth session)
The owner asked for two things: the delete buttons as hold-to-confirm buttons, and a soft edge for the sidebar's
scrolling, the second with a specification of its own (structure, behaviour, numbers, twelve checks).

**Committed** on top of `d1814c8` on the branch `hold-to-delete-and-edge-bounce`, and merged into `main`. The
application in the Applications folder is still the build of `d1814c8`.

**Finished (23 December).** Checked on the final state, one after the other, before it was committed:
- both type checks pass; lint 0 errors (512 warnings, as before this phase); the unit tests 3,165 pass, 1 skipped
  (160 files); the server and desktop modules in Electron's Node 377 pass (28 files); the check for secrets finds
  nothing in 1,153 files (52 samples as expected); `npm audit` 0. The owner's configuration folder did not change
  (names, sizes, times) from before the first of these runs to after the last. Earlier that day `usage.jsonl` grew
  once (at 12:41, from 8,713 to 9,535 bytes), while the owner's own application was running (since 12:38); the
  tests that ran at that time were browser tests with the scripted assistant, whose ledgers are kept in memory. The
  file was not opened.
- A unit run of the same state while other work kept the machine at a load of 100 to 165 (about 60 browser
  processes of another session) had 17 tests in 9 files that ran out of time (11 at 5 s, 2 at 60 s, 1 at 120 s) and
  no other failure. Two of them are this phase's runs of 12,000 flicks, which take 0.32 to 0.35 s on a quieter
  machine: their limit of 5 s is as wide as any test's that takes that long, and was left alone.
- The complete browser run in the project folder: 3,032 tests in Chromium and WebKit: 2,198 pass, 0 fail, 834
  skipped by design (23.4 min; 77 passes and 5 skips more than in Phase 13, which are the two suites of this phase),
  while other work kept the machine at a load of 21 when it began and 42 when it ended (75 gestures sent again, all
  in WebKit, 74 of them because the wheel had paused; 18 at most for one test).
- The tests of the desktop application, in a separate copy with the repository: 85 pass, 1 skipped; against the
  packaged application: 86 pass; the package check after a build of the package: everything holds (41 checks).
  The copy needs a `node_modules` of its own: in one whose `node_modules` was a link to the project's, the
  bundler named the files of the SDK in its comments by their path through the home folder, and the check failed
  on it, as it should.
- The two browser suites of this phase on their own, in a separate copy: one worker 77 pass, 5 skipped; the usual
  workers three times 231 pass, 15 skipped; twelve workers six times, while other work ran on the machine, 462 pass,
  30 skipped, nothing failed (22 gestures sent again, two at most for one test). The assistant's hold tests after
  their helper changed, three times in both browsers: 24 pass.
- Deliberate breakages: 225 of 233 by the unit tests, 17 of 18 in a browser (below, with what the rest change).
- Six reviews and a last check, every finding checked by a second reviewer (below). From the third on, none found a
  defect of the product (two turned up while the third review's findings were corrected: above, under "Deletes are
  held"); what they found was in tests and notes, and is corrected.

**The sidebar scrolls with a soft edge** (`docs/ARCHITECTURE.md` § Application shell)
- A reusable scroll area (`EdgeBounceScroller`, hook `useEdgeBounce`, `src/components/ui/edge-bounce.tsx`), used by
  the main navigation. Scrolling stays the browser's: listeners are passive, nothing is prevented or replayed. The
  model (`src/lib/edge-bounce.ts`) is told about scroll and wheel events and answers with one number, the offset of
  the content. No dependency was added.
- The resistance function was in the demonstration of `rubber-band-overscroll`; it is in the engine now
  (`src/engine/animation/rubber-band.ts`), and the pattern and the sidebar use the same one, as they use the same
  spring (`stepSpring`).
- Every value of the specification is a named constant in one place (`EDGE_BOUNCE`): 80 px, c = 0.55, the spring
  220 / 26 / 1, 600 px/s, half of the velocity, 80 ms, 110 ms. A test holds them as they ship.
- Decided where the specification left it open, or beyond its letter:
  - Nothing bounces when nothing can scroll (the owner's preference, check 7 of the specification).
  - Only a scroll the wheel drives bounces, and only a person's wheel. The keyboard, the Tab key, a script, the
    pointer of a demonstration and a finger never do.
  - The content follows a stretch with a time constant of 40 ms: the steps of a mouse wheel glide instead of jumping.
  - After a scroll back the other way the offset is gone within about a tenth of a second instead of in one frame,
    counted from frame to frame.
  - A stretch is let go when the content no longer stands at the end it is stretched at (a group was opened under
    it): the browser scrolls again.
  - A flick against an edge the content already stands at is let go as soon as its wheel has a tail: it was faster
    than 250 px/s, is down to three quarters of its fastest and has only got slower for 100 ms (a speed less than a
    twentieth above the slowest so far is no rise). Followed to its end, the tail would hold the content stretched
    for a second. A wheel that is turned notch by notch is
    slower at one notch and faster at the next: it is followed for as long as it is turned.
  - After a bounce the wheel is ignored in that direction until it was quiet or clearly grows again, and only what
    follows a tail can be a second gesture: a sweep of the fingers that arrives early, while it still gets
    faster, is one gesture. A mouse wheel never looks like a new gesture, however unevenly it is turned: its steps
    never grow. A wheel that only runs out (a free-spinning wheel, the last pixels of a tail) has not been quiet.
  - A scroll position outside its range means that the platform bounces by itself: the effect is off in every
    scroll area until the application is loaded again. No browser is asked for its name.
  - With reduced motion nothing moves: a thin bar in the accent colour marks the reached end and fades in and out.
- What the first version got wrong, and a real browser showed:
  - A transformed wrapper alone changes the height that can be scrolled. The content now moves inside a frame that
    cuts off along the scroll axis.
  - Giving an element its first transform, and taking the last one away, makes the browser lay it out. The content
    has a transform that moves nothing from the start: a bounce causes no layout from its first frame to its last
    (counted by the browser itself, for a stretch and for the bounce of an arrival).
  - The speed of the wheel was taken per event. Events that arrive far apart or several at once (a busy page) then
    look like a wheel that speeds up, and the tail of a flick held the content stretched. It is taken by time now.
  - The arrival speed was taken from the positions inside the last 80 ms only. With a wheel that jumps far and
    seldom, that is the last step alone, cut short at the edge. It is taken from the position at the start of that time.
  - With events that arrive unevenly or in bunches, a sweep that was still getting faster when it arrived looked
    like a second gesture, and the content went out twice (1,584 of 10,021 random flicks with uneven events). The
    two rules above ended that; the check is a unit test now (twice 12,000 flicks, brisk and gentle ones, with
    events once a frame, twice a frame, unevenly and in bunches).

**Deletes are held** (`docs/ARCHITECTURE.md` § Application shell)
- `HoldButton` and `HoldMenuItem` (`src/components/ui/hold.tsx`), on nine deletes (ten controls): all personal
  data, the history (Settings), all conversations, one conversation (menu), the statistics, a request for a pattern,
  a collection (its card and its page), a saved preset (menu), and the own API key. Eight of them asked in a dialog
  before; the API key went at once although nothing can bring it back, and asks now when it is clicked.
- Held to the end (1.5 s; 0.9 s where an Undo follows: the collection and the preset) the delete runs without a
  dialog. A click, a tap, a key or an activation by assistive technology opens the dialog as before: the library's
  own documentation of the pattern asks for a way without holding. Let go in between with the pointer, nothing
  happens, and a note at the control says so. A key that is let go asks, whenever it is let go: no keyboard user is
  asked for a timing.
- A hold is one press without a break. It ends, and nothing is deleted, when the pointer leaves the control or
  slides off it, when the focus or the window is lost, when the page is hidden, when the control is switched off
  and on Escape. Every press starts from nothing.
- Not held, and why: clearing the history on its page, deleting a saved filter and removing a model act at once and
  offer Undo (the documentation of the pattern: "actions that can be undone: prefer an Undo toast"). Resets are no
  delete buttons: "Reset application preferences" and "Restore the built-in list" ask in their dialog as before,
  "Reset AI settings" and "Remove budget" act at once as before. "Restore the built-in list" does remove the
  owner's own list of models: it is the one that could be held as well, and it is the owner's call. The two
  "Remove" buttons in the settings of the desktop application (the project folder, the shared key file) forget a
  path the application had remembered and delete nothing: the folder and the file stay where they are. They are
  not held either, and that is the owner's call as well.
- What a real browser showed: the note about an early release was a toast at first, and it lay over the very button
  that was to be pressed again; it is a bubble at the control now. A menu did not close after its entry was held to
  the end, when the entry itself went with what it deleted; it is chosen like any entry now, which closes the menu.
- Two defects that turned up while the third review's findings were corrected, and one blemish:
  - *The note lay over the button for a frame.* With the hint open (the pointer came and pressed at once, so the
    hint appeared 0.45 s later, while the button was held), an early release put the note into the bubble of the
    hint. The longer text lay where the shorter one had stood until the next frame moved the bubble: over the
    button (measured in Chromium: the bubble at 1193, 756 with 320 × 62 px, the button at 1271, 790 with 87 × 28 px;
    one frame later the bubble stood at 1112, 722). A press 4 ms after the release landed on the note and took the
    focus from the button, and the hold did not start. The note is a bubble of its own now. A new bubble is kept out
    of the way until its own place beside the button is worked out, and is never shown at a place that was worked
    out for other words: asked in the same `pointerup`, once the application has dealt with it, what lies under the
    pointer is the button, and it is in each of the next 14 frames, in both browsers.
  - *A hold could end before its time.* It was counted from the first frame after the press, and that frame can have
    begun before the press: on a page at rest Chromium timed it before the press in 36 of 40 presses, by up to
    15.9 ms (with frames already running in 2 of 40, by up to 0.7 ms; WebKit never, 0 of 80). No frame counts time
    from before the press now. In a browser the two countings cannot be told apart on this machine (80 real holds
    each, from the time of the press to the write that deletes: 1.0 to 23.0 ms more than the hold's time with the
    new counting, 1.0 to 21.0 ms more with the old one). The rule is held by a unit test, which hands out the frames
    itself.
  - *The note turned into the hint while it faded.* A bubble that closes stays in the page until its movement has
    ended, and for that time the bubble of the note showed the words of the hint. A bubble that goes keeps its
    words now.

**The first review** (five reviewers of their own: the specification, the scroll area in a browser, the hold
controls, the places, the tests; every finding checked by a second one). 15 findings, all dealt with:
- Corrected: an entry of a menu deleted although the finger had slid off it (the one grave finding); a key held for
  between 0.35 and 1.5 s only showed the note, so the keyboard's way depended on timing; a press during the bar's
  way back went on from where the bar was; a hold survived Escape, and a window that was left with the button down;
  the mark of a reached end under reduced motion did not fade (the application's own rule for reduced motion cut its
  transition to nothing) and stayed when reduced motion was switched off and on again within 0.7 s; the tests of
  the model missed 16 deliberate breakages; the menu entry had no unit test; the browser check "the page behind
  never scrolls" could not fail as it was written (it runs on a page that can scroll now); the tests of the scroll
  area lacked four cases; the browser check of the fading mark sampled a window of time (it measures now).
- By design: a click on a converted delete is a press shorter than 0.35 s, decided by the times of the events
  themselves, not by when they were handled.
- Found to hold, among others: the layout of the sidebar equal to the committed one, rail, drawer, order of the Tab
  key, 72 combinations of pixel ratio and height without a false "platform bounces by itself", the dialogs of the
  places unchanged, the German texts, the contrast of the mark in both themes.

**The second review** (five reviewers and two that checked their findings: the model, the scroll area, the hold
controls, the project's rules, the browser tests). The reviewers of the scroll area and of the hold controls found
nothing. The others:
- The model, corrected: a wheel that went on turning back with an event just before every frame kept the content
  stretched (each event started the count of the way back anew: still out after a second with an event half a
  millisecond before the frame); a stretch was held for as long as the wheel was turned although there was more to
  scroll under it. Both have cases in the model's tests. Not held by any test until then, now held: the resistance
  and the limit as numbers, the rubber band itself (`src/engine/animation/rubber-band.test.ts`), the last step
  before rest (below half a pixel), the one-pixel line of "at the end".
- The rules, corrected: the second line of the hold's tooltip was dimmed with `opacity` (the lines differ by weight
  now); `CLAUDE.md` said a delete with Undo stays an ordinary button, which three held deletes contradict (it says
  "acts at once and offers Undo" now); two comments said "at once" for the way back that takes a tenth of a second.
- The browser tests, corrected: the contrast check "(dark)" never ran in the dark theme (stored settings are not
  written a second time; the theme follows the system's colour scheme there now, and the check passes in the dark
  theme too); "the bar does not run back" could not fail (it compares the states the control goes through, with
  motion and without); checks of a hold held to the end waited 150 to 200 ms longer than the hold and hoped (the
  page says when the hold has run, and how long it took); the wait of the two windows could be met before the
  other answer was there; a look at a stretched item that came after the stretch was let go counted (it is sent
  again); the height that can be scrolled was measured after a fixed wait; an assertion about the page behind
  could not fail (removed: the test of the page behind is the one that proves it); a scroll back in the middle of a
  bounce had no test in a browser (it has one, at both ends). The words about a busy machine in `gesture` say what
  a thrown-away try cannot tell apart, and the count of layouts covers the bounce of an arrival as well.
- Left as it is, and named: a tooltip of the assistant's thread (`src/features/assistant/Thread.tsx`) dims a line
  the same way; it is older than this phase.

**The third review** (four reviewers: the model, the browser tests, the notes, the request as a whole; every finding
checked by a second one). It found no defect of the product. Its 18 findings were about tests and notes (15
confirmed, 3 uncertain), and all are dealt with:
- Tests of the model, five corrected with 16 new cases: a stretch that jumped to nothing instead of being let go
  when there was more to scroll under it (the first event after the range grew leaves the content where it is, and
  it is above nine tenths of that 24 ms later); the end of a way back (the last place before rest is above 0 and
  below 1 px; the check the review proposed for it could not be used as written); an end that is exactly one pixel
  away; every value of `EDGE_BOUNCE` read where it is used (a case changes each one, and what happens changes by a
  number worked out by hand); the first frame after an arrival, and the longest time a frame counts for. The 38
  deliberate breakages the review proposed are all noticed now.
- One finding was wrong, and is held by a case now: the line of the model it called redundant (the gesture that had
  its bounce is over with the turn) is what lets the wheel that turned be judged by itself at the other end.
- Browser tests, corrected: "starts from nothing" sends its second press in one message with the release, and
  sends the try again when the press still came more than 0.2 s after it; whether a try of "a scroll back in the
  middle of a bounce" counts is decided by its events alone, and the wheel is not turned when the content never
  went out; `atTheTurn` answers the furthest out the content had been; the test of layouts waits for the navigation
  before it opens the groups; the comments say what the code does. The lower bound of a hold led to a defect of the
  product (the count from before the press, above) and is `PERMANENT - 3` now, 3 ms for the clocks.
- Kept at the time: the bound after a turn (less than 15 % left after 0.12 s) left room for a way back about twice
  as slow. The fourth review made it 8 % after a tenth of a second of frames (below); the time itself is held by
  the model's tests.
- Notes, corrected: a gesture has six tries at least, and more for as long as its test is younger than 75 s (the
  notes said "five times in a row"); where the values of the rubber band's test come from; the words for the tail
  of a flick; the label "Reset application preferences". Decided and written down: the two "Remove" buttons of the
  desktop settings (above).
- Two rules of the corrected browser tests were wrong themselves, and a quiet run showed it. A browser hands a wheel
  event to the page some time after the time the event carries: 1 to 13 ms in WebKit and 16 to 58 ms in Chromium,
  for the events of a test on a quiet machine. (1) The first form of the rule for a turn during a bounce measured
  from the time the step that arrived carries. In Chromium that was 140 to 142 ms against a limit of 130 ms: every
  try was thrown away, 33 in a row, and the test gave up. It measures between the moments the page was handed the
  two events now (82 to 84 ms in Chromium, 57 to 67 ms in WebKit). (2) The scroll area lets a stretch go 110 ms after the
  time the last event carries. An event of the same push that is handed over later than that finds the content let
  go for a frame or two and stretches it again; with a test's events in Chromium there were 20 to 30 ms to spare. A
  push in the browser tests has to be one stretch now (`letGo`), and the limit is named below.

**The fourth review** (four reviewers: the hold control, its browser tests, the browser tests of the scroll area,
the notes with the model's tests; every finding checked by a second one). It found no defect of the product. The
reviewer of the notes and the model's tests found nothing. The other three found nine things about tests and
comments (seven confirmed, two uncertain), and all are dealt with:
- Unit tests of the hold control, three gaps closed with five new cases (91 in all then). Nothing noticed a hint that
  would fade with the words of the note after a note had been shown. That no time counts twice was held while the
  bar fills only: it is held while the bar runs back as well, and so is the moment a press counts from (the moment
  the page hears of it, not the time its event carries). A bubble on its way out had one case: there are four now
  (a note that goes, a hint that goes, a note that opens again while its bubble still goes, a hint that takes the
  place of a note that still goes).
- Browser tests of the hold control. Whether a try of "starts from nothing" counts was decided by the time between
  the release and the second press alone: on a machine that gave the first press few frames the bar could be back
  by then, and a right product would have failed. The test notes the page's frames now and works out the least the
  bar was filled and the most it can have run back when the page was handed the second press. Where the note
  stands is measured once its bubble stands in the page. Two comments said something else than what happens: a
  new bubble is not "placed before anything else can happen" (the library keeps it out of the way until its place
  is worked out, so it never stands where another one stood), and this tooltip has no hidden copy of its words.
  The lower bound of a hold says what it notices: a hold that is clearly short (from the press to the write a
  page takes 1 to 23 ms longer than the hold; a few milliseconds are the unit test's).
- Browser tests of the scroll area. The rule for a turn during a bounce measured from the moment the page was
  handed the step that arrived, and its margin against an ignored turn was 18 ms of that moment. Measured in both
  browsers (24 tries each): a bounce begins at the time of the scroll event that tells of the arrival, 0.2 to
  0.5 ms before that moment in Chromium and 6 to 20 ms after it in WebKit. The rule counts from that event now.
  Three things were made exact with it. The content is looked at once it has had a tenth of a second of frames
  since the turn, counted as the scroll area counts them, and not 0.12 s later by the clock (one frame that hung
  for a tenth of a second at that moment would have failed a right product). The furthest point at the turn is
  taken by rows, not by 20 ms of tolerance. And the bound is 8 % instead of 15 %: a content that was given up has
  less than 3 % left by then whatever the clock did, a bounce that ran on or a stretch that was merely let go 19 %
  or more in every try that counts. A turn twice as slow fails the bound now (in 60 runs of 60 in the two browsers,
  measured after the sixth review, which found that nothing binds it to), one a third slower passes it. The other
  finding: a second gesture that began late in its test still had six tries, and could run into the test's two
  minutes instead of saying that the machine is too busy. From 95 s into a test on, a try that says nothing fails
  it, however few tries its gesture has had.
- Measured for what the reviewers could not check without a browser: the time a frame carries is never later than
  the moment it runs (earlier by 0.1 to 12.5 ms in Chromium and by 0 to 1 ms in WebKit, 1,980 frames each), which
  is what the rule for one stretch (`letGo`) rests on. With reduced motion a bubble's way out lasts 0.01 ms and
  still ends with its event: the bubble goes as it does with motion.

**The fifth review** (two reviewers of what was corrected after the fourth: the unit and browser tests of the hold
control, the rules of the two tests of a turn; every finding checked by a second one). It found no defect of the
product. Seven findings about tests and comments (six confirmed; one was wrong, and its sentence could be read two
ways), and all are dealt with:
- Unit tests of the hold control, two more cases (93 in all). A frame that comes late while the bar runs back counts
  for a tenth of a second at most: no case had handed a bar on its way back a gap that long. And a hold runs at the
  end of its time and not before: the cases before it let a hold through that ended 11 ms early (one that ended
  12 ms early they noticed). The browser test's lower bound says what it notices and names the unit tests for the
  rest. The sentence about a new bubble says the same thing in the three places it stands.
- The rules of the tests of a turn. That the content is in its place after a turn, and stays there, was looked for
  a quarter of a second after the turn by the clock. A row shows what the frame before it made: one frame that came
  more than a tenth of a second late at that moment showed half a pixel still to go, and a right product failed (in
  a simulation with the model: 1 of 126,608 tries that count in the reviewer's sweep, 25 of 111,467 in one aimed at
  that moment; none with the new rule). It is looked for by the frames now, like the look at the content before it.
  Three comments were early or said too much. A bounce left alone is back below the bound about 0.31 s after it
  began, and a stretch that was let go after about 0.24 s (they said 0.3 and 0.23). "No try begins later than 95 s"
  was not what the code does (the sixth review found the words that are); with the two limits lowered to 5 and 7 s
  and every try thrown away, a test said that the machine is too busy 9 s into it, after three tries. And a turn
  twice as slow can fail the bound only where the content is looked at within 0.14 s of frames (that this is not
  all, the sixth review found).
- Done for what the reviewers could not check without a browser. A try of "starts from nothing" that is made to
  come late is thrown away and sent again, and the test passes on the next one (both browsers). A new bubble
  stands 123 px above the page until the next frame places it (both browsers). A step of a test's wheel makes one
  scroll event in both browsers, and the last one reports the greatest scroll position the test measured.
- One test timed out once, in WebKit: the assistant's field stayed empty after a script had filled it in, and the
  test waited a minute for a Send button that never became ready. The trace shows the field after the fill as it was
  before, empty, and the list of conversations arriving during the fill (within the same 8 ms); when the test gave
  up, the field was focused. It could not be made to happen again: in more than 2,400 fills in WebKit since (the
  list arriving during the fill and after it, also with the server's status held back; the fill's first step at the
  moment the field appears; a stylesheet still loading; fourteen workers at once), and with typed keys, the text
  always arrived. The page focuses the field once when it opens (with a fine pointer) and does nothing to its
  selection; nothing else takes the focus there. The helper of those tests says at once now that a message cannot
  be sent, instead of waiting a minute.

**The sixth review** (two reviewers of what was corrected after the fifth: the rules of the tests of a turn with
their notes, and the corrections of the hold control's tests with theirs; every finding checked by a second one).
It found no defect of the product. Eight findings about tests and notes (seven confirmed, one uncertain; one of the
confirmed ones was right about the test and wrong about the product), and all are dealt with:
- The case for the end of a hold did not notice a hold that ends exactly a millisecond early: its frames add up to
  a hair less than 1499 of the 1500 ms, so the frame "a millisecond short" was a hair more than that. It looks half
  a millisecond before the end and half a millisecond after it now, and a hold that ends a millisecond early fails
  it in each of three forms of the code. What the cases before it let through was 11 ms, not "up to 7 ms" (12 ms
  they noticed; the end moved a millisecond at a time).
- Right about the test, wrong about the product: nothing notices if `run` no longer starts the count of the way
  back afresh, and the case the reviewer proposed does not tell the two apart either. A release while the bar fills
  finds the frames running, and `run` returns before it sets anything: the way back counts from the last frame in
  both forms (tried: 37.78 % left in both). The line matters only where frames start again, by the few
  milliseconds a frame's callback runs after its time. It is among the breakages that are not noticed, with that
  reason.
- The helper of the assistant's tests waited for the field to show the text, and a field can show a text the page
  does not hold: a controlled field whose input event was lost shows it until the next render. It waits for the
  Send button to be ready now (15 s at most), which the page decides by what it holds and by whether anything keeps
  it from sending. The notes said that nothing takes the focus there: the page focuses the field once when it
  opens (with a fine pointer). And that the trace showed no input event: a trace records no events of the page; it
  shows the field empty after the fill.
- The words about the last try still said too much: a gesture can be sent again a second or so after 95 s (a try
  that says nothing just before is followed by a pause of a second and the scrolling back). What the code does is
  that a try that says nothing from 95 s on fails its test, however few tries its gesture has had, and the comments
  and notes say that now. The latest a test of that file can say that the machine is too busy is about 100 s into
  it.
- A turn twice as slow: the notes said that it fails the bound in every try on a machine that gives the page its
  frames. Being looked at within 0.14 s of frames is one of two conditions: such a turn passes where the content
  had come back a good way from its furthest point when the wheel turned, which simulations with assumed timings
  found in two to twelve tries in a hundred. Measured in the two browsers, 15 runs of each of the two tests in
  each: a turn twice as slow failed all 60 runs, at 1.15 to 2.1 times the bound, and the right product passed all
  60 (runs made by mistake, when the breakage had not been applied). A turn a third slower passed every run in
  which the machine let a try count (55 runs of 60; the other five said, 77 to 78 s into them, that the machine was
  too busy, while other work ran on it).
- Held by the reviewers, with the real model: the new look at the rest after a turn never failed a right product
  (about 250,000 tries that count, among them a sweep with a late frame at every place); it has two rows at least to
  look at (38 ms of them at least); a turn that is not told, a turn that only springs back from where it is, and a
  content that goes out again after the turn are noticed in every try that counts (about 16,000 each). The times in
  the comments hold (0.31 s, 0.24 s, 0.15 s, 0.14 s). The two new cases of the hold control passed on the right
  product and noticed the breakages tried, but for the one above (a hold a millisecond early), and fourteen
  breakages of its counting of time that the reviewer made up were noticed.

**The last check** (one reviewer of what was corrected after the sixth review, its findings checked by a second).
Three things about words, all dealt with: the comment of the new case for the end of a hold said that no hold that
ends a millisecond early runs at a frame at 1499 ms (one that is a millisecond shorter does; the case notices it at
1499.5 ms all the same); "the two new cases hold what they say" stood next to the finding that one of them did not;
and "tries" stood for whole runs of a test, a word these notes keep for one sending of a gesture. Everything else
held, counted again from the raw reports: the 60 runs of a turn twice as slow (1.15 to 2.1 times the bound), the 55
runs of 60 of a turn a third slower, the right product's 60, the 225 of 233 breakages and the 17 of 18 with the
reason for each that is not noticed, and a Send button that is ready for a right product once the server's status
is there.

**Tests of an earlier phase under load** (`src/features/find/FindBar.test.tsx`). The complete unit run at the end
had two failures while other work kept the machine at a load of 45 to 50. The find bar shows its position and
announces it in a live region once it has stayed the same for 0.6 s. A test that looked for the shown position by
its words found it twice when the typing before it took longer than that (made to happen with a pause of 0.7 s: the
same failure), and the test of the announcement had the same race the other way round. The position is looked for
where it is shown now, and the announcement is tested on the test's clock, 50 ms a letter. Tried: with the pause the
tests pass, and an announcement at once, after 40 ms or never, and a bar that counts its own tooltip each fail the
test that should notice it. The other failure was a pattern contract (`virtualized-list`) that needed more than its
5 s under that load; it passed when run again and is unchanged.

**Deliberate breakages** (the product is changed in a private copy, one change at a time, and the tests have to
notice), each list run as a whole at the end: 225 of 233 by the unit tests (on the final state), 17 of 18 in a
browser (on the final product; the browser tests changed after that only by an assertion more and comments).
- The model 93 of 94. The one left changes the last quarter pixel before rest, which nothing could see (measured:
  0.29 and 0.38 px instead of 0.17 and 0.08 px). The breakages the third review proposed 38 of 38, the rubber band
  9 of 9, the scroll area 26 of 26.
- The hold control 59 of 66. Five of the seven left change nothing: the bar is emptied when the control is shown
  again and at a mount as well (it is empty then); a pointer that comes up after its press is over is heard (nothing
  holds, so it ends nothing); a choice that asks ends the press without forgetting it (the menu closes); a closed
  bubble starts with the words of the note (nothing of it is in the page until it opens); and a bubble is keyed by
  the words it said last instead of the words it says (React shows no render in which the two differ). One changes
  the way back by the few milliseconds a frame's callback runs after its time, where frames start again: `run` no
  longer starts the count afresh (a release while the bar fills finds the frames running, and starts nothing in
  either form). And one changes whether a mouse that asks for the system's menu a second time while the bar runs
  back, after its press was given up, gets it: the product keeps the menu away while the bar moves, the breakage
  lets it through. No test pins that on purpose: for a mouse either is defensible.
- In a browser: a turn of the wheel that is ignored (altogether, for a bounce only, for a stretch only), a turn
  that only springs back from where it is, a turn two and three times as slow, a content that goes out again after
  a turn, a bar that runs back under reduced motion, a hold that is 0.3 s shorter, a press that goes on from where
  the bar was, an undoable hold that is as long as a permanent one or much shorter, a full bar that is not kept, a
  note in the hint's bubble, a note that turns into the hint or goes at once, a note over the button. The one left
  is a bar that runs back twice as fast: what a browser test sees of the way back is the order of what happens, and
  its pace is held by the unit tests.

**Where the events cannot tell** (limits of what a wheel event says; `docs/ARCHITECTURE.md`): a flick slower than
about 300 px/s is followed like a slow push; a push faster than 250 px/s that eases off by a quarter for a tenth of
a second is let go while the fingers still move; the ticks of a free-spinning wheel more than half a second apart
push one by one; a pause of 110 ms or more inside a tail that does not fit the pace it was running out at starts a
second movement; a wheel whose last step before an end is short and whose events are far apart arrives slowly and
does not bounce; the quiet time counts from the time an event carries, so an event that a browser hands over more
than 110 ms after the time of the one before finds the content on its way back and stretches it again from there.

**A test of the last round was wrong** (`tests/e2e/assistant.spec.ts`, two windows that ask at the same moment). It
failed three times in ten in WebKit. The application was right: a click that lands a moment after the other window
has taken the conversation is not taken, the question stays in its field and the field says why. The test expected
both clicks to count always; it sends the question that was left once the other answer is there.

**Not tried, and nothing here says otherwise:** a real trackpad, a real mouse wheel and a free-spinning wheel in a
person's hand (every gesture is a sequence of events made by a test), a platform whose browser bounces by itself
(the detection is tested with made-up scroll positions only), a real touch device (the browser tests use touch
events of a desktop browser), Firefox, a screen reader, the find bar of a browser (a scripted search stands in for
it: in Chromium that search does not scroll an area inside the page, in WebKit it does).

## Verification (2026-12-22, the state committed on top of `757d624`)
| Check | Command | Result |
|---|---|---|
| Type check | `npm run typecheck` | Pass |
| Lint | `npm run lint` | 0 errors, 511 warnings |
| Unit / integration | `npm test` | 2,896 pass, 1 skipped (154 files; `swipe-actions` has no comparison) |
| Server and desktop modules in Electron's Node | Vitest run by Electron 45.8 (`server`, `desktop`) | 377 / 377 pass (28 files) |
| End-to-end, browsers | `npm run test:e2e` | 2,950 tests in Chromium and WebKit: 2,121 pass, 0 fail, 829 skipped by design (19.7 min). After the last change (the German names in `get_pattern`) the tests of the assistant and its statistics once more: 153 pass, 3 skipped |
| Desktop application, from the project folder | `npm run app:test` (its tests, on the final build) | 85 pass, 1 skipped (it is for the package) |
| Desktop application, packaged variant | `npm run app:test:packaged` (its steps, on the final build) | 86 pass |
| The package | `npm run app:build`, `npm run app:check` | everything holds (41 checks); signed locally, the signature is valid; 258 MB, disk image 114 MB |
| Every pattern in the application's window | (probe; the packaged variant for tests, a home of its own per start) | 114 patterns in three ways (English light and German dark at 1440 × 900, the comparison at 1280 × 760): no press missed, no warning, no error, no violation of the content policy |
| The focus rules in the application's window | (probe) | the rules hold, as on 20 December |
| Secrets | `npm run check:secrets`, `-- --self-test` | nothing found in 1,140 files; 52 samples as expected |
| Known vulnerabilities | `npm audit` | 0 |

The last change, the German names in what `get_pattern` tells the model, came after the complete run in the browsers
and after the two probes in the application's window; it touches no demonstration. Everything else in the table was
run with it.

Checked once, without a test that stays:
- Each of the 760 single settings was played, alone and in the comparison, in German; the 77 settings of the eleven
  patterns that were changed last once more, in both languages. No scripted press missed.
- Every control of every demonstration was pressed in WebKit as well (897 presses and stops), and with a finger (507
  controls); every button on 31 pages was pressed (1,018 controls), and 33 dialogs were walked through with Tab.
- At each of the 388 stops of the Tab key in the demonstrations, the control itself changes its look with the focus, not
  only something beside it.
- Where the click of a captured press goes was compared with Chromium 161 and WebKit 27.2, in seven cases.
- The assistant was used in a Chromium in which all data of sites is blocked: it answers, says that nothing is stored,
  and a conversation can be deleted.
- The motion examples were compiled once against the real `motion` package.

The tests ran beside the owner's own application and left it, its profile and the configuration folder as they were.
Only the four real requests added their records to the usage ledger there, written by the application itself.

Not checked: a pass with the real mouse on the screen, Windows, a screen reader. Apart from the two real questions
(Phase 13), everything runs against the scripted server.

## Verification (2026-12-20, the state committed as `be1f578`)
| Check | Command | Result |
|---|---|---|
| Type check | `npm run typecheck` | Pass |
| Lint | `npm run lint` | 0 errors, 489 warnings |
| Unit / integration | `npm test` | 2,321 / 2,321 pass (88 files) |
| Server and desktop modules in Electron's Node | Vitest run by Electron 45.8 as Node 24.24 (`server`, `desktop`) | 344 / 344 pass (25 files) |
| End-to-end, browsers | `npm run test:e2e` | 2,344 tests in Chromium and WebKit: 1,773 pass, 0 fail, 571 skipped by design (14.5 min) |
| Desktop application, from the project folder | `npm run app:test` (its tests, on the final build) | 85 pass, 1 skipped (it is for the package) |
| Desktop application, packaged variant | `npm run app:test:packaged` (its steps, on the final build) | 86 pass |
| The package | `npm run app:build`, `npm run app:check` | everything holds; signed locally (ad hoc, `local.ui-live-dictionary`), the signature is valid (`codesign --verify --deep --strict`); 258 MB, disk image 114 MB |
| Every pattern in the application's window | (probe; the packaged variant for tests, a home of its own per start) | 114 patterns in five ways (English light and German dark at 1440 × 900, zoomed in and out, the comparison at 1280 × 760): no press missed, no warning, no error, no violation of the content policy |
| The focus rules in the application's window | (probe) | the rules hold: a demonstration at rest takes no focus; after a click on Play its script takes the real focus; after a Tab the stage is inert and the focus emulated; a click gives the real focus back |
| Started as the Finder starts it | `open` (LaunchServices), the variant for tests with a home of its own | it starts and shows the library with its 114 patterns, no Node in the window, the scripted assistant; it took no focus and left no process; afterwards no part of either build is registered with the system |
| Accessibility, all WCAG A/AA rules, both themes | part of `npm run test:e2e` | pass (every page over its whole height, every tab of the documentation, every tool, every demonstration in both themes, the states shown only for a while; the texts of every stage measured from pixels) |
| Secrets | `npm run check:secrets` | 1,066 files that git tracks or would add: nothing found (self-test: 39 samples behave as expected) |
| The owner's configuration folder | compared before and after the runs of tests | unchanged: only `usage.jsonl`, 4 records, the same fingerprint, size and time; no profile of the application was made |

The 571 skipped tests are checks made in one browser only, Chromium: every comparison at its narrowest size (114),
the paste of a file (1), the contrast of the texts of every stage from pixels (114), the layout of every
demonstration at 20 sizes in both languages (228) and every demonstration in the widest stage (114).

The browser suites were run completely four times on this branch. The first two came before the work on the
audits: 1,244 passed, 0 failed, 114 skipped; then 1,245 passed and 1 failed, the audit of Quick Look in WebKit,
whose playing stage showed the label of a notice at 4.37 : 1. Why no audit had reported that label before led to
the work described under Phase 12. The third ran with the audits that see whole pages, passing states and the
stages: 1,429 passed, 2 failed, 229 skipped; both failures measured a colour while something was still fading
in, and those tests wait now. The fourth is the one in the table, with the layout test and the widest stage added.

Measured on the final state besides the suites (probes that play every one of the 114 patterns and report each
scripted press that missed its target, every warning and every error): the comparison at 1440 × 900 in English and
in German, the comparison in full screen at 1728 × 1117 in English (two stages of 842 × 963), and in the
application's window as listed above. No finding in any of them.

## Verification before the desktop application (2026-12-20, the state committed as `93a468c`)
| Check | Command | Result |
|---|---|---|
| Type check | `npm run typecheck` | Pass |
| Lint | `npm run lint` | 0 errors, 485 warnings (see below) |
| Unit / integration | `npm test` | 1,931 / 1,931 pass (54 files) |
| Production build | `npm run build` | Pass, no warnings |
| End-to-end | `npm run test:e2e` | 1,322 tests in Chromium and WebKit: 1,208 pass, 0 fail, 114 skipped by design (9.9 min) |
| Secrets | `npm run check:secrets` | 965 files that git tracks or would add: nothing found (self-test: 39 samples behave as expected) |

The browser suites were run completely seven times during the final verification. Runs one to three were made
while the Assistant's statistics were still being reviewed: 1,160 passed and 6 failed, then 1,164 and 2, then
1,182 and 0. The failures were the week strip's accessibility finding, the two tests that pressed too fast, and
the WebKit test that led to the class of defects around the focus and the events of a script (Phase 11). Run
four, after those corrections: 1,188 passed, 0 failed. Runs five to seven, after the work on the emulated
focus and with the ten tests added for it (each runs in both browsers): 1,208 passed, 0 failed, every time.
Each followed a correction (the three demos that acted on load, the wording in the statistics); the seventh
is the state described here.
The 114 skipped tests are checks that are made in one browser only (every comparison at its narrowest size and
the paste of a file, in Chromium).

Lint: 442 of the warnings are in files of the last commit (which had 444), 43 in files added since: 23 in the
Assistant (13 of them in the statistics) and 20 in the eight date patterns. They are of the kinds described under
Known limitations.

Measured on the final state besides the suites (probes that play every one of the 114 patterns on the development
server and report each scripted press that missed its target, every warning and every error): the stage at 1440 × 900,
in the comparison at 1280 × 760, in a window 600 px high, at 320 × 568, 375 × 812, 390 × 844, 430 × 932 and 768 ×
1024, each in English and in German; at zoom 50 % (English) and 75 % (German); the card previews in the grid
(comfortable and compact, five card widths) and in the list, in both languages. No finding in any of them. A zoomed
stage places every element as the unzoomed one does (75 % and 150 %, within 4 px, all 114). The probes of the shell
during playback were repeated on the final build in both browsers: 64 layers opened with the keyboard on 13 pages each
close with one Escape; a field of the shell keeps the focus for the 12 s of five demonstrations; the Configure popover
of the comparison stays open; a click on Loop during a run changes no state of seven demonstrations that type or move
the focus.

## Verification of the committed version (`00e75be`, 2026-12-19)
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
- Windows: the browser version was not run there. Checked on a Mac on 2026-12-22: a fresh download from GitHub
  installs and starts, both with `npm run dev` and as a build (114 patterns, one demonstration played to its end,
  no error), npm resolves the lock file for 64-bit Windows with the Windows builds of all native tools, and no file
  name is one Windows refuses. `engines` named Node 22.13, which `react-router` and `jsdom` do not accept; it now
  names the versions every package accepts. Steps: `README.md` § On Windows.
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
- Captions and notices were read against every single setting (each switch, each option and both ends of each number,
  760 in all; for `popover` also all 16 placement combinations), not against combinations of several settings.
- At playback speeds above 1×, simulated flick gestures are faster too, which can change momentum-based
  outcomes slightly.
- Pattern metadata (all `index.ts`) is in the initial bundle by design: search and filters need it. With 114
  patterns this chunk is ~524 kB (~143 kB gzip); splitting inspector-only metadata (parameters, presets,
  relation reasons) into lazy chunks would reduce it. The German texts are a chunk of their own (~533 kB,
  ~168 kB gzip) that is loaded only when German is chosen.

Added with phases 9 and 10:
- **Small stages.** On a phone the whole demonstration is shown smaller (scale about 0.6 at 320 px, 0.75 at
  390 px, 0.83 at 430 px, 0.97 on an upright 768 px tablet) instead of in a phone layout of its own per pattern.
  At the smallest stage sizes a caption can lie over the lowest row of a demonstration, and a notice label can
  briefly overlap secondary content. Notices about motion are also shown in the reduced-motion alternative.
- **Card previews.** A few labels are cut short in the smallest card tiles (`hick-law`, the figures of
  `collapsible-sidebar`, the status line of `context-menu`). `product-tour`: its popover touches the right edge of
  the card in the second step and covers the top of the chart it points at in the third, the card's replay button
  lies over the lower right of the popover's button at one width, and the popover glides in from the corner each
  time the preview restarts. No scripted press misses because of any of these.
- **German.** Sample file, folder, business and person names in demonstrations stay English. `chart-tooltip`
  writes amounts as „78,4k $“ because „Tsd. $“ does not fit its axis; `date-picker` keeps dollar prices. The
  names of the easing curves in the Motion Lab are technical names and stay as they are. A native date field
  (Assistant → Statistics, a period chosen by hand) follows the language of the browser, not of the application.
- **Measured presses.** The probes that record a scripted press which missed its target cover clicks, drags and
  typing; a step that only hovers is not checked by them.
- **Assistant.** Conversations stored before the citation change keep their text in the pieces it arrived in.
  A request the user stops is noted by the server a moment after the browser lets go of it, so it reaches the
  statistics with the next reading. What a stopped request is billed is not stated by the API: the statistics
  count the input that is known and mark the cost as a lower bound.
- **The keyboard focus during playback.** After a click on Play a demonstration takes the real keyboard focus
  when its script focuses something, and gives it back when the run ends. Somebody who works with the keyboard
  keeps their focus instead, and the demonstration shows an emulated one. Both run and look the same, with two
  exceptions that only a browser can draw: the text cursor and the highlight of selected text exist with the real
  focus only. After a key of somebody who had started the run with the pointer (Space to pause), the browser
  shows the real focus on every element the script focuses next, as it does for anybody who uses the keyboard;
  with the emulated focus, and before that key, a focus that a script moves is shown on fields only. A demo that
  wants to show a focus its own keys moved draws it from its state. The comparison of the two kinds of focus
  covers the default configuration of every pattern on its stage; presets, baselines and card previews follow
  the same rules but were compared by their own tests only (every press lands, every run finishes).
- **Statistics.** Costs are estimates from the list prices in `protocol.ts` (as of 2026-12) or in the owner's list of
  models; the invoice is
  authoritative. A request that another model answered, and a request to a model without a list price in the
  table (Claude Haiku 5.5), has no estimate and is named as such. Titles of conversations are shown only in the
  browser that keeps them. The page shows what the ledger held when it was last read (on opening, when the
  window comes back to the front, when the day changes, and with the Refresh button); it does not update while
  a request is running elsewhere. On the day the clock is set back, the hour that comes twice is one step.

Added with phase 12 (desktop application):
- **Where it runs.** Built and run on macOS 27.4 (Apple Silicon) only. It is signed locally, so it runs on the Mac
  that built it; it is not signed for distribution and not notarised. It contains the library as it was when it
  was built, and its browser engine gets security updates only by building it again.
- **Backup.** A backup over 300 MiB cannot be imported (the export says so when it writes one). One conversation
  the import does not accept refuses the whole file; the export says that too, in the import's words. What a file
  says about the instructions and the tools of a conversation cannot be told from the application's own, so the
  dialog asks for a file of one's own.
- **Find on this page** exists in the application only (a browser brings its own). It does not search the value
  of a field, the selected option of a closed select, or text that is drawn (a canvas, an image), and it does not
  normalise text (a letter with a combining mark does not match the same letter written as one character). It
  shows at most 1,000 matches and says when there are more.
- **Menus and dialogs of the system** follow the theme of the application only while they are shown.
- **The automated tests of the application** start it with a window that takes no keyboard and lies beyond the
  edge of the screen; one test (the remembered place of the window) shows an inactive window on screen for about
  two seconds. Saving in the tests goes to a folder of the test without a dialog; two saves started at the same
  instant could be given the same free name there (the tests wait for each save; the application itself asks
  the system's dialog).
- **Statistics.** A request that is given up before it was sent (while it is still read, or while the key is
  looked up) is not counted: it never reached the API.
- **Layout at every size.** `tests/e2e/layout.spec.ts` draws every demonstration at rest, at 20 stage sizes, in
  Chromium. What a demonstration shows while it plays (a notice, a step in the middle of its script) was looked at
  in pictures for the demonstrations that were corrected, not measured at every size; WebKit, whose fonts measure
  slightly differently, plays every demonstration at one size and every comparison is played in Chromium only.
  What a list holds below its edge is not judged (lists scroll by design), apart from the parts the test names.
  A text that lies under the caption of a playing stage is hidden while the caption shows.

## Next steps
1. With the owner: the application in the Applications folder replaced by a build of Phase 14 (in a copy with a
   `node_modules` of its own, `npm run app:check` there, and only while the application is not running).
2. With the owner: the icon (`release/icon-variants.png`), if another one is wanted; a pass with the real mouse on the
   screen, and with a real trackpad and mouse wheel over the sidebar's soft edge (scripts have tried it, no hand).
3. Optional: the second line of the tooltip in the assistant's thread (`src/features/assistant/Thread.tsx`) is dimmed
   with `opacity`, which the rules of contrast forbid; it is older than Phase 14.
4. Optional: split inspector-only pattern metadata out of the initial bundle (see Known limitations).
5. Optional: Firefox in the Playwright matrix.
6. New content via `npm run pattern:create`, `src/content/glossary/*`, `src/registry/categories.ts`
   (see `docs/ARCHITECTURE.md`).
