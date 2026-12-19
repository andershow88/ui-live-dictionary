import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { CollapsibleSidebarConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A collapsible sidebar is a navigation panel that can shrink from a full-width drawer with labels to a narrow rail of icons, instead of disappearing. The rail keeps every destination one click away and gives the content area more room.',
    howItWorks:
      'A toggle button with aria-expanded switches between an expanded and a collapsed state. The sidebar width animates, labels fade out, and the icons stay at the same horizontal position so nothing jumps. In the rail, each icon shows a tooltip with its name on hover and on keyboard focus. Nav groups expand in place and expand the sidebar first when used from the rail. A shortcut such as Cmd/Ctrl+B toggles it from the keyboard.',
    trigger: 'The toggle button, the Cmd/Ctrl+B shortcut, or choosing a group while the sidebar is a rail.',
    whyUseful:
      'Users who know the product can reclaim horizontal space without losing orientation: the icons remain as anchors, the active page is still marked, and the full labels are one click away.',
    userExperience:
      'The sidebar glides to a slim rail while labels fade. Hovering or focusing an icon names it, and the active indicator stays aligned with its icon in both states.',
    commonlyUsed: ['SaaS dashboards and admin consoles', 'Email and messaging apps', 'Developer tools and documentation sites', 'Design and project-management apps'],
  },
  technical: {
    animationProperties: ['width (the sidebar)', 'opacity (labels, badges)', 'grid-template-rows (nav groups)'],
    implementationTechniques: [
      'A single element whose width switches between two values with a CSS transition',
      'Icons positioned with fixed padding so they do not move when the width changes',
      'Labels kept in the DOM (opacity and clipping) so the accessible names stay the same in the rail',
      'aria-expanded and aria-controls on the toggle; aria-current="page" on the active link',
      'State-driven tooltips on hover and keyboard focus, positioned from the item’s measured geometry',
      'A keyboard shortcut handled on the application container',
    ],
    suggestedTiming: '200–280 ms for the width change; labels fade slightly faster than the width when collapsing and slightly delayed when expanding so they never wrap.',
    suggestedEasing: 'Ease-out such as cubic-bezier(0.22, 1, 0.36, 1) for the width; linear or ease-out for the label opacity.',
    performance: [
      'Animating width triggers layout of the sidebar and the content area. For a single panel with a small DOM this is fine; for heavy content, animate a transform on an overlay or use a fixed content width.',
      'Prevent labels from wrapping during the transition with white-space: nowrap and overflow: hidden.',
      'Avoid reading layout on every frame; measure the tooltip anchor once when it appears.',
    ],
    accessibility: [
      'The toggle is a button with aria-expanded and aria-controls pointing at the sidebar; its name changes only when the icon-only state needs a clearer label, and it must still contain any visible text.',
      'Keep link text in the DOM in the rail so assistive technology still announces each destination; do not replace it with an icon-only label that differs.',
      'Mark the current page with aria-current="page" and do not rely on colour alone (the demonstration also uses a bar).',
      'Show tooltips on keyboard focus as well as hover, and dismiss them with Escape in a real product (WCAG content on hover or focus).',
      'Hidden group items are inert so they cannot take focus.',
    ],
    compatibility: [
      'The inert attribute is used here to remove collapsed group items from the tab order; feature-detect it or use aria-hidden with tabindex="-1" where it is not available.',
    ],
  },
  bestPractices: {
    whenToUse: ['Apps with five or more top-level destinations', 'Wide layouts where content benefits from the extra space', 'Products used daily, where icons are quickly learned'],
    whenNotToUse: ['Few destinations that fit in a top bar', 'Mobile layouts (use a bottom tab bar or a drawer)', 'Icons that are ambiguous without labels'],
    recommendedBehavior: [
      'Use recognisable icons and always provide the label as a tooltip in the rail.',
      'Keep icons in place during the transition and remember the user’s choice (for example in local storage).',
      'Make the toggle easy to find and offer a keyboard shortcut.',
      'Expand the sidebar when a group is used from the rail rather than opening a floating submenu on top of the content.',
    ],
    commonMistakes: [
      'Icons that jump sideways while the width animates',
      'Labels that wrap or are clipped mid-word during the transition',
      'Tooltips only on hover',
      'A collapsed state where the active page is no longer visible',
    ],
    mobile: [
      'On small screens, replace the rail with a bottom tab bar or an overlay drawer; a permanent rail rarely leaves enough width for content.',
    ],
    reducedMotion:
      'With reduced motion the sidebar switches width and label visibility instantly. The state change is shown by the layout itself, so nothing depends on the animation.',
  },
  useCases: [
    { context: 'Project tools', example: 'Overview, Inbox, Projects (a group), Reports and Settings, collapsing to icons while editing.' },
    { context: 'Admin consoles', example: 'A long list of sections that must stay reachable on laptop screens.' },
    { context: 'Documentation', example: 'A section tree that collapses to icons for focused reading.' },
  ],
  interpretationNote:
    'The component is known as a navigation rail (Material Design) when collapsed and a navigation drawer when expanded. The demonstration combines both in one component. The Baseline shows a hamburger that hides the navigation completely.',
  references: [
    { title: 'Navigation rail (Material Design 3)', url: 'https://m3.material.io/components/navigation-rail/overview', source: 'Material Design' },
    { title: 'Navigation drawer (Material Design 3)', url: 'https://m3.material.io/components/navigation-drawer/overview', source: 'Material Design' },
    { title: 'aria-current', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current', source: 'MDN' },
    { title: 'Content on Hover or Focus', url: 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html', source: 'WCAG 2.2' },
  ],
}

function implementation(config: CollapsibleSidebarConfig): ImplementationExample[] {
  const { duration, railWidth } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A sidebar whose width animates between expanded and a rail, with labels kept in the DOM, a toggle with aria-expanded and a Cmd/Ctrl+B shortcut.',
      code: `import { useId, useState } from 'react'
import type { ReactNode } from 'react'

type Item = { id: string; label: string; icon: ReactNode; href: string }

const EXPANDED = 224
const RAIL = ${railWidth}
const DURATION = ${duration}

export function AppShell({ items, current, children }: { items: Item[]; current: string; children: ReactNode }) {
  const id = useId()
  const [collapsed, setCollapsed] = useState(false)
  const [tip, setTip] = useState<string | null>(null)

  return (
    <div
      style={{ display: 'flex', height: '100%' }}
      onKeyDown={(event) => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'b') {
          event.preventDefault()
          setCollapsed((value) => !value)
        }
      }}
    >
      <div
        id={\`\${id}-sidebar\`}
        style={{
          width: collapsed ? RAIL : EXPANDED,
          overflow: 'hidden',
          transition: \`width \${DURATION}ms cubic-bezier(0.22, 1, 0.36, 1)\`,
        }}
      >
        <nav aria-label="Main">
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={item.id === current ? 'page' : undefined}
                  onPointerEnter={() => setTip(item.id)}
                  onPointerLeave={() => setTip(null)}
                  onFocus={(event) => event.currentTarget.matches(':focus-visible') && setTip(item.id)}
                  onBlur={() => setTip(null)}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 12, height: 40 }}
                >
                  {item.icon}
                  {/* The label stays in the DOM so the accessible name is unchanged in the rail. */}
                  <span style={{ opacity: collapsed ? 0 : 1, transition: 'opacity 150ms', whiteSpace: 'nowrap' }}>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          aria-expanded={!collapsed}
          aria-controls={\`\${id}-sidebar\`}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? 'Expand' : 'Collapse'}
        </button>
      </div>
      {tip && collapsed ? <div role="tooltip">{items.find((item) => item.id === tip)?.label}</div> : null}
      <main style={{ flex: 1, minWidth: 0 }}>{children}</main>
    </div>
  )
}`,
      dependencies: ['react'],
      notes: [
        'Position the tooltip next to the focused or hovered item (measure it once) and hide it with Escape in a real product.',
        'The demonstration keeps icons at a fixed padding so they do not move; use the same value in both widths.',
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'The width transition, label fade and reduced-motion override.',
      code: `.sidebar {
  width: 224px;
  overflow: hidden;
  transition: width ${duration}ms cubic-bezier(0.22, 1, 0.36, 1);
}
.sidebar[data-state='rail'] { width: ${railWidth}px; }

.sidebar .label {
  white-space: nowrap;
  transition: opacity ${Math.round(duration * 0.7)}ms linear ${Math.round(duration * 0.3)}ms;
}
.sidebar[data-state='rail'] .label {
  opacity: 0;
  transition-delay: 0ms;
}

.sidebar a { display: flex; align-items: center; gap: 12px; padding-left: 12px; height: 40px; }
.sidebar a[aria-current='page'] { background: var(--chip-on); box-shadow: inset 3px 0 0 var(--accent-blue); }

@media (prefers-reduced-motion: reduce) {
  .sidebar, .sidebar .label { transition: none; }
}`,
    },
  ]
}

