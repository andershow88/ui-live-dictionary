import { useEffect } from 'react'
import { useLatest } from '@/engine/react/hooks'

/**
 * Keyboard shortcut guard (spec §20, §23): shortcuts never fire while typing, never react to
 * synthetic events (the simulated pointer dispatches untrusted KeyboardEvents), never fire for
 * keys aimed at a demonstration or a focused control, and pause while a modal dialog is open.
 */
export function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return false
  if (target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="textbox"], [role="combobox"], [role="searchbox"]')) return true
  return false
}

export function isInsideDemo(target: EventTarget | null) {
  return target instanceof Element && !!target.closest('[data-demo-root]')
}

/** True for targets inside a demo that the automatic demonstration is currently driving. */
export function isInsideDrivenDemo(target: EventTarget | null) {
  return target instanceof Element && !!target.closest('[data-demo-root][data-demo-driven]')
}

export function isControlTarget(target: EventTarget | null) {
  return (
    target instanceof Element &&
    !!target.closest('button, a[href], [role="button"], [role="switch"], [role="checkbox"], [role="radio"], [role="tab"], [role="menuitem"], [role="option"], [role="slider"], summary')
  )
}

/**
 * True while a layer of the shell is open (a dialog, a menu, a select). A demonstration shows dialogs, menus and
 * listboxes of its own: those are content, not a layer over the application, and leave the shortcuts alone.
 */
export function modalOpen() {
  const layers = document.querySelectorAll(
    '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [role="menu"][data-state="open"], [role="listbox"][data-state="open"]',
  )
  for (const layer of layers) if (!layer.closest('[data-demo-root]')) return true
  return false
}

/**
 * The `onEscapeKeyDown` of every layer of the shell (dialog, menu, popover, select, tooltip). Escape that the script
 * of a demonstration presses belongs to the demonstration: it closes what the demo shows and leaves the layer the
 * person has open alone (Quick Look would otherwise close itself with the demo that plays inside it). `handler`
 * gets the person's Escape.
 */
export function ignoreScriptedEscape(handler?: (event: KeyboardEvent) => void) {
  return (event: KeyboardEvent) => {
    // Prevented for the layer only: a scripted key has no default action, and no demo reads the flag.
    if (!event.isTrusted) event.preventDefault()
    else handler?.(event)
  }
}

export interface ShortcutOptions {
  /** Allow while a control (button, tab, slider…) has focus — for keys that controls don't use. */
  allowOnControls?: boolean
  /** Allow while a dialog/menu is open. */
  allowInModal?: boolean
}

export function shouldHandleShortcut(event: KeyboardEvent, options: ShortcutOptions = {}) {
  if (!event.isTrusted) return false
  if (event.defaultPrevented || event.isComposing) return false
  // Focus inside a demo that the automatic demonstration drives was put there by the script, not
  // by the user: playback shortcuts apply (the stage keeps the keystrokes away from the demo).
  if (isInsideDrivenDemo(event.target)) return options.allowInModal || !modalOpen()
  if (isTypingTarget(event.target)) return false
  if (isInsideDemo(event.target)) return false
  if (!options.allowOnControls && isControlTarget(event.target)) return false
  if (!options.allowInModal && modalOpen()) return false
  return true
}

export type ShortcutMap = Record<string, (event: KeyboardEvent) => void>

/**
 * Key descriptors: "mod+k", "shift+r", "r", "space", "arrowleft", "escape", "?".
 * `mod` is ⌘ on macOS and Ctrl elsewhere. The other of the two is named as well: with it a key belongs to the system or
 * the browser (Ctrl+F on a Mac moves the cursor), so it is no plain "f".
 */
export function eventToDescriptor(event: KeyboardEvent) {
  const parts: string[] = []
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
  if (isMac ? event.metaKey : event.ctrlKey) parts.push('mod')
  if (isMac ? event.ctrlKey : event.metaKey) parts.push(isMac ? 'ctrl' : 'meta')
  if (event.altKey) parts.push('alt')
  let key = event.key.toLowerCase()
  if (key === ' ') key = 'space'
  if (event.shiftKey && key.length > 1) parts.push('shift')
  else if (event.shiftKey && /^[a-z]$/.test(key)) parts.push('shift')
  parts.push(key)
  return parts.join('+')
}

export function useShortcuts(map: ShortcutMap, options: ShortcutOptions & { enabled?: boolean; modifierShortcuts?: string[] } = {}) {
  const latest = useLatest({ map, options })
  useEffect(() => {
    if (options.enabled === false) return
    const onKeyDown = (event: KeyboardEvent) => {
      const descriptor = eventToDescriptor(event)
      const handler = latest.current.map[descriptor]
      if (!handler) return
      const isModifierCombo = descriptor.startsWith('mod+')
      // ⌘K / ⌘B work everywhere (also while typing), but never for synthetic events.
      if (isModifierCombo) {
        if (!event.isTrusted) return
      } else if (!shouldHandleShortcut(event, latest.current.options)) {
        return
      }
      event.preventDefault()
      handler(event)
    }
    // Keys aimed at a driven demo are handled in the capture phase, before the stage isolates them.
    const onKeyDownCapture = (event: KeyboardEvent) => {
      if (isInsideDrivenDemo(event.target)) onKeyDown(event)
    }
    const onKeyDownBubble = (event: KeyboardEvent) => {
      if (!isInsideDrivenDemo(event.target)) onKeyDown(event)
    }
    window.addEventListener('keydown', onKeyDownCapture, true)
    window.addEventListener('keydown', onKeyDownBubble)
    return () => {
      window.removeEventListener('keydown', onKeyDownCapture, true)
      window.removeEventListener('keydown', onKeyDownBubble)
    }
  }, [latest, options.enabled])
}
