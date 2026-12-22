import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { CircularThemeRevealConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A circular theme reveal changes the colour theme of an interface by uncovering the new theme through a circle that grows from a chosen origin — usually the toggle that was clicked. It is commonly called a dark mode wipe.',
    howItWorks:
      'Two complete renderings of the interface exist at the same time: the current theme underneath and the new theme on top. The top rendering is clipped with clip-path: circle(r at x y). Animating r from 0 to the distance of the farthest corner uncovers the new theme from the origin outward. On a real page the browser creates both renderings itself when document.startViewTransition() is used, and the animation is applied to the ::view-transition-new(root) pseudo-element. Here the same effect runs on two stacked copies of a mini app so that the theme of the application stays untouched.',
    trigger: 'Activating a theme toggle (click, tap or keyboard).',
    whyUseful:
      'A theme change touches every pixel at once, which can feel like a flash. A reveal with a visible origin links cause and effect, gives the change a direction and makes it feel deliberate.',
    userExperience:
      'The new theme spreads across the screen like a ripple starting under the pointer. The wait is short and the toggle remains the focal point.',
    commonlyUsed: ['Documentation sites with a theme switch', 'Dashboards and developer tools', 'Portfolio and blog sites', 'Settings screens with an appearance option'],
  },
  technical: {
    animationProperties: ['clip-path: circle(<radius> at <x> <y>)', 'Optional: opacity for the reduced-motion alternative'],
    implementationTechniques: [
      'View Transitions API: document.startViewTransition() snapshots the old state, applies the DOM change and exposes ::view-transition-old(root) and ::view-transition-new(root) for custom animation.',
      'Stacked layers: render the old and new theme on top of each other and animate clip-path on the upper one (framework-independent, needed where the API is missing or the effect is scoped to a component).',
      'End radius = distance from the origin to the farthest corner of the area, so the circle always covers everything.',
      'Expand reveals the new theme on top; contract shrinks the old theme on top, which needs the z-order of the two pseudo-elements swapped.',
    ],
    suggestedTiming: '400–800 ms for a full-screen reveal; shorter for small areas. Long reveals become tiresome when users toggle often.',
    suggestedEasing: 'An ease-in-out or a strong ease-out. Pure ease-in feels like a delay before anything happens.',
    performance: [
      'The browser paints both themes while the transition runs; on very large or complex pages keep the duration short.',
      'Animating clip-path does not trigger layout, but the cost of repainting the revealed area grows with its size.',
      'Never transition colours on every element at the same time to fake the effect — it forces style recalculation across the whole page.',
    ],
    accessibility: [
      'The toggle must be a real button (or switch) with an accessible name and state, e.g. aria-label or aria-pressed / role="switch" with aria-checked.',
      'Respect prefers-reduced-motion: skip the circle and change the theme instantly or with a short crossfade.',
      'Do not let the transition delay the change: the new theme must be applied in the DOM immediately; the animation only reveals it.',
      'Ensure both themes meet contrast requirements, as the user sees both at once during the transition.',
    ],
    compatibility: [
      // Looked up on 22 December 2026: MDN, release notes of Firefox 144; web.dev, same-document view transitions.
      'The View Transitions API for same-document transitions is supported in Chromium-based browsers, in Safari 18 and later and in Firefox 144 and later. Always feature-detect document.startViewTransition and fall back to an immediate theme change.',
      'clip-path with circle() is widely supported, so the stacked-layer technique works without the View Transitions API.',
    ],
  },
  bestPractices: {
    whenToUse: ['A user-initiated theme change with a clear trigger element', 'Products where the theme switch is a visible feature', 'Single-page applications where one document holds the whole interface'],
    whenNotToUse: ['Automatic theme changes (system schedule, operating-system preference) — there is no origin to reveal from', 'Very heavy pages where the double rendering causes dropped frames', 'Frequent programmatic switching'],
    recommendedBehavior: ['Start the circle at the control that was activated', 'Apply the theme to the DOM immediately and animate only the reveal', 'Persist the choice so the page loads in the right theme without a transition', 'Provide an instant fallback'],
    commonMistakes: ['Computing the end radius from the viewport width only, leaving corners uncovered', 'Leaving the default cross-fade of the root view transition active, which blends with the circle', 'Animating after the transition ready promise has resolved late, causing a flash', 'Ignoring reduced-motion settings'],
    mobile: ['Use the tap position or the toggle centre as the origin. Keep the duration at or below roughly 600 ms; touch users expect an immediate response.'],
    reducedMotion: 'Replace the circle with an instant change or a short opacity crossfade. This demonstration switches to a crossfade when reduced motion is requested.',
  },
  useCases: [
    { context: 'Documentation site', example: 'The theme button in the header reveals dark mode from its own position.' },
    { context: 'Analytics dashboard', example: 'An appearance switch in settings spreads the dark theme from the switch.' },
    { context: 'Marketing page', example: 'A day/night toggle that sweeps the page from the corner.' },
  ],
  interpretationNote:
    '“Dark mode wipe” is an informal description. No standard name exists; “circular reveal” is the geometric description and “theme transition” the functional one. This entry names the combination: a circular mask reveals a new theme. Wipes in the strict sense (a straight edge) are covered by Mask Reveal Animation.',
  references: [
    { title: 'View Transition API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API', source: 'MDN' },
    { title: 'Document.startViewTransition()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition', source: 'MDN' },
    { title: 'clip-path', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
    { title: 'Smooth transitions with the View Transition API', url: 'https://developer.chrome.com/docs/web-platform/view-transitions', source: 'Chrome for Developers' },
  ],
}

