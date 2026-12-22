import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { SlidingIndicatorConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A sliding selection indicator is a single highlight element — a filled pill, an underline or the raised thumb of a segmented control — that moves and resizes to sit behind or beneath whichever tab is selected.',
    howItWorks:
      'The tab list contains real tabs plus one extra, absolutely positioned indicator. When the selection changes, the selected tab is measured (offsetLeft and offsetWidth relative to the tab list) and the indicator’s x position and width are animated toward those values, here with a spring. Because the target is measured rather than assumed, tabs with different label lengths work without special cases.',
    trigger: 'Selecting a tab by click, tap, or arrow keys (automatic activation).',
    whyUseful:
      'A highlight that travels is perceived as one object changing state, not one object disappearing and another appearing. This makes the new position easier to follow and gives a plain control a sense of physical response.',
    userExperience:
      'The indicator accelerates toward the chosen tab and settles, stretching or shrinking to match the label. Keyboard and pointer input produce the same motion.',
    commonlyUsed: ['Top-level section tabs', 'Segmented controls for view modes (List / Grid)', 'Filter bars and time-range switches (Day / Week / Month)', 'Settings sub-navigation'],
  },
  technical: {
    animationProperties: ['transform: translate3d() for position', 'width for resizing (single isolated element)', 'Colour transition on the tab labels'],
    implementationTechniques: [
      'One indicator element positioned from measured offsetLeft / offsetWidth of the selected tab',
      'Spring interpolation for both x and width so they settle together',
      'Re-measuring with a ResizeObserver when the tab list is resized or fonts load',
      'WAI-ARIA tabs pattern: role="tablist", role="tab", aria-selected and a roving tabindex with arrow-key navigation',
      'The indicator is aria-hidden and pointer-events: none; the selected state is also exposed by aria-selected and a colour change',
    ],
    suggestedTiming: 'A spring with stiffness 300–500 and damping 25–35 settles in roughly 250–400 ms. For a CSS transition, 200–300 ms is a reasonable range.',
    suggestedEasing: 'A spring, or an ease-out curve such as cubic-bezier(0.22, 1, 0.36, 1). Avoid linear motion.',
    performance: [
      'Animate transform for position. Width is the one layout-affecting property; it is applied to a single absolutely positioned element, so siblings are not reflowed.',
      'Read layout (offsetLeft, offsetWidth) once per selection change, not per frame.',
      'Stop the animation loop when the spring is at rest.',
    ],
    accessibility: [
      'Use the tabs pattern: role="tablist" with role="tab" children, aria-selected, aria-controls and a role="tabpanel" labelled by the tab.',
      'Roving tabindex: only the selected tab has tabindex="0"; Left/Right arrows (and Home/End) move focus and selection.',
      'Never convey selection through the indicator alone; the label colour and aria-selected must change as well.',
      'Provide a visible focus indicator on the tab that is distinct from the selection indicator.',
    ],
    compatibility: ['offsetLeft, offsetWidth and ResizeObserver are available in all current evergreen browsers.'],
  },
  bestPractices: {
    whenToUse: ['A small set (2–7) of mutually exclusive views or filters', 'Controls that change content in place', 'Switches where keeping the eye on the selection matters'],
    whenNotToUse: ['Navigation to separate pages with long loading times, where a link list with aria-current is more honest', 'Large or scrolling tab sets without a strategy for overflow', 'Contexts where reduced-motion preferences cannot be honoured'],
    recommendedBehavior: ['Keep the movement short (about 250–400 ms)', 'Resize with the label, not with a fixed width', 'Keep the label contrast sufficient in both selected and unselected state', 'Move the indicator immediately for keyboard input; do not wait for content'],
    commonMistakes: ['Hard-coding tab widths so the indicator misaligns after a font or translation change', 'Not re-measuring on resize', 'Animating left/width of every tab instead of one indicator', 'Removing the focus ring because the indicator "already shows" selection'],
    mobile: ['Make tabs comfortably tappable (Apple’s guidelines suggest a touch target of at least 44 × 44 pt). If tabs overflow, let the list scroll horizontally and scroll the selected tab into view.'],
    reducedMotion: 'With reduced motion, place the indicator on the selected tab without a glide (or use a short cross-fade); selection must still be clear from colour and aria-selected.',
  },
  useCases: [
    { context: 'Dashboards', example: 'Overview / Activity / Analytics / Settings section tabs.' },
    { context: 'Media and file apps', example: 'A List / Grid / Gallery segmented control.' },
    { context: 'Data views', example: 'A Day / Week / Month / Year range switch above a chart.' },
  ],
  interpretationNote:
    '“Tap pill glide” is an informal description. It is interpreted here as a pill-shaped selection indicator that glides between tabs or segmented-control options. No standard name exists; related terms are “animated tab indicator”, “sliding pill” and “magic line” (for the underline form). The pill, underline and segmented forms share one technique and are offered as styles.',
  references: [
    { title: 'Tabs Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/', source: 'WAI-ARIA APG' },
    { title: 'Developing a Keyboard Interface (roving tabindex)', url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/', source: 'WAI-ARIA APG' },
    { title: 'ResizeObserver', url: 'https://developer.mozilla.org/en-US/docs/Web/API/ResizeObserver', source: 'MDN' },
    { title: 'HTMLElement.offsetLeft', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/offsetLeft', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

function indicatorStyles(style: SlidingIndicatorConfig['style']) {
  if (style === 'underline') return { track: 'border-bottom: 1px solid var(--border);', indicator: 'bottom: -1px; height: 2px; border-radius: 2px; background: var(--accent);', label: 'color: var(--foreground)' }
  if (style === 'segmented') return { track: 'padding: 3px; border-radius: 10px; background: var(--muted);', indicator: 'top: 3px; bottom: 3px; border-radius: 8px; background: var(--card); box-shadow: 0 1px 2px rgb(0 0 0 / 0.12);', label: 'color: var(--foreground)' }
  return { track: 'padding: 4px; gap: 4px; border-radius: 999px; background: var(--muted);', indicator: 'top: 4px; bottom: 4px; border-radius: 999px; background: var(--foreground);', label: 'color: var(--background)' }
}

function implementation(config: SlidingIndicatorConfig): ImplementationExample[] {
  const { style, stiffness, damping, equalWidths } = config
  const s = indicatorStyles(style)
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'Tabs plus one indicator. The indicator is measured from the selected tab and driven by a small spring integrator, so position and width settle together and can be retargeted mid-flight.',
      code: `import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const STIFFNESS = ${stiffness}
const DAMPING = ${damping}

const tabs = ['Overview', 'Activity', 'Analytics', 'Notifications', 'Settings']

export function SlidingTabs() {
  const [selected, setSelected] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  const anim = useRef({ x: 0, w: 0, vx: 0, vw: 0, tx: 0, tw: 0, frame: 0, last: 0, placed: false })

  function paint() {
    const a = anim.current
    const el = indicatorRef.current
    if (!el) return
    el.style.width = a.w + 'px'
    el.style.transform = \`translate3d(\${a.x}px, 0, 0)\`
  }

  function tick(now: number) {
    const a = anim.current
    const dt = Math.min(0.064, a.last ? (now - a.last) / 1000 : 1 / 60)
    a.last = now
    a.vx += (-STIFFNESS * (a.x - a.tx) - DAMPING * a.vx) * dt
    a.vw += (-STIFFNESS * (a.w - a.tw) - DAMPING * a.vw) * dt
    a.x += a.vx * dt
    a.w += a.vw * dt
    paint()
    const settled = Math.abs(a.x - a.tx) + Math.abs(a.w - a.tw) + Math.abs(a.vx) + Math.abs(a.vw) < 0.1
    if (settled) { a.x = a.tx; a.w = a.tw; paint(); a.frame = 0; a.last = 0 } else a.frame = requestAnimationFrame(tick)
  }

  // Measure the selected tab and animate (or place without animation on first render / resize).
  function moveTo(index: number, animate: boolean) {
    const tab = tabRefs.current[index]!
    const a = anim.current
    a.tx = tab.offsetLeft
    a.tw = tab.offsetWidth
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!animate || reduce) { a.x = a.tx; a.w = a.tw; a.vx = a.vw = 0; paint(); return }
    if (!a.frame) a.frame = requestAnimationFrame(tick)
  }

  // A frame that is still pending when the component goes away must not run.
  useEffect(() => () => { cancelAnimationFrame(anim.current.frame); anim.current.frame = 0; anim.current.last = 0 }, [])

  useLayoutEffect(() => {
    moveTo(selected, anim.current.placed)
    anim.current.placed = true
  }, [selected])

  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => moveTo(selected, false))
    observer.observe(listRef.current!)
    return () => observer.disconnect()
  }, [selected])

  function onKeyDown(event: React.KeyboardEvent) {
    const last = tabs.length - 1
    const next =
      event.key === 'ArrowRight' ? (selected === last ? 0 : selected + 1)
      : event.key === 'ArrowLeft' ? (selected === 0 ? last : selected - 1)
      : event.key === 'Home' ? 0
      : event.key === 'End' ? last
      : null
    if (next === null) return
    event.preventDefault()
    setSelected(next)
    tabRefs.current[next]?.focus()
  }

  return (
    <div ref={listRef} role="tablist" aria-label="Workspace sections" className="tabs tabs--${style}" onKeyDown={onKeyDown}>
      <span ref={indicatorRef} className="tabs__indicator" aria-hidden />
      {tabs.map((label, index) => (
        <button
          key={label}
          ref={(el) => { tabRefs.current[index] = el }}
          role="tab"
          id={\`tab-\${index}\`}
          aria-selected={index === selected}
          aria-controls={\`panel-\${index}\`}
          tabIndex={index === selected ? 0 : -1}
          className="tabs__tab"
          onClick={() => setSelected(index)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}`,
      notes: ['Add role="tabpanel" with aria-labelledby for each panel.', 'With Motion for React, the indicator can be rendered inside the selected tab with a shared layoutId instead of being measured by hand.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Styles for the markup above. The indicator sits behind the labels; only transform and width are written by script.',
      code: `.tabs {
  position: relative;
  display: inline-flex;
  align-items: center;
  ${s.track}
}
.tabs__indicator {
  position: absolute;
  left: 0;
  pointer-events: none;
  will-change: transform;
  ${s.indicator}
}
.tabs__tab {
  position: relative;
  z-index: 1;
  height: 36px;
  padding: 0 16px;${equalWidths ? '\n  min-width: 112px;          /* equal widths */' : ''}
  border: 0;
  background: none;
  font: 500 13.5px/1 system-ui, sans-serif;
  color: var(--muted-foreground);
  transition: color 200ms;
}
.tabs__tab[aria-selected='true'] { ${s.label}; }
.tabs__tab:focus-visible { outline: 2px solid var(--focus); outline-offset: 1px; }`,
    },
  ]
}

function prompt(config: SlidingIndicatorConfig) {
  const form = { pill: 'a filled pill-shaped indicator behind the selected label', underline: 'a 2 px underline bar below the tab list', segmented: 'a raised, rounded thumb inside a muted segmented-control track' }[config.style]
  return `Implement an accessible tab list with a sliding selection indicator.

Visual: ${form}. A single indicator element is shared by all tabs; it is absolutely positioned inside the tab list, pointer-events: none and aria-hidden. Tabs ${config.equalWidths ? 'have equal widths' : 'are sized to their labels, so widths differ'}.

Behaviour: when a tab is selected (click, tap, or arrow keys), measure the selected tab (offsetLeft and offsetWidth relative to the tab list) and animate the indicator's x position and width toward those values with a spring (stiffness ${config.stiffness}, damping ${config.damping}, mass 1). Position uses transform: translate3d(); width is set on the indicator only. Retarget smoothly if the selection changes mid-animation. Place the indicator without animation on first render and re-measure with a ResizeObserver when the list is resized or fonts load. Animate the selected label's colour in about 200 ms.

Accessibility: use role="tablist", role="tab" with aria-selected, aria-controls and a role="tabpanel" labelled by its tab. Use a roving tabindex (selected tab tabindex="0", others -1); Left/Right arrows move focus and selection with wrapping, Home/End jump to the first/last tab. Selection must not rely on the indicator alone: also change the label colour. Keep a visible focus ring on tabs. With prefers-reduced-motion, place the indicator without a glide.

Performance: one animated element; read layout once per selection change; stop the animation loop when the spring is at rest.

Result: the indicator feels like one physical object that glides and resizes to the chosen tab, in line with the application's existing design tokens.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<SlidingIndicatorConfig>)
