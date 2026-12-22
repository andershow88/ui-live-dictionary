import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ToastStackConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A toast is a brief, non-blocking message that reports the result of an action. A toast stack keeps several of them at once: the newest in front, older ones receding behind with a small offset and scale, so that nothing is lost when notifications arrive in quick succession.',
    howItWorks:
      'Toasts are positioned in a corner container. Each toast is translated by its index multiplied by an offset and scaled down by its index multiplied by a step, which produces depth. While the pointer or focus is on the stack, the toasts are laid out at full size with a gap and every timer is paused. A toast leaves through its close button, a horizontal swipe, or when its lifetime ends. The toasts behind then move forward.',
    trigger: 'An action finishing or failing: saving, exporting, checking for updates, a connection change.',
    whyUseful:
      'Toasts give feedback without interrupting the task. Stacking keeps several messages available instead of overwriting each other, and pause-on-hover gives users the time to read.',
    userExperience: 'Messages slide in at the corner, neatly layered. Hovering reveals all of them; they disappear on their own or on request.',
    commonlyUsed: ['Confirmation of saves and sends', 'Export and upload completion', 'Connection and sync status', 'Undo opportunities after destructive actions'],
  },
  technical: {
    animationProperties: ['transform: translate() scale()', 'opacity', 'transform-origin: bottom center', 'scaleX on the countdown bar'],
    implementationTechniques: [
      'Newest-first list; index drives translateY, scale and z-index',
      'Fixed toast height so the expanded layout can be computed without measuring',
      'Hover and focus expansion with a container that grows to cover the expanded stack',
      'Per-toast countdown that is paused while the stack is hovered or focused',
      'Pointer-event swipe with a distance threshold, snapping back below it',
      'ARIA live regions: role="status" (polite) for success and info, role="alert" for errors',
    ],
    suggestedTiming: 'Enter and reposition 300–400 ms; exit 200–250 ms. Lifetime 4–6 s for short messages, longer for messages with actions.',
    suggestedEasing: 'cubic-bezier(0.22, 1, 0.36, 1) for movement; ease-out for opacity.',
    performance: [
      'Animate transform and opacity only.',
      'Update the countdown bar through a ref or CSS animation, not through React state on every frame.',
      'Limit the number of toasts that stay alive (for example 3–5) and dismiss the oldest first.',
    ],
    accessibility: [
      'Announce toasts through a live region: role="status" for non-urgent messages and role="alert" for errors.',
      'Do not rely on auto-dismiss for information the user must act on; WCAG requires enough time to read content that disappears. Pausing on hover and focus helps, and long-lived or persistent toasts may be needed.',
      'Every toast needs a keyboard-reachable close button. Swiping is an additional gesture, never the only way.',
      'Do not move focus into a toast when it appears; keep it where the user is working.',
      'With prefers-reduced-motion: reduce, fade instead of sliding and avoid depth animations.',
    ],
  },
  bestPractices: {
    whenToUse: ['Short confirmations and status changes that need no decision', 'Results of background work (export, sync)', 'Optional undo after an action'],
    whenNotToUse: ['Errors that block the task or need a decision (use inline messages or a dialog)', 'Long or critical messages the user must not miss', 'Messages that depend on being read in full within seconds'],
    recommendedBehavior: [
      'Keep messages to one short sentence plus an optional detail.',
      'Use distinct types (success, info, warning, error) with an icon in addition to colour.',
      'Pause timers on hover and focus and resume afterwards.',
      'Cap the visible stack and merge or replace duplicate messages.',
    ],
    commonMistakes: [
      'Toasts that vanish before they can be read',
      'Conveying important errors only through a toast',
      'Stacking without a limit, which covers the interface',
      'Dismiss gestures with no button alternative',
    ],
    mobile: ['Place toasts where they do not cover primary controls (often the top or above the bottom navigation). Swiping toward the nearest screen edge is a natural dismissal.'],
    reducedMotion: 'Replace the slide and depth transitions with a short fade; keep expiry and pause-on-hover unchanged.',
  },
  useCases: [
    { context: 'Editors', example: '“Changes saved successfully” after saving a document.' },
    { context: 'File and report tools', example: '“Your export is ready” with a download action.' },
    { context: 'Connected apps', example: '“Connection lost” followed by “Connection restored”.' },
  ],
  interpretationNote:
    '“Toast” is the common industry name (snackbar in Material Design). The stacked, hover-expanding variant shown here follows the style popularised by libraries such as Sonner; it is not a standardised component.',
  references: [
    { title: 'ARIA: status role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role', source: 'MDN' },
    { title: 'ARIA: alert role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/alert_role', source: 'MDN' },
    { title: 'Understanding Success Criterion 2.2.1: Timing Adjustable', url: 'https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html', source: 'WCAG' },
    { title: 'Understanding Success Criterion 4.1.3: Status Messages', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'WCAG' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'Snackbars', url: 'https://m3.material.io/components/snackbar/overview', source: 'Material Design' },
  ],
}

