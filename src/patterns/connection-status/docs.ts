import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ConnectionStatusConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A connection status banner tells the user that the application cannot reach its server, what that means for their work, and when things are back to normal. It replaces silent failures with a visible, calm state.',
    howItWorks:
      'When connectivity is lost a banner slides in (“You’re offline. Changes will sync when you reconnect.”). Edits continue locally and are counted in a queue. Actions that need the network are disabled with an explanation. When connectivity returns the app retries with growing delays (exponential back-off), then confirms the result (“Back online · 3 changes synced”) and hides the banner after a few seconds.',
    trigger: 'A change in connectivity, or a request failing because the network is unavailable.',
    whyUseful:
      'Without a status the interface looks normal while saves, shares and refreshes fail or are lost. A clear state lets people decide what to do and trust that their work will not disappear.',
    userExperience: 'A single, quiet strip explains the situation. The user keeps working, sees how many changes are waiting, and is told when they have been synced.',
    commonlyUsed: ['Note-taking and document editors', 'Mobile and field apps with unreliable connections', 'Chat and collaboration tools', 'Dashboards with live data'],
  },
  technical: {
    animationProperties: ['grid-template-rows 0fr → 1fr (banner height)', 'opacity', 'transform for the connectivity switch in the demo'],
    implementationTechniques: [
      'Connectivity hints: navigator.onLine plus the window “online” and “offline” events. The value is a browser heuristic: false is a strong hint that the device is offline, but true only means a network interface appears connected. It does not prove that your server or the internet is reachable.',
      'Treat real request failures as the source of truth: when a fetch fails with a network error, enter the offline state; confirm recovery by a successful request (for example a lightweight health check), not by the online event alone.',
      'Queue changes locally (in memory, IndexedDB or a service-worker outbox) and replay them in order when the connection returns; make replays idempotent.',
      'Retry with exponential back-off (for example 1 s, 2 s, 4 s, 8 s with a cap and some jitter) so that many clients do not reconnect at the same instant.',
      'Reserve the banner’s place in a container whose height animates (grid rows 0fr → 1fr) and keep a live region mounted so that text changes are announced.',
    ],
    suggestedTiming: 'Banner transition 200–300 ms. Keep the “back online” confirmation visible for roughly 2–4 seconds. Back-off steps grow geometrically.',
    suggestedEasing: 'ease-out for the banner; no bounce.',
    performance: ['The banner animates one container; the queue counter is plain text.', 'Do not poll aggressively while offline: back off, and stop retrying when the tab is hidden if your design allows it.'],
    accessibility: [
      'Put the message in an element with role="status" (or aria-live="polite") that exists before the text changes, so screen readers announce it without interrupting.',
      'Do not convey the state with colour or an icon alone; the text carries the message.',
      'When disabling an action, state why next to it (aria-describedby) rather than leaving it silently inert.',
      'Every control that changes connectivity in the demo is a real button or switch with a visible focus ring.',
    ],
    compatibility: [
      'navigator.onLine and the online/offline events are widely available, but MDN describes the value as unreliable: use it for hints and do not disable features solely on its basis.',
    ],
  },
  bestPractices: {
    whenToUse: ['Apps where users create or edit data that must reach a server', 'Products used on unreliable networks', 'Any feature that depends on live data'],
    whenNotToUse: ['Static content that works the same offline', 'Short-lived blips that recover before the user notices (delay the banner slightly or skip it)'],
    recommendedBehavior: [
      'Say what is happening and what will happen next, in plain language.',
      'Keep local work usable and show how much is waiting to sync.',
      'Disable only what truly needs the network and explain why.',
      'Confirm recovery with the number of synced changes, then get out of the way.',
    ],
    commonMistakes: [
      'Trusting navigator.onLine === true as proof that the server is reachable',
      'A permanent red banner that never goes away after recovery',
      'Silently dropping edits made while offline',
      'Retrying at a fixed fast interval and hammering a recovering server',
    ],
    mobile: ['Place the banner at the top of the content or above the tab bar; keep the text short and the queue counter readable at small sizes.'],
    reducedMotion: 'The banner height change becomes a short opacity change (about 120 ms) and the switch moves without animation; the text, the queue counter and the confirmation carry all information.',
  },
  useCases: [
    { context: 'Notes and documents', example: 'Edits continue offline and sync when the connection returns.' },
    { context: 'Field service', example: 'Technicians fill in forms in areas with poor coverage and see what is still queued.' },
    { context: 'Collaboration tools', example: 'The editor shows that live collaboration is paused until it can reconnect.' },
  ],
  references: [
    { title: 'Navigator: onLine property', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/onLine', source: 'MDN' },
    { title: 'Window: online event', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/online_event', source: 'MDN' },
    { title: 'Live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'Status messages (WCAG 4.1.3)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
  ],
}

export function implementation(config: ConnectionStatusConfig): ImplementationExample[] {
  const { retryBase, syncedDuration } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A hook that combines the browser’s online/offline hints with real request failures, retries with exponential back-off and exposes a status for the banner.',
      code: `import { useCallback, useEffect, useRef, useState } from 'react'

type Status = 'online' | 'offline' | 'reconnecting' | 'synced'

const RETRY_BASE = ${retryBase}      // ms, doubles on every failed attempt
const SYNCED_VISIBLE = ${syncedDuration} // ms

async function checkServer(): Promise<boolean> {
  try {
    const response = await fetch('/api/health', { cache: 'no-store' })
    return response.ok
  } catch {
    return false
  }
}

export function useConnectionStatus(flushQueue: () => Promise<number>) {
  const [status, setStatus] = useState<Status>(navigator.onLine ? 'online' : 'offline')
  const [synced, setSynced] = useState(0)
  const run = useRef(0)
  const timer = useRef<number>(0)

  const reconnect = useCallback(async () => {
    const id = ++run.current
    setStatus('reconnecting')
    for (let attempt = 0; ; attempt++) {
      const reachable = await checkServer()
      if (run.current !== id) return // went offline again (or a newer attempt started) while waiting
      if (reachable) break
      await new Promise((resolve) => (timer.current = window.setTimeout(resolve, RETRY_BASE * 2 ** attempt)))
      if (run.current !== id) return
    }
    const count = await flushQueue()
    if (run.current !== id) return
    setSynced(count)
    setStatus('synced')
    timer.current = window.setTimeout(() => run.current === id && setStatus('online'), SYNCED_VISIBLE)
  }, [flushQueue])

  useEffect(() => {
    // navigator.onLine is only a hint: false means offline for sure, true does not prove the server is reachable.
    const offline = () => { run.current++; clearTimeout(timer.current); setStatus('offline') }
    window.addEventListener('offline', offline)
    window.addEventListener('online', reconnect)
    return () => {
      run.current++ // an unmounted hook must not set state or keep retrying
      clearTimeout(timer.current)
      window.removeEventListener('offline', offline)
      window.removeEventListener('online', reconnect)
    }
  }, [reconnect])

  // A failed request ends a running reconnect too: bump the run id so it stops instead of overwriting 'offline'.
  const reportFetchFailure = useCallback(() => { run.current++; clearTimeout(timer.current); setStatus('offline') }, [])

  return { status, synced, reportFetchFailure, reconnect }
}`,
      notes: ['The back-off is shown unbounded for clarity; cap it (for example at 30 s) and add jitter in production.', 'Also call reportFetchFailure() when a real request fails with a network error.'],
    },
    {
      id: 'css',
      label: 'CSS (banner)',
      language: 'css',
      explanation: 'The banner’s height is reserved only while it is shown, using an animatable grid row. Keep the live region in the DOM.',
      code: `.connection-region {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 300ms cubic-bezier(0.22, 1, 0.36, 1);
}
.connection-region[data-open] { grid-template-rows: 1fr; }
.connection-region > div { min-height: 0; overflow: hidden; }

.connection-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: color-mix(in oklab, #eda100 18%, white);
  opacity: 0;
  transition: opacity 300ms ease-out;
}
.connection-region[data-open] .connection-banner { opacity: 1; }

@media (prefers-reduced-motion: reduce) {
  .connection-region { transition: none; }
  .connection-banner { transition-duration: 120ms; }
}`,
      notes: ['<div class="connection-region" role="status" aria-live="polite"><div><div class="connection-banner">…</div></div></div>'],
    },
  ]
}

