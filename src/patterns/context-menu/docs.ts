import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ContextMenuConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A context menu is a short menu of actions that applies to the object under the pointer. The user opens it with a secondary click, the keyboard (Shift+F10 or the Menu key) or a long press on touch, and it appears at that position instead of in a distant toolbar.',
    howItWorks:
      'The element listens for the contextmenu event, calls preventDefault() so the browser’s own menu does not appear, and shows its own menu at the pointer coordinates. The menu is measured, flipped when it would leave the available area, and receives focus. Inside it follows the menu keyboard model: arrow keys move between items, Enter activates, ArrowRight opens a submenu, Escape closes and returns focus to the object.',
    trigger: 'Secondary click, Shift+F10 / the Menu key on the focused object, or a long press on touch.',
    whyUseful:
      'Actions appear next to the thing they affect, so the user does not have to select an object, travel to a toolbar and find the right button. Frequent commands also get shortcut hints that teach faster ways of working.',
    userExperience:
      'Right-clicking a file opens a compact menu exactly where the pointer is. Items are grouped by separators, the destructive item sits apart at the bottom, and choosing an item closes the menu and applies it to that file.',
    commonlyUsed: ['File managers and cloud drives', 'Text editors and design tools', 'Tables, lists and inboxes with per-row actions', 'Browser-like canvases such as maps and diagrams'],
  },
  technical: {
    animationProperties: ['transform: scale() with transform-origin at the pointer', 'opacity'],
    implementationTechniques: [
      'contextmenu event with preventDefault() scoped to the interactive surface',
      'Pointer coordinates converted to the container’s coordinate space',
      'Collision handling: flip left/up when the menu would cross an edge, then clamp',
      'Roving focus and the WAI-ARIA menu keyboard model, with a submenu opened by ArrowRight',
      'Long-press timer on pointerdown (touch) that is cancelled by movement or release',
    ],
    suggestedTiming: 'Open in about 120–160 ms; a submenu opens after a short hover delay (about 150 ms) and stays open while the pointer travels to it.',
    suggestedEasing: 'Ease-out for the entrance (for example cubic-bezier(0.22, 1, 0.36, 1)) with the transform origin at the pointer so the menu appears to grow out of the click.',
    performance: [
      'One absolutely positioned element animated with transform and opacity only.',
      'Measure the menu once when it opens instead of on every pointer move.',
      'Create the menu lazily or keep it mounted but hidden; both are cheap for a few items.',
    ],
    accessibility: [
      'Provide a keyboard route to every context menu: Shift+F10 or the Menu key must open it for the focused object. A context menu that only responds to the mouse excludes keyboard users.',
      'Use role="menu" with menuitem children, aria-haspopup="menu" and aria-expanded on submenu parents, and role="separator" between groups.',
      'Move focus into the menu when it opens and return it to the originating object on Escape or after a choice.',
      'Never make a context menu the only way to reach an action; offer the same commands in a visible place as well.',
      'Call preventDefault() on contextmenu only inside the surface that has its own menu, so the browser menu (spell check, inspect, copy) stays available everywhere else.',
    ],
    compatibility: [
      'The contextmenu event is widely available. Browsers that fire it for long presses on touch screens differ, so implement an explicit long-press fallback and avoid depending on the native event for touch.',
      'Keyboard-triggered contextmenu events carry no meaningful pointer coordinates; position the menu relative to the focused element instead.',
    ],
  },
  bestPractices: {
    whenToUse: ['Dense surfaces with many objects (files, rows, layers, messages)', 'Secondary or less frequent actions that would clutter the interface', 'Desktop-class applications where a secondary click is expected'],
    whenNotToUse: ['The only way to reach an important action', 'Simple pages where text selection and the browser’s own menu are more useful', 'Touch-first interfaces where a visible overflow button or swipe action is more discoverable'],
    recommendedBehavior: [
      'Keep the menu short and group related items with separators; put destructive items last and style them distinctly.',
      'Show keyboard shortcuts as secondary text, aligned at the end of each row.',
      'Select the object under the pointer first, so it is clear what the menu acts on.',
      'Close on Escape, on an outside press and after an item is chosen; never leave a menu open when the object disappears.',
    ],
    commonMistakes: [
      'Blocking the browser menu on the whole page',
      'Opening the menu under the pointer so the first item is activated by the button release',
      'No keyboard or touch alternative',
      'Menus that run off-screen near an edge',
      'Submenus that close while the pointer travels diagonally toward them',
    ],
    mobile: [
      'Use a long press, give a clear press state while the timer runs and cancel it when the finger moves. Consider a bottom sheet instead of a floating menu for large touch targets.',
      'Suppress the browser’s own long-press callout on the pressable element (for example with -webkit-touch-callout: none where supported) so the two do not compete.',
    ],
    reducedMotion:
      'With reduced motion the menu appears instantly without the scale; the highlighted item, focus and selection state carry all the meaning, so nothing is lost.',
  },
  useCases: [
    { context: 'File manager', example: 'Open, duplicate, move to a folder, copy a link or move to Trash for the file under the pointer.' },
    { context: 'Email or task list', example: 'Archive, snooze, label or delete the row that was right-clicked.' },
    { context: 'Design canvas', example: 'Group, lock or bring a layer to front from the layer itself.' },
  ],
  interpretationNote:
    'The demonstration is a file browser: a right-click, Shift+F10 or Menu key, or a long press opens the menu for the file in question. The “Baseline” shows the same actions only in a toolbar that works after selecting a file. The status line only reports what the demonstration did; no files are changed.',
  references: [
    { title: 'Element: contextmenu event', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/contextmenu_event', source: 'MDN' },
    { title: 'Context menus', url: 'https://developer.apple.com/design/human-interface-guidelines/context-menus', source: 'Apple HIG' },
    { title: 'Menu Button Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/', source: 'WAI-ARIA APG' },
    { title: 'Menubar Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/menubar/', source: 'WAI-ARIA APG' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
  ],
}

function implementation(config: ContextMenuConfig): ImplementationExample[] {
  const { longPressMs, flipToFit, duration, submenuDelay } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation:
        'A context menu for a list of files: contextmenu with preventDefault, keyboard opening, long-press for touch, placement that flips at the container edge and a submenu opened with ArrowRight.',
      code: `import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const LONG_PRESS_MS = ${longPressMs}
const SUBMENU_DELAY_MS = ${submenuDelay}
const FLIP_TO_FIT = ${flipToFit}
const MARGIN = 10
const MOVE_TOLERANCE = 10 // px a finger may drift before the long press is given up

type Point = { x: number; y: number }

export function FileList({ files }: { files: { id: string; name: string }[] }) {
  const surface = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const [target, setTarget] = useState<string | null>(null)
  const [point, setPoint] = useState<Point>({ x: 0, y: 0 })
  const [position, setPosition] = useState<Point | null>(null)
  const [submenu, setSubmenu] = useState(false)
  const pressTimer = useRef<number>(0)
  const pressStart = useRef<Point>({ x: 0, y: 0 })
  const submenuTimer = useRef<number>(0)

  useEffect(() => () => { clearTimeout(pressTimer.current); clearTimeout(submenuTimer.current) }, [])

  const openAt = (id: string, clientX: number, clientY: number) => {
    const box = surface.current!.getBoundingClientRect()
    setTarget(id)
    setPoint({ x: clientX - box.left, y: clientY - box.top })
    setPosition(null) // measure first, then place
  }

  // Place after the menu has been rendered (hidden) and can be measured.
  useLayoutEffect(() => {
    if (!target || position || !menu.current || !surface.current) return
    const box = surface.current.getBoundingClientRect()
    const { offsetWidth: w, offsetHeight: h } = menu.current
    let { x, y } = point
    if (FLIP_TO_FIT) {
      if (x + w > box.width - MARGIN) x -= w // open to the left of the pointer
      if (y + h > box.height - MARGIN) y -= h // open above the pointer
      x = Math.max(MARGIN, Math.min(x, box.width - w - MARGIN))
      y = Math.max(MARGIN, Math.min(y, box.height - h - MARGIN))
    }
    setPosition({ x, y })
    menu.current.focus({ preventScroll: true })
  }, [target, point, position])

  const close = () => {
    setTarget(null)
    setPosition(null)
    setSubmenu(false)
  }

  return (
    <div ref={surface} style={{ position: 'relative' }} onPointerDown={(e) => {
      if (target && !menu.current?.contains(e.target as Node)) close()
    }}>
      <ul role="listbox" aria-label="Files">
        {files.map((file) => (
          <li
            key={file.id}
            role="option"
            aria-selected={target === file.id}
            tabIndex={0}
            onContextMenu={(event) => {
              event.preventDefault() // only on this surface; the browser menu stays elsewhere
              openAt(file.id, event.clientX, event.clientY)
            }}
            onKeyDown={(event) => {
              if ((event.shiftKey && event.key === 'F10') || event.key === 'ContextMenu') {
                event.preventDefault()
                const box = event.currentTarget.getBoundingClientRect()
                openAt(file.id, box.left + box.width / 2, box.bottom - 8)
              }
            }}
            onPointerDown={(event) => {
              if (event.pointerType !== 'touch') return
              const { clientX, clientY } = event
              pressStart.current = { x: clientX, y: clientY }
              pressTimer.current = window.setTimeout(() => openAt(file.id, clientX, clientY), LONG_PRESS_MS)
            }}
            onPointerUp={() => clearTimeout(pressTimer.current)}
            onPointerCancel={() => clearTimeout(pressTimer.current)}
            onPointerMove={(event) => {
              if (Math.hypot(event.clientX - pressStart.current.x, event.clientY - pressStart.current.y) > MOVE_TOLERANCE) clearTimeout(pressTimer.current)
            }}
            style={{ touchAction: 'manipulation', WebkitTouchCallout: 'none' }}
          >
            {file.name}
          </li>
        ))}
      </ul>

      {target ? (
        <div
          ref={menu}
          role="menu"
          aria-label="File actions"
          tabIndex={-1}
          onKeyDown={(event) => {
            const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')]
            const index = items.indexOf(document.activeElement as HTMLElement)
            if (event.key === 'ArrowDown') items[(index + 1) % items.length].focus()
            else if (event.key === 'ArrowUp') items[(index <= 0 ? items.length : index) - 1].focus()
            else if (event.key === 'ArrowRight' && items[index]?.dataset.submenu) setSubmenu(true)
            else if (event.key === 'Escape') {
              close()
              // return focus to the file that opened the menu
            } else return
            event.preventDefault()
          }}
          style={{
            position: 'absolute',
            left: position?.x ?? 0,
            top: position?.y ?? 0,
            visibility: position ? 'visible' : 'hidden',
            transformOrigin: 'top left',
            animation: position ? 'menu-in ${duration}ms cubic-bezier(0.22, 1, 0.36, 1)' : undefined,
          }}
        >
          <div role="menuitem" tabIndex={-1}>Open</div>
          <div role="menuitem" tabIndex={-1}>Duplicate</div>
          <div role="separator" />
          <div
            role="menuitem"
            tabIndex={-1}
            aria-haspopup="menu"
            aria-expanded={submenu}
            data-submenu
            onPointerEnter={() => { submenuTimer.current = window.setTimeout(() => setSubmenu(true), SUBMENU_DELAY_MS) }}
            onPointerLeave={() => clearTimeout(submenuTimer.current)}
          >
            Move to
          </div>
          {submenu ? (
            <div role="menu" aria-label="Move to" style={{ position: 'absolute', left: '100%', top: 0 }}>
              <div role="menuitem" tabIndex={-1}>Archive</div>
              <div role="menuitem" tabIndex={-1}>Project Assets</div>
            </div>
          ) : null}
          <div role="separator" />
          <div role="menuitem" tabIndex={-1}>Move to Trash</div>
        </div>
      ) : null}
    </div>
  )
}`,
      dependencies: ['react'],
      notes: [
        `The demonstration opens its submenu after ${submenuDelay} ms of hover and keeps it open while the pointer travels toward it (a short close delay).`,
        'Focus restoration and the full item activation logic are omitted here for brevity; see the AI prompt for the complete behaviour. For production, use a headless menu such as Radix UI’s ContextMenu or React Aria, which implement these details.',
        'The demonstration keeps the menu inside its own container. In an application, render the menu in the top layer (a popover or a portal) so it cannot be clipped by overflow.',
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Entrance animation: the menu grows out of the pointer position (set transform-origin to the pointer corner).',
      code: `@keyframes menu-in {
  from { opacity: 0; transform: scale(0.96); }
  to   { opacity: 1; transform: scale(1); }
}

[role='menu'] {
  min-width: 224px;
  padding: 4px;
  border-radius: 12px;
  background: var(--popover);
  box-shadow: var(--shadow-popover);
  animation: menu-in ${duration}ms cubic-bezier(0.22, 1, 0.36, 1);
}

[role='menuitem']:focus { background: var(--chip-on); outline: none; }
[role='menuitem'].destructive { color: var(--destructive); }

@media (prefers-reduced-motion: reduce) {
  [role='menu'] { animation: none; }
}`,
    },
  ]
}

