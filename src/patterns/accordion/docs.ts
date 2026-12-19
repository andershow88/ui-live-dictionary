import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { AccordionConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'An accordion is a vertically stacked set of headings, each of which reveals or hides one section of content. Only the headings are always visible; the user decides which panels to read.',
    howItWorks:
      'Every heading contains a button. The button carries aria-expanded (true when its panel is shown) and aria-controls (the id of the panel). Activating it toggles the state. In single mode, opening one section closes the others; in multiple mode each section toggles independently. The panel height is animated by transitioning a grid container from 0fr to 1fr, so the content never needs a measured pixel height.',
    trigger: 'Click, tap, Enter or Space on a section header.',
    whyUseful:
      'It keeps long, scannable content compact. People can see all section titles at once, and open only what they need, which suits FAQs, settings groups and filter panels.',
    userExperience:
      'Clicking a header smoothly expands its panel while the chevron turns; in single mode the previously open section folds closed at the same time.',
    commonlyUsed: ['FAQ pages', 'Settings and preferences groups', 'Filter panels in search and shop listings', 'Mobile navigation and footers'],
  },
  technical: {
    animationProperties: ['grid-template-rows: 0fr → 1fr', 'transform: rotate() on the chevron', 'visibility (delayed on close)'],
    implementationTechniques: [
      'Heading element containing a button with aria-expanded and aria-controls',
      'Panel with role="region" and aria-labelledby pointing at its button (APG recommends this for a small number of panels)',
      'A grid wrapper whose single row transitions between 0fr and 1fr, with an inner element using min-height: 0 and overflow: hidden',
      'visibility: hidden on closed panels, applied after the collapse finishes, so collapsed content leaves the tab order and the accessibility tree',
      'Optional keyboard support: Up/Down Arrow, Home and End move focus between headers',
    ],
    suggestedTiming: 'About 200–320 ms. Long panels read better at the upper end; short FAQ answers at the lower end.',
    suggestedEasing: 'An ease-out curve such as cubic-bezier(0.22, 1, 0.36, 1): fast start, gentle landing. Use the same easing for the chevron.',
    performance: [
      'Transitioning grid-template-rows triggers layout for the panel and the content below it. That is acceptable for a handful of sections, but avoid animating dozens at once.',
      'Do not animate height from JavaScript on every frame; let the browser interpolate the track size.',
      'Keep panel content inexpensive to lay out while it is animating (no large images without dimensions).',
    ],
    accessibility: [
      'Use real headings with a button inside, so screen reader users can navigate by heading and the button is natively focusable.',
      'Expose the state with aria-expanded and connect button and panel with aria-controls.',
      'Collapsed panels must not be reachable by keyboard or screen reader: use visibility: hidden (after the transition) or the hidden attribute.',
      'Give every header a visible focus indicator and keep click targets comfortably large.',
      'If one section must always stay open, set aria-disabled="true" on its button instead of removing it.',
    ],
    compatibility: [
      'Animating grid-template-rows between 0fr and 1fr relies on grid tracks being interpolatable; feature-detect it and fall back to an instant toggle if you need to support older browsers.',
      'interpolate-size: allow-keywords lets height transition to and from auto. Treat it as progressive enhancement: where it is unsupported, the panel simply changes height instantly.',
    ],
  },
  bestPractices: {
    whenToUse: ['Content is long but each section is optional reading', 'Section titles are descriptive enough to choose from', 'Screen space is limited, especially on mobile'],
    whenNotToUse: ['Users need to compare content across sections (show it side by side)', 'Almost everyone opens every section (show the content directly)', 'Content is essential to complete the task and must not be hidden'],
    recommendedBehavior: [
      'Use single mode when sections are alternatives; use multiple mode when people compare or return to several sections',
      'Make the whole header row clickable, not only the chevron',
      'Keep the open or closed state visible with more than the icon (for example a stronger background or weight)',
      'Preserve the open state when the user navigates back, when it matters',
    ],
    commonMistakes: [
      'Animating height with a hard-coded max-height that clips long content or delays closing',
      'Leaving collapsed content focusable, so Tab lands on invisible controls',
      'Making only the icon clickable',
      'Nesting accordions several levels deep',
    ],
    mobile: ['Use full-width headers at least 44 px tall and avoid interactive content that depends on hover.'],
    reducedMotion:
      'With reduced motion the panel changes size instantly and only its text fades for about 120 ms; the chevron flips without turning. The expanded state is still announced through aria-expanded.',
  },
  useCases: [
    { context: 'Support and pricing pages', example: 'Billing questions where each answer is a short paragraph.' },
    { context: 'Settings', example: 'Grouped preferences such as Notifications, Privacy and Integrations.' },
    { context: 'Filters', example: 'Facet groups in a product listing, several open at once.' },
  ],
  references: [
    { title: 'Accordion pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/accordion/', source: 'WAI-ARIA APG' },
    { title: '<details>: The Details disclosure element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details', source: 'MDN' },
    { title: 'interpolate-size', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/interpolate-size', source: 'MDN' },
    { title: 'Disclosure (Show/Hide) pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/', source: 'WAI-ARIA APG' },
  ],
}