export function prompt(config: ConnectionStatusConfig): string {
  const { retryBase, failedAttempts, syncedDuration } = config
  return `Implement a connection status banner for a notes application.

Behaviour
- Offline: a banner expands under the header with "You’re offline. Changes will sync when you reconnect." Edits stay possible and are counted in a "N queued" pill. Actions that need the network (Share link, Export PDF) are disabled and an explanation ("Needs a connection.") is linked with aria-describedby.
- Reconnecting: show "Reconnecting… attempt N" with a spinner. If an attempt fails (${failedAttempts === 0 ? 'none fail in this configuration' : `the first ${failedAttempts} fail in this demonstration`}) show "Still can’t reach the server. Retrying in X s (attempt N+1)" and wait with exponential back-off, starting at ${retryBase} ms and doubling each time.
- Recovered: show "Back online · N changes synced" in a success style and hide the banner after ${syncedDuration} ms.
- In the demo connectivity is simulated with a switch; in production combine navigator.onLine and the window online/offline events as hints with real request failures. navigator.onLine === true does not prove internet access, so confirm recovery with a successful request.
- Without this pattern the app fails silently: edits are lost and nothing explains why.

Accessibility and performance
- The banner lives in a role="status" (aria-live="polite") region that stays mounted; the message is text, not only colour or an icon.
- With prefers-reduced-motion: reduce, replace the height animation by a short opacity change.
- Animate only the grid row height and opacity; do not poll aggressively.

Final result: a calm banner that explains the situation, tracks queued work and confirms recovery.`
}
