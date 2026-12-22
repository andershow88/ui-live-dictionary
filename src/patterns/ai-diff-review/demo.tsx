import { useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, FileTextIcon, LoaderCircleIcon, SparklesIcon, Undo2Icon, XIcon } from 'lucide-react'
import { focusWithin, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { AiDiffReviewConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Seg = { t: string } | { id: number; del: string; ins: string }
type Decision = 'pending' | 'accepted' | 'rejected'

/** Scripted edits for a fictional release note. No model, no network. */
export const SEGMENTS: Seg[] = [
  { t: 'We are ' },
  { id: 0, del: 'very happy', ins: 'pleased' },
  { t: ' to announce that the new dashboard is now available ' },
  { id: 1, del: 'for all of our', ins: 'to all' },
  { t: ' customers. It ' },
  { id: 2, del: 'has a lot of', ins: 'includes many' },
  { t: ' improvements that ' },
  { id: 3, del: 'makes', ins: 'make' },
  { t: ' it much faster, and ' },
  { id: 4, del: 'the setup process was simplified so that', ins: 'setup is simpler, so' },
  { t: ' users can get started in ' },
  { id: 5, del: 'a few ', ins: '' },
  { t: 'minutes.' },
  { id: 6, del: '', ins: ' Open the Reports tab to try it today.' },
]
const changesOf = (segs: Seg[]) => segs.filter((s): s is Extract<Seg, { id: number }> => 'id' in s)
export const CHANGE_COUNT = changesOf(SEGMENTS).length
/** Card previews show the first sentence group only, so everything stays legible at 320 × 190. */
const COMPACT_SEGMENTS: Seg[] = [...SEGMENTS.slice(0, 8), { t: ' it much faster.' }]

/** The paragraph in the current language: every piece is translated, the structure of the edits stays the same. */
const localize = (seg: Seg): Seg => ('t' in seg ? { t: t(seg.t) } : { id: seg.id, del: seg.del && t(seg.del), ins: seg.ins && t(seg.ins) })

const describe = (c: { del: string; ins: string }) =>
  c.del && c.ins
    ? t('Replace “{removed}” with “{inserted}”', { removed: c.del.trim(), inserted: c.ins.trim() })
    : c.ins
      ? t('Insert “{inserted}”', { inserted: c.ins.trim() })
      : t('Delete “{removed}”', { removed: c.del.trim() })

function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded-[5px] border border-border bg-muted px-1.5 py-px font-mono text-[11px] font-medium text-foreground">{children}</kbd>
}

export default function AiDiffReviewDemo({ config, variant, size }: DemoProps<AiDiffReviewConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const timers = useDemoTimers()
  const reduced = useReducedMotionAlternative()
  const hintId = useId()
  const segs = (compact ? COMPACT_SEGMENTS : SEGMENTS).map(localize)
  const changes = changesOf(segs)
  const [phase, setPhase] = useState<'idle' | 'thinking' | 'review' | 'done'>('idle')
  const [decisions, setDecisions] = useState<Decision[]>(() => changes.map(() => 'pending'))
  const [active, setActive] = useState(0)
  const [announce, setAnnounce] = useState('')
  const [focused, setFocused] = useState(false)
  const regionRef = useRef<HTMLDivElement>(null)
  const undoRef = useRef<HTMLButtonElement>(null)
  const improveRef = useRef<HTMLButtonElement>(null)

  const pendingCount = decisions.filter((d) => d === 'pending').length
  const accepted = decisions.filter((d) => d === 'accepted').length
  const rejected = decisions.filter((d) => d === 'rejected').length

  const improve = () => {
    if (phase === 'thinking') return
    setDecisions(changes.map(() => 'pending'))
    setActive(0)
    setAnnounce('')
    setPhase('thinking')
    timers.after(config.thinkTime, () => {
      setPhase(enhanced ? 'review' : 'done')
      if (!enhanced) setDecisions(changes.map(() => 'accepted'))
      else setAnnounce(t('{count} suggested edits to review.', { count: changes.length }))
      timers.after(30, () => (enhanced ? regionRef.current : undoRef.current)?.focus({ preventScroll: true }))
    })
  }

  const resolve = (ids: number[], decision: Decision) => {
    const next = decisions.map((d, i) => (ids.includes(i) && d === 'pending' ? decision : d))
    setDecisions(next)
    const left = next.map((d, i) => (d === 'pending' ? i : -1)).filter((i) => i >= 0)
    if (left.length === 0) {
      setPhase('done')
      const a = next.filter((d) => d === 'accepted').length
      setAnnounce(t('Review complete. {accepted} accepted, {rejected} rejected.', { accepted: a, rejected: next.length - a }))
      timers.after(30, () => undoRef.current?.focus({ preventScroll: true }))
    } else {
      const after = left.find((i) => i > active) ?? left[0]
      setActive(after)
      setAnnounce(decision === 'accepted' ? t('Accepted. {left} left.', { left: left.length }) : t('Rejected. {left} left.', { left: left.length }))
    }
  }

  const move = (delta: number) => {
    const pending = decisions.map((d, i) => (d === 'pending' ? i : -1)).filter((i) => i >= 0)
    if (!pending.length) return
    const at = pending.indexOf(active)
    const next = pending[(at + delta + pending.length * 2) % pending.length] ?? pending[0]
    setActive(next)
    setAnnounce(t('Change {position} of {total}: {change}', { position: pending.indexOf(next) + 1, total: pending.length, change: describe(changes[next]) }))
  }

  const undo = () => {
    setPhase('idle')
    setDecisions(changes.map(() => 'pending'))
    setAnnounce(t('Edits undone. The original text was restored.'))
    // The Undo button leaves with this change: hand its focus to the button that starts the next run.
    const hadFocus = focusWithin(undoRef.current) !== null
    if (hadFocus) timers.after(30, () => improveRef.current?.focus({ preventScroll: true }))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (phase !== 'review') return
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault()
      move(1)
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault()
      move(-1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      resolve([active], 'accepted')
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault()
      resolve([active], 'rejected')
    }
  }

  const transition = reduced ? '' : 'transition-[background-color,box-shadow] duration-300 ease-out'
  const reviewing = phase === 'review'
  const text = compact ? 'text-[10.5px] leading-[1.7]' : 'text-[15px] leading-[1.85]'

  const paragraph = segs.map((seg, i) => {
    if ('t' in seg) return <span key={i}>{seg.t}</span>
    const decision = decisions[seg.id]
    const isActive = reviewing && decision === 'pending' && active === seg.id
    const plain = phase === 'idle' || phase === 'thinking' || decision === 'rejected' ? seg.del : seg.ins
    const showMarks = reviewing && decision === 'pending'
    return (
      <span
        key={i}
        data-change={seg.id}
        data-state={showMarks ? 'pending' : decision}
        onClick={showMarks ? () => setActive(seg.id) : undefined}
        className={cn('rounded-[5px] py-0.5', transition, showMarks && 'cursor-pointer', isActive ? 'bg-muted shadow-[0_0_0_2px_var(--focus)]' : 'shadow-[0_0_0_2px_transparent]')}
      >
        {showMarks ? (
          <>
            {seg.del ? (
              <del className="rounded-[3px] bg-destructive/12 px-0.5 text-foreground decoration-destructive decoration-2">
                <span className="sr-only">{t('deleted: ')}</span>
                {seg.del}
              </del>
            ) : null}
            {seg.ins ? (
              <ins className="rounded-[3px] bg-success/18 px-0.5 text-foreground underline decoration-success decoration-2 underline-offset-[3px]">
                <span className="sr-only">{t('inserted: ')}</span>
                {seg.ins}
              </ins>
            ) : null}
          </>
        ) : (
          plain
        )}
      </span>
    )
  })

  const current = reviewing ? changes[active] : null
  const position = reviewing ? decisions.slice(0, active).filter((d) => d === 'pending').length + 1 : 0

  const toolbar = reviewing ? (
    <div className={cn('flex flex-wrap items-center gap-x-2 gap-y-1.5', compact ? 'min-h-7' : 'min-h-9')}>
      <div className="flex items-center gap-1">
        <Button variant="outline" size={compact ? 'icon-xs' : 'icon-sm'} aria-label={t('Previous change')} data-demo="prev" onClick={() => move(-1)}>
          <ChevronUpIcon />
        </Button>
        <Button variant="outline" size={compact ? 'icon-xs' : 'icon-sm'} aria-label={t('Next change')} data-demo="next" onClick={() => move(1)}>
          <ChevronDownIcon />
        </Button>
      </div>
      <span className={cn('tabular-nums text-muted-foreground', compact ? 'text-[10px]' : 'text-[12.5px]')} data-demo="counter">
        {t('{position} of {total}', { position, total: pendingCount })}
      </span>
      <div className="ml-auto flex items-center gap-1.5">
        <Button variant="outline" size={compact ? 'xs' : 'sm'} data-demo="reject" onClick={() => resolve([active], 'rejected')}>
          <XIcon /> {t('Reject')}
        </Button>
        <Button variant="accent" size={compact ? 'xs' : 'sm'} data-demo="accept" onClick={() => resolve([active], 'accepted')}>
          <CheckIcon /> {t('Accept')}
        </Button>
        {!compact ? (
          <>
            <span aria-hidden className="mx-1 h-5 w-px bg-border" />
            <Button variant="ghost" size="sm" data-demo="reject-all" onClick={() => resolve(decisions.map((_, i) => i), 'rejected')}>
              {t('Reject all')}
            </Button>
            <Button variant="outline" size="sm" data-demo="accept-all" onClick={() => resolve(decisions.map((_, i) => i), 'accepted')}>
              {t('Accept all')}
            </Button>
          </>
        ) : null}
      </div>
    </div>
  ) : phase === 'done' ? (
    <div className={cn('flex items-center gap-2', compact ? 'min-h-7' : 'min-h-9')} data-demo="done">
      <CheckIcon className="size-4 text-success" aria-hidden />
      <span className={cn('text-muted-foreground', compact ? 'text-[10.5px]' : 'text-[13px]')}>
        {enhanced
          ? accepted === 0
            ? t('No edits applied')
            : rejected
              ? t.n(accepted, '{count} edit applied · {rejected} rejected', '{count} edits applied · {rejected} rejected', { rejected })
              : t.n(accepted, '{count} edit applied', '{count} edits applied')
          : t('Paragraph rewritten')}
      </span>
      {enhanced ? (
        <Button ref={undoRef} variant="outline" size={compact ? 'xs' : 'sm'} className="ml-auto" data-demo="undo" onClick={undo}>
          <Undo2Icon /> {t('Undo')}
        </Button>
      ) : (
        <Button variant="outline" size={compact ? 'xs' : 'sm'} className="ml-auto" data-demo="improve" onClick={improve}>
          <SparklesIcon /> {t('Improve writing')}
        </Button>
      )}
    </div>
  ) : (
    <div className={cn('flex items-center gap-2', compact ? 'min-h-7' : 'min-h-9')}>
      <Button ref={improveRef} variant="accent" size={compact ? 'xs' : 'sm'} data-demo="improve" onClick={improve} aria-busy={phase === 'thinking'}>
        {phase === 'thinking' ? <LoaderCircleIcon className={reduced ? '' : 'animate-spin'} /> : <SparklesIcon />}
        {phase === 'thinking' ? t('Improving…') : t('Improve writing')}
      </Button>
    </div>
  )

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden" data-demo="root" data-phase={phase}>
      <div className={cn('flex flex-col border border-border bg-card shadow-md', compact ? 'w-[92%] gap-2 rounded-xl p-3' : 'w-[min(94%,700px)] gap-4 rounded-2xl p-6')}>
        {!compact ? (
          <div className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
            <FileTextIcon className="size-4" aria-hidden />
            <span className="font-medium text-foreground">{t('Release notes · Dashboard 3.0')}</span>
            <span className="ml-auto">{t('Draft')}</span>
          </div>
        ) : null}
        <div
          ref={regionRef}
          tabIndex={reviewing ? 0 : -1}
          role="group"
          aria-label={reviewing ? t('Suggested edits, {count} to review', { count: pendingCount }) : t('Paragraph')}
          aria-describedby={reviewing ? hintId : undefined}
          aria-busy={phase === 'thinking'}
          data-demo="paragraph"
          onKeyDown={onKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={cn('rounded-lg outline-none', compact ? 'px-1 py-0.5' : 'px-2 py-1.5', text, reviewing && focused && 'ring-2 ring-focus', phase === 'thinking' && 'opacity-60', !reduced && 'transition-opacity duration-200')}
        >
          {paragraph}
        </div>
        {toolbar}
        {reviewing && !compact ? (
          <p id={hintId} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-muted-foreground">
            <span>{t.rich('<k>↑</k> <k>↓</k> move', { k: (children) => <Kbd>{children}</Kbd> })}</span>
            <span>{t.rich('<k>Enter</k> accept', { k: (children) => <Kbd>{children}</Kbd> })}</span>
            <span>{t.rich('<k>Del</k> reject', { k: (children) => <Kbd>{children}</Kbd> })}</span>
            {current ? <span className="ml-auto truncate">{describe(current)}</span> : null}
          </p>
        ) : reviewing ? (
          <span id={hintId} className="sr-only">{t('Arrow keys move, Enter accepts, Delete rejects.')}</span>
        ) : null}
      </div>
      <div role="status" className="sr-only">
        {announce}
      </div>
    </div>
  )
}

export const script: ScriptFactory<AiDiffReviewConfig> = (b, { config, variant, size }) => {
  const region = '[data-demo="paragraph"]'
  const think = config.thinkTime + 500
  if (variant === 'baseline')
    return [
      b.mark('Rewrite'),
      b.caption('The assistant rewrites the paragraph in place'),
      b.pointer('mouse', { at: [0.85, 0.9] }),
      ...b.click('[data-demo="improve"]', { moveDuration: 800 }),
      b.wait(think),
      b.notice('The text changed everywhere, and there is no way to see or undo what changed', { target: region, placement: 'top', hold: 2400 }),
      b.wait(2200),
      b.hidePointer(),
      b.caption(null),
    ]
  if (size === 'card')
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      ...b.click('[data-demo="improve"]', { moveDuration: 600 }),
      b.wait(think),
      b.key('Enter', { target: region }),
      b.key('Backspace', { target: region }),
      b.wait(500),
      ...b.click('[data-demo="accept"]', { moveDuration: 600 }),
      ...b.click('[data-demo="accept"]', { moveDuration: 250 }),
      b.wait(1000),
      b.hidePointer(),
    ]
  return [
    b.mark('Propose'),
    b.caption('“Improve writing” proposes edits instead of replacing the text'),
    b.pointer('mouse', { at: [0.85, 0.9] }),
    ...b.click('[data-demo="improve"]', { moveDuration: 800 }),
    b.wait(think),
    b.notice('Every change shows what is removed and what is inserted, not by colour alone', { target: region, placement: 'top', hold: 2600 }),
    b.mark('Review'),
    b.caption('Keyboard: move between changes, accept or reject each one'),
    b.wait(1500),
    b.key('Enter', { target: region }),
    b.wait(350),
    b.key('ArrowDown', { target: region }),
    b.key('Backspace', { target: region }),
    b.wait(400),
    ...b.click('[data-demo="accept"]', { moveDuration: 800 }),
    b.wait(350),
    b.key('ArrowDown', { target: region }),
    b.wait(400),
    b.caption('Or decide for all remaining changes at once'),
    ...b.click('[data-demo="accept-all"]', { moveDuration: 800 }),
    b.mark('Settled'),
    b.caption('The text settles into clean prose'),
    b.wait(1200),
    b.caption('Undo restores the original paragraph'),
    ...b.click('[data-demo="undo"]', { moveDuration: 800 }),
    b.wait(900),
    b.hidePointer(),
    b.caption(null),
  ]
}
