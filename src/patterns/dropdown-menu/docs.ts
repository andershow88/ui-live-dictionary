import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { DropdownMenuConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A dropdown menu — in WAI-ARIA terms a menu button with an attached menu — is a button that reveals a list of actions or options. This version covers the whole behaviour: opening, closing, keyboard navigation, selection, outside-click and Escape dismissal, focus management and position adjustment.',
    howItWorks:
      'The trigger is a button with aria-haspopup="menu" and aria-expanded. Opening it shows an element with role="menu" containing menuitem, menuitemradio and menuitemcheckbox children. Focus moves into the menu and is managed with a roving focus: arrow keys move between items, Home and End jump to the ends, typing characters jumps to a matching label, Enter or Space activates. Escape or an outside click closes the menu; Escape returns focus to the trigger. On open, the menu is placed below the trigger and flips upward or to end alignment if it would leave the available area.',
    trigger: 'Click, Enter, Space or ArrowDown on the button (ArrowUp opens with the last item focused).',
    whyUseful:
      'It keeps secondary actions and options out of the way until they are needed, while keeping them reachable for pointer, touch, keyboard and screen-reader users.',
    userExperience:
      'The menu opens next to its button, the pointer or arrow keys highlight items, and a choice immediately applies and returns the user to where they were.',
    commonlyUsed: ['Sort and view options in file lists and tables', 'Account and profile menus', 'Overflow (“…”) action menus on rows and cards', 'Toolbar “New” or “Export” menus'],
  },
  technical: {
    animationProperties: ['transform: scale() (small, from the corner nearest the trigger)', 'opacity', 'visibility (switched after the closing transition)'],
    implementationTechniques: [
      'WAI-ARIA menu button pattern: aria-haspopup, aria-expanded, aria-controls on the button; role="menu" with menuitem / menuitemradio / menuitemcheckbox and aria-checked',
      'Roving focus: items are focusable programmatically (tabindex="-1") and focus moves with the arrow keys',
      'Typeahead: a short-lived buffer of typed characters selects the next item whose label starts with them',
      'Outside-click detection with a pointerdown listener on the component’s own container rather than the whole document',
      'Collision-aware placement from measured trigger and container rectangles',
      'Focus restoration: closing with Escape or a selection returns focus to the trigger',
    ],
    suggestedTiming: 'Open 120–200 ms; close slightly faster. Never delay focus or interaction until an animation ends.',
    suggestedEasing: 'A decelerating curve such as cubic-bezier(0.22, 1, 0.36, 1).',
    performance: ['One popup element; only transform and opacity transition.', 'Placement is measured once on open, not on every frame.', 'Listeners are attached to the component instead of the document.'],
    accessibility: [
      'Use real buttons for triggers and role="menu" only for action menus; navigation lists are usually better as links or disclosure widgets.',
      'ArrowDown/ArrowUp, Home/End, Enter/Space, Escape and Tab must behave as in the WAI-ARIA Authoring Practices menu button pattern.',
      'Return focus to the trigger when the menu closes by Escape or selection.',
      'Disabled items remain visible but are skipped by arrow keys and expose aria-disabled.',
      'Announce results of selections that change content elsewhere (this demo uses a polite live region).',
      'Do not use the pattern for form field selection — a native <select> or a listbox/combobox is more appropriate.',
    ],
  },
  bestPractices: {
    whenToUse: ['A set of related actions that would clutter the interface if all were visible', 'Sort/view/option choices that apply immediately', 'Overflow of less important actions'],
    whenNotToUse: ['Primary actions that users need every time', 'Site navigation (prefer a list of links, optionally with a disclosure button)', 'Selecting a value in a form (use a select, listbox or combobox)', 'Very long lists that need search'],
    recommendedBehavior: ['Open on click or keyboard, not on hover alone', 'Highlight the item under the pointer and keep the keyboard position in sync', 'Close after a selection unless the item is a toggle the user may flip repeatedly', 'Keep the menu inside the visible area by flipping or shifting it'],
    commonMistakes: ['Menus that cannot be operated with the keyboard', 'Closing only when the trigger is clicked again', 'Attaching a global click listener that is never removed', 'Losing focus after closing, so the keyboard user has to start again from the top of the page', 'Clipping the menu inside an overflow-hidden parent instead of repositioning it'],
    mobile: ['Touch targets should be at least about 44 px high. On narrow screens consider presenting the same actions in a bottom sheet.'],
    reducedMotion: 'With reduced motion, show and hide the menu without the scale transition. Keep placement and focus behaviour identical.',
  },
  useCases: [
    { context: 'File managers', example: 'A “View options” menu to sort and show hidden files, as in this demonstration.' },
    { context: 'Applications', example: 'Account menu with profile, settings and sign-out.' },
    { context: 'Data tables', example: 'Row overflow menu with rename, duplicate and delete.' },
  ],
  references: [
    { title: 'Menu Button Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/', source: 'WAI-ARIA APG' },
    { title: 'Menu and Menubar Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menubar/', source: 'WAI-ARIA APG' },
    { title: 'Developing a Keyboard Interface', url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/', source: 'WAI-ARIA APG' },
    { title: 'ARIA: menu role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/menu_role', source: 'MDN' },
    { title: 'KeyboardEvent.key', url: 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

function implementation(config: DropdownMenuConfig): ImplementationExample[] {
  const { closeOnSelect, loopFocus, typeahead, duration } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A self-contained menu button following the WAI-ARIA pattern. Outside clicks are detected on a pointerdown listener while the menu is open; placement is omitted for brevity (see the Origin-Aware Menu pattern for a placement function).',
      code: `import { useEffect, useId, useRef, useState } from 'react'

type Item = { id: string; label: string; disabled?: boolean; onSelect: () => void }

export function MenuButton({ label, items }: { label: string; items: Item[] }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<number>(-1)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<Array<HTMLDivElement | null>>([])
  const typed = useRef({ buffer: '', time: 0 })
  const menuId = useId()
  const enabled = items.map((item, index) => ({ item, index })).filter(({ item }) => !item.disabled)

  const focusItem = (position: number) => {
    const target = enabled[position]
    if (target) itemRefs.current[target.index]?.focus()
  }

  // Move focus into the menu when it opens (first item for keyboard, the menu itself for the pointer).
  const initialFocus = useRef<'first' | 'last' | 'menu'>('menu')
  useEffect(() => {
    if (!open) return
    const where = initialFocus.current
    if (where === 'menu') menuRef.current?.focus()
    else focusItem(where === 'first' ? 0 : enabled.length - 1)
  }, [open])

  // Outside click: listen only while open.
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [open])

  const close = (returnFocus: boolean) => {
    setOpen(false)
    setActive(-1)
    if (returnFocus) triggerRef.current?.focus()
  }

  function onTriggerKeyDown(event: React.KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      initialFocus.current = 'first'
      setOpen(true)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      initialFocus.current = 'last'
      setOpen(true)
    }
  }

  function onMenuKeyDown(event: React.KeyboardEvent) {
    const position = enabled.findIndex(({ index }) => index === active)
    const last = enabled.length - 1
    switch (event.key) {
      case 'ArrowDown': event.preventDefault(); focusItem(position === last ? ${loopFocus ? '0' : 'last'} : position + 1); return
      case 'ArrowUp': event.preventDefault(); focusItem(position <= 0 ? ${loopFocus ? 'last' : '0'} : position - 1); return
      case 'Home': event.preventDefault(); focusItem(0); return
      case 'End': event.preventDefault(); focusItem(last); return
      case 'Escape': event.preventDefault(); close(true); return
      case 'Tab': close(false); return
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (position !== -1) { enabled[position].item.onSelect(); ${closeOnSelect ? 'close(true)' : '/* menu stays open */'} }
        return
    }${typeahead ? `

    // Typeahead
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = event.timeStamp
      typed.current.buffer = now - typed.current.time > 700 ? event.key : typed.current.buffer + event.key
      typed.current.time = now
      const query = typed.current.buffer.toLowerCase()
      const offset = query.length === 1 ? 1 : 0
      for (let i = 0; i < enabled.length; i++) {
        const candidate = (Math.max(position, 0) + offset + i) % enabled.length
        if (enabled[candidate].item.label.toLowerCase().startsWith(query)) { focusItem(candidate); break }
      }
    }` : ''}
  }

  return (
    <div className="menu-root">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => { initialFocus.current = 'menu'; setOpen((value) => !value) }}
        onKeyDown={onTriggerKeyDown}
      >
        {label}
      </button>
      <div
        ref={menuRef}
        id={menuId}
        role="menu"
        tabIndex={-1}
        data-state={open ? 'open' : 'closed'}
        className="menu"
        onKeyDown={onMenuKeyDown}
      >
        {items.map((item, index) => (
          <div
            key={item.id}
            ref={(el) => { itemRefs.current[index] = el }}
            role="menuitem"
            tabIndex={-1}
            aria-disabled={item.disabled || undefined}
            onFocus={() => setActive(index)}
            onPointerMove={() => !item.disabled && itemRefs.current[index]?.focus()}
            onClick={() => { if (item.disabled) return; item.onSelect(); ${closeOnSelect ? 'close(true)' : '/* menu stays open */'} }}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  )
}`,
      notes: [
        'Use menuitemradio / menuitemcheckbox with aria-checked for option items, as in the demonstration.',
        'For production use, render the menu in a top-layer or portal and use a positioning library (such as Floating UI) or a headless menu (Radix UI, React Aria) that already implements this behaviour. This demonstration keeps everything inside its own container.',
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Open and closed states of the popup; the transition runs for the configured duration.',
      code: `.menu-root { position: relative; display: inline-block; }
.menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  min-width: 224px;
  padding: 4px;
  border-radius: 12px;
  background: var(--popover);
  box-shadow: var(--shadow-popover);
  transform-origin: top left;
  transform: scale(0.96);
  opacity: 0;
  visibility: hidden;
  transition:
    transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity ${Math.round(duration * 0.7)}ms linear,
    visibility 0s linear ${duration}ms;
}
.menu[data-state='open'] {
  transform: scale(1);
  opacity: 1;
  visibility: visible;
  transition-delay: 0s, 0s, 0s;
}
.menu [role^='menuitem'] { padding: 6px 10px; border-radius: 8px; outline: none; }
.menu [role^='menuitem']:focus { background: var(--muted); }
.menu [aria-disabled='true'] { color: var(--text-tertiary); }

@media (prefers-reduced-motion: reduce) {
  .menu { transition: none; transform: none; }
}`,
    },
  ]
}

function prompt(config: DropdownMenuConfig) {
  const where = { 'top-left': 'at the top left of its container', 'top-right': 'at the top right of its container', 'bottom-right': 'at the bottom right of its container, so the menu must open upward' }[config.triggerAt]
  return `Implement a complete, accessible dropdown (menu button) component.

Structure: a <button> with aria-haspopup="menu", aria-expanded and aria-controls, placed ${where}. The popup has role="menu" with menuitem, menuitemradio and menuitemcheckbox children (aria-checked for options), separators, and a disabled item that is skipped by keyboard navigation (aria-disabled). The demonstration is a "View options" menu for a file list: a "Sort by" radio group (Name, Date modified, Size, Kind), a "Show hidden files" checkbox item, and a "Refresh" action.

Opening: click, Enter, Space or ArrowDown opens the menu and focuses the first item (ArrowUp focuses the last); a pointer click focuses the menu container so ArrowDown starts at the first item. Hovering an item focuses it.

Keyboard: ArrowDown/ArrowUp move focus${config.loopFocus ? ' and wrap around at the ends' : ' and stop at the ends'}; Home/End jump to the first/last item; ${config.typeahead ? 'typing characters moves focus to the next item whose label starts with the typed text (reset the buffer after about 700 ms); ' : ''}Enter and Space activate; Escape closes and returns focus to the button; Tab closes the menu.

Selection: choosing an option applies it immediately (the file list is re-sorted with a FLIP animation or toggles hidden files)${config.closeOnSelect ? ', closes the menu and returns focus to the button' : ' and keeps the menu open'}. Announce the change through a polite live region.

Dismissal and placement: close on an outside pointerdown (detected on the component's own container, not on the whole document) and on Escape. Measure the trigger and container on open; place the menu below the trigger, flip it above when there is not enough room, align it to the end edge when it would overflow, and clamp it inside the container.

Motion: scale from 0.96 and fade in over ${config.duration} ms (transform and opacity only; transform-origin at the corner nearest the trigger), with a slightly faster close. Respect prefers-reduced-motion by removing the scale. Never delay focus or interaction until the animation ends.

Result: a menu that behaves like a native menu for mouse, keyboard and assistive technology and looks consistent with the application's design tokens.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<DropdownMenuConfig>)
