import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { BottomTabBarConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A bottom tab bar is a row of three to five top-level destinations fixed to the bottom of a mobile screen, within thumb reach. The current destination is highlighted, usually with a filled icon and an indicator, and each destination keeps its own state.',
    howItWorks:
      'Each tab is a link to a top-level section. Selecting one moves a single indicator pill under the icon with a transform, fills the active icon and cross-fades the content. All sections stay mounted, so each keeps its scroll position; selecting the tab that is already active scrolls its list back to the top instead of doing nothing. A badge on a tab (here Inbox) shows a count and is also exposed to assistive technology as text.',
    trigger: 'A tap (or click) on a tab; Enter when a tab (a link) has keyboard focus.',
    whyUseful:
      'All primary destinations are visible and one tap away, which makes it faster and more discoverable than a hamburger menu. Keeping scroll position per tab lets people move between sections without losing their place.',
    userExperience:
      'Tapping a tab slides the pill to it, the icon fills, and the content fades to the new section. Coming back to a tab restores exactly where it was; tapping the current tab jumps its list to the top.',
    commonlyUsed: ['Mobile apps and mobile web apps', 'Social, music and shopping apps', 'Banking and productivity apps', 'Progressive web apps with a small number of sections'],
  },
  technical: {
    animationProperties: ['transform: translateX() for the indicator', 'opacity for the content cross-fade', 'transform: scale() for the pressed state'],
    implementationTechniques: [
      'A grid of equal-width tabs with one indicator element moved by translateX(index × 100%)',
      'All screens mounted and stacked; inactive ones hidden with opacity, visibility and the inert attribute',
      'Each screen is its own scroll container, so scroll positions persist',
      'Re-selecting the active tab scrolls its container to the top (a tween, or scroll-behavior: smooth)',
      'nav landmark with links and aria-current="page", plus a screen-reader count for the badge',
    ],
    suggestedTiming: '200–300 ms for the indicator and about the same for the cross-fade; 120–160 ms for the press feedback.',
    suggestedEasing: 'A gentle ease-out or a slight overshoot for the indicator (cubic-bezier(0.34, 1.3, 0.5, 1)); linear opacity for the cross-fade.',
    performance: [
      'The indicator and press state animate transform only; the cross-fade animates opacity only.',
      'Keep inactive screens cheap: hidden with visibility, and consider virtualising very long lists.',
      'Respect the safe-area inset at the bottom of the screen so the bar is not covered by the home indicator.',
    ],
    accessibility: [
      'Choose the semantics that match the behaviour. If each tab is a destination (a route or a different screen), use a nav landmark with links and aria-current="page"; this is what the demonstration does, and users move between tabs with Tab.',
      'If the tabs only switch panels inside one page, use the tabs pattern instead: role="tablist", role="tab" with aria-selected, role="tabpanel", and arrow-key navigation with a roving tabindex.',
      'Do not mix the two models: do not put role="tab" on links, and do not use aria-current on tab-pattern tabs.',
      'Keep a visible text label for every tab; icon-only tabs are harder to understand and to name.',
      'Expose badge counts as text (for example “3 unread”), not only as a coloured dot, and announce the new section in a polite live region.',
      'Make hidden screens inert so focus cannot enter them.',
    ],
    compatibility: [
      'The inert attribute is widely implemented in current browsers; where it is missing, combine visibility: hidden with aria-hidden.',
      'Use env(safe-area-inset-bottom) to pad the bar on devices with a home indicator.',
    ],
  },
  bestPractices: {
    whenToUse: ['Three to five top-level destinations of similar importance', 'Mobile-first products where the thumb zone matters', 'Apps where users switch sections frequently'],
    whenNotToUse: ['More than five destinations (use a navigation drawer or a “More” tab)', 'Desktop layouts, where a sidebar or top navigation fits better', 'Hierarchical or step-by-step flows'],
    recommendedBehavior: [
      'Keep the bar visible on top-level screens and preserve each tab’s state and scroll position.',
      'Make the active state unmistakable with more than colour: a filled icon, an indicator and a bolder label.',
      'Scroll to top (and pop to the section root) when the active tab is selected again.',
      'Keep tabs in the same order and do not hide or reorder them contextually.',
    ],
    commonMistakes: [
      'Resetting a tab’s scroll position or state every time it is selected',
      'Using the bar for actions instead of destinations',
      'Icon-only tabs with no labels',
      'Hiding the bar while scrolling so the destinations disappear when needed',
    ],
    mobile: [
      'Use targets of at least 44 pt (Apple) or 48 dp (Material) where space allows and never below 24 CSS pixels. Reserve space for the system gesture area at the bottom of the screen.',
    ],
    reducedMotion:
      'With reduced motion the pill jumps to the new tab, the content changes without a cross-fade and the scroll-to-top is instant. The filled icon, label weight and aria-current still show the state.',
  },
  useCases: [
    { context: 'Productivity apps', example: 'Home, Search, Inbox and Profile with an unread badge on Inbox.' },
    { context: 'Media and social apps', example: 'Feed, Explore, Library and Account, each keeping its place in a long list.' },
    { context: 'Banking apps', example: 'Accounts, Payments, Cards and More as persistent top-level destinations.' },
  ],
  interpretationNote:
    'Apple calls this a tab bar and Material Design a navigation bar; “bottom navigation” is the common web name. The demonstration is a phone-sized frame with a touch pointer. The Baseline reaches the same destinations through a hamburger menu.',
  references: [
    { title: 'Tab bars', url: 'https://developer.apple.com/design/human-interface-guidelines/tab-bars', source: 'Apple HIG' },
    { title: 'Navigation bar', url: 'https://m3.material.io/components/navigation-bar/overview', source: 'Material Design' },
    { title: 'Tabs Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/', source: 'WAI-ARIA APG' },
    { title: 'aria-current', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-current', source: 'MDN' },
    { title: 'Badges', url: 'https://m3.material.io/components/badges/overview', source: 'Material Design' },
  ],
}