export function implementation(config: ToastStackConfig): ImplementationExample[] {
  const { maxVisible, lifetime, offset, scaleStep, expandOnHover } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A dependency-free toast stack with depth, hover expansion, pause on hover, swipe to dismiss and auto-expiry.',
      code: `import { useEffect, useRef, useState } from 'react'

type ToastType = 'success' | 'info' | 'warning' | 'error'
type Toast = { id: number; type: ToastType; title: string; description?: string }

const MAX_VISIBLE = ${maxVisible}
const LIFETIME = ${lifetime}   // ms
const OFFSET = ${offset}       // px each older toast peeks out
const SCALE_STEP = ${scaleStep}
const HEIGHT = 68
const GAP = 10

let nextId = 1
const listeners = new Set<(t: Toast) => void>()
export const toast = (type: ToastType, title: string, description?: string) =>
  listeners.forEach((l) => l({ id: nextId++, type, title, description }))

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const [expanded, setExpanded] = useState(false)
  const remaining = useRef(new Map<number, number>())

  useEffect(() => {
    const add = (t: Toast) => {
      remaining.current.set(t.id, LIFETIME)
      setToasts((current) => [t, ...current].slice(0, MAX_VISIBLE))
    }
    listeners.add(add)
    return () => void listeners.delete(add)
  }, [])

  // One timer for all toasts; paused while the stack is expanded (hover or focus).
  useEffect(() => {
    if (expanded || toasts.length === 0) return
    let last = performance.now()
    const id = setInterval(() => {
      const now = performance.now()
      const dt = now - last
      last = now
      const expired: number[] = []
      for (const t of toasts) {
        const left = (remaining.current.get(t.id) ?? LIFETIME) - dt
        remaining.current.set(t.id, left)
        if (left <= 0) expired.push(t.id)
      }
      if (expired.length) setToasts((current) => current.filter((t) => !expired.includes(t.id)))
    }, 100)
    return () => clearInterval(id)
  }, [expanded, toasts])

  const dismiss = (id: number) => setToasts((current) => current.filter((t) => t.id !== id))
  const count = toasts.length

  return (
    <section
      aria-label="Notifications"
      className="fixed right-6 bottom-6 w-[340px]"
      style={{ height: ${expandOnHover ? 'expanded ? count * (HEIGHT + GAP) : HEIGHT + (count - 1) * OFFSET' : 'HEIGHT + (count - 1) * OFFSET'} }}
${expandOnHover ? `      onPointerEnter={() => setExpanded(true)}
      onPointerLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false) }}` : ''}
    >
      {toasts.map((t, i) => (
        <ToastItem
          key={t.id}
          toast={t}
          style={{
            zIndex: 50 - i,
            transformOrigin: 'bottom center',
            transform: ${expandOnHover ? '`translateY(${expanded ? -i * (HEIGHT + GAP) : -i * OFFSET}px) scale(${expanded ? 1 : 1 - i * SCALE_STEP})`' : '`translateY(${-i * OFFSET}px) scale(${1 - i * SCALE_STEP})`'},
            transition: 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 250ms',
          }}
          showContent={${expandOnHover ? 'expanded || ' : ''}i === 0}
          onDismiss={() => dismiss(t.id)}
        />
      ))}
    </section>
  )
}

function ToastItem({ toast, style, showContent, onDismiss }: { toast: Toast; style: React.CSSProperties; showContent: boolean; onDismiss: () => void }) {
  const start = useRef<number | null>(null)
  const [dx, setDx] = useState(0)
  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className="absolute right-0 bottom-0 h-[68px] w-full touch-pan-y rounded-xl border bg-popover p-3 shadow-lg"
      style={{ ...style, translate: \`\${dx}px 0\`, opacity: 1 - Math.min(0.5, dx / 240) }}
      onPointerDown={(e) => {
        if (e.button !== 0 || (e.target as HTMLElement).closest('button')) return // a captured press would take the button's click away
        start.current = e.clientX
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => start.current !== null && setDx(Math.max(0, e.clientX - start.current))}
      onPointerUp={() => { if (start.current !== null && dx > 70) onDismiss(); start.current = null; setDx(0) }}
      onPointerCancel={() => { start.current = null; setDx(0) }}
    >
      <div style={{ opacity: showContent ? 1 : 0, transition: 'opacity 200ms' }}>
        <strong>{toast.title}</strong>
        {toast.description && <p className="text-sm text-muted-foreground">{toast.description}</p>}
        <button aria-label="Dismiss" onClick={onDismiss} className="absolute top-2 right-2">×</button>
      </div>
    </div>
  )
}`,
      notes: ['Mount the toast with an entrance animation (for example element.animate from translateY(60%) and opacity 0).', 'Add a prefers-reduced-motion branch that removes the scale and uses opacity only.'],
    },
    {
      id: 'sonner',
      label: 'Sonner',
      language: 'tsx',
      dependencies: ['sonner'],
      explanation: 'Sonner implements this pattern (stacking, hover expansion, swipe, pause on hover). The props below mirror the live configuration.',
      code: `import { Toaster, toast } from 'sonner'

export function App() {
  return (
    <>
      <button onClick={() => toast.success('Changes saved successfully')}>Save</button>
      <button onClick={() => toast.info('Your export is ready')}>Export</button>
      <button onClick={() => toast.warning('Update available')}>Check for updates</button>
      <button onClick={() => toast.error('Connection lost')}>Go offline</button>

      <Toaster
        position="bottom-right"
        visibleToasts={${maxVisible}}
        duration={${lifetime}}
        expand={false}   // a collapsed stack still expands on hover; true keeps it expanded
        closeButton
      />
    </>
  )
}`,
      notes: ['Sonner’s own depth offset and scale are fixed internally; the offset and scale parameters of this demo apply to the dependency-free version.'],
    },
  ]
}

