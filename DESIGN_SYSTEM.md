# Design System — UI Live Dictionary

UI Live Dictionary belongs to the same ecosystem as **MyUsage** (React + Tailwind), **Agent Dashboard**
(vanilla JS) and **News-Site** (vanilla JS).
All three were inspected (read-only) on 2026-12-18. They share one token set, reused here verbatim.

## Findings from the reference applications

| Aspect | Shared convention (source) | Adopted here |
|---|---|---|
| Palette | shadcn "Nova" neutral oklch tokens: `--background oklch(1 0 0)`, `--foreground oklch(0.145 0 0)`, `--muted oklch(0.97 0 0)`, `--border oklch(0.922 0 0)`; dark: background `0.145`, card/sidebar `0.205`, border `oklch(1 0 0 / 10%)` (all three apps) | Identical values in `src/styles/tokens.css` |
| Accent | `--chart-1` blue `#2a78d6` (dark `#3987e5`) used for focus, selected chips, data; focus ring `#6aa8f0` in dark (News-Site `--focus`) | `--accent-blue`, `--focus`, `--chip-on` |
| Chart palette | `#2a78d6 #008300 #e87ba4 #eda100 #1baf7a` (validated CVD palette) | `--chart-1…5` |
| Radius | `--radius: 0.625rem`; sm ×0.6, md ×0.8, card ×1.4 | Same scale (`rounded-lg` 10 px, `rounded-xl` 14 px) |
| Typography | Geist Variable (MyUsage via `@fontsource-variable/geist`, Agent Dashboard self-hosted), system UI fallback; body 14 px / 1.5; mono `ui-monospace, SFMono-Regular, Menlo` | Same; Geist is OFL-licensed |
| Sidebar | 224 px expanded / 64 px collapsed (here 256 px: category names such as “Animations & Transitions” plus counts, nested under main categories, do not fit in 224 px), `--sidebar` surface, 1 px right border, title 18 px semibold `-0.025em` + 12 px muted subtitle, nav items 32–34 px, `--radius`, hover `--muted`, selected `--secondary` + weight 500–600, counts 12 px tabular muted, uppercase 11 px section headings `0.06em`, collapse state persisted in localStorage | Same |
| Topbar | sticky, `color-mix(background 92%)` + `backdrop-filter: blur(6px)`, 1 px bottom border (News-Site) | Same |
| Cards | `--card` + `--ring-card: 0 0 0 1px color-mix(foreground 10%)`, radius ×1.4 | Same |
| Popovers | `--shadow-popover: 0 8px 24px rgb(0 0 0 / 0.12)`, 1 px border | Same (+ darker dark-mode shadow) |
| Buttons | MyUsage `button.tsx` variants (default/outline/secondary/ghost/destructive/link), sizes xs/sm/default/lg/icon | Copied in `src/components/ui/button.tsx` (+ `accent`) |
| Chips | pill, 1 px border, `--secondary` bg; pressed = `--chip-on` tint + `--chip-on-border` + weight 600 (News-Site) | Filter chips |
| Segmented | 1 px border, 2 px padding, selected `--secondary` (News-Site `.segmented`, `.btn-group`) | `SegmentedControl` with sliding indicator |
| Icons | Lucide (MyUsage `lucide-react`; Agent Dashboard inline Lucide paths, 16 px, stroke 2) | `lucide-react`, 16 px default |
| Toasts | `sonner` (MyUsage), bottom-right `.toast` (News-Site) | `sonner`, bottom-right |
| Theme | `.dark` class on `<html>`, set before first paint by an inline init script; light/dark/system cycle | Same, plus scoped `.light`/`.dark` for preview canvases; a single top-bar toggle cycles Light → Dark → System with a circular reveal (below) |
| Storage | `appname:key` localStorage keys (`myusage:sidebar-collapsed`, `news-site:layout`) | `ui-live-dictionary:settings`, `…:library` |
| Page header | `h1` 24 px semibold tracking-tight + 14 px muted description (MyUsage) | 20 px (denser reference tool) |

Fallback decisions (no precedent in the reference apps): preview canvas surfaces, motion tokens, elevation
scale, tertiary text, density modes, code-highlighting palette (GitHub-like), the simulated pointer.

## Accessibility adjustments to the shared tokens

