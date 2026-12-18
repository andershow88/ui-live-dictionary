import { flushSync } from 'react-dom'

type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => { finished: Promise<void>; ready: Promise<void> }
}

/**
 * Runs a DOM-changing update inside a same-document View Transition when supported and when
 * motion is allowed; falls back to an immediate update otherwise (spec §18, §29: card → inspector
 * continuity). Elements that share a `view-transition-name` morph between the two states.
 */
export function withViewTransition(update: () => void) {
  const doc = document as ViewTransitionDocument
  const reduced = document.documentElement.dataset.reducedMotion === 'true'
  if (typeof doc.startViewTransition !== 'function' || reduced || document.visibilityState !== 'visible') {
    update()
    return
  }
  try {
    doc.startViewTransition(() => {
      flushSync(update)
    })
  } catch {
    update()
  }
}

export const previewTransitionName = (slug: string) => `preview-${slug}`