export function prompt(config: ToastStackConfig): string {
  const { maxVisible, lifetime, offset, scaleStep, expandOnHover } = config
  return `Implement a stacked toast notification system for the bottom-right corner.

Content
- Four types, each with an icon and colour: success ("Changes saved successfully"), info ("Your export is ready"), warning ("Update available"), error ("Connection lost"). Each toast has a title, an optional one-line description and a close button.

Stack behaviour
- The newest toast is in front. Older toasts move up by ${offset}px and scale down by ${scaleStep} per level (transform-origin bottom centre), and only their top edge peeks out; hide the content of toasts behind the front one. Keep at most ${maxVisible} toasts; dismiss the oldest first.
- New toasts rise into place from below (about 380 ms, cubic-bezier(0.22, 1, 0.36, 1)) while older toasts move back. Dismissed toasts slide out to the right in about 250 ms and the others move forward.
- ${expandOnHover ? 'While the pointer is over the stack or focus is inside it, spread the toasts out at full size with a 10px gap and pause every countdown. Resume when the pointer and focus leave.' : 'Keep the stack collapsed: hovering or focusing it changes nothing, and the countdowns run on.'}
- Each toast expires after ${lifetime} ms and shows a thin countdown bar (scaleX) at its bottom edge, updated without re-rendering React.
- A toast can be dismissed with its close button or by swiping it right more than 70px; below that distance it snaps back.

Accessibility
- The container is a labelled region. Announce success and info toasts with role="status" and errors with role="alert". Do not move focus into a toast. The close button is keyboard accessible; swiping is only an extra gesture.
- Information the user must act on must not rely on auto-dismiss alone.
- With prefers-reduced-motion: reduce, fade instead of sliding and drop the depth transforms.

Performance
- Animate transform and opacity only. Run the countdown in a single timer or frame loop that is active only while toasts exist.

Final result: several notifications can coexist, are ordered by recency with a sense of depth${expandOnHover ? ', remain readable while hovered,' : ''} and disappear predictably.`
}
