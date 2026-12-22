import { useId, useRef, useState } from 'react'
import { BookOpenIcon, SparklesIcon } from 'lucide-react'
import { showsFocus, useDemoTimers, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { InlineCitationsConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/** Fictional internal documents; the answer is a scripted paraphrase of the snippets. */
export const SOURCES = [
  { n: 1, title: 'Air travel', doc: 'Northwind Travel Policy · Section 4.2', snippet: 'Economy class is the default fare for flights under six hours. Premium economy needs written approval from a department lead.' },
  { n: 2, title: 'Accommodation', doc: 'Northwind Travel Policy · Section 5.1', snippet: 'Hotel bookings should stay within the nightly rate listed for the destination city in Appendix B.' },
  { n: 3, title: 'Receipts', doc: 'Northwind Expense Handbook · Section 2.3', snippet: 'Receipts for every expense must be uploaded to the expense tool within 30 days of the return date.' },
  { n: 4, title: 'Reimbursement timing', doc: 'Northwind Finance FAQ · Payments', snippet: 'Approved expense reports are paid with the next monthly payroll run.' },
]
const ANSWER = [
  { text: 'Book economy class for flights under six hours; premium economy needs written approval.', src: 1 },
  { text: 'Keep hotel stays within the nightly rate listed for the destination city.', src: 2 },
  { text: 'Upload every receipt within 30 days of returning.', src: 3 },
  { text: 'Approved reports are paid with the next monthly payroll run.', src: 4 },
]
const QUESTION = 'What are the rules for booking business travel?'

type Preview = { n: number; left: number; top: number }

export default function InlineCitationsDemo({ config, variant, size }: DemoProps<InlineCitationsConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const timers = useDemoTimers()
  const tween = useTween()
  const reduced = useReducedMotionAlternative()
  const uid = useId()
  const [preview, setPreview] = useState<Preview | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [ringed, setRinged] = useState<number | null>(null)
  const [announce, setAnnounce] = useState('')
  const wrapRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const keyboard = useRef(false)
  const hideTimer = useRef<(() => void) | null>(null)
  const cancelScroll = useRef<(() => void) | null>(null)

  const sentences = compact ? ANSWER.slice(0, 2) : ANSWER
  // Wide enough in a card for the longest document line (German) to stay on one line.
  const popWidth = compact ? 204 : 270
  const sourceId = (n: number) => `${uid}-source-${n}`
  const popId = `${uid}-preview`

  const cancelHide = () => {
    hideTimer.current?.()
    hideTimer.current = null
  }
  const show = (n: number, chip: HTMLElement) => {
    cancelHide()
    const wrap = wrapRef.current
    const width = wrap?.clientWidth ?? 600
    setPreview({ n, left: Math.max(0, Math.min(chip.offsetLeft - 16, width - popWidth)), top: chip.offsetTop + chip.offsetHeight + 4 })
  }
  const scheduleHide = () => {
    cancelHide()
    hideTimer.current = timers.after(config.hideDelay, () => setPreview(null))
  }

  const jump = (n: number) => {
    const list = listRef.current
    const item = list?.querySelector<HTMLElement>(`[data-source="${n}"]`)
    setPreview(null)
    setSelected(n)
    setAnnounce(t('Source {n}: {doc}', { n, doc: t(SOURCES[n - 1].doc) }))
    if (!list || !item) return
    cancelScroll.current?.()
    const to = Math.max(0, Math.min(list.scrollHeight - list.clientHeight, item.offsetTop - 6))
    const finish = () => item.focus({ preventScroll: true })
    if (reduced) {
      list.scrollTop = to
      finish()
      return
    }
    const run = tween({ from: list.scrollTop, to, duration: 380, easing: (t) => 1 - Math.pow(1 - t, 3), onUpdate: (v) => (list.scrollTop = v) })
    cancelScroll.current = run.cancel
    void run.promise.then((done) => done && finish())
  }

  const text = compact ? 'text-[10.5px] leading-[2.1]' : 'text-[12.5px] leading-[2] @min-[520px]:text-[14.5px] @min-[520px]:leading-[2.2] @min-[520px]:[@container_demo_(max-height:440px)]:text-[13.5px] @min-[520px]:[@container_demo_(max-height:440px)]:leading-[2]'
  const chipSize = compact ? 'h-[18px] min-w-[18px] text-[10px]' : 'h-6 min-w-6 text-[12px]'
  const activeN = preview?.n ?? null

  const answer = (
    <div ref={wrapRef} className="relative">
      <p className={text} data-demo="answer">
        {sentences.map((sentence, i) => {
          const on = enhanced && config.highlightSentence && (activeN === sentence.src || selected === sentence.src)
          return (
            <span key={i}>
              <span data-sentence={sentence.src} className={cn('rounded-[5px] px-0.5 -mx-0.5 box-decoration-clone', !reduced && 'transition-colors duration-200', on && 'bg-[var(--highlight)]')}>
                {t(sentence.text)}
              </span>
              {enhanced ? (
                <button
                  type="button"
                  data-demo={`chip-${sentence.src}`}
                  aria-label={t('Source {n}: {doc}', { n: sentence.src, doc: t(SOURCES[sentence.src - 1].doc) })}
                  aria-describedby={activeN === sentence.src ? popId : undefined}
                  onPointerEnter={(event) => show(sentence.src, event.currentTarget)}
                  onPointerLeave={scheduleHide}
                  onFocus={(event) => {
                    show(sentence.src, event.currentTarget)
                    setRinged(keyboard.current || showsFocus(event.currentTarget) ? sentence.src : null)
                  }}
                  onBlur={() => {
                    scheduleHide()
                    setRinged(null)
                  }}
                  onKeyDown={(event) => {
                    keyboard.current = true
                    if (event.key === 'Escape' && preview) {
                      event.stopPropagation()
                      setPreview(null)
                    }
                  }}
                  onClick={() => jump(sentence.src)}
                  className={cn(
                    chipSize,
                    'mx-0.5 inline-flex items-center justify-center rounded-md border align-baseline font-semibold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-focus',
                    !reduced && 'transition-colors duration-150',
                    ringed === sentence.src && 'ring-2 ring-focus',
                    activeN === sentence.src ? 'border-accent-blue-solid bg-accent-blue-solid text-white' : 'border-transparent bg-accent-blue/15 text-accent-blue-text',
                  )}
                >
                  {sentence.src}
                </button>
              ) : (
                ' '
              )}
              {i < sentences.length - 1 ? ' ' : null}
            </span>
          )
        })}
      </p>
      {enhanced && preview ? (
        <div
          id={popId}
          role="tooltip"
          data-demo="preview"
          onPointerEnter={cancelHide}
          onPointerLeave={scheduleHide}
          style={{ left: preview.left, top: preview.top, width: popWidth, maxWidth: '100%' }}
          className={cn('absolute z-10 rounded-xl border border-border bg-popover text-popover-foreground shadow-popover', compact ? 'p-2' : 'p-3.5', !reduced && 'animate-in fade-in-0 duration-150')}
        >
          <div className="flex items-center gap-1.5">
            <BookOpenIcon className={cn('shrink-0 text-accent-blue-text', compact ? 'size-3' : 'size-3.5')} aria-hidden />
            <span className={cn('font-semibold tracking-tight', compact ? 'text-[10px]' : 'text-[13px]')}>{t(SOURCES[preview.n - 1].title)}</span>
          </div>
          <div className={cn('mt-0.5 text-muted-foreground', compact ? 'text-[9px]' : 'text-[11.5px]')}>{t(SOURCES[preview.n - 1].doc)}</div>
          <p className={cn('mt-1.5 border-l-2 border-border pl-2 text-foreground', compact ? 'line-clamp-2 text-[9.5px] leading-[1.4]' : 'text-[12.5px] leading-[1.5]')}>{t(SOURCES[preview.n - 1].snippet)}</p>
        </div>
      ) : null}
    </div>
  )

  const sources = enhanced ? (
    <div
      ref={listRef}
      tabIndex={0}
      role="region"
      aria-label={t('Sources')}
      data-demo="sources"
      className={cn('relative overflow-y-auto overscroll-contain rounded-lg border border-border bg-background outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-[62px]' : 'h-[96px] @min-[520px]:h-[128px] [@container_demo_(max-height:440px)]:h-[84px] @min-[520px]:[@container_demo_(max-height:440px)]:h-[84px]')}
    >
      <ol className="divide-y divide-border">
        {SOURCES.map((source) => (
          <li
            key={source.n}
            id={sourceId(source.n)}
            data-source={source.n}
            tabIndex={-1}
            className={cn('flex items-start gap-2.5 outline-none', compact ? 'px-2 py-1.5' : 'px-3 py-2.5', !reduced && 'transition-colors duration-200', selected === source.n && 'bg-[var(--highlight)] shadow-[inset_3px_0_0_var(--focus)]')}
          >
            <span className={cn('mt-px grid shrink-0 place-items-center rounded-md font-semibold tabular-nums', selected === source.n ? 'bg-accent-blue-solid text-white' : 'bg-accent-blue/15 text-accent-blue-text', compact ? 'size-4 text-[9px]' : 'size-5 text-[11px]')}>{source.n}</span>
            <div className="min-w-0">
              <div className={cn('font-medium', compact ? 'truncate text-[10px] leading-4' : 'text-[12.5px] leading-5')}>{t(source.doc)}</div>
              {!compact ? <div className={cn('text-[12px] leading-[1.45]', selected === source.n ? 'text-foreground' : 'text-muted-foreground')}>{t(source.snippet)}</div> : null}
            </div>
          </li>
        ))}
      </ol>
    </div>
  ) : (
    <div className="rounded-lg border border-border bg-background px-3 py-2" data-demo="sources">
      <div className={cn('mb-1 font-medium text-muted-foreground', compact ? 'text-[9.5px]' : 'text-[12px]')}>{t('Sources')}</div>
      <ul className={cn('space-y-0.5 text-foreground underline decoration-border underline-offset-2', compact ? 'text-[9.5px]' : 'text-[12.5px]')}>
        {(compact ? SOURCES.slice(0, 2) : SOURCES).map((source) => (
          <li key={source.n}>{t(source.doc)}</li>
        ))}
      </ul>
    </div>
  )

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden" data-demo="root" onKeyDownCapture={() => (keyboard.current = true)} onPointerDownCapture={() => (keyboard.current = false)}>
      <div className={cn('flex flex-col border border-border bg-card shadow-md', compact ? 'w-[92%] gap-1.5 rounded-xl p-2.5' : 'w-[min(94%,660px)] gap-3 rounded-2xl p-5 [@container_demo_(max-height:440px)]:gap-2 [@container_demo_(max-height:440px)]:p-3.5')}>
        {!compact ? (
          <>
            <div className="hidden items-center gap-2 @min-[520px]:flex">
              <span className="grid size-6 place-items-center rounded-md bg-accent-blue/15 text-accent-blue-text">
                <SparklesIcon className="size-3.5" aria-hidden />
              </span>
              <span className="text-[13px] font-semibold tracking-tight">{t('Policy Assistant')}</span>
              <span className="ml-auto text-[11.5px] text-muted-foreground">{t('Scripted demo · fictional documents')}</span>
            </div>
            <div className="hidden justify-end @min-[520px]:flex">
              <p className="rounded-2xl rounded-br-md bg-muted px-3.5 py-2 text-[13px]">{t(QUESTION)}</p>
            </div>
          </>
        ) : null}
        {answer}
        <div className="flex flex-col gap-1.5">
          {enhanced ? <div className={cn('font-medium text-muted-foreground', compact ? 'text-[9.5px]' : 'text-[12px]')}>{t('Sources · {count}', { count: SOURCES.length })}</div> : null}
          {sources}
        </div>
      </div>
      <div role="status" className="sr-only">
        {announce}
      </div>
    </div>
  )
}

export const script: ScriptFactory<InlineCitationsConfig> = (b, { variant, size, config }) => {
  if (variant === 'baseline')
    return size === 'card'
      ? [b.pointer('mouse', { at: [0.8, 0.5] }), b.moveTo('[data-demo="sources"]', { duration: 900 }), b.wait(1800), b.hidePointer()]
      : [
          b.mark('Answer'),
          b.caption('The answer makes four claims; the sources are only listed at the end'),
          b.pointer('mouse', { at: [0.8, 0.4] }),
          b.moveTo('[data-demo="answer"]', { duration: 900 }),
          b.wait(900),
          b.moveTo('[data-demo="sources"]', { duration: 1000 }),
          b.notice('Which source supports which claim? The reader has to guess', { target: '[data-demo="sources"]', placement: 'top', hold: 2800 }),
          b.wait(3200),
          b.hidePointer(),
          b.caption(null),
        ]
  // A preview opens below its chip and stays open while the pointer is on it. Wherever the text wraps, a later chip
  // can lie under the preview of an earlier one, so the pointer visits the chips from the last to the first: it comes
  // from below, moves up or along the line, and never has to cross the open preview to reach the next chip.
  if (size === 'card')
    return [
      b.pointer('mouse', { at: [0.85, 0.85] }),
      ...b.hover('[data-demo="chip-2"]', { duration: 800, dwell: 1000 }),
      ...b.hover('[data-demo="chip-1"]', { duration: 500, dwell: 900 }),
      ...b.click('[data-demo="chip-1"]', { moveDuration: 200 }),
      b.wait(1200),
      b.hidePointer(),
    ]
  return [
    b.mark('Chips'),
    b.caption('Each claim carries a numbered citation'),
    b.pointer('mouse', { at: [0.85, 0.85] }),
    ...b.hover('[data-demo="chip-4"]', { duration: 900, dwell: 300 }),
    b.notice(config.highlightSentence ? 'The supported sentence is highlighted and the source previewed' : 'The source is previewed', { target: '[data-sentence="4"]', placement: 'top', hold: 2400 }),
    b.wait(2100),
    ...b.hover('[data-demo="chip-3"]', { duration: 600, dwell: 1200 }),
    b.mark('Jump to source'),
    b.caption('Activating a chip scrolls the sources panel and focuses the source'),
    ...b.click('[data-demo="chip-3"]', { moveDuration: 200 }),
    b.wait(1000),
    b.notice('Source 3 is scrolled into view and highlighted', { target: '[data-source="3"]', placement: 'top', hold: 1700 }),
    b.wait(1800),
    b.mark('Keyboard'),
    b.caption('Focus shows the same preview, and Escape closes it'),
    b.hidePointer(),
    // Focus is on the source the jump moved it to, the last stop of the demo: Tab wraps to the first chip.
    b.tab({ to: '[data-demo="chip-1"]' }),
    b.wait(1300),
    b.key('Escape', { target: '[data-demo="chip-1"]' }),
    b.wait(900),
    b.caption(null),
  ]
}