An axe audit (WCAG 2.2 AA) of every page and demo found small text below the 4.5 : 1 contrast minimum
on tinted surfaces. Four values therefore deviate from the reference applications; everything else is
unchanged. Ratios are WCAG contrast ratios computed from the token values.

| Token | Reference value | Used here | Contrast before → after |
|---|---|---|---|
| `--muted-foreground` (light) | `oklch(0.556 0 0)` | `oklch(0.51 0 0)` | on `--muted` 4.34 → 5.27; on white 4.73 → 5.75 |
| `--text-tertiary` (light) | `oklch(0.64 0 0)` (own fallback token) | `oklch(0.545 0 0)` | on white 3.36 → 4.96; on `--muted` 3.08 → 4.54 |
| `--text-tertiary` (dark) | `oklch(0.58 0 0)` | `oklch(0.65 0 0)` | on card 4.18 → 5.54 |
| `--accent-blue-text` (new) | — (`#2a78d6` was used for text) | light `#1a5cb0` (`#1f6ac6` until the second audit), dark `#6aa6f0` | light on white 4.42 → 6.56, on a 15 % tint of the accent 3.66 → 5.43 (`#1f6ac6`: 4.42); dark on card 4.92 → 7.11 |

`--accent-blue` itself keeps the reference value `#2a78d6` / `#3987e5`: icons, borders, fills and focus
rings need 3 : 1, which it meets. Focus indicators are 2 px outlines or rings in `--focus`.

That first audit saw less than it seemed to. axe decides the colour contrast only of text it can see, and the
pages scroll inside the shell: what lay below the first screen of a page was left out without a word, and so was
everything a page shows only for a while (the notice of a playing demonstration, the label of a step, an open
menu or dialog). A second audit (2026-12-20) made the window as tall as each page (`unfold` in
`tests/e2e/helpers.ts`), covered every page, every pattern in both modes, every documentation tab and the
passing states, and found the status colours and the accent used where they do not reach 4.5 : 1. The base
tokens stay as they are, for marks and fills; text and surfaces under text use these:

| Token | Before | Used here | Contrast before → after |
|---|---|---|---|
| `--accent-blue-solid` (new), `--accent-blue-solid-hover` | `--accent-blue` under white text | `#2470ce` in both themes; under the pointer `#1f6ac6` | white on it: light 4.42 → 4.90, dark 3.64 → 4.90 (under the pointer 5.34) |
| `--success` (light) | `oklch(0.56 0.14 150)` | `oklch(0.545 0.14 150)` | white on it 4.39 → 4.64 |
| `--success-text` (new) | `--success` as text | `--success` mixed 35 % toward `--foreground` | light: on white 4.39 → 8.68, on its 14 % tint 3.66 → 7.23 |
| `--warning-text` (new) | `--warning` as text, or the same mix written out | `--warning` mixed 35 % toward `--foreground` | light: on white 2.75 → 5.96; on its 18 % tint 5.02 |
| `--error-text` (new) | `--destructive` as text | `--destructive` mixed 30 % toward `--foreground` | light: on its 10 % tint 3.97 → 6.84, on `--muted` 4.38 → 7.53; dark: on its 30 % tint 3.84 → 5.30 |
| `--success-foreground`, `--warning-foreground`, `--error-foreground` (new) | white on every filled status surface | light: white on success and error, near-black on warning; dark: near-black on all three | light: on warning 2.75 → 7.21; dark: on success 2.34 → 8.45, on warning 1.91 → 10.37, on error 2.89 → 6.85 |
| `--code-comment` (light) | `#6e7781` | `#656d76` | on `--code-bg` 4.43 → 5.11 |

Where they are used: the `accent` and `destructive` buttons, the `success` and `warning` badges, a destructive
menu item, the notice and the step label of a stage, the values of the Motion Lab, the messages of the assistant
and the find bar. Icons keep the base tokens (3 : 1 is what they need). In the Motion Lab's stagger tool only the
control that cannot be used is dimmed; the words that say why keep their contrast.

Inside the stages both audits had said next to nothing. The layer of the simulated pointer lies over every stage, so
axe could not tell what is behind a text: of about 11,700 texts it decided 26 and listed the others as undecided,
which fails nothing. Without that layer and without the pattern of the canvas it decided about 10,000 and reported 160
in 27 of the 114 demonstrations: the accent or a status colour as text on its own tint, white on the accent, and
`text-accent-blue-foreground`, a class the theme had no colour for, which left dark text on the accent in ten of
them. What axe never decides (text on a picture or a gradient, behind a faded ancestor, a placeholder) was measured
from pixels: a stage once with its texts and once with the texts transparent, at rest, at every single step and every
600 ms of the playback, in both themes. That led to these corrections:

