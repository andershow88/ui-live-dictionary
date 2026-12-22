import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { ArrowDownIcon, CheckIcon, CopyIcon, LoaderCircleIcon, RefreshCwIcon, SparklesIcon, SquareIcon } from 'lucide-react'
import { useDemoApi, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { StreamingResponseConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Phase = 'waiting' | 'streaming' | 'done' | 'stopped'
type Block = { kind: 'p' | 'ul' | 'code'; parts: string[] }

const QUESTION = 'How does streaming make a chat answer feel faster?'

const CODE = `const reader = response.body.getReader()
const decoder = new TextDecoder()
for (;;) {
  const { done, value } = await reader.read()
  if (done) break
  append(decoder.decode(value, { stream: true }))
}`

export const BLOCKS: Block[] = [
  {
    kind: 'p',
    parts: ['Streaming sends the answer in small pieces while it is being produced, instead of waiting for the complete text. The first words appear almost immediately, so people can start reading while the rest is still being written.'],
  },
  {
    kind: 'ul',
    parts: ['Show a caret only while text is arriving.', 'Append to what is already on screen; never re-render from the top.', 'Let people stop generation and keep what has arrived.'],
  },
  { kind: 'p', parts: ['A minimal client reads the response body chunk by chunk:'] },
  { kind: 'code', parts: [CODE] },
  { kind: 'p', parts: ['Announce completion once, not for every chunk.'] },
]

const tokenize = (block: Block, text: string) => (block.kind === 'code' ? (text.match(/[ \t]*\S+[ \t]*\n?/g) ?? []) : (text.match(/\S+\s*/g) ?? []))
type Unit = { b: number; j: number; t: string }
type Answer = { units: Unit[]; total: number; fullText: string; starts: number[]; blocks: Block[] }

const answers = new Map<string, Answer>()
/** The answer in the current language (the stage remounts the demo when the language changes); the code stays as it is. */
export function answer(): Answer {
  const blocks: Block[] = BLOCKS.map((block) => (block.kind === 'code' ? block : { ...block, parts: block.parts.map((part) => t(part)) }))
  const key = blocks.map((block) => block.parts.join('\n')).join('\n\n')
  const cached = answers.get(key)
  if (cached) return cached
  const units: Unit[] = blocks.flatMap((block, b) => block.parts.flatMap((text, j) => tokenize(block, text).map((unit) => ({ b, j, t: unit }))))
  const fullText = blocks.map((block) => (block.kind === 'ul' ? block.parts.map((p) => `- ${p}`).join('\n') : block.kind === 'code' ? '```\n' + block.parts[0] + '\n```' : block.parts[0])).join('\n\n')
  const starts = blocks.map((_, b) => units.findIndex((unit) => unit.b === b))
  const result = { units, total: units.length, fullText, starts, blocks }
  answers.set(key, result)
  return result
}

/** Distance to the end (px) below which the reader counts as being at the end. */
const AT_END = 32

const chunkSize = (config: StreamingResponseConfig, tick: number) => config.chunkWords + (tick % 3 === 2 ? 1 : 0)
export const intervalFor = (config: StreamingResponseConfig, compact: boolean) => Math.round(config.chunkInterval * (compact ? 0.55 : 1))
/** Nominal time the whole answer needs to stream in. */
export function streamDuration(config: StreamingResponseConfig, compact: boolean) {
  const total = answer().total
  let count = 0
  let ticks = 0
  while (count < total) count += chunkSize(config, ticks++)
  return ticks * intervalFor(config, compact)
}

export const steps: StepDefinition[] = [
  { title: 'Chunks arrive', description: 'The first chunk appears right after the request. A caret marks the insertion point and exists only while text is arriving.', highlight: '[data-demo="answer"]', property: 'append text · caret visible' },
  { title: 'Structure grows', description: 'Paragraph, list items and code block appear in place. New text is only appended, so nothing above it moves.', highlight: '[data-demo="answer"]', property: 'append-only layout' },
  { title: 'Reader scrolls up', description: 'When the reader scrolls away from the end, auto-scroll pauses and a “Jump to latest” control appears instead of pulling the view back.', highlight: '[data-demo="jump"]', property: 'follow stream: paused' },
  { title: 'Stop generating', description: 'Stopping aborts the stream and keeps the partial answer, clearly marked as stopped. The caret disappears.', highlight: '[data-demo="stopped"]', property: 'aria-busy: false' },
  { title: 'Complete', description: 'Copy and Regenerate appear. Assistive technology gets one polite announcement for the whole answer, not one per chunk.', highlight: '[data-demo="actions"]', property: 'role="status" · one message' },
]

/** Counted from the start of a block, so the steps show the same moments in every language. */
function stepView(step: number, { total, starts }: Answer): { count: number; phase: Phase; away: boolean } {
  if (step <= 0) return { count: 16, phase: 'streaming', away: false }
  if (step === 1) return { count: starts[3] + 2, phase: 'streaming', away: false }
  if (step === 2) return { count: starts[3] + 16, phase: 'streaming', away: true }
  if (step === 3) return { count: starts[2] + 4, phase: 'stopped', away: false }
  return { count: total, phase: 'done', away: false }
}

export default function StreamingResponseDemo({ config, mode, variant, step, size }: DemoProps<StreamingResponseConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const isStep = mode === 'step'
  const timers = useDemoTimers()
  /** A repeat restarts the highlight instead of inheriting the earlier timer, which would end it early. */
  const cancelFlash = useRef<(() => void) | null>(null)
  const reduced = useReducedMotionAlternative()
  const [content] = useState(answer)
  const { units, total: totalUnits } = content
  const [phase, setPhase] = useState<Phase>('done')
  const [count, setCount] = useState(totalUnits)
  const [away, setAway] = useState(false)
  const [announce, setAnnounce] = useState('')
  const [copied, setCopied] = useState(false)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const pinned = useRef(true)
  // Whether the end of the conversation was in view when the view was last looked at.
  const atEnd = useRef(true)
  const opened = useRef(false)
  const countRef = useRef(totalUnits)
  const tickRef = useRef(0)
  const cancelRef = useRef<(() => void) | null>(null)
  const configRef = useRef(config)
  configRef.current = config

  const view = isStep ? stepView(step, content) : { count, phase, away }
  const streaming = view.phase === 'streaming'
  const finished = view.phase === 'done' || view.phase === 'stopped'

  const halt = () => {
    cancelRef.current?.()
    cancelRef.current = null
  }

  const finish = (next: 'done' | 'stopped') => {
    halt()
    setPhase(next)
    setAnnounce(next === 'done' ? t('Answer complete.') : t('Generation stopped. The partial answer was kept.'))
  }

  const start = () => {
    halt()
    pinned.current = true
    atEnd.current = true
    setAway(false)
    setAnnounce('')
    setCopied(false)
    tickRef.current = 0
    countRef.current = 0
    setCount(0)
    if (!enhanced) {
      // Baseline: nothing is shown until the whole answer exists.
      setPhase('waiting')
      cancelRef.current = timers.after(streamDuration(configRef.current, compact), () => {
        countRef.current = totalUnits
        setCount(totalUnits)
        finish('done')
      })
      return
    }
    setPhase('streaming')
    cancelRef.current = timers.every(intervalFor(configRef.current, compact), () => {
      const next = Math.min(totalUnits, countRef.current + chunkSize(configRef.current, tickRef.current++))
      countRef.current = next
      setCount(next)
      if (next >= totalUnits) finish('done')
    })
  }

  const stop = () => {
    if (phase === 'streaming') finish('stopped')
  }

  const jump = () => {
    const el = scrollerRef.current
    pinned.current = true
    atEnd.current = true
    setAway(false)
    if (el) el.scrollTop = el.scrollHeight
  }

  const copy = (event: MouseEvent) => {
    // The clipboard is the person's: a press of the script shows the copy and leaves what they copied alone.
    if (event.isTrusted) void navigator.clipboard?.writeText(revealedText(view.count, content)).catch(() => undefined)
    setCopied(true)
    cancelFlash.current?.()
    cancelFlash.current = timers.after(1600, () => setCopied(false))
  }

  useDemoApi({ start, stop })

  // Follow the stream while the reader is at the end; leave the scroll position alone otherwise.
  useLayoutEffect(() => {
    const el = scrollerRef.current
    if (!el) return
    if (isStep) {
      el.scrollTop = step === 2 ? 0 : el.scrollHeight
      return
    }
    // The conversation opens at its latest message; after that the view follows only while the reader is at the end.
    if (!opened.current || (config.followStream && pinned.current)) el.scrollTop = el.scrollHeight
    opened.current = true
    // New text can push the end out of view without any scroll event (following paused or switched off).
    const away = el.scrollHeight - el.scrollTop - el.clientHeight >= AT_END
    atEnd.current = !away
    setAway(away)
  }, [view.count, view.phase, config.followStream, isStep, step])

  // A new size of the window moves the end without a scroll event: a reader who was at the end stays there, and
  // the pill shows only when the end really is out of view.
  useEffect(() => {
    const el = scrollerRef.current
    if (!el || isStep) return
    const observer = new ResizeObserver(() => {
      if (atEnd.current) el.scrollTop = el.scrollHeight
      const end = el.scrollHeight - el.scrollTop - el.clientHeight < AT_END
      if (end) pinned.current = true
      atEnd.current = end
      setAway(!end)
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [isStep])

  const onScroll = () => {
    const el = scrollerRef.current
    if (!el || isStep) return
    const end = el.scrollHeight - el.scrollTop - el.clientHeight < AT_END
    pinned.current = end
    atEnd.current = end
    setAway(!end)
  }

  // Revealed text per part.
  const shown: string[][] = BLOCKS.map((block) => block.parts.map(() => ''))
  for (let i = 0; i < Math.min(view.count, totalUnits); i++) shown[units[i].b][units[i].j] += units[i].t
  const last = view.count > 0 ? units[Math.min(view.count, totalUnits) - 1] : null
  const caret = (b: number, j: number) =>
    streaming && config.caret && last && last.b === b && last.j === j ? (
      <span
        aria-hidden
        data-demo="caret"
        className={cn('ml-px inline-block h-[1.05em] w-[2px] translate-y-[0.18em] rounded-full bg-accent-blue', !reduced && 'animate-pulse')}
      />
    ) : null

  const text = compact ? 'text-[10.5px] leading-[1.5]' : 'text-[13.5px] leading-[1.62]'
  const body: ReactNode[] = []
  BLOCKS.forEach((block, b) => {
    const parts = shown[b]
    if (!parts.some(Boolean)) return
    if (block.kind === 'p')
      body.push(
        <p key={b} className={text}>
          {parts[0]}
          {caret(b, 0)}
        </p>,
      )
    else if (block.kind === 'ul')
      body.push(
        <ul key={b} className={cn('list-disc marker:text-muted-foreground', compact ? 'space-y-0.5 pl-4' : 'space-y-1 pl-5', text)}>
          {parts.map((part, j) =>
            part ? (
              <li key={j}>
                {part}
                {caret(b, j)}
              </li>
            ) : null,
          )}
        </ul>,
      )
    else
      body.push(
        <pre key={b} className={cn('rounded-lg border border-border bg-muted font-mono break-words whitespace-pre-wrap text-foreground', compact ? 'px-2 py-1 text-[9px] leading-[1.45]' : 'px-3 py-2.5 text-[12px] leading-[1.6]')}>
          <code>
            {parts[0]}
            {caret(b, 0)}
          </code>
        </pre>,
      )
  })

  const actions = finished ? (
    <div data-demo="actions" className={cn('flex items-center gap-1.5', compact ? 'pt-0.5' : 'pt-1')}>
      <Button variant="outline" size={compact ? 'xs' : 'sm'} data-demo="copy" onClick={copy} disabled={isStep}>
        {copied ? <CheckIcon /> : <CopyIcon />}
        {copied ? t('Copied') : t('Copy')}
      </Button>
      <Button variant="outline" size={compact ? 'xs' : 'sm'} data-demo="regenerate" onClick={start} disabled={isStep}>
        <RefreshCwIcon />
        {t('Regenerate')}
      </Button>
      {view.phase === 'stopped' ? (
        <span data-demo="stopped" className={cn('ml-1 inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 font-medium text-muted-foreground', compact ? 'text-[9px]' : 'text-[11.5px]')}>
          <SquareIcon className="size-2.5 fill-current" /> {t('Stopped')}
        </span>
      ) : null}
    </div>
  ) : null

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden" data-demo="root" data-phase={view.phase}>
      <div className={cn('relative flex flex-col overflow-hidden border border-border bg-card shadow-md', compact ? 'h-[88%] w-[90%] rounded-xl' : 'h-[min(94%,440px)] w-[min(94%,640px)] rounded-2xl')}>
        {!compact ? (
          <div className="flex items-center gap-2 border-b border-border px-4 py-2.5">
            <span className="grid size-6 place-items-center rounded-md bg-accent-blue/15 text-accent-blue-text">
              <SparklesIcon className="size-3.5" />
            </span>
            <span className="text-[13px] font-semibold tracking-tight">{t('Assistant')}</span>
            <span className="ml-auto text-[11.5px] text-muted-foreground">{t('Scripted demo · no model')}</span>
          </div>
        ) : null}

        <div className="relative min-h-0 flex-1">
          <div
            ref={scrollerRef}
            onScroll={onScroll}
            tabIndex={0}
            role="region"
            aria-label={t('Conversation')}
            data-demo="scroller"
            className={cn('size-full overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset', compact ? 'space-y-2 p-2.5' : 'space-y-4 p-4')}
          >
            <div className="flex justify-end">
              <p className={cn('max-w-[85%] rounded-2xl rounded-br-md bg-muted text-foreground', compact ? 'px-2.5 py-1 text-[10px] leading-[1.4]' : 'px-3.5 py-2 text-[13px] leading-[1.5]')}>{t(QUESTION)}</p>
            </div>
            <div className="flex items-start gap-2.5">
              {!compact ? (
                <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-accent-blue/15 text-accent-blue-text">
                  <SparklesIcon className="size-3.5" />
                </span>
              ) : null}
              <div data-demo="answer" aria-busy={streaming || view.phase === 'waiting'} className={cn('min-w-0 flex-1', compact ? 'space-y-1.5' : 'space-y-3')}>
                {view.phase === 'waiting' ? (
                  <div className={cn('flex items-center gap-2 text-muted-foreground', compact ? 'text-[10px]' : 'text-[13px]')}>
                    <LoaderCircleIcon className={cn('size-4', !reduced && 'animate-spin')} aria-hidden />
                    {t('Generating…')}
                  </div>
                ) : null}
                {body}
                {actions}
              </div>
            </div>
          </div>
          {enhanced && view.away ? (
            <button
              type="button"
              data-demo="jump"
              onClick={jump}
              disabled={isStep}
              className="absolute bottom-2.5 left-1/2 inline-flex h-7 -translate-x-1/2 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-[12px] font-medium shadow-md outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <ArrowDownIcon className="size-3.5" />
              {t('Jump to latest')}
            </button>
          ) : null}
        </div>

        {!compact ? (
          <div className="flex h-12 items-center gap-3 border-t border-border px-4">
            <span aria-hidden className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
              {streaming ? (
                <>
                  <span className="size-1.5 rounded-full bg-accent-blue" /> {t('Writing…')}
                </>
              ) : view.phase === 'waiting' ? (
                t('Waiting for the full answer…')
              ) : view.phase === 'stopped' ? (
                t('Stopped · partial answer kept')
              ) : (
                <>
                  <CheckIcon className="size-3.5 text-success" /> {t('Answer complete')}
                </>
              )}
            </span>
            {streaming ? (
              <Button variant="default" size="sm" className="ml-auto" data-demo="stop" onClick={stop} disabled={isStep}>
                <SquareIcon className="fill-current" />
                {t('Stop generating')}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
      <div role="status" className="sr-only">
        {announce}
      </div>
    </div>
  )
}

/** What is on screen, as the markdown source: the words that have arrived, not the whole block they belong to. */
export function revealedText(count: number, { units, total, blocks }: Answer) {
  const shown = blocks.map((block) => block.parts.map(() => ''))
  for (let i = 0; i < Math.min(count, total); i++) shown[units[i].b][units[i].j] += units[i].t
  return blocks
    .flatMap((block, b) => {
      const parts = shown[b].filter((part) => part !== '')
      if (parts.length === 0) return []
      const text = block.kind === 'ul' ? parts.map((p) => `- ${p.trimEnd()}`).join('\n') : block.kind === 'code' ? '```\n' + parts[0].trimEnd() + '\n```' : parts[0].trimEnd()
      return [text]
    })
    .join('\n\n')
}

export const script: ScriptFactory<StreamingResponseConfig> = (b, { config, variant, size }) => {
  const compact = size === 'card'
  const stream = streamDuration(config, compact)
  const settle = (ms: number) => b.wait(ms)
  if (compact) return [b.call(({ api }) => (api.start as () => void)()), settle(stream + 900)]
  if (variant === 'baseline')
    return [
      b.mark('Request'),
      b.caption('The interface shows only a spinner until the whole answer exists'),
      b.pointer('mouse', { at: [0.8, 0.85] }),
      b.call(({ api }) => (api.start as () => void)()),
      settle(Math.round(stream * 0.55)),
      b.notice('Nothing to read yet, no way to stop', { target: '[data-demo="answer"]', placement: 'right', hold: 2000 }),
      settle(Math.round(stream * 0.45) + 400),
      b.mark('Answer'),
      b.caption('The full answer appears at once'),
      settle(1600),
      b.hidePointer(),
      b.caption(null),
    ]
  // How the stream unfolds depends on the configuration and the stage size, so the script waits for states
  // instead of assuming a schedule.
  const phaseIs = (root: HTMLElement, phase: Phase) => root.querySelector('[data-demo="root"]')?.getAttribute('data-phase') === phase
  const overflow = (root: HTMLElement) => {
    const el = root.querySelector<HTMLElement>('[data-demo="scroller"]')
    return el ? el.scrollHeight - el.clientHeight : 0
  }
  // Stop can only be shown if the stream lasts longer than the pointer needs to reach it.
  const canStop = stream >= 900
  return [
    b.mark('Stream'),
    b.caption('The answer is written in chunks'),
    b.pointer('mouse', { at: [0.85, 0.9] }),
    ...b.click('[data-demo="regenerate"]', { moveDuration: 700 }),
    settle(Math.min(1500, Math.round(stream * 0.3))),
    ...(config.caret ? [b.notice('The caret exists only while text is arriving', { target: '[data-demo="caret"]', placement: 'right', hold: 1800 })] : []),
    // Reading back needs text above the visible area.
    b.waitFor((root) => overflow(root) >= 100 || !phaseIs(root, 'streaming'), { timeout: stream + 500 }),
    b.mark('Reading'),
    ...(config.followStream
      ? [
          b.caption('Scrolling up pauses auto-scroll'),
          b.scroll('[data-demo="scroller"]', { by: -170, duration: 600, showIndicator: false }),
          settle(900),
          b.notice('The view stays where the reader is; a pill offers the way back', { target: '[data-demo="jump"]', placement: 'top', hold: 2200 }),
        ]
      : [
          b.caption('Without following, new text arrives below the visible area'),
          settle(900),
          b.notice('A pill offers the way to the end', { target: '[data-demo="jump"]', placement: 'top', hold: 2200 }),
        ]),
    ...b.click('[data-demo="jump"]', { moveDuration: 700 }),
    b.caption('Back at the latest text'),
    b.waitFor((root) => !phaseIs(root, 'streaming'), { timeout: stream + 1000 }),
    settle(400),
    b.mark('Complete'),
    b.caption('Copy and Regenerate appear once the answer is complete'),
    // Without following, the end (and its actions) can have moved out of view again.
    ...(config.followStream ? [] : [b.scroll('[data-demo="scroller"]', { to: 'end', duration: 500, showIndicator: false })]),
    b.notice('One polite announcement for the whole answer', { target: '[data-demo="actions"]', placement: 'top', hold: 1800 }),
    settle(1500),
    ...(canStop
      ? [
          b.mark('Stop'),
          b.caption('Stop generating keeps the partial answer'),
          ...b.click('[data-demo="regenerate"]', { moveDuration: 700 }),
          settle(Math.min(1300, Math.round(stream * 0.3))),
          ...b.click('[data-demo="stop"]', { moveDuration: Math.min(800, Math.round(stream * 0.3)) }),
          b.notice('The answer is marked as stopped and can be regenerated', { target: '[data-demo="stopped"]', placement: 'top', hold: 2000 }),
          settle(1700),
        ]
      : []),
    b.hidePointer(),
    b.caption(null),
  ]
}
