import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { CheckIcon, CircleAlertIcon, FolderKanbanIcon, PencilIcon } from 'lucide-react'
import { showsFocus, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { InlineEditingConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Key = 'title' | 'owner' | 'team'
type Field = { key: Key; label: string; error: (draft: string) => string; format?: (value: string) => string; inputMode?: 'numeric' }

export const FIELDS: Field[] = [
  { key: 'title', label: 'Title', error: (v) => (!v.trim() ? t('Title can’t be empty.') : v.trim().length > 40 ? t('Use 40 characters or fewer.') : '') },
  { key: 'owner', label: 'Owner', error: (v) => (!v.trim() ? t('Enter a name.') : '') },
  {
    key: 'team',
    label: 'Team size',
    inputMode: 'numeric',
    error: (v) => (!/^\d+$/.test(v.trim()) || Number(v) < 1 || Number(v) > 50 ? t('Enter a number from 1 to 50.') : ''),
    // The number is shown as a number: “008” is 8, and one is a person.
    format: (v) => t.n(Number(v), '{n} person', '{count} people', { n: String(Number(v)), count: String(Number(v)) }),
  },
]

/** Screen-reader suffix of each value button: “Q1 Roadmap Review, edit title”. */
const EDIT_NAME: Record<Key, string> = { title: ', edit title', owner: ', edit owner', team: ', edit team size' }

const INITIAL: Record<Key, string> = { title: 'Q1 Roadmap Review', owner: 'Priya Nair', team: '8' }

export default function InlineEditingDemo({ config, variant, size }: DemoProps<InlineEditingConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const baseline = variant === 'baseline'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const [values, setValues] = useState<Record<Key, string>>(INITIAL)
  const [editing, setEditing] = useState<Key | null>(null)
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState<Key | null>(null)
  const [hover, setHover] = useState<Key | null>(null)
  const [focusKey, setFocusKey] = useState<Key | null>(null)
  const [announce, setAnnounce] = useState('')
  // Baseline: whole-card edit mode.
  const [editAll, setEditAll] = useState(false)
  const [drafts, setDrafts] = useState<Record<Key, string>>(INITIAL)
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const inputRef = useRef<HTMLInputElement>(null)
  const buttons = useRef<Partial<Record<Key, HTMLButtonElement | null>>>({})
  const returnFocus = useRef<Key | null>(null)
  const cancelSaved = useRef<(() => void) | null>(null)
  const cfg = useRef(config)
  cfg.current = config
  const closing = useRef(false)

  useLayoutEffect(() => {
    if (editing) {
      inputRef.current?.focus({ preventScroll: true })
      inputRef.current?.select()
    } else if (returnFocus.current) {
      buttons.current[returnFocus.current]?.focus({ preventScroll: true })
      returnFocus.current = null
    }
  }, [editing])

  const begin = (key: Key) => {
    closing.current = false
    setEditing(key)
    setDraft(values[key])
    setError('')
    setSaved(null)
  }

  const finish = (key: Key, mode: 'save' | 'cancel', refocus: boolean) => {
    const field = FIELDS.find((f) => f.key === key)!
    if (mode === 'save') {
      const problem = field.error(draft)
      if (problem) {
        if (refocus) {
          // Enter with an invalid value: stay in the field and explain.
          setError(problem)
          setAnnounce(`${t(field.label)}: ${problem}`)
          return
        }
        // Blur with an invalid value: restore the previous value.
        mode = 'cancel'
        setAnnounce(t('{field} unchanged. {problem}', { field: t(field.label), problem }))
      }
    }
    closing.current = true
    if (mode === 'save') {
      const next = draft.trim()
      const changed = next !== values[key]
      setValues((v) => ({ ...v, [key]: next }))
      if (changed) {
        setSaved(key)
        setAnnounce(t('{field} saved.', { field: t(field.label) }))
        cancelSaved.current?.()
        cancelSaved.current = timers.after(cfg.current.savedDuration, () => setSaved(null))
      }
    } else if (refocus) setAnnounce(t('{field} change cancelled.', { field: t(field.label) }))
    returnFocus.current = refocus ? key : null
    // Enter and Escape return the focus to the value, and a focus moved by a key is shown. (A browser shows it
    // only after a key of the person: the keys of a script would leave it invisible.)
    if (refocus) setFocusKey(key)
    setEditing(null)
    setError('')
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>, key: Key) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      finish(key, 'save', true)
    } else if (event.key === 'Escape') {
      event.preventDefault()
      finish(key, 'cancel', true)
    }
  }

  const onBlur = (key: Key) => {
    if (closing.current || editing !== key) return
    finish(key, cfg.current.saveOnBlur ? 'save' : 'cancel', false)
  }

  // A simulated outside click does not move native focus, so blur explicitly (a real click blurs anyway).
  const onRootPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (editing && inputRef.current && !(event.target instanceof Node && inputRef.current.contains(event.target))) inputRef.current.blur()
  }

  const saveAll = () => {
    const next: Partial<Record<Key, string>> = {}
    for (const f of FIELDS) {
      const problem = f.error(drafts[f.key])
      if (problem) next[f.key] = problem
    }
    setErrors(next)
    if (Object.keys(next).length) {
      setAnnounce(t('Fix the highlighted fields before saving.'))
      return
    }
    setValues({ title: drafts.title.trim(), owner: drafts.owner.trim(), team: drafts.team.trim() })
    setEditAll(false)
    setAnnounce(t('Project details saved.'))
  }

  const rowH = compact ? 'h-[38px]' : 'h-[60px]'
  const rows = compact ? FIELDS.slice(0, 3) : FIELDS

  return (
    <div data-demo="screen" onPointerDown={onRootPointerDown} className="relative flex size-full items-center justify-center overflow-hidden bg-card">
      <div className={cn('w-full', compact ? 'max-w-[300px] px-3' : 'max-w-[500px] px-6')}>
        <div className={cn('flex items-center justify-between', compact ? 'mb-1' : 'mb-3')}>
          <div className="flex items-center gap-2">
            <span className={cn('flex items-center justify-center rounded-md bg-accent-blue/12 text-accent-blue-text', compact ? 'size-6' : 'size-8')}>
              <FolderKanbanIcon className={compact ? 'size-3.5' : 'size-4'} aria-hidden />
            </span>
            <p className={cn('font-semibold tracking-tight', compact ? 'text-[13px]' : 'text-[16px]')}>{t('Project details')}</p>
          </div>
          {baseline && !editAll ? (
            <button
              type="button"
              data-demo="edit-all"
              onClick={() => {
                setDrafts(values)
                setErrors({})
                setEditAll(true)
              }}
              className={cn('flex items-center gap-1.5 rounded-md px-2.5 font-medium ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 text-[11px]' : 'h-8 text-[13px]')}
            >
              <PencilIcon className="size-3" aria-hidden /> {t('Edit')}
            </button>
          ) : null}
        </div>

        <dl className="divide-y divide-separator rounded-xl ring-1 ring-border">
          {rows.map((field) => {
            const key = field.key
            const isEditing = editing === key
            const showPencil = config.pencilAlways || hover === key || focusKey === key
            const shown = values[key]
            const msgId = `${uid}-${key}-msg`
            return (
              <div
                key={key}
                data-demo={`row-${key}`}
                onPointerEnter={() => setHover(key)}
                onPointerLeave={() => setHover((h) => (h === key ? null : h))}
                className={cn('grid items-center gap-3', compact ? 'grid-cols-[62px_1fr] px-3' : 'grid-cols-[88px_1fr] px-4', baseline && editAll ? (compact ? 'min-h-[58px]' : 'min-h-[76px]') : rowH)}
              >
                <dt className={cn('text-muted-foreground', compact ? 'text-[11px]' : 'text-[13px]')}>
                  {baseline && editAll ? <label htmlFor={`${uid}-b-${key}`}>{t(field.label)}</label> : t(field.label)}
                </dt>
                <dd className="flex min-w-0 items-center gap-3">
                  <div className="relative min-w-0 flex-1">
                  {baseline ? (
                    editAll ? (
                      <div>
                        <input
                          id={`${uid}-b-${key}`}
                          data-demo={`base-${key}`}
                          value={drafts[key]}
                          inputMode={field.inputMode}
                          aria-invalid={!!errors[key]}
                          aria-describedby={errors[key] ? msgId : undefined}
                          onChange={(event) => setDrafts((d) => ({ ...d, [key]: event.target.value }))}
                          className={cn('w-full rounded-md bg-background px-2 text-foreground ring-1 outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 text-[12px]' : 'h-8 text-[14px]', errors[key] ? 'ring-destructive' : 'ring-border')}
                        />
                        {errors[key] ? (
                          <p id={msgId} className="mt-1 flex items-center gap-1 text-[11px] text-foreground">
                            <CircleAlertIcon className="size-3 text-destructive" aria-hidden /> {errors[key]}
                          </p>
                        ) : null}
                      </div>
                    ) : (
                      <span className={cn('block truncate font-medium', compact ? 'text-[12px]' : 'text-[14px]')}>{field.format ? field.format(shown) : shown}</span>
                    )
                  ) : isEditing ? (
                    <div>
                      <input
                        ref={inputRef}
                        data-demo="edit-input"
                        value={draft}
                        inputMode={field.inputMode}
                        autoComplete="off"
                        spellCheck={false}
                        aria-label={t(field.label)}
                        aria-invalid={!!error}
                        aria-describedby={error ? msgId : undefined}
                        onChange={(event) => {
                          setDraft(event.target.value)
                          if (error) setError('')
                        }}
                        onKeyDown={(event) => onKeyDown(event, key)}
                        onBlur={() => onBlur(key)}
                        className={cn(
                          '-mx-2 block w-[calc(100%+16px)] rounded-md bg-background px-2 font-medium text-foreground ring-2 outline-none',
                          compact ? 'h-7 text-[12px]' : 'h-8 text-[14px]',
                          error ? 'ring-destructive' : 'ring-focus',
                        )}
                      />
                      {error ? (
                        <p id={msgId} data-demo="error" className={cn('absolute top-full left-0 mt-0.5 flex items-center gap-1 text-foreground', compact ? 'text-[10px]' : 'text-[12px]', !reduced && 'animate-fade-in')}>
                          <CircleAlertIcon className="size-3 shrink-0 text-destructive" aria-hidden /> {error}
                        </p>
                      ) : null}
                    </div>
                  ) : (
                    <button
                      ref={(el) => {
                        buttons.current[key] = el
                      }}
                      type="button"
                      data-demo={`value-${key}`}
                      onClick={() => begin(key)}
                      onFocus={(event) => {
                        if (showsFocus(event.currentTarget)) setFocusKey(key)
                      }}
                      onBlur={() => setFocusKey((f) => (f === key ? null : f))}
                      className={cn(
                        '-mx-2 flex w-[calc(100%+16px)] items-center gap-2 rounded-md px-2 text-left font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus',
                        compact ? 'h-7 text-[12px]' : 'h-8 text-[14px]',
                        showPencil ? 'bg-muted' : 'bg-transparent',
                        focusKey === key && 'ring-2 ring-focus',
                      )}
                    >
                      <span className="min-w-0 flex-1 truncate">{field.format ? field.format(shown) : shown}</span>
                      <PencilIcon className={cn('size-3.5 shrink-0 text-muted-foreground transition-opacity duration-150', showPencil ? 'opacity-100' : 'opacity-0')} aria-hidden />
                      <span className="sr-only">{t(EDIT_NAME[key])}</span>
                    </button>
                  )}
                  </div>
                  <div className={cn('flex items-center justify-end', compact ? 'hidden' : 'w-[58px] text-[12px]')}>
                  {saved === key && !baseline ? (
                    <span data-demo="saved" className={cn('flex items-center gap-1 font-medium text-foreground', !reduced && 'animate-fade-in')}>
                      <CheckIcon className="size-3.5 text-success" aria-hidden /> {t('Saved')}
                    </span>
                  ) : null}
                  </div>
                </dd>
              </div>
            )
          })}
        </dl>

        {baseline ? (
          <div className={cn('flex justify-end gap-2', compact ? 'mt-1.5 h-6' : 'mt-3 h-8')}>
            {editAll ? (
              <>
                <button type="button" data-demo="cancel-all" onClick={() => setEditAll(false)} className={cn('rounded-md px-3 font-medium ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'text-[11px]' : 'text-[13px]')}>
                  {t('Cancel')}
                </button>
                <button type="button" data-demo="save-all" onClick={saveAll} className={cn('rounded-md bg-primary px-3 font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card', compact ? 'text-[11px]' : 'text-[13px]')}>
                  {t('Save')}
                </button>
              </>
            ) : null}
          </div>
        ) : !compact ? (
          <p className="mt-3 text-[12.5px] text-tertiary">{t('Select a value to edit it. Enter or clicking away saves; Escape cancels.')}</p>
        ) : null}
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>
    </div>
  )
}

const val = (key: Key) => `[data-demo="value-${key}"]`
const EDIT = '[data-demo="edit-input"]'
const base = (key: Key) => `[data-demo="base-${key}"]`

export const script: ScriptFactory<InlineEditingConfig> = (b, { config, variant, size }) => {
  const per = size === 'card' ? 70 : 95
  if (variant === 'baseline') {
    // The card preview has no room for sentences.
    const stage = size === 'stage'
    return [
      stage && b.caption('One click puts the whole card into edit mode'),
      b.pointer('mouse', { at: [0.85, 0.85] }),
      ...b.click('[data-demo="edit-all"]', { moveDuration: 750 }),
      stage && b.notice('Every value has become a field, and everything has moved', { target: base('title'), placement: 'top', hold: 1900 }),
      b.wait(stage ? 1700 : 500),
      stage && b.caption('All changes wait for the same Save button'),
      b.clear(base('title')),
      b.type(base('title'), 'Roadmap Review Q1', { perChar: per }),
      b.wait(300),
      ...b.click(base('team'), { moveDuration: 500 }),
      b.clear(base('team')),
      b.type(base('team'), '12', { perChar: per }),
      b.wait(400),
      ...b.click('[data-demo="save-all"]', { moveDuration: 600 }),
      b.wait(1500),
      b.caption(null),
      b.hidePointer(),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.85] }),
      ...b.click(val('title'), { moveDuration: 650 }),
      b.clear(EDIT),
      b.type(EDIT, 'Roadmap Review Q1', { perChar: 60 }),
      b.key('Enter'),
      b.wait(900),
      ...b.click(val('team'), { moveDuration: 550 }),
      b.clear(EDIT),
      b.type(EDIT, '12', { perChar: per }),
      b.key('Escape'),
      b.wait(900),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Edit'),
    b.caption(config.pencilAlways ? 'A pencil marks each value; clicking turns the value into a field in place' : 'Hover shows a pencil; clicking turns the value into a field in place'),
    b.pointer('mouse', { at: [0.88, 0.88] }),
    b.moveTo(val('title'), { duration: 900 }),
    b.wait(600),
    ...b.click(undefined),
    b.notice('The input takes the exact size of the value, so nothing around it moves', { target: '[data-demo="row-title"]', placement: 'top', hold: 2300 }),
    b.wait(700),
    b.mark('Validate'),
    b.caption('An invalid value stays open and explains the problem'),
    b.clear(EDIT),
    b.key('Enter'),
    b.wait(1200),
    b.mark('Save'),
    b.caption('Enter saves; focus returns to the value'),
    b.type(EDIT, 'Roadmap Review Q1', { perChar: 80 }),
    b.key('Enter'),
    b.notice('A brief confirmation, and focus is back on the value button', { target: '[data-demo="saved"]', placement: 'top', hold: 2100 }),
    b.wait(1200),
    b.mark('Cancel'),
    b.caption('Escape restores the previous value'),
    ...b.click(val('owner'), { moveDuration: 700 }),
    b.clear(EDIT),
    b.type(EDIT, 'Marcus Webb', { perChar: 80 }),
    b.wait(500),
    b.key('Escape'),
    b.wait(1000),
    b.hidePointer(),
    b.caption(null),
  ]
}
