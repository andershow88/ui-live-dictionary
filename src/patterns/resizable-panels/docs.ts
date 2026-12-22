import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { ResizablePanelsConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Resizable panels split a workspace into regions whose sizes the user controls by moving the separators between them. The pattern is also called a split pane, and its separator a window splitter. It is the layout behind code editors, file managers, email clients and design tools.',
    howItWorks:
      'Each separator is a focusable element with role="separator". Dragging it (with pointer capture, so the drag continues outside the thin handle) converts the pointer movement into a new size for the pane it controls. The size is limited by minimum and maximum values, and the neighbouring flexible pane keeps a minimum width. Dragging below a threshold collapses the pane completely; Enter collapses and restores it from the keyboard, and a double-click resets it to its default size.',
    trigger: 'Dragging a separator, arrow keys on a focused separator, Enter to collapse or restore, double-click to reset.',
    whyUseful:
      'People work on different tasks with different content. Letting them decide how much space the file list, the editor or the preview gets removes the need for the designer to guess a single best split.',
    userExperience: 'The separator highlights as soon as it is held, the panes follow the pointer one to one, and a pane that is dragged too small closes instead of becoming unusable.',
    commonlyUsed: ['Code editors and IDEs', 'Email and messaging clients', 'File managers and design tools', 'Admin consoles with a list, a detail view and an inspector'],
  },
  technical: {
    animationProperties: ['width of the controlled pane (animated only for collapse, restore and reset, never while dragging)', 'Separator thickness and colour while it is active'],
    implementationTechniques: [
      'role="separator" with aria-orientation="vertical", aria-controls pointing at the controlled pane, aria-valuenow, aria-valuemin and aria-valuemax',
      'Pointer events with pointer capture so the drag continues when the pointer leaves the separator',
      'Pane sizes stored as numbers and clamped to minimum and maximum sizes; the flexible pane uses flex: 1 and a minimum width',
      'Snap-to-collapse: a raw size below a threshold becomes 0, a size between the threshold and the minimum clamps to the minimum',
      'Keyboard handling per APG: arrow keys move the separator, Enter toggles collapse and restore, Home and End jump to the limits',
      'A ResizeObserver on the container to re-apply the limits when the container itself changes size',
    ],
    suggestedTiming: 'Dragging: no animation, the pane must follow the pointer. Collapse, restore and reset: about 150–250 ms.',
    suggestedEasing: 'cubic-bezier(0.22, 1, 0.36, 1) for collapse and restore; none while dragging.',
    performance: [
      'Resizing triggers layout of the panes. Keep pane content cheap, avoid expensive re-renders while dragging and consider contain: layout on panes.',
      'Update state in the pointermove handler only when the size actually changes, and keep the pane components memoised.',
      'For heavy content (maps, canvases) resize the content on release or through a ResizeObserver with throttling.',
    ],
    accessibility: [
      'Follow the APG window splitter pattern: focusable separator, role="separator", a value and limits, an accessible name, and arrow-key support.',
      'Dragging is not the only way: WCAG 2.2 (2.5.7 Dragging Movements) asks for an alternative that needs only a single pointer, such as buttons that collapse, restore or step the pane. The keyboard support covers keyboard users; this demonstration offers a click on a collapsed separator (restores) and a double click (resets), but no button to collapse with a pointer, so add one.',
      'Make the hit area large enough: a thin visual line with a wider interactive area, at least 24 CSS pixels where space allows, and keep other targets out of it.',
      'Expose the state in text as well: aria-valuetext such as “Explorer 220 pixels wide” or “Explorer collapsed”.',
      'Do not rely on the :hover pseudo-class or the cursor alone to show that something is resizable; also change the separator’s appearance when it has focus or is held.',
    ],
    compatibility: [
      'Pointer events and pointer capture are broadly supported. The cursor styles col-resize and row-resize are standard CSS cursor values.',
    ],
  },
  bestPractices: {
    whenToUse: ['Users work with several regions of different importance', 'Content needs different widths for different tasks', 'Desktop-class applications with a lot of screen space'],
    whenNotToUse: ['Simple pages where a fixed layout is fine', 'Small screens where panes should stack or become separate views instead (see list–detail)'],
    recommendedBehavior: [
      'Set minimum sizes at which the content is still usable, and a maximum so that the flexible pane is never squeezed away',
      'Collapse a pane completely instead of leaving a useless sliver',
      'Remember sizes between sessions and give users a way to reset them',
      'Keep the separator visible when a pane is collapsed so it can be restored',
    ],
    commonMistakes: [
      'A separator that is only a few pixels wide and is hard to grab or to see',
      'Missing keyboard support so the layout cannot be changed without a pointer',
      'Losing the drag when the pointer leaves the handle because pointer capture is not used',
      'Animating the width while the user is dragging, which makes the pane lag behind the pointer',
    ],
    mobile: ['On touch devices make the handle larger and set touch-action: none on it; on narrow screens prefer stacked views over side-by-side panes.'],
    reducedMotion:
      'With reduced motion, collapse, restore and reset happen instantly. Dragging stays one to one with the pointer because it is direct manipulation.',
  },
  useCases: [
    { context: 'Code editors', example: 'File explorer, editor and live preview with draggable separators.' },
    { context: 'Email and chat', example: 'Folder list, message list and reading pane whose widths people adjust.' },
    { context: 'Data tools', example: 'A query editor above a results table with a horizontal splitter.' },
  ],
  interpretationNote:
    'The same pattern is called split pane, resizable panels, splitter or window splitter. The ARIA specification uses the term “window splitter” for the separator control.',
  references: [
    { title: 'Window Splitter pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/', source: 'WAI-ARIA APG' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'Element.setPointerCapture()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture', source: 'MDN' },
    { title: 'ResizeObserver', url: 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver', source: 'MDN' },
    { title: 'cursor', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/cursor', source: 'MDN' },
    { title: 'Understanding SC 2.5.7: Dragging Movements', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html', source: 'W3C' },
  ],
}

function implementation(config: ResizablePanelsConfig) {
  const { collapseBelow, keyStep, duration } = config
  return [
    {
      id: 'react-ts',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: `A vertical window splitter for the left pane: pointer capture, limits, snap-to-collapse below ${collapseBelow} px, arrow keys in ${keyStep} px steps, Enter to collapse and restore, double-click to reset.`,
      code: `import { useId, useRef, useState } from 'react'

const MIN = 140, MAX = 320, DEFAULT = 220
const COLLAPSE_BELOW = ${collapseBelow}
const KEY_STEP = ${keyStep}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const resolve = (raw: number) => (COLLAPSE_BELOW > 0 && raw < COLLAPSE_BELOW ? 0 : clamp(raw, MIN, MAX))

export function SplitLayout({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  const paneId = useId()
  const [size, setSize] = useState(DEFAULT)
  const last = useRef(DEFAULT)
  const drag = useRef<{ x: number; size: number } | null>(null)
  const [active, setActive] = useState(false)

  const set = (next: number) => {
    if (next > 0) last.current = next
    setSize(next)
  }
  const toggle = () => set(size > 0 ? 0 : last.current)

  return (
    <div style={{ display: 'flex', height: '100%' }}>
      <aside id={paneId} inert={size === 0} style={{ width: size, overflow: 'hidden', transition: active ? 'none' : 'width ${duration}ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
        {left}
      </aside>

      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
        aria-controls={paneId}
        aria-valuenow={Math.round(size)}
        aria-valuemin={0}
        aria-valuemax={MAX}
        aria-valuetext={size ? \`Sidebar \${Math.round(size)} pixels wide\` : 'Sidebar collapsed'}
        tabIndex={0}
        style={{ width: 10, cursor: 'col-resize', touchAction: 'none' }}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX, size }
          setActive(true)
        }}
        onPointerMove={(e) => {
          if (drag.current) set(resolve(drag.current.size + e.clientX - drag.current.x))
        }}
        onPointerUp={() => {
          drag.current = null
          setActive(false)
        }}
        onPointerCancel={() => {
          drag.current = null
          setActive(false)
        }}
        onDoubleClick={() => set(DEFAULT)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') set(size === 0 ? last.current : resolve(size + KEY_STEP))
          else if (e.key === 'ArrowLeft') { if (size > 0) set(Math.max(MIN, resolve(size - KEY_STEP))) }
          else if (e.key === 'Enter') toggle()
          else return
          e.preventDefault()
        }}
      />

      <main style={{ flex: 1, minWidth: 200 }}>{right}</main>
    </div>
  )
}`,
      notes: ['Use a ResizeObserver on the container to re-apply the limits when its size changes, and add a second separator in the same way for a right pane.'],
    },
    {
      id: 'css-grid',
      label: 'CSS (grid with custom property)',
      language: 'css' as const,
      explanation: 'A lighter way to drive the layout: script only updates the --sidebar custom property, CSS does the rest.',
      code: `.split {
  display: grid;
  grid-template-columns: var(--sidebar, 220px) 10px minmax(200px, 1fr);
  height: 100%;
}
.split[data-animate='true'] { transition: grid-template-columns ${duration}ms cubic-bezier(0.22, 1, 0.36, 1); }
.split__separator { cursor: col-resize; touch-action: none; }
.split__separator:focus-visible { outline: 2px solid var(--focus); }

@media (prefers-reduced-motion: reduce) {
  .split[data-animate='true'] { transition: none; }
}`,
      notes: ['Transitioning grid-template-columns is supported in current browsers; during a drag set data-animate to false so the pane follows the pointer.'],
    },
  ]
}

function prompt(config: ResizablePanelsConfig) {
  return `Build an IDE-like layout with resizable panels (a "window splitter" or "split pane") in React and TypeScript: a file explorer on the left, an editor in the middle and a preview on the right.

Separators: two vertical separators between the panes, each a focusable element with role="separator", aria-orientation="vertical", an accessible name, aria-controls pointing at the pane it resizes, and aria-valuenow, aria-valuemin, aria-valuemax and aria-valuetext (for example "Explorer 220 pixels wide" or "Explorer collapsed"). The visual line is thin but the interactive area is 10 px wide.

Pointer: drag with Pointer Events and pointer capture. The pane follows the pointer one to one with no easing. Limits: explorer 140–320 px, preview 180–420 px, the editor keeps at least 200 px. Dragging a pane below ${config.collapseBelow} px snaps it to collapsed (0 px); between ${config.collapseBelow} px and its minimum it stays at the minimum. While a separator is held it gets an accent colour and thicker line${config.showSizes ? ', and a small badge shows the current size' : ''}. Do not rely on :hover for this; track the state in the component. A collapsed pane keeps its separator visible with a small chevron; clicking it restores the pane.

Keyboard: arrow keys move the focused separator in steps of ${config.keyStep} px, Home and End jump to the limits, Enter collapses or restores the pane (remember the previous size), and double-click resets to the default. Keyboard steps never collapse the pane by accident.

Motion: collapse, restore and reset animate the width in ${config.duration} ms with cubic-bezier(0.22, 1, 0.36, 1); dragging is never animated. With prefers-reduced-motion these changes are instant.

Style with calm, macOS-like panels, hairline borders and design tokens.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ResizablePanelsConfig>)
