import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { SplitButtonConfig } from './index'

const LABELS: Record<string, string> = { merge: 'Merge pull request', squash: 'Squash and merge', rebase: 'Rebase and merge' }

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A split button joins two controls into one visual unit: a primary button that runs the most likely action immediately, and an adjacent arrow button that opens a menu of related alternatives. Material Design 3 describes the component under the name split button; the menu part follows the WAI-ARIA menu button pattern.',
    howItWorks:
      'The main part is an ordinary button with a visible label. The arrow part is a second, separate button with aria-haspopup="menu", aria-expanded and its own accessible name (here “More merge options”). Activating it opens a menu with the alternatives. Choosing an alternative runs it and, in this demo, makes it the remembered default, so the next click on the main part repeats it.',
    trigger: 'Click the main part to run the default action; click the arrow, or press Enter, Space or ArrowDown/ArrowUp on it, to open the alternatives.',
    whyUseful:
      'The common action stays one click away while rarely needed variants remain discoverable. A menu-only button forces two clicks for every use, and two unrelated buttons do not communicate that the second one belongs to the first.',
    userExperience:
      'People merge with the default most of the time and never open the menu. When they need another strategy they open the arrow, pick it once, and the button adapts to their choice.',
    commonlyUsed: ['Merge, Save and Publish actions with variants', 'Send with “Send later” or “Schedule”', 'Download as / Export as', 'Create with a template choice'],
  },
  technical: {
    animationProperties: ['opacity', 'transform (4 px translate on the menu)', 'transform: rotate (chevron)'],
    implementationTechniques: [
      'Two sibling <button> elements inside one rounded wrapper; the divider is a 1 px element, not a border on a control',
      'Menu button pattern on the arrow: aria-haspopup="menu", aria-expanded, aria-controls',
      'Roving focus inside role="menu" with role="menuitem" children; ArrowUp/ArrowDown wrap, Home/End, typeahead',
      'Escape closes and returns focus to the arrow; Tab closes; outside pointer-down closes (scoped to the demo root)',
      'Remembered default stored in state (persist it in localStorage or user settings in a real product)',
      'A polite live region announces what ran and which action is now the default',
    ],
    suggestedTiming: 'Menu fade 120–160 ms; chevron rotation the same duration.',
    suggestedEasing: 'ease-out for opening; no overshoot on small menus.',
    performance: ['One small popup with opacity/transform transitions; no layout reads except one measurement when opening to decide whether to flip upward.'],
    accessibility: [
      'Two real buttons, each with a visible focus indicator and a target of at least 24 × 24 CSS px; here both parts are 40 px high and the arrow is 40 px wide.',
      'The arrow has no visible text, so it needs an accessible name that says what it opens (“More merge options”). The main button keeps its visible label as its name.',
      'Follow the WAI-ARIA Authoring Practices menu button keyboard model and test with a screen reader; the demo does not guarantee conformance.',
      'When the default changes, the label change is announced through a live region, and it is never the only signal: the menu marks the default with text.',
    ],
    compatibility: ['The demo menu is positioned inside its container. In a product, the Popover API and CSS anchor positioning can place it in the top layer; feature-detect them and fall back to absolute positioning.'],
  },
  bestPractices: {
    whenToUse: [
      'One action is clearly the most common and a few variants of the same action exist',
      'The alternatives are the same kind of action, not unrelated commands',
      'Remembering the last choice matches how people work',
    ],
    whenNotToUse: [
      'There is no dominant action: use a plain menu button',
      'The alternatives are unrelated to the main action: use separate buttons',
      'There are many alternatives or they need explanation: use a dialog or settings page',
    ],
    recommendedBehavior: [
      'Make the two parts look joined, but keep them separate hit targets',
      'Name the arrow for what it opens, not for its glyph',
      'Show the remembered default in the label so the result of a click is predictable',
      'Return focus to the arrow after Escape',
    ],
    commonMistakes: [
      'One button where the arrow and the label do the same thing, so the common action needs two clicks',
      'An arrow button without an accessible name',
      'Changing the default silently, so a later click does something unexpected',
      'A tiny arrow target next to a large main button',
    ],
    mobile: ['Keep the arrow at least as wide as the minimum target size, and consider a bottom sheet for the alternatives on small screens.'],
    reducedMotion: 'Under reduced motion the menu only fades in over 120 ms and the chevron does not rotate; open state remains exposed through aria-expanded and the visible menu.',
  },
  useCases: [
    { context: 'Code review', example: 'Merge pull request with squash or rebase as alternatives.' },
    { context: 'Email', example: 'Send, with scheduled sending in the menu.' },
    { context: 'Exports', example: 'Download as PDF, with CSV and Excel in the menu.' },
  ],
  references: [
    { title: 'Split button — Material Design 3', url: 'https://m3.material.io/components/split-button/overview', source: 'Material Design' },
    { title: 'Menu Button Pattern — WAI-ARIA APG', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/', source: 'WAI-ARIA APG' },
    { title: 'Keyboard interface practices — WAI-ARIA APG', url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/', source: 'WAI-ARIA APG' },
    { title: 'Popover API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API', source: 'MDN' },
  ],
}

export function implementation(config: SplitButtonConfig): ImplementationExample[] {
  const label = LABELS[config.defaultAction] ?? LABELS.merge
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A split button with an independent arrow button, menu button semantics and a remembered default.',
      code: `import { useId, useRef, useState } from 'react'

type Option = { id: string; label: string }
const OPTIONS: Option[] = [
  { id: 'merge', label: 'Merge pull request' },
  { id: 'squash', label: 'Squash and merge' },
  { id: 'rebase', label: 'Rebase and merge' },
]

export function SplitButton({ onRun }: { onRun: (id: string) => void }) {
  const menuId = useId()
  const arrow = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('${config.defaultAction}') // "${label}"
  const remember = ${config.rememberChoice}
  const label = OPTIONS.find((o) => o.id === current)!.label

  const choose = (id: string) => {
    onRun(id)
    if (remember) setCurrent(id)
    setOpen(false)
    arrow.current?.focus()
  }

  return (
    <div className="split">
      <button type="button" onClick={() => onRun(current)}>{label}</button>
      <button
        ref={arrow}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="More merge options"
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true) }
          if (e.key === 'Escape') setOpen(false)
        }}
      >▾</button>
      {open && (
        <div id={menuId} role="menu" aria-label="More merge options">
          {OPTIONS.map((o) => (
            <div key={o.id} role="menuitem" tabIndex={-1} onClick={() => choose(o.id)}>{o.label}</div>
          ))}
        </div>
      )}
    </div>
  )
}
// Add roving focus (ArrowUp/ArrowDown/Home/End), focus on open and outside-click dismissal for the full APG model.`,
      notes: ['Persist the remembered default per user if it should survive a reload.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Joined appearance with separate hit targets.',
      code: `.split { position: relative; display: inline-flex; border-radius: 8px; }
.split > button { height: 40px; background: var(--accent); color: var(--accent-foreground); border: 0; }
.split > button:first-child { padding-inline: 16px; border-radius: 8px 0 0 8px; }
.split > button:last-child { inline-size: 40px; border-radius: 0 8px 8px 0; border-inline-start: 1px solid color-mix(in oklch, white 35%, transparent); }
.split > button:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
[role="menu"] { position: absolute; inset-inline-end: 0; inset-block-start: calc(100% + 6px); transition: opacity ${config.duration}ms ease-out; }
@media (prefers-reduced-motion: reduce) { [role="menu"] { transition-duration: 120ms; } }`,
    },
  ]
}

