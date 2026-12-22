import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { AutosaveStatusConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'An autosave status indicator is the small piece of text and icon in a document or form header that tells people what is happening to their edits: unsaved, saving, saved, failed or kept offline. It replaces the Save button and the doubt that comes with it.',
    howItWorks:
      'Every edit restarts a debounce timer. When the pause is long enough a save starts and the status reads "Saving…", then "Saved". If the save fails the status offers "Retry" and schedules automatic retries with exponential back-off. If the device is offline the edits stay in the editor (and, in a real product, in local storage) and the status says so; when the connection returns the pending changes are saved. The demo simulates connectivity and server errors with two switches; it does not use the network.',
    trigger: 'Editing content, a save finishing or failing, and connectivity changing.',
    whyUseful:
      'People stop worrying about losing work, never have to remember to save, and always know whether the latest edit is safe. Failure and offline states are explained instead of silently dropping changes.',
    userExperience:
      'While typing nothing flashes. A moment after the last keystroke the status shows a quiet spinner and then "Saved · just now". If something goes wrong the status turns into a clear message with a Retry button and a countdown.',
    commonlyUsed: ['Document and note editors', 'Design and whiteboard tools', 'Long forms and drafts', 'Settings pages with auto-applied changes'],
  },
  technical: {
    animationProperties: ['opacity (status change)', 'transform: rotate (spinner, only while saving)'],
    implementationTechniques: [
      'A small state machine: saved, dirty, saving, error, offline',
      'Debounce saves and restart the timer on every edit; track a version number so edits made during a save trigger another save',
      'Exponential back-off for automatic retries (the demo doubles the delay up to a cap) plus a manual Retry button',
      'Keep edits locally while offline and flush them when the connection returns; navigator.onLine and the online/offline events are hints, not guarantees, so also handle failed requests',
      'A separate polite live region for selected messages; the visible status itself is not a live region',
    ],
    suggestedTiming: 'Debounce 500–1500 ms; keep "Saving…" visible for at least a few hundred milliseconds so it is noticeable; retry delays starting at a few seconds.',
    suggestedEasing: 'ease-out for the status fade.',
    performance: ['Debouncing limits requests to one per pause. The spinner is the only repeating animation and only runs during a save.'],
    accessibility: [
      'Announce saved, failed and offline results through a polite live region (role="status"); do not announce "Saving…" or every keystroke.',
      'Use text as well as icons and colour for every state.',
      'The Retry control is a real button with a visible focus ring.',
      'Do not move focus when the status changes.',
      'Say what happens to the edits when offline ("changes kept on this device") only if that is true in your product.',
    ],
    compatibility: [
      'navigator.onLine and the online/offline events report whether the browser thinks it has a network connection; a true value does not prove your server is reachable, so always treat failed requests as the source of truth.',
    ],
  },
  bestPractices: {
    whenToUse: ['Editing surfaces where losing work would hurt.', 'Drafts and long forms.', 'Any interface that saves without a button.'],
    whenNotToUse: [
      'Destructive or irreversible changes that need explicit confirmation.',
      'Short forms where a clear submit button is expected.',
    ],
    recommendedBehavior: [
      'Save on a debounce and on blur or navigation, not per keystroke.',
      'Always show the current state in text, in a stable position without layout shift.',
      'Offer Retry and retry automatically with back-off.',
      'Be honest: only claim "kept on this device" if the edits really are stored locally.',
      'Announce outcomes politely and sparingly.',
    ],
    commonMistakes: [
      'Autosaving with no visible status.',
      'Showing "Saved" before the server confirmed.',
      'Announcing every save to screen readers.',
      'Dropping edits silently when offline or failing.',
      'A status that appears and disappears so fast it cannot be read.',
    ],
    mobile: ['Keep the status short; it shares the header with the title.', 'Mobile connections drop often, so back-off and offline handling matter more.'],
    reducedMotion:
      'The status text changes instantly or with a very short fade; the spinner is replaced by a static "Saving…" label if needed. State is always conveyed by text.',
  },
  useCases: [
    { context: 'Document editor', example: 'Saved · just now next to the title while writing notes.' },
    { context: 'Design tool', example: 'Offline — changes kept on this device when the connection drops.' },
    { context: 'Long form', example: 'Draft saved automatically with a Retry when the server is unreachable.' },
  ],
  references: [
    { title: 'Live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'Navigator.onLine', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine', source: 'MDN' },
    { title: 'Window: online event', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event', source: 'MDN' },
    { title: 'AbortController', url: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController', source: 'MDN' },
    { title: 'Understanding Status Messages', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
    { title: 'Response times: the 3 important limits', url: 'https://www.nngroup.com/articles/response-times-3-important-limits/', source: 'Nielsen Norman Group' },
  ],
}

export function implementation(config: AutosaveStatusConfig): ImplementationExample[] {
  const code = `import { useEffect, useRef, useState } from 'react'

type Status = 'saved' | 'dirty' | 'saving' | 'error' | 'offline'

const DEBOUNCE_MS = ${config.debounce}
const RETRY_BASE_MS = ${config.retryDelay}
const backoff = (attempt: number) => Math.min(30_000, RETRY_BASE_MS * 2 ** (attempt - 1))

export function useAutosave(save: (value: string) => Promise<void>) {
  const [status, setStatus] = useState<Status>('saved')
  const [announcement, setMessage] = useState('')
  // The same text twice in a row is not announced again: a trailing no-break space makes it a change.
  const setAnnouncement = (text: string) => setMessage((current) => (current === text ? \`\${text}\\u00A0\` : text))
  const latest = useRef('')
  const version = useRef(0)
  const attempts = useRef(0)
  const saving = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  async function flush() {
    if (saving.current) return                        // one save at a time; an edit during it is saved right after
    if (!navigator.onLine) {
      setStatus('offline')
      setAnnouncement('You are offline. Changes are kept on this device.')
      return
    }
    const started = version.current
    saving.current = true
    setStatus('saving')
    try {
      await save(latest.current)
      attempts.current = 0
      if (version.current !== started) return schedule()   // edited during the save
      setStatus('saved')
      setAnnouncement('All changes saved.')
    } catch {
      attempts.current += 1
      setStatus('error')
      setAnnouncement('Could not save changes. Retrying soon.')
      timer.current = setTimeout(flush, backoff(attempts.current))
    } finally {
      saving.current = false
    }
  }

  function schedule() {
    clearTimeout(timer.current)
    setStatus('dirty')
    timer.current = setTimeout(flush, DEBOUNCE_MS)
  }

  useEffect(() => {
    const online = () => { if (version.current) void flush() }
    window.addEventListener('online', online)
    return () => { window.removeEventListener('online', online); clearTimeout(timer.current) }
  }, [])

  return {
    status,
    announcement,                  // render inside <div role="status" aria-live="polite" className="sr-only">
    retry: flush,                  // wire to the Retry button
    onChange(value: string) { latest.current = value; version.current += 1; schedule() },
  }
}`
  return [{ id: 'react', label: 'React + TypeScript', language: 'tsx', code, explanation: `A hook that debounces saves (${config.debounce} ms), retries with exponential back-off from ${config.retryDelay} ms and reports one of five states.`, notes: ['Persist unsaved edits locally (for example in IndexedDB) if you promise that they are kept on the device.', 'Render the visible status separately from the live region so keystrokes are never announced.'] }]
}

export function prompt(config: AutosaveStatusConfig): string {
  return `Build an autosave status indicator for a document editor header in React + TypeScript.

Behaviour: edits are saved automatically after ${config.debounce} ms without typing (restart the timer on every edit; edits made during a save trigger another save). The status shows one of: "Unsaved changes" (small dot), "Saving…" (spinner only while saving; the simulated save takes about ${config.saveDuration} ms), "Saved · just now" (check), "Couldn’t save" with a Retry button and "in Ns" countdown (automatic retries with exponential back-off starting at ${config.retryDelay / 1000} s, doubling, capped at 30 s), and "Offline — changes kept on this device" (changes are queued while offline and saved when the connection returns).

The demo includes two switches, "Offline" and "Server error", that simulate these conditions locally; never claim real network use and say so in the UI label.

Accessibility: the visible status is plain text with an icon (not colour only); a separate visually hidden polite live region (role="status") announces only outcomes — saved, failed, offline, back online — never "Saving…" and never keystrokes. Retry is a real button with a visible focus ring. Do not move focus when the status changes. Status changes fade in over ~150 ms; with prefers-reduced-motion apply them instantly.`
}
