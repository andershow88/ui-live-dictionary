import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { RovingTabindexConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Roving tabindex is a keyboard technique for composite widgets such as toolbars, tab lists, menus and radio groups. The whole widget is a single Tab stop; inside it, the arrow keys move focus between the items.',
    howItWorks:
      'Exactly one item has tabindex="0"; all the others have tabindex="-1", which keeps them focusable by script but removes them from the Tab sequence. When an arrow key is pressed, the script sets the old item to -1, the new item to 0 and calls focus() on it. Home and End jump to the first and last item. Pressing Tab leaves the widget; because the last active item still has tabindex="0", returning to the widget (for example with Shift+Tab) lands where the user left. The demo prints the live tabindex value under every button and counts the Tab presses it takes to cross the toolbar.',
    trigger: 'Arrow keys, Home and End while focus is inside the widget; Tab and Shift+Tab to enter and leave.',
    whyUseful:
      'A toolbar with a dozen buttons would otherwise add a dozen Tab stops to every pass through the page. Keyboard users get a short path through the page and fast, predictable movement inside the widget.',
    userExperience:
      'Tab arrives on a single button, the arrow keys glide along the row, and the next Tab continues with the rest of the page. The widget remembers where you were.',
    commonlyUsed: ['Text-formatting toolbars', 'Tab lists and segmented controls', 'Menu bars and menus', 'Radio groups and toggle groups', 'Grids and tree views'],
  },
  technical: {
    animationProperties: ['None required. Focus indication can use a short outline or background transition.'],
    implementationTechniques: [
      'One item with tabindex="0", all others with tabindex="-1" (the roving tabindex)',
      'A keydown handler on the container that maps arrow keys, Home and End to a new index',
      'Updating the tabindex values and calling element.focus() together, so the Tab stop and the focus never diverge',
      'role="toolbar" with an accessible name and aria-orientation when the layout is vertical',
      'Alternative: keep DOM focus on the container and move aria-activedescendant to the active item; items then need ids and a visible active style drawn by script',
    ],
    suggestedTiming: 'Instant. Focus movement should not be animated.',
    suggestedEasing: 'Not applicable.',
    performance: ['Updating two tabindex attributes and calling focus() is negligible.', 'Keep the roving index in one place (state or a ref) rather than reading it back from the DOM on every key press.'],
    accessibility: [
      'Follow the WAI-ARIA Authoring Practices keyboard model for the widget role: toolbars use Left/Right (or Up/Down when vertical), Home and End.',
      'Decide deliberately whether arrow keys wrap at the ends; the APG treats this as optional.',
      'Give the container a role and an accessible name (role="toolbar" aria-label="Text formatting").',
      'Every item keeps a visible focus indicator. Items with tabindex="-1" still need one when focus is moved to them.',
      'Tab must leave the widget; do not trap focus.',
      'aria-activedescendant is the alternative: DOM focus stays on the container and the active item is referenced by id. It avoids moving focus but requires you to draw the active state and to scroll the active item into view yourself, and support in assistive technology varies, so test it.',
      'Disabled items are usually still reachable with arrow keys inside a toolbar, so users can discover them; decide per widget.',
    ],
    compatibility: ['tabindex and focus() are universally supported. Verify the behaviour with the screen readers you target; announcements of composite widgets differ between them.'],
  },
  bestPractices: {
    whenToUse: ['Groups of three or more related controls that behave as one widget', 'Toolbars, tab lists, menus, radio groups, grids and tree views'],
    whenNotToUse: ['A pair of unrelated buttons that users reach independently', 'Forms with independent fields; each field should remain a Tab stop', 'Content where arrow keys scroll the page and no composite role applies'],
    recommendedBehavior: ['Make the first item (or the last active item) the single Tab stop', 'Support Home and End', 'Remember the last active item when focus leaves and returns', 'Keep the item that holds tabindex="0" in sync with the focused item'],
    commonMistakes: [
      'Setting tabindex="0" on several items, which defeats the purpose',
      'Moving focus without updating tabindex, so Tab returns to a different item',
      'Using tabindex="-1" on every item, which leaves no entry point for keyboard users',
      'Removing the focus outline from items that receive programmatic focus',
      'Applying the pattern to unrelated buttons, which hides controls from keyboard users',
    ],
    mobile: ['Touch users tap items directly. A hardware keyboard on a tablet or phone should work the same way.'],
    reducedMotion: 'No motion is involved. The demo only uses a short colour transition on button backgrounds, which is switched off under reduced motion.',
  },
  useCases: [
    { context: 'Rich-text editor', example: 'A formatting toolbar that takes one Tab stop instead of eight.' },
    { context: 'Tab list', example: 'Arrow keys switch tabs while Tab moves on to the panel.' },
    { context: 'Application menu bar', example: 'Left and Right move between top-level menus.' },
  ],
  references: [
    { title: 'Toolbar Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/', source: 'WAI-ARIA APG' },
    { title: 'Developing a Keyboard Interface', url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/', source: 'WAI-ARIA APG' },
    { title: 'aria-activedescendant', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant', source: 'MDN' },
    { title: 'HTMLElement.focus()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/focus', source: 'MDN' },
    { title: 'KeyboardEvent.key', url: 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key', source: 'MDN' },
  ],
}

function implementation(config: RovingTabindexConfig): ImplementationExample[] {
  const { wrap, homeEnd } = config
  const html = `<div role="toolbar" aria-label="Text formatting" aria-orientation="horizontal" id="toolbar">
  <button type="button" tabindex="0"  aria-pressed="false" aria-label="Bold">B</button>
  <button type="button" tabindex="-1" aria-pressed="false" aria-label="Italic">I</button>
  <button type="button" tabindex="-1" aria-pressed="false" aria-label="Underline">U</button>
  <!-- … -->
</div>`
  const ts = `const toolbar = document.getElementById('toolbar')!
const items = Array.from(toolbar.querySelectorAll<HTMLButtonElement>('button'))
let active = Math.max(0, items.findIndex((item) => item.tabIndex === 0))

function activate(index: number) {
  items[active].tabIndex = -1
  active = index
  items[active].tabIndex = 0
  items[active].focus()
}

toolbar.addEventListener('keydown', (event) => {
  let next: number | null = null
  switch (event.key) {
    case 'ArrowRight': next = ${wrap ? '(active + 1) % items.length' : 'Math.min(items.length - 1, active + 1)'}; break
    case 'ArrowLeft':  next = ${wrap ? '(active - 1 + items.length) % items.length' : 'Math.max(0, active - 1)'}; break${homeEnd ? `
    case 'Home':       next = 0; break
    case 'End':        next = items.length - 1; break` : ''}
  }
  if (next === null) return
  event.preventDefault()
  activate(next)
})

// A click or programmatic focus on an item makes it the Tab stop too.
toolbar.addEventListener('focusin', (event) => {
  const index = items.indexOf(event.target as HTMLButtonElement)
  if (index !== -1 && index !== active) { items[active].tabIndex = -1; active = index; items[index].tabIndex = 0 }
})`
  const react = `import { useRef, useState } from 'react'

export function Toolbar({ labels }: { labels: string[] }) {
  const [active, setActive] = useState(0)
  const refs = useRef<Array<HTMLButtonElement | null>>([])

  const move = (index: number) => {
    setActive(index)
    refs.current[index]?.focus()
  }

  return (
    <div
      role="toolbar"
      aria-label="Text formatting"
      onKeyDown={(event) => {
        const last = labels.length - 1
        const next =
          event.key === 'ArrowRight' ? ${wrap ? '(active + 1) % labels.length' : 'Math.min(last, active + 1)'} :
          event.key === 'ArrowLeft' ? ${wrap ? '(active - 1 + labels.length) % labels.length' : 'Math.max(0, active - 1)'} :${homeEnd ? `
          event.key === 'Home' ? 0 :
          event.key === 'End' ? last :` : ''}
          null
        if (next === null) return
        event.preventDefault()
        move(next)
      }}
    >
      {labels.map((label, index) => (
        <button
          key={label}
          ref={(element) => { refs.current[index] = element }}
          type="button"
          tabIndex={index === active ? 0 : -1}
          onFocus={() => setActive(index)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}`
  return [
    { id: 'html', label: 'HTML', language: 'html', code: html, explanation: 'Only the first button is in the Tab sequence; the container has a role and a name.' },
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: `Arrow keys${homeEnd ? ', Home and End' : ''} move the single tabindex="0"; navigation ${wrap ? 'wraps' : 'stops'} at the ends.` },
    { id: 'react', label: 'React + TypeScript', language: 'tsx', code: react, explanation: 'The roving index lives in state; the DOM tabindex is derived from it.', notes: ['For a very large widget, aria-activedescendant avoids creating many focusable elements, at the cost of managing the active styling yourself.'] },
  ]
}

function prompt(config: RovingTabindexConfig): string {
  return `Build an accessible formatting toolbar that uses the roving tabindex technique.

Structure
- A container with role="toolbar", aria-label="Text formatting" and aria-orientation="horizontal", containing eight icon buttons (Bold, Italic, Underline, Align left, Align center, Align right, Bulleted list, Insert link). Toggle buttons expose aria-pressed.
- Exactly one button has tabindex="0"; all the others have tabindex="-1". The toolbar is one Tab stop.

Keyboard
- Right Arrow and Left Arrow move focus to the next and previous button; navigation ${config.wrap ? 'wraps around at both ends' : 'stops at the first and last button'}.
- ${config.homeEnd ? 'Home moves to the first button and End to the last.' : 'Home and End are not handled.'}
- Moving focus updates the tabindex values (old item -1, new item 0) and calls focus(). Clicking an item also makes it the Tab stop.
- Tab and Shift+Tab leave the toolbar; coming back lands on the last active button. Never trap focus.
- Enter and Space activate the focused button.

Visuals
- Show a clear focus ring (2 px, offset) on the focused button, drawn from keyboard modality rather than pointer clicks.
- Optionally label each button with its live tabindex value (0 or -1) to visualise the technique, and a counter of Tab stops.

Mention aria-activedescendant as an alternative where DOM focus must stay on a container, and note that it needs ids and manual active styling. Test with a keyboard and a screen reader.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<RovingTabindexConfig>)