function prompt(config: CollapsibleSidebarConfig) {
  return `Build a collapsible sidebar that shrinks to an icon rail, inside an application frame.

Layout: a sidebar with a logo row, a main nav (Overview, Inbox with an unread badge, an expandable "Projects" group with three projects, Reports), and a bottom area with Settings and a "Collapse" toggle. The content area shows the page title and a few metrics. Expanded width 224 px, rail width ${config.railWidth} px.

Collapsing: animate the sidebar width over ${config.duration} ms with cubic-bezier(0.22, 1, 0.36, 1). Labels fade out (a little faster than the width) and fade in slightly delayed when expanding so they never wrap. Icons keep the same horizontal position in both states (fixed left padding). The active item keeps its background and a 3 px accent bar, so the indicator stays aligned. The unread badge becomes a small dot on the icon in the rail.

Accessibility: a nav landmark with aria-label="Main", links with aria-current="page" on the active one, and labels that stay in the DOM in the rail. The toggle is a button with aria-expanded and aria-controls referencing the sidebar; when collapsed its accessible name is "Expand sidebar" (it must contain its visible text). Clicking a group while collapsed expands the sidebar and opens the group. Group items are inert while hidden. Handle Cmd/Ctrl+B on the application container (not globally).

Tooltips: ${config.tooltips ? 'in the rail, show a tooltip with the destination name on pointer hover and on keyboard focus, positioned next to the item from its measured geometry' : 'tooltips are disabled in this configuration, so the rail relies on the icons alone'}.

Reduced motion: change widths and label visibility instantly. Use tokens only and keep targets at least 24 px.

Baseline for comparison: a hamburger button that hides the whole sidebar (width 0, no transition), leaving no icons behind.

Result: a sidebar that gives space back without losing orientation.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<CollapsibleSidebarConfig>)
