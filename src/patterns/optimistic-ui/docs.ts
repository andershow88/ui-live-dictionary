import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { OptimisticUiConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Optimistic UI applies the expected result of an action to the interface immediately, before the server has confirmed it. The change is marked as provisional, then either confirmed or rolled back when the response arrives.',
    howItWorks:
      'On submit the client updates its local state (adds the row, ticks the checkbox) and sends the request. While it is in flight the change is shown with a subtle pending style. A success clears the pending style; a failure restores the previous state and shows an error next to the affected item with a way to retry.',
    trigger: 'A user action that changes server data and is very likely to succeed: adding, completing, renaming, reordering, liking.',
    whyUseful:
      'The interface answers at the speed of the device instead of the speed of the network, so frequent, low-risk actions feel immediate. The cost is that the client must handle failures honestly.',
    userExperience: 'Actions feel instant. Occasionally an item reverts with a clear message and a Retry button instead of silently disappearing.',
    commonlyUsed: ['Task and to-do lists', 'Comment threads and chat messages', 'Likes, reactions and bookmarks', 'Drag-to-reorder in boards and lists'],
  },
  technical: {
    animationProperties: ['opacity (pending style)', 'colour of the row on failure', 'optional height/transform for insertion and rollback'],
    implementationTechniques: [
      'Keep two layers of state: the confirmed server state and a derived optimistic state that includes unconfirmed changes. React 19’s useOptimistic does exactly this inside an Action (a form action or a transition) and reverts automatically when the Action finishes.',
      'Mark each provisional item with a pending flag and a client-generated id; replace it with the server’s record on success (reconciliation).',
      'Roll back by restoring the previous value of that item, not by reloading the whole list, and keep the user’s input so it can be retried.',
      'Send an idempotency key (a client-generated id per intended change) so that a retry after a timeout cannot create a duplicate.',
      'Ordering: if several changes to the same item are in flight, apply them in order, ignore responses for superseded requests, or serialise requests per item. Do not let a late response for an older request overwrite newer state.',
      'After a series of optimistic changes, refetch or accept the server’s representation so the client does not drift from the truth.',
    ],
    suggestedTiming: 'Apply the change in the same frame as the action. Pending styling should be visible but quiet (opacity around 0.6–0.7). Surface a failure as soon as it is known.',
    suggestedEasing: 'Short ease-out (100–200 ms) for opacity changes; avoid bouncy motion for something that may be undone.',
    performance: [
      'Only local state changes happen before the response, so the update is as cheap as any render.',
      'Update the single affected item rather than re-rendering the whole list.',
    ],
    accessibility: [
      'Announce outcomes in a polite live region (“Saved”, “Couldn’t save, Retry available”); do not rely on dimming alone to communicate pending state.',
      'A failure message must be text and must be reachable and operable by keyboard (a real Retry button next to the item).',
      'Do not move focus away from where the user is working when a rollback happens.',
      'Pending state needs a non-colour cue (a “Saving…” label or icon), not only reduced opacity, which can hurt contrast.',
    ],
    compatibility: ['useOptimistic is part of React 19. In other frameworks the same idea is plain local state plus a rollback path.'],
  },
  bestPractices: {
    whenToUse: ['The action is cheap to undo and very likely to succeed', 'The user performs it often and latency would be felt', 'The result is predictable on the client (the new row, the toggled state)'],
    whenNotToUse: [
      'Payments, transfers and other financial actions',
      'Irreversible or destructive actions (permanent deletion, sending an email, publishing)',
      'Actions whose outcome only the server can decide (stock availability, unique names, permissions)',
      'Anything where a rollback would be confusing or harmful, for example after the user has already acted on the provisional result',
    ],
    recommendedBehavior: [
      'Show provisional state differently from confirmed state, and make the difference quiet.',
      'Keep the failed item visible with an explanation and Retry rather than silently removing it.',
      'Make retries idempotent with a client-generated key.',
      'Reconcile with the server response: use the server’s id, timestamp and canonical values.',
    ],
    commonMistakes: [
      'Rolling back silently, so the user does not know why their change vanished',
      'Treating every failure the same: validation errors need correction, network errors need Retry',
      'Late responses overwriting newer optimistic state',
      'Using the pattern for actions that cannot be undone',
    ],
    mobile: ['Mobile connections fail more often; make failure and retry states clear and keep targets at least 24 × 24 px (larger on touch).'],
    reducedMotion: 'The pending style is a plain opacity change with a short (100 ms) transition and no movement; nothing depends on motion, because the “Saving…” label, the error text and the request log carry the state.',
  },
  useCases: [
    { context: 'Task management', example: 'Adding or completing a task applies instantly and confirms in the background.' },
    { context: 'Comments and chat', example: 'A sent message appears at once with a “sending” marker and a retry option if it fails.' },
    { context: 'Social actions', example: 'A like or bookmark toggles immediately; a failure restores the previous state.' },
  ],
  references: [
    { title: 'useOptimistic', url: 'https://react.dev/reference/react/useOptimistic', source: 'React' },
    { title: 'useTransition', url: 'https://react.dev/reference/react/useTransition', source: 'React' },
    { title: 'Live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'Response times: the 3 important limits', url: 'https://www.nngroup.com/articles/response-times-3-important-limits/', source: 'Nielsen Norman Group' },
  ],
}

