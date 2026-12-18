import { useRef } from 'react'

/**
 * Radix dialogs return focus only to a Dialog.Trigger. Dialogs opened from shortcuts, the command
 * palette or application state have none, so focus would fall back to <body>. These handlers
 * remember the element that had focus when the dialog opened and return focus to it on close.
 */
export function useFocusReturn(handlers: { onOpenAutoFocus?: (event: Event) => void; onCloseAutoFocus?: (event: Event) => void } = {}) {
  const returnTo = useRef<HTMLElement | null>(null)
  return {
    onOpenAutoFocus: (event: Event) => {
      // Called before focus moves into the dialog: activeElement is still the opener.
      const active = document.activeElement
      returnTo.current = active instanceof HTMLElement && active !== document.body ? active : null
      handlers.onOpenAutoFocus?.(event)
    },
    onCloseAutoFocus: (event: Event) => {
      handlers.onCloseAutoFocus?.(event)
      if (event.defaultPrevented) return
      const target = returnTo.current
      returnTo.current = null
      if (target && target.isConnected && !target.closest('[inert]') && target.getClientRects().length > 0) {
        event.preventDefault()
        target.focus({ preventScroll: true })
      }
    },
  }
}