function implementation(config: BottomTabBarConfig): ImplementationExample[] {
  const { duration, labels, resetOnReselect } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A bottom navigation bar with one sliding indicator, a count badge, mounted screens that keep their scroll position, and scroll-to-top on re-selecting the active tab.',
      code: `import { useRef, useState } from 'react'

const TABS = [
  { id: 'home', label: 'Home' },
  { id: 'search', label: 'Search' },
  { id: 'inbox', label: 'Inbox', badge: 3 },
  { id: 'profile', label: 'Profile' },
] as const
type TabId = (typeof TABS)[number]['id']

export function TabbedApp({ screens }: { screens: Record<TabId, React.ReactNode> }) {
  const [active, setActive] = useState<TabId>('home')
  const scrollers = useRef<Partial<Record<TabId, HTMLDivElement | null>>>({})
  const index = TABS.findIndex((tab) => tab.id === active)

  const select = (id: TabId) => {
    if (id === active) {
      ${resetOnReselect ? "scrollers.current[id]?.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) // re-selecting the active tab" : '// re-selecting the active tab does nothing in this configuration'}
      return
    }
    setActive(id)
  }

  return (
    <div className="app">
      <div className="screens">
        {TABS.map((tab) => (
          <div
            key={tab.id}
            ref={(element) => { scrollers.current[tab.id] = element }}
            className="screen"
            data-active={tab.id === active}
            inert={tab.id !== active}
          >
            {screens[tab.id]}
          </div>
        ))}
      </div>

      <nav aria-label="Primary" className="tab-bar">
        <span className="indicator" aria-hidden="true" style={{ transform: \`translateX(\${index * 100}%)\` }} />
        {TABS.map((tab) => (
          <a
            key={tab.id}
            href={\`#\${tab.id}\`}
            aria-current={tab.id === active ? 'page' : undefined}
            onClick={(event) => { event.preventDefault(); select(tab.id) }}
          >
            <span className="icon">
              {/* swap the outline icon for a filled one while active */}
              {'badge' in tab ? (
                <>
                  <span className="badge" aria-hidden="true">{tab.badge}</span>
                  <span className="sr-only">{tab.badge} unread</span>
                </>
              ) : null}
            </span>
            <span className="label">{tab.label}</span>
          </a>
        ))}
      </nav>
    </div>
  )
}`,
      dependencies: ['react'],
      notes: [
        'If the tabs only switch panels inside one page, use role="tablist" / "tab" / "tabpanel" with arrow-key navigation (the Tabs pattern) instead of links with aria-current.',
        'Prefer your router’s links so each tab has a real URL; keep each section’s scroll position when navigating back to it.',
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'The tab bar, the sliding indicator and the cross-fading screens.',
      code: `.app { display: flex; flex-direction: column; height: 100%; }
.screens { position: relative; flex: 1; min-height: 0; }
.screen {
  position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain;
  opacity: 0; visibility: hidden;
  transition: opacity ${Math.round(duration * 0.8)}ms linear, visibility 0s linear ${Math.round(duration * 0.8)}ms;
}
.screen[data-active='true'] { opacity: 1; visibility: visible; transition-delay: 0s; }

.tab-bar {
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding-bottom: env(safe-area-inset-bottom);
  border-top: 1px solid var(--separator);
}
.indicator {
  position: absolute; top: 8px; left: 0; width: 25%;
  display: flex; justify-content: center;
  transition: transform ${duration}ms cubic-bezier(0.34, 1.3, 0.5, 1);
}
.indicator::before { content: ''; width: 64px; height: 32px; border-radius: 999px; background: var(--chip-on); }
.tab-bar a { position: relative; display: flex; flex-direction: column; align-items: center; padding-top: 8px; min-height: 56px; }
.tab-bar a[aria-current='page'] .label { font-weight: 600; }
.tab-bar a .label { ${labels === 'active' ? 'opacity: 0;' : ''} }
${labels === 'active' ? ".tab-bar a[aria-current='page'] .label { opacity: 1; }\n" : ''}
@media (prefers-reduced-motion: reduce) {
  .indicator, .screen { transition: none; }
}`,
    },
  ]
}