export function implementation(config: OptimisticUiConfig): ImplementationExample[] {
  const { latency, failOn } = config
  return [
    {
      id: 'react-use-optimistic',
      label: 'React 19 · useOptimistic',
      language: 'tsx',
      explanation: 'useOptimistic derives the displayed list from the confirmed list plus pending additions, and reverts automatically when the Action settles.',
      code: `import { useOptimistic, useState, useTransition } from 'react'

type Task = { id: string; title: string; pending?: boolean }

// Simulated server: answers after ${latency} ms${failOn > 0 ? `; request #${failOn} is rejected` : ''}.
${failOn > 0 ? 'let requests = 0\n' : ''}async function createTask(task: Task): Promise<Task> {
  ${failOn > 0 ? 'const n = ++requests\n  ' : ''}await new Promise((resolve) => setTimeout(resolve, ${latency}))
  ${failOn > 0 ? `if (n === ${failOn}) throw new Error('Rejected')\n  ` : ''}return { id: task.id, title: task.title }
}

export function Tasks({ initial }: { initial: Task[] }) {
  const [tasks, setTasks] = useState(initial)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [optimisticTasks, addOptimisticTask] = useOptimistic(tasks, (state: Task[], task: Task) => [...state, { ...task, pending: true }])

  function add(title: string) {
    const task = { id: crypto.randomUUID(), title } // the id doubles as an idempotency key
    startTransition(async () => {
      addOptimisticTask(task)
      try {
        const saved = await createTask(task)
        setTasks((current) => [...current, saved])
        setError(null)
      } catch {
        setError(\`Couldn’t save “\${title}”.\`) // the optimistic row disappears when the transition ends
      }
    })
  }

  return (
    <section>
      <form action={(data) => add(String(data.get('title')))}>
        <input name="title" aria-label="New task" />
        <button disabled={isPending}>Add</button>
      </form>
      {error ? <p role="alert">{error}</p> : null}
      <ul>
        {optimisticTasks.map((task) => (
          <li key={task.id} style={{ opacity: task.pending ? 0.6 : 1 }}>
            {task.title} {task.pending ? <small>Saving…</small> : null}
          </li>
        ))}
      </ul>
    </section>
  )
}`,
      notes: [
        'The optimistic update must run inside an Action (a form action or startTransition).',
        'When the transition ends the optimistic state is discarded and the confirmed state is shown, which is the rollback.',
        'To keep a failed row visible with Retry (as in the demo) store it in your own state with a failed flag.',
      ],
    },
    {
      id: 'react-manual',
      label: 'React · explicit rollback',
      language: 'tsx',
      explanation: 'The version used by the demo: each item carries its own status, a failure restores the previous value and keeps the item retryable.',
      code: `import { useState } from 'react'

type Status = 'pending' | 'confirmed' | 'failed'
type Task = { id: string; title: string; done: boolean; status: Status }

async function patchTask(id: string, done: boolean, key: string) {
  const response = await fetch(\`/api/tasks/\${id}\`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify({ done }),
  })
  if (!response.ok) throw new Error(String(response.status))
  return (await response.json()) as Task
}

export function useTasks(initial: Task[]) {
  const [tasks, setTasks] = useState(initial)
  const patch = (id: string, change: Partial<Task>) => setTasks((all) => all.map((item) => (item.id === id ? { ...item, ...change } : item)))

  async function toggle(task: Task) {
    const next = !task.done
    patch(task.id, { done: next, status: 'pending' })           // 1. apply immediately
    try {
      const saved = await patchTask(task.id, next, \`\${task.id}:\${next}\`)
      patch(task.id, { ...saved, status: 'confirmed' })          // 2. reconcile with the server record
    } catch {
      patch(task.id, { done: task.done, status: 'failed' })      // 3. roll back this item only
    }
  }
  return { tasks, toggle }
}
// Simulated latency in the demo: ${latency} ms.`,
      notes: ['Ignore a response if a newer request for the same item has been sent (compare a per-item request counter). The demonstration avoids the case by not accepting another press on an item while its request is out (aria-disabled, so the keyboard focus stays on the checkbox).', 'The Idempotency-Key header is a convention some APIs support; your API must implement it for retries to be safe.'],
    },
  ]
}

export function prompt(config: OptimisticUiConfig): string {
  const { latency, failOn, showLog } = config
  return `Implement an optimistic UI for a "Launch checklist" task list (add a task, tick a task complete).

Behaviour
- On Add or on toggling a checkbox, apply the change to the interface immediately, in the same frame. Mark the item as provisional: reduced opacity (about 0.6), a small "Saving…" label with a spinner, and a polite live-region announcement when the outcome is known.
- Send the request to a simulated server that answers after ${latency} ms. ${failOn > 0 ? `Request number ${failOn} is rejected deterministically so that the failure path can be shown.` : 'No request fails in this configuration.'}
- On success, clear the pending style and reconcile the item with the server’s record.
- On failure, roll back only the affected item (restore the previous checked state; for a new task keep the row visible in an error state), show an inline error with a Retry button next to it, and keep what the user typed. Retry sends the same idempotency key so a repeated request cannot create a duplicate.
- Handle ordering: ignore responses for requests that have been superseded by newer changes to the same item.
${showLog ? '- Show a small request log (request number, method and path, pending → confirmed/failed, elapsed milliseconds) so the timing is visible.\n' : ''}
Do not use this approach for payments or irreversible actions; show a pessimistic spinner there.

Accessibility and performance
- Checkboxes are real controls with accessible names; failures are text with a keyboard-operable Retry button; pending is never indicated by opacity alone.
- Respect prefers-reduced-motion: opacity changes only, ≤ 150 ms, no movement.
- Update only the affected item; do not re-render or refetch the whole list.

Final result: actions feel instant, and a failed change is clearly reported and recoverable.`
}
