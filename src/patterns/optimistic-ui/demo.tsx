import { useRef, useState } from 'react'
import { CheckIcon, CircleAlertIcon, LoaderCircleIcon, PlusIcon, RotateCwIcon, XIcon } from 'lucide-react'
import { useDemoTimers, useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { OptimisticUiConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Status = 'pending' | 'confirmed' | 'failed'
type Task = { id: number; title: string; done: boolean; status: Status; kind: 'add' | 'toggle' | null; error: string | null }
type LogEntry = { n: number; label: string; status: Status; ms: number | null; retry: boolean }

const INITIAL: Task[] = [
  { id: 1, title: 'Draft launch announcement', done: true, status: 'confirmed', kind: null, error: null },
  { id: 2, title: 'Book venue for kickoff', done: false, status: 'confirmed', kind: null, error: null },
  { id: 3, title: 'Order team swag', done: false, status: 'confirmed', kind: null, error: null },
]

export default function OptimisticUiDemo({ config, variant, size }: DemoProps<OptimisticUiConfig>) {
  const compact = size === 'card'
  const optimistic = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const cfg = useLatest(config)
  const [tasks, setTasks] = useState<Task[]>(() => (compact ? INITIAL.slice(0, 3) : INITIAL).map((task) => ({ ...task, title: t(task.title) })))
  const [log, setLog] = useState<LogEntry[]>([])
  const [text, setText] = useState('')
  const [announce, setAnnounce] = useState('')
  const [serverError, setServerError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const requestCount = useRef(0)
  const nextId = useRef(10)

  const patch = (id: number, change: Partial<Task>) => setTasks((current) => current.map((t) => (t.id === id ? { ...t, ...change } : t)))

  /** Simulated server: answers after the configured latency; one numbered request is rejected. */
  const send = (label: string, retry: boolean, onOk: () => void, onFail: () => void) => {
    const n = ++requestCount.current
    const latency = cfg.current.latency
    setLog((current) => [...current, { n, label, status: 'pending' as Status, ms: null, retry }].slice(-6))
    timers.after(latency, () => {
      const failed = n === cfg.current.failOn
      setLog((current) => current.map((entry) => (entry.n === n ? { ...entry, status: failed ? 'failed' : 'confirmed', ms: latency } : entry)))
      if (failed) onFail()
      else onOk()
    })
  }

  const addTask = (title: string, existingId?: number) => {
    const id = existingId ?? nextId.current++
    const retry = existingId !== undefined
    const label = `POST /tasks “${title}”`
    const ok = () => {
      patch(id, { status: 'confirmed', kind: null, error: null })
      setServerError(null)
      setAnnounce(t('Saved: {title}', { title }))
    }
    if (optimistic) {
      if (retry) patch(id, { status: 'pending', error: null })
      else setTasks((current) => [...current, { id, title, done: false, status: 'pending', kind: 'add', error: null }])
      send(label, retry, ok, () => {
        patch(id, { status: 'failed', error: t('Couldn’t save this task.') })
        setAnnounce(t('Couldn’t save {title}. Retry available.', { title }))
      })
    } else {
      setBusy(`add-${id}`)
      send(label, retry, () => {
        setBusy(null)
        setTasks((current) => [...current, { id, title, done: false, status: 'confirmed', kind: null, error: null }])
        setServerError(null)
        setAnnounce(t('Saved: {title}', { title }))
      }, () => {
        setBusy(null)
        setText((typed) => typed || title) // what was typed meanwhile stays
        setServerError(t('Couldn’t add “{title}”. Try again.', { title }))
        setAnnounce(t('Couldn’t save {title}.', { title }))
      })
    }
  }

  const toggleTask = (task: Task, retryFrom?: boolean) => {
    const target = retryFrom !== undefined ? !retryFrom : !task.done
    const label = `PATCH /tasks/${task.id} done=${target}`
    const ok = () => {
      patch(task.id, { done: target, status: 'confirmed', kind: null, error: null })
      setBusy(null)
      setAnnounce(target ? t('Completed: {title}', { title: task.title }) : t('Reopened: {title}', { title: task.title }))
    }
    if (optimistic) {
      patch(task.id, { done: target, status: 'pending', kind: 'toggle', error: null })
      send(label, retryFrom !== undefined, ok, () => {
        patch(task.id, { done: !target, status: 'failed', error: t('Couldn’t update. The change was rolled back.') })
        setAnnounce(t('Couldn’t update {title}. The change was rolled back.', { title: task.title }))
      })
    } else {
      setBusy(`toggle-${task.id}`)
      send(label, false, ok, () => {
        setBusy(null)
        setServerError(t('Couldn’t update “{title}”. Try again.', { title: task.title }))
      })
    }
  }

  const submit = () => {
    const title = text.trim()
    if (!title || (!optimistic && busy)) return
    setText('')
    addTask(title)
  }

  const doneCount = tasks.filter((t) => t.done).length
  const pendingCount = tasks.filter((t) => t.status === 'pending').length
  const fade = reduced ? 'duration-100' : 'duration-200'

  const taskCard = (
    <section aria-label={t('Launch checklist')} className={cn('flex min-w-0 flex-col rounded-2xl border border-border bg-card shadow-md', compact ? 'p-2.5' : 'p-5')} data-demo="tasks">
      <header className={cn('flex items-baseline justify-between', compact ? 'mb-1.5' : 'mb-3')}>
        <h2 className={cn('font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-[15px]')}>{t('Launch checklist')}</h2>
        <span className={cn('text-muted-foreground tabular-nums', compact ? 'text-[9px]' : 'text-[12px]')} data-demo="count">
          {pendingCount > 0 && optimistic ? t('{done} of {total} done · saving', { done: doneCount, total: tasks.length }) : t('{done} of {total} done', { done: doneCount, total: tasks.length })}
        </span>
      </header>
      <form
        className={cn('flex', compact ? 'mb-1.5 gap-1' : 'mb-3 gap-2')}
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <input
          data-demo="input"
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label={t('New task')}
          placeholder={t('Add a task')}
          className={cn('min-w-0 flex-1 rounded-lg border border-input bg-background outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 px-2 text-[10px]' : 'h-9 px-3 text-[13px]')}
        />
        <button
          type="submit"
          data-demo="add"
          disabled={!optimistic && busy !== null}
          className={cn('inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 disabled:opacity-60', compact ? 'h-6 px-2 text-[10px]' : 'h-9 px-3.5 text-[13px]')}
        >
          {!optimistic && busy?.startsWith('add') ? <LoaderCircleIcon className="size-3.5 animate-spin" /> : <PlusIcon className={compact ? 'size-3' : 'size-3.5'} />}
          {!optimistic && busy?.startsWith('add') ? t('Adding…') : t('Add')}
        </button>
      </form>
      {!optimistic && serverError ? (
        <p role="alert" className={cn('mb-2 flex items-center gap-1.5 rounded-lg bg-destructive/10 px-2.5 py-1.5 text-error-text', compact ? 'text-[9px]' : 'text-[12px]')}>
          <CircleAlertIcon className="size-3.5 shrink-0" />
          {serverError}
        </p>
      ) : null}
      <ul className="flex flex-col" data-demo="list">
        {tasks.map((task) => {
          const waiting = !optimistic && busy === `toggle-${task.id}`
          const pending = optimistic && task.status === 'pending'
          const failed = task.status === 'failed'
          return (
            <li key={task.id} data-task={task.id} data-status={task.status} className={cn('border-t border-separator first:border-t-0', failed && 'bg-destructive/5')}>
              <div className={cn('flex items-center transition-opacity', fade, compact ? 'h-7 gap-1.5' : 'h-10 gap-3', pending && 'opacity-60')}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={task.done}
                  aria-label={task.title}
                  data-demo={`check-${task.id}`}
                  // aria-disabled, not disabled: a pressed checkbox keeps the keyboard focus while its request is out.
                  aria-disabled={waiting || pending || undefined}
                  onClick={() => (waiting || pending ? undefined : toggleTask(task))}
                  className={cn(
                    'grid shrink-0 place-items-center rounded-md border outline-none transition-colors focus-visible:ring-2 focus-visible:ring-focus',
                    compact ? 'size-4' : 'size-5',
                    task.done ? 'border-accent-blue-solid bg-accent-blue-solid text-white' : 'border-input bg-background',
                  )}
                >
                  {waiting ? <LoaderCircleIcon className="size-3 animate-spin text-muted-foreground" /> : task.done ? <CheckIcon className={compact ? 'size-2.5' : 'size-3.5'} strokeWidth={3} /> : null}
                </button>
                <span className={cn('min-w-0 flex-1 truncate', compact ? 'text-[10px]' : 'text-[13px]', task.done && 'text-muted-foreground line-through')}>{task.title}</span>
                {pending ? (
                  <span className={cn('inline-flex shrink-0 items-center gap-1 text-muted-foreground', compact ? 'text-[9px]' : 'text-[11px]')}>
                    <LoaderCircleIcon className={cn('animate-spin', compact ? 'size-2.5' : 'size-3')} />
                    {compact ? null : t('Saving…')}
                  </span>
                ) : null}
              </div>
              {failed ? (
                <div role="alert" className={cn('flex items-center gap-1.5 pb-1.5 text-error-text', compact ? 'pl-5 text-[9px]' : 'pl-8 text-[12px]')}>
                  <CircleAlertIcon className="size-3.5 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{task.error}</span>
                  <button
                    type="button"
                    data-demo={`retry-${task.id}`}
                    onClick={() => (task.kind === 'add' ? addTask(task.title, task.id) : toggleTask(task, task.done))}
                    className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md border border-border bg-background px-2 font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus"
                  >
                    <RotateCwIcon className="size-3" />
                    {t('Retry')}
                  </button>
                  {task.kind === 'add' ? (
                    <button type="button" aria-label={t('Discard {title}', { title: task.title })} onClick={() => setTasks((current) => current.filter((t) => t.id !== task.id))} className="grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus">
                      <XIcon className="size-3.5" />
                    </button>
                  ) : null}
                </div>
              ) : null}
            </li>
          )
        })}
      </ul>
    </section>
  )

  const logPanel = (
    <section aria-label={t('Request log')} data-demo="log" className="flex min-w-0 flex-col rounded-2xl border border-border bg-card/60 p-4 @max-[559px]/demo:p-3">
      <h2 className="mb-2.5 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Request log')}</h2>
      <p className="mb-3 text-[12px] leading-4 text-muted-foreground @max-[559px]/demo:mb-2 @max-[559px]/demo:text-[11px]">{t('Simulated server · {latency} ms latency', { latency: config.latency })}</p>
      <ol className="flex flex-col gap-1.5 @max-[559px]/demo:[&>li:nth-child(n+4)]:hidden">
        {log.length === 0 ? <li className="text-[12px] text-muted-foreground">{t('No requests yet.')}</li> : null}
        {[...log].reverse().map((entry) => (
          <li key={entry.n} data-log={entry.n} data-status={entry.status} className="rounded-lg border border-border bg-card px-2.5 py-1.5 @max-[559px]/demo:px-2">
            <div className="flex items-center gap-1.5 text-[11px] whitespace-nowrap @max-[559px]/demo:gap-1">
              <span className="font-mono text-muted-foreground">#{entry.n}</span>
              <span className={cn('size-1.5 shrink-0 rounded-full', entry.status === 'pending' ? 'bg-warning' : entry.status === 'confirmed' ? 'bg-success' : 'bg-destructive')} />
              <span className="font-medium">{entry.status === 'pending' ? t('pending') : entry.status === 'confirmed' ? t('confirmed') : t('failed')}</span>
              <span className="ml-auto tabular-nums text-muted-foreground">{entry.ms === null ? '…' : `${entry.ms} ms`}</span>
            </div>
            <div className="truncate font-mono text-[11px] leading-4 text-muted-foreground @max-[559px]/demo:whitespace-normal @max-[559px]/demo:[overflow-wrap:anywhere]">{entry.retry ? t('retry · ') : ''}{entry.label}</div>
          </li>
        ))}
      </ol>
    </section>
  )

  return (
    <div data-demo="root" className={cn('relative flex size-full items-center justify-center overflow-hidden', compact ? 'p-3' : 'p-6')}>
      <div className={cn('grid w-full items-start', !compact && config.showLog ? 'max-w-[780px] grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-4 @max-[559px]/demo:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]' : compact ? 'max-w-[290px]' : 'max-w-[460px]')}>
        {taskCard}
        {!compact && config.showLog ? logPanel : null}
      </div>
      <div className="sr-only" role="status" aria-live="polite">{announce}</div>
    </div>
  )
}

export const script: ScriptFactory<OptimisticUiConfig> = (b, { config, variant, size }) => {
  const settle = config.latency + 350
  const baseline = variant === 'baseline'
  // Requests the script sends: #1 add (row 10), #2 complete (row 2), #3 add (row 11).
  const failing = config.failOn >= 1 && config.failOn <= 3
  const retryId = config.failOn === 1 ? 10 : config.failOn === 2 ? 2 : 11
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      ...b.click('[data-demo="check-2"]', { moveDuration: 500 }),
      b.wait(Math.min(settle, 1000)),
      ...b.click('[data-demo="check-3"]', { moveDuration: 400 }),
      b.wait(Math.min(settle, 1000)),
      ...b.click('[data-demo="check-1"]', { moveDuration: 400 }),
      b.wait(Math.min(settle, 1200)),
    ]
  }
  return [
    b.mark('Add'),
    b.caption(baseline ? 'Pessimistic: nothing changes until the server answers' : 'The new task appears the moment you press Add'),
    b.pointer('mouse', { at: [0.85, 0.2] }),
    b.type('[data-demo="input"]', t('Review launch copy'), { perChar: 45 }),
    ...b.click('[data-demo="add"]', { moveDuration: 600 }),
    b.wait(450),
    b.notice(baseline ? 'The button spins and the list stays unchanged while the request is in flight' : 'The row is dimmed with “Saving…”: it is applied locally, not yet confirmed', { target: '[data-demo="tasks"]', placement: 'right', hold: 1500 }),
    b.wait(Math.max(200, settle - 450)),
    b.mark('Complete'),
    b.caption(baseline ? 'Checking a task shows a spinner until the answer arrives' : 'Completing a task is also applied immediately'),
    ...b.click('[data-demo="check-2"]', { moveDuration: 600 }),
    b.wait(settle + 200),
    b.mark('Failure'),
    b.caption(
      failing
        ? baseline
          ? 'A failure leaves the list as it was, with an error message'
          : 'When the server rejects a change, the UI rolls back and offers Retry'
        : 'No request is rejected in this configuration',
    ),
    b.type('[data-demo="input"]', t('Send invitations'), { perChar: 45 }),
    ...b.click('[data-demo="add"]', { moveDuration: 500 }),
    b.wait(settle + 250),
    ...(failing
      ? [
          b.notice(baseline ? 'The error appears only after the full wait' : 'The failure is shown at the row it belongs to, with a way to recover', { target: '[data-demo="list"]', placement: 'right', hold: 1500 }),
          b.wait(900),
          b.mark('Retry'),
          b.caption('Retrying sends the request again'),
          ...b.click(baseline ? '[data-demo="add"]' : `[data-demo="retry-${retryId}"]`, { moveDuration: 500 }),
          b.wait(settle + 600),
        ]
      : [b.wait(900)]),
    b.hidePointer(),
    b.caption(null),
  ]
}