function prompt(config: BottomTabBarConfig) {
  return `Build a mobile bottom tab bar inside a phone-sized frame.

Tabs: Home, Search, Inbox (with a count badge of 3) and Profile, four equal-width destinations in a bar at the bottom. Each destination has its own screen with realistic content (a feed, a search field with recent searches, messages, a profile with settings rows) that is long enough to scroll.

Semantics: use a nav landmark with aria-label="Primary" and links with aria-current="page" on the active one (each tab is a destination). Explain in a comment that if the tabs only switched panels within one page, the tabs pattern (tablist, tab, tabpanel, arrow keys) would be the right model instead. Expose the badge as text ("3 unread") and announce the new section in a polite live region.

Active state: a single indicator pill behind the active icon moves with transform: translateX(index * 100%) in ${config.duration} ms (cubic-bezier(0.34, 1.3, 0.5, 1)); the active icon is filled, the label turns bolder and darker${config.labels === 'active' ? '; inactive labels are hidden and only the active label is visible' : '; all labels stay visible'}. Pressing a tab gives a small scale-down feedback.

Content: keep all screens mounted and stacked; the new screen cross-fades in (opacity only, about ${Math.round(config.duration * 0.8)} ms) and inactive screens are hidden with visibility and the inert attribute. Each screen is its own scroll container so it keeps its scroll position when the user comes back.

Re-selecting: ${config.resetOnReselect ? 'tapping the already active tab scrolls its list smoothly back to the top' : 'tapping the already active tab does nothing'}.

Reduced motion: no pill slide or cross-fade (instant), instant scroll to top. Respect env(safe-area-inset-bottom). Targets at least 44 px tall; visible focus rings.

Baseline for comparison: a hamburger button in the app bar that opens a menu with the same four destinations; switching remounts the screen and loses its scroll position.

Result: primary destinations that are always visible, with obvious state and no lost context.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<BottomTabBarConfig>)