- Text on a picture or a gradient stands on a darker part of it: Tilt Card, Custom Cursor, Cover Flow.
- An element that holds text is not dimmed with `opacity`; its fill, border or icon loses the colour instead (the
  people who are away in Live Cursors).
- A row that is highlighted or selected raises its faint text: the shortcut in the context menu, the source a
  citation leads to.
- A placeholder is `--text-tertiary`. Tailwind shows it in half the colour of the text (3.7 : 1 in the light theme).

Dimmed on purpose, and not counted: controls that cannot be used, the covers beside the front one in Cover Flow, what
lies behind the backdrop of a dialog or a sheet, text at the fading edge of a scrolling area, and text that is just
fading in or out.

## Design reference summary

- **Inspected applications:** MyUsage, Agent Dashboard and News-Site, read-only, from their source code and
  stylesheets. All three were available, so the specification's macOS-inspired fallback direction was used
  only where they had no precedent. No other applications were inspected; no design files or screenshots
  of the references exist.
- **Reused design tokens:** the shadcn "Nova" neutral oklch palette (background, foreground, card, popover,
  muted, secondary, border, input, sidebar — light and dark), the chart palette (`#2a78d6 #008300 #e87ba4
  #eda100 #1baf7a`), the radius scale (`--radius: 0.625rem`), `--ring-card`, `--shadow-popover`, the News-Site
  `--focus` and `--chip-on` tokens, Geist Variable with the system fallback stack.
- **Reused components:** MyUsage's `Button` (variants and sizes, extended with `accent`) and its use of Radix
  primitives, lucide icons and sonner toasts. News-Site's segmented control, pressed-chip and sticky-topbar
  treatments were rebuilt as React components with the same values.
- **Adopted conventions:** sidebar layout and states (title + subtitle, uppercase section headings, counts,
  hover/selected treatments, persisted collapse), page header pattern, card surfaces with a 1 px ring,
  `.dark` class with a pre-paint init script, `appname:key` storage keys.
- **Unavailable references:** none of the three named applications.
- **Fallback decisions:** listed above (canvas, motion, elevation, density, code palette, simulated pointer),
  plus the 256 px sidebar with five collapsible main categories, the 48 px top bar with breadcrumbs and the theme
  toggle, the 20 px page title for a denser reference tool, and the contrast adjustments.

## Tokens (`src/styles/tokens.css`)

Surfaces: `--background` (app), `--sidebar`, `--card` (main surface), `--surface-elevated`, `--popover`,
`--canvas` (preview canvas). Text: `--foreground`, `--muted-foreground` (secondary), `--text-tertiary`.
Lines: `--border`, `--separator`, `--canvas-border`, `--input`. Accent: `--accent-blue` (= `--chart-1`, for
fills, borders and icons), `--accent-blue-text` (blue *text*), `--accent-blue-solid` and `--accent-blue-solid-hover`
(a filled surface under white text), `--focus`, `--chip-on`, `--chip-on-border`. Status: `--success`, `--warning`,
`--error`/`--destructive` (marks and fills), `--success-text`, `--warning-text`, `--error-text` (text).
Shadows: `--shadow-xs|sm|md|popover|dialog`, `--ring-card`.

Tailwind names (via `@theme inline` in `src/index.css`): `bg-background bg-card bg-elevated bg-canvas bg-muted
bg-secondary bg-sidebar bg-accent-blue bg-accent-blue-solid text-foreground text-muted-foreground text-tertiary
text-accent-blue-text text-success-text text-warning-text text-error-text text-success text-warning text-error
(the last three for icons) border-border border-separator shadow-popover shadow-dialog rounded-lg rounded-xl …`

## Spacing
Tailwind's 4 px scale = the specified scale: 2 (`0.5`), 4 (`1`), 6 (`1.5`), 8 (`2`), 12 (`3`), 16 (`4`), 20 (`5`),
24 (`6`), 32 (`8`), 40 (`10`), 48 (`12`), 64 (`16`). Page padding `--page-padding` (24 px; 16 px on mobile).