function originCode(origin: CircularThemeRevealConfig['origin']) {
  switch (origin) {
    case 'button':
      return `const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2`
    case 'pointer':
      return `const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  // A click from the keyboard (detail 0) has no pointer position: use the centre of the button instead.
  const fromKeyboard = event.detail === 0
  const x = fromKeyboard ? rect.left + rect.width / 2 : event.clientX
  const y = fromKeyboard ? rect.top + rect.height / 2 : event.clientY`
    case 'center':
      return `const x = innerWidth / 2
  const y = innerHeight / 2`
    case 'corner':
      return `const x = 0
  const y = innerHeight // bottom-left corner`
  }
}

function implementation(config: CircularThemeRevealConfig): ImplementationExample[] {
  const { origin, direction, duration, easing } = config
  const expand = direction === 'expand'
  const pseudo = expand ? '::view-transition-new(root)' : '::view-transition-old(root)'
  return [
    {
      id: 'view-transitions',
      label: 'View Transitions API',
      language: 'ts',
      explanation: `The browser snapshots both themes; the circle is animated on ${pseudo}. Falls back to an instant change where the API is unavailable or motion is reduced.`,
      code: `type Theme = 'light' | 'dark'

const DURATION = ${duration} // ms
const EASING = '${easing}'

function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
  localStorage.setItem('theme', theme)
}

let busy = false // one transition at a time: a second click while it runs is ignored

export async function toggleTheme(event: MouseEvent) {
  if (busy) return
  const next: Theme = document.documentElement.classList.contains('dark') ? 'light' : 'dark'
  ${originCode(origin)}

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reduceMotion) {
    applyTheme(next) // fallback: instant change
    return
  }

  // Radius that reaches the farthest corner from the origin.
  const endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

  busy = true
  const transition = document.startViewTransition(() => applyTheme(next))
  try {
    await transition.ready
    const circle = [\`circle(0px at \${x}px \${y}px)\`, \`circle(\${endRadius}px at \${x}px \${y}px)\`]
    document.documentElement.animate(
      { clipPath: ${expand ? 'circle' : 'circle.reverse()'} },
      { duration: DURATION, easing: EASING, fill: 'both', pseudoElement: '${pseudo}' },
    )
    await transition.finished
  } catch {
    // A skipped transition rejects ready: the theme has been applied by the callback anyway.
  } finally {
    busy = false
  }
}`,
      notes: ['The toggle must be a real <button>. Call toggleTheme from its click handler so that event.clientX / clientY are available.', 'startViewTransition runs the callback after capturing the old state; update the DOM synchronously inside it (with React, use flushSync).'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Disables the default cross-fade of the root transition and sets the stacking order so the circle clips the correct layer.',
      code: `/* The circle replaces the default cross-fade. */
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

${expand
  ? `/* Expand: the new theme sits on top and is revealed. */
::view-transition-old(root) { z-index: 1; }
::view-transition-new(root) { z-index: 2; }`
  : `/* Contract: the old theme sits on top and shrinks away. */
::view-transition-old(root) { z-index: 2; }
::view-transition-new(root) { z-index: 1; }`}

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}`,
    },
    {
      id: 'layers',
      label: 'React (stacked layers)',
      language: 'tsx',
      explanation: 'Works without the View Transitions API and can be scoped to a single component, as in this demonstration: two copies of the UI, the upper one clipped by an animated circle.',
      code: `import { useRef, useState } from 'react'

type Theme = 'light' | 'dark'

export function ThemedPanel({ children }: { children: (theme: Theme, toggle: (e: React.MouseEvent<HTMLButtonElement>) => void) => React.ReactNode }) {
  const frame = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const [theme, setTheme] = useState<Theme>('light')
  const [incoming, setIncoming] = useState<Theme | null>(null)

  function toggle(event: React.MouseEvent<HTMLButtonElement>) {
    if (incoming) return
    const next: Theme = theme === 'light' ? 'dark' : 'light'
    const box = frame.current!.getBoundingClientRect()
    const button = event.currentTarget.getBoundingClientRect()
    ${origin === 'button' ? `const x = button.left - box.left + button.width / 2
    const y = button.top - box.top + button.height / 2`
    : origin === 'pointer' ? `const x = event.clientX - box.left
    const y = event.clientY - box.top`
    : origin === 'center' ? `const x = box.width / 2
    const y = box.height / 2`
    : `const x = 0
    const y = box.height`}
    const end = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y))
    const circle = [\`circle(0px at \${x}px \${y}px)\`, \`circle(\${end}px at \${x}px \${y}px)\`]

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTheme(next) // no motion: change at once
      return
    }
    setIncoming(next)
    requestAnimationFrame(() => {
      ${expand
        ? `// Expand: the new theme is the upper layer.`
        : `// Contract: the upper layer shows the OLD theme and shrinks; the new theme is below.`}
      const animation = top.current!.animate(
        { clipPath: ${expand ? 'circle' : 'circle.reverse()'} },
        { duration: ${duration}, easing: '${easing}', fill: 'both' },
      )
      const done = () => {
        setTheme(next)
        setIncoming(null)
      }
      animation.finished.then(done, done) // a cancelled animation must not leave the layer behind
    })
  }

  // ${expand ? 'bottom = current theme, top = incoming theme' : 'bottom = incoming theme, top = current theme'}
  const bottom = ${expand ? 'theme' : 'incoming ?? theme'}
  const upper = ${expand ? 'incoming' : 'incoming ? theme : null'}

  return (
    <div ref={frame} className="relative overflow-hidden">
      <div className={bottom}>{children(bottom, toggle)}</div>
      {upper && (
        <div ref={top} className={\`\${upper} absolute inset-0 pointer-events-none\`} aria-hidden inert>
          {children(upper, () => {})}
        </div>
      )}
    </div>
  )
}`,
      notes: ['Define the colours with CSS custom properties on .light and .dark so each layer resolves its own palette.', 'Mount the upper layer with its starting clip already applied (clip-path: circle(0) for expand) to avoid a one-frame flash.'],
    },
  ]
}

function prompt(config: CircularThemeRevealConfig) {
  const origins = {
    button: 'the centre of the theme toggle button that was activated',
    pointer: 'the exact pointer position of the click or tap (fall back to the centre of the button for keyboard activation)',
    center: 'the centre of the viewport',
    corner: 'the bottom-left corner of the viewport',
  }
  return `Implement a circular theme reveal (often called a dark mode wipe) for switching between light and dark themes.

Behaviour: when the user activates the theme toggle, apply the new theme to the DOM immediately and reveal it through a circular clip-path that ${config.direction === 'expand' ? 'expands from' : 'contracts toward'} ${origins[config.origin]}. ${config.direction === 'expand' ? 'The new theme appears on top inside the growing circle while the old theme stays visible outside it.' : 'The old theme stays on top and shrinks to the origin, uncovering the new theme underneath.'}

Technique: use document.startViewTransition() and animate clip-path: circle(r at x y) on ${config.direction === 'expand' ? '::view-transition-new(root)' : '::view-transition-old(root)'} with element.animate({ pseudoElement }). Disable the default cross-fade animation of the root view transition and set the z-index of the two pseudo-elements so the correct layer is on top. The end radius is the distance from the origin to the farthest corner of the viewport. Animate over ${config.duration} ms with the easing ${config.easing}.

Requirements:
- Feature-detect document.startViewTransition; without it, change the theme instantly.
- Respect prefers-reduced-motion: no circle, instant change or a short crossfade.
- The toggle is a real button with an accessible name and state (aria-label or role="switch" with aria-checked); keyboard activation works.
- Persist the chosen theme and apply it before first paint to avoid a flash on load.
- Ignore repeated toggles while a transition is running.
- Both themes must meet contrast requirements.

The result should feel immediate, tidy and premium: the toggle remains the focal point and the theme change reads as caused by the user's action.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<CircularThemeRevealConfig>)