function prompt(config: ContextMenuConfig) {
  return `Build an accessible context menu for a file browser.

Surface: a grid of file tiles (role="listbox" with role="option" tiles and a roving tabindex). The menu acts on the file that was right-clicked, focused or long-pressed; select that file first.

Opening: handle the contextmenu event on the tiles only, call preventDefault() there (never on the whole page) and open the menu at the pointer position, converted to the container's coordinate space. Shift+F10 and the ContextMenu key open it for the focused tile (position it relative to the tile and focus the first item). On touch, a long press of ${config.longPressMs} ms opens it: start a timer on pointerdown (touch only), cancel it on pointerup, pointercancel or after about 10 px of movement, and show a small press state (scale 0.97) while it runs.

Placement: render the menu inside the container with position: absolute, measure it once, and ${config.flipToFit ? 'flip it to the left of the pointer and above it when it would cross the right or bottom edge, then clamp it inside the container' : 'place it exactly at the pointer without collision handling (this is the comparison case: it can be clipped at an edge)'}.

Content: items with icons and shortcut hints (Open ↵, Quick Look Space, Duplicate ⌘D, Copy Link ⌘⇧C), separators, a submenu "Move to ›" (Archive, Project Assets, Shared with Team) and a destructive "Move to Trash" item in the destructive colour at the bottom.

Keyboard (WAI-ARIA menu pattern): ArrowDown/ArrowUp move with wrap-around, Home/End jump, Enter or Space activate, ArrowRight on "Move to" opens the submenu and focuses its first item, ArrowLeft or Escape closes the submenu, Escape closes the menu and returns focus to the tile, Tab closes it. Pointer: moving over an item focuses it; hovering "Move to" opens the submenu after ${config.submenuDelay} ms; leaving to another item closes it after a short delay so diagonal pointer paths still reach it.

Semantics: role="menu" / "menuitem" / "separator"; the submenu parent has aria-haspopup="menu", aria-expanded and aria-controls. Announce results ("Moved Monthly Report.pdf to Archive") in a polite live region.

Motion: scale from 0.96 and fade in over ${config.duration} ms with the transform origin at the pointer corner; remove the scale for prefers-reduced-motion. Use design tokens, no portals in the demo (document in comments that a production menu should use the top layer).

Result: a context menu that works with mouse, keyboard and touch, never traps focus and leaves the browser's own menu untouched outside the file area.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<ContextMenuConfig>)