function implementation(config: AccordionConfig) {
  const { selection, duration, easing, rotateChevron } = config
  const single = selection === 'single'
  return [
    {
      id: 'react-ts',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: `Headings with buttons, aria-expanded and aria-controls. Panels animate with grid-template-rows over ${duration} ms. ${single ? 'Opening a section closes the others.' : 'Sections toggle independently.'}`,
      code: `import { useId, useState } from 'react'

type Section = { id: string; title: string; content: string }

export function Accordion({ sections }: { sections: Section[] }) {
  const base = useId()
  const [open, setOpen] = useState<string[]>([])

  const toggle = (id: string) =>
    setOpen((current) =>
      current.includes(id)
        ? current.filter((x) => x !== id)
        : ${single ? '[id]' : '[...current, id]'},
    )

  return (
    <div className="accordion">
      {sections.map((section) => {
        const isOpen = open.includes(section.id)
        return (
          <div key={section.id}>
            <h3>
              <button
                id={\`\${base}-h-\${section.id}\`}
                aria-expanded={isOpen}
                aria-controls={\`\${base}-p-\${section.id}\`}
                onClick={() => toggle(section.id)}
              >
                {section.title}
                <span className="chevron" aria-hidden>▾</span>
              </button>
            </h3>
            <div
              id={\`\${base}-p-\${section.id}\`}
              role="region"
              aria-labelledby={\`\${base}-h-\${section.id}\`}
              className="panel"
              data-open={isOpen}
            >
              <div className="panel-inner">
                <p>{section.content}</p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}`,
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'Grid track interpolation from 0fr to 1fr. visibility is switched after the collapse so closed content leaves the accessibility tree.',
      code: `.panel {
  display: grid;
  grid-template-rows: 0fr;
  visibility: hidden;
  transition:
    grid-template-rows ${duration}ms ${easing},
    visibility 0s linear ${duration}ms; /* hide only after the collapse */
}
.panel[data-open='true'] {
  grid-template-rows: 1fr;
  visibility: visible;
  transition:
    grid-template-rows ${duration}ms ${easing},
    visibility 0s linear 0s;
}
.panel-inner {
  min-height: 0;
  overflow: hidden;
}

.chevron {
  transition: transform ${duration}ms ${easing};
}
${rotateChevron ? `button[aria-expanded='true'] .chevron { transform: rotate(180deg); }\n` : ''}
/* Progressive enhancement: height: auto transitions where interpolate-size is available. */
@supports (interpolate-size: allow-keywords) {
  :root { interpolate-size: allow-keywords; }
}

@media (prefers-reduced-motion: reduce) {
  .panel, .chevron { transition: none; }
}`,
    },
    {
      id: 'html',
      label: 'HTML (details)',
      language: 'html' as const,
      explanation: 'When a native element is enough, <details> gives a toggle with built-in keyboard support. The name attribute groups details elements so that opening one closes the others, which gives single mode without script.',
      code: `<details name="faq" open>
  <summary>Can I change my plan later?</summary>
  <p>Yes. Upgrades take effect immediately.</p>
</details>
<details name="faq">
  <summary>How does billing work for teams?</summary>
  <p>Each active member is billed monthly.</p>
</details>`,
      notes: ['Animating the content of <details> is more limited than with a custom control; test the behaviour in the browsers you support.'],
    },
  ]
}

function prompt(config: AccordionConfig) {
  return `Build an accessible accordion (a stack of expandable sections) in React and TypeScript.

Structure: each section has a heading element containing a button. The button has aria-expanded and aria-controls pointing at the panel; the panel has role="region" and aria-labelledby pointing back at the button. Generate every id with useId().

Behaviour: ${config.selection === 'single' ? 'single mode, so opening a section closes the others and an open section can be closed again' : 'multiple mode, so every section toggles independently'}. Support Enter and Space (native button), and Up Arrow, Down Arrow, Home and End to move focus between headers.

Animation: transition the panel's grid-template-rows between 0fr and 1fr over ${config.duration} ms with ${config.easing}; the inner element uses min-height: 0 and overflow: hidden. ${config.rotateChevron ? `Rotate the chevron 180° with the same duration and easing.` : 'Keep the chevron static.'} Set visibility: hidden on closed panels after the collapse has finished so they are not focusable or readable.

Accessibility: visible focus ring on every header, header height at least 44 px on touch, text contrast of at least 4.5:1. Under prefers-reduced-motion remove the height and rotation transitions and use at most a 120 ms opacity fade.

Style it as a calm card with hairline dividers between sections and design tokens for colour.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<AccordionConfig>)