## Radius hierarchy
Small controls 6–8 px (`rounded-md`, `rounded-[7px]`) · inputs/buttons 8–10 px (`rounded-lg`) · cards 14 px
(`rounded-xl`) · panels 14–16 px · dialogs 18 px (`rounded-2xl`).

## Typography scale
| Role | Style |
|---|---|
| App title (sidebar) | 18 px / 600 / -0.025em |
| Page title | 20 px / 600 / tracking-tight |
| Section heading | 15 px / 600 |
| Pattern title (card) | 14 px / 600 |
| Body | 14 px / 400 / 1.5 |
| Technical description | 13.5 px / 1.6 |
| Secondary label | 13 px muted |
| Metadata / chips | 11–12 px / 500 |
| Section label | 11 px / 600 / uppercase / 0.06em |
| Caption | 12 px |
| Code | 12.5 px mono / 1.65 |

## Motion (application shell — spec §18)
`--duration-hover 120ms` · `--duration-press 100ms` · `--duration-small 180ms` · `--duration-panel 280ms` ·
`--duration-layout 380ms`; easings `--ease-out cubic-bezier(0.22,1,0.36,1)`, `--ease-standard`, `--ease-in-out`,
`--ease-spring`. The shell stays quiet; demonstrations may be expressive. With reduced motion
(`data-reduced-motion="true"` on `<html>`) every shell transition is disabled; demonstrations remain playable on request.

**Theme change.** `--duration-theme-wave 600ms`, `--ease-theme-wave cubic-bezier(0.45, 0.05, 0.55, 0.95)`: the new
theme is revealed by a circle that grows from the control that was used (the top-bar toggle, a Settings option, or
the top-right corner for the command palette) to the farthest corner of the window — the library's own Circular
Theme Reveal pattern as a same-document View Transition (`src/lib/theme-transition.ts`, "Theme change" in
`src/index.css`). Duration and easing follow the reference implementation supplied for this feature. While the
circle grows, shell transitions are muted so the new theme appears crisp inside it. The change is instant with
reduced motion, without the View Transition API, in a hidden tab and in very large documents.

**Theme toggle.** One ghost icon button (32 px) at the right of the top bar, also in the mobile header. Sun = Light,
moon = Dark, monitor = System; the three icons sit on a wheel (current upright, next waiting at −90°, previous
leaving at +90°), so every press turns the same way, with `--ease-spring`. The accessible name states the current
and the next theme; a polite status region announces the change.

## Layout
`--sidebar-width 256px` (64 px rail) · `--topbar-height 48px`. The top bar shows breadcrumbs (section › main
category › category › page) and the theme toggle. The sidebar groups the 19 categories under five main categories
(Interaction, Motion & Effects, Components, Product Patterns, Foundations); main categories and the Library,
Categories and Tools sections expand and collapse, and their state persists. In the rail, a main category is an
icon that opens a menu of its categories.

## Find on this page
`--find-match` and `--find-current` colour the matches of the find bar (CSS Custom Highlight API, `src/features/find/find.css`).
The highlighted text is set in `--foreground`, so the contrast is that of `--foreground` on the highlight over the
page surfaces: 15.5 : 1 / 8.2 : 1 (match / current) in light, 7.0 : 1 / 6.0 : 1 in dark, measured as WCAG
relative luminance with the highlight blended over `--background`, `--card` and `--muted`. The current match also
carries an underline, so it does not rest on colour alone.

## Density
`data-density` = `compact | comfortable | spacious` on `<html>` scales `--row-height`, `--card-preview-height`,
`--page-padding`.

## Components (`src/components/ui/`)
`Button`, `Tip`/`Tooltip` (+ `Shortcut`), `DropdownMenu*`, `Dialog*`, `ConfirmDialog`, `Input`, `Textarea`,
`SearchField`, `Switch`, `Select`, `Popover*`, `Slider`, `SegmentedControl`, `Badge`, `CopyButton`/`useCopy`,
`EmptyState`, `SectionLabel`, `Kbd`, `Separator`, `CodeBlock`.

## Preview canvas
Backgrounds: match app, light, dark, neutral, dotted grid (default), square grid, checkerboard — grids at 6–7 %
foreground. Forced light/dark uses the scoped `.light`/`.dark` token classes, so demos must use tokens.
