import { useSyncExternalStore } from 'react'
import { clearHighlights } from './highlights'
import { IGNORE_ATTRIBUTE, selectionQuery } from './search'

/**
 * The find bar's state outside React, so the menu commands (`openFind`, `findNext`…) can reach it. The query
 * outlives the bar: reopening it, and ⌘G-style stepping, reuse the last one.
 */
interface FindState {
  open: boolean
  query: string
  /** Counts the requests to put the focus into the field and select its text. */
  focusRequests: number
}

let state: FindState = { open: false, query: '', focusRequests: 0 }
let returnTo: HTMLElement | null = null
/** Set by the mounted bar: moves to the next (1) or previous (-1) match. */
let stepper: ((direction: 1 | -1) => void) | null = null
const listeners = new Set<() => void>()

function set(next: Partial<FindState>) {
  state = { ...state, ...next }
  for (const listener of listeners) listener()
}

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getState() {
  return state
}

export function useFindState() {
  return useSyncExternalStore(subscribe, getState, getState)
}

export function setQuery(query: string) {
  set({ query })
}

export function registerStepper(next: ((direction: 1 | -1) => void) | null) {
  stepper = next
}

function inBar(element: Element | null) {
  return !!element?.closest(`[role="search"][${IGNORE_ATTRIBUTE}]`)
}

function openBar(prefill: boolean) {
  if (state.open) {
    set({ focusRequests: state.focusRequests + 1 })
    return
  }
  const active = document.activeElement
  returnTo = active instanceof HTMLElement && active !== document.body && !inBar(active) ? active : null
  const selected = prefill ? selectionQuery(window.getSelection()) : ''
  set({ open: true, query: selected || state.query, focusRequests: state.focusRequests + 1 })
}

/** Opens the bar (pre-filled with the selection), or selects the field's text when it is open. */
export function openFind() {
  openBar(true)
}

/** The next match; opens the bar with the last query when it is closed. */
export function findNext() {
  if (!state.open) openBar(false)
  else stepper?.(1)
}

export function findPrevious() {
  if (!state.open) openBar(false)
  else stepper?.(-1)
}

/** Closes the bar, removes the highlights and gives the focus back to where it was. */
export function closeFind() {
  if (!state.open) return
  const active = document.activeElement
  clearHighlights()
  if (returnTo?.isConnected && (!active || active === document.body || inBar(active))) returnTo.focus({ preventScroll: true })
  returnTo = null
  set({ open: false })
}

/** For tests: back to the start. */
export function resetFind() {
  state = { open: false, query: '', focusRequests: 0 }
  returnTo = null
  stepper = null
}