export function prompt(config: SplitButtonConfig): string {
  return `Build a split button in React and TypeScript for a pull request merge box.

Structure: two separate <button> elements visually joined (shared rounded corners, 1 px divider, both at least 24 px and here 40 px high). The main part has the visible label "${LABELS[config.defaultAction] ?? LABELS.merge}" and runs the default action in one click. The arrow part has aria-haspopup="menu", aria-expanded, aria-controls and the accessible name "More merge options".

Menu: role="menu" with menuitems "Merge pull request", "Squash and merge", "Rebase and merge", each with a one-line description. Follow the WAI-ARIA menu button keyboard model: Enter/Space/ArrowDown on the arrow opens and focuses the first item, ArrowUp focuses the last, arrows wrap, Home/End, typeahead, Escape closes and returns focus to the arrow, Tab closes, outside click closes. Choosing an item runs it${config.rememberChoice ? ' and makes it the remembered default: the main button label changes to it, and the menu marks it as "Default"' : ' without changing the main button (the default is fixed)'}.

Motion: the menu fades and moves 4 px over ${config.duration} ms with ease-out; with prefers-reduced-motion use a 120 ms fade only and no chevron rotation. Announce what ran (and the new default) in a polite live region. Use design tokens, visible focus indicators, no fixed positioning in the demo, and flip the menu upward when there is no space below.`
}

void ({ documentation, implementation, prompt } satisfies DocsModule<SplitButtonConfig>)
