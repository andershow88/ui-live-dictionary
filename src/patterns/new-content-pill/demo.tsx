import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpIcon, PlusIcon } from 'lucide-react'
import { captureLayout, parseCssEasing, useDemoApi, useDemoTimers, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { NewContentPillConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Post = { id: number; author: string; initial: string; color: string; time: string; text: string }

const person = (author: string, color: string) => ({ author, initial: author.slice(0, 1), color })
const MAYA = person('Maya Chen', 'var(--chart-1)')
const JONAS = person('Jonas Weber', 'var(--chart-4)')
const AIKO = person('Aiko Tanaka', 'var(--chart-5)')
const LENA = person('Lena Fischer', 'var(--chart-3)')
const OMAR = person('Omar Haddad', 'var(--chart-2)')
const PRIYA = person('Priya Nair', 'var(--chart-1)')

const OLDER: Post[] = [
  { id: 1, ...MAYA, time: '9:12', text: 'Finished the empty states for the onboarding flow. Screenshots are in the design channel.' },
  { id: 2, ...JONAS, time: '9:04', text: 'The nightly build is green again after the dependency update.' },
  { id: 3, ...AIKO, time: '8:52', text: 'Customer interviews start Thursday. Who wants to take notes?' },
  { id: 4, ...OMAR, time: '8:40', text: 'Invoice export now includes tax numbers for all regions.' },
  { id: 5, ...LENA, time: '8:31', text: 'Updated the brand guidelines with the new colour tokens.' },
  { id: 6, ...PRIYA, time: '8:20', text: 'Search results load about twice as fast with the new index.' },
  { id: 7, ...MAYA, time: '8:05', text: 'Prototype for the notification centre is ready for review.' },
  { id: 8, ...JONAS, time: '7:48', text: 'Please add your holiday dates to the team calendar this week.' },
  { id: 9, ...AIKO, time: '7:30', text: 'Docs for the new API version are published.' },
  { id: 10, ...OMAR, time: '7:12', text: 'Welcome to the team, everyone joining this month!' },
]

const INCOMING: Array<Omit<Post, 'id'>> = [
  { ...LENA, time: '9:18', text: 'Release 2.8 is live. Thank you to everyone who tested the beta this week.' },
  { ...OMAR, time: '9:19', text: 'Reminder: the design review moves to 3 pm today.' },
  { ...PRIYA, time: '9:21', text: 'New dashboard filters are on staging. Feedback welcome.' },
  { ...MAYA, time: '9:22', text: 'Fixed the export timeout. Large reports now finish in one go.' },
  { ...JONAS, time: '9:24', text: 'Draft of the Q1 roadmap is in the shared folder.' },
  { ...AIKO, time: '9:25', text: 'The support queue is at zero for the first time this quarter.' },
]

/** Closer than this to the top counts as "at the top" (px). */
const TOP = 8

export function pillLabel(count: number, showCount: boolean) {
  if (count <= 0) return ''
  return showCount ? t.n(count, '{count} new post', '{count} new posts') : t('New posts')
}

export default function NewContentPillDemo({ config, variant, size }: DemoProps<NewContentPillConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const tween = useTween()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const nextId = useRef(100)
  const incoming = useRef(0)
  const snapshot = useRef<ReturnType<typeof captureLayout> | null>(null)
  const compensate = useRef<{ height: number; top: number; after?: () => void } | null>(null)
  const entering = useRef(0)
  const running = useRef<{ cancel: () => void } | null>(null)
  const cfg = useRef(config)
  const [posts, setPosts] = useState<Post[]>(compact ? OLDER.slice(0, 7) : OLDER)
  const [pending, setPending] = useState<Post[]>([])
  const [fresh, setFresh] = useState<number[]>([])

  useEffect(() => {
    cfg.current = config
  })

  const takeNext = (): Post => {
    const source = INCOMING[incoming.current % INCOMING.length]
    incoming.current += 1
    return { ...source, id: nextId.current++ }
  }

  const markFresh = (ids: number[]) => {
    setFresh((previous) => [...previous, ...ids])
    timers.after(cfg.current.highlightMs, () => setFresh((previous) => previous.filter((id) => !ids.includes(id))))
  }

  const interrupt = () => {
    running.current?.cancel()
    running.current = null
  }

  /** The new items arrive from the server. */
  const arrive = () => {
    const scroller = scrollerRef.current
    const post = takeNext()
    if (!scroller) return
    if (!enhanced) {
      // Baseline: insert at the top and let the content being read move.
      setPosts((previous) => [post, ...previous])
      return
    }
    if (scroller.scrollTop <= TOP) {
      if (listRef.current) snapshot.current = captureLayout(listRef.current)
      entering.current = 1
      setPosts((previous) => [post, ...previous])
      markFresh([post.id])
    } else {
      setPending((previous) => [post, ...previous])
    }
  }

  /** Back at the top by hand: what waited is part of the feed now, in its order, and the pill has nothing left to offer. */
  const flushAtTop = () => {
    const scroller = scrollerRef.current
    if (!enhanced || !scroller || pending.length === 0 || scroller.scrollTop > TOP) return
    const items = pending
    setPending([])
    if (listRef.current) snapshot.current = captureLayout(listRef.current)
    entering.current = items.length
    setPosts((previous) => [...items, ...previous])
    markFresh(items.map((item) => item.id))
  }

  const reveal = () => {
    const scroller = scrollerRef.current
    if (!scroller || pending.length === 0) return
    interrupt()
    const items = pending
    setPending([])
    const scrollToTop = () => {
      const first = listRef.current?.firstElementChild as HTMLElement | null
      const done = () => first?.focus({ preventScroll: true })
      if (reduced || cfg.current.scrollDuration <= 0) {
        scroller.scrollTop = 0
        done()
        return
      }
      const run = tween({ from: scroller.scrollTop, to: 0, duration: cfg.current.scrollDuration, easing: parseCssEasing('cubic-bezier(0.22, 1, 0.36, 1)'), onUpdate: (value) => (scroller.scrollTop = value) })
      running.current = run
      void run.promise.then((completed) => {
        if (!completed) return
        running.current = null
        done()
      })
    }
    // Insert above the viewport without moving what is being read, then scroll up to the new items.
    compensate.current = { height: scroller.scrollHeight, top: scroller.scrollTop, after: scrollToTop }
    setPosts((previous) => [...items, ...previous])
    markFresh(items.map((item) => item.id))
  }

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const list = listRef.current
    const pendingCompensation = compensate.current
    compensate.current = null
    if (pendingCompensation && scroller) {
      scroller.scrollTop = pendingCompensation.top + (scroller.scrollHeight - pendingCompensation.height)
      pendingCompensation.after?.()
    }
    const snap = snapshot.current
    snapshot.current = null
    if (snap && list && enhanced) {
      if (!reduced) snap.play(list, { duration: 300 })
      const count = entering.current
      entering.current = 0
      for (let i = 0; i < count; i++) {
        const element = list.children[i] as HTMLElement | undefined
        element?.animate?.(
          reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: reduced ? 120 : 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        )
      }
    }
  }, [posts, enhanced, reduced])

  useEffect(() => () => interrupt(), [])

  useDemoApi({ arrive: () => arrive() })

  const label = pillLabel(pending.length, config.showCount)
  const visible = enhanced && pending.length > 0

  return (
    <div className={cn('relative flex size-full items-center justify-center', compact ? 'p-2.5' : 'p-6')}>
      <div className={cn('relative flex size-full flex-col overflow-hidden rounded-2xl bg-card text-card-foreground shadow-md ring-card', compact ? '' : 'max-h-[470px] max-w-[540px]')}>
        <div className={cn('flex shrink-0 items-center justify-between border-b border-separator', compact ? 'h-8 px-3' : 'h-12 px-4')}>
          <span className={cn('font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-sm')}>{t('Team feed')}</span>
          {compact ? null : (
            <button
              type="button"
              data-demo="simulate"
              onClick={arrive}
              className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-background px-2.5 text-xs font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus"
            >
              <PlusIcon className="size-3.5" aria-hidden />
              {t('Simulate new post')}
            </button>
          )}
        </div>

        <div className="relative min-h-0 flex-1">
          <div
            ref={scrollerRef}
            data-demo="scroller"
            tabIndex={0}
            role="region"
            aria-label={t('Team feed posts')}
            onWheel={interrupt}
            onTouchStart={interrupt}
            onKeyDown={interrupt}
            onScroll={flushAtTop}
            className="size-full overflow-y-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus"
            style={{ overflowAnchor: 'none' }}
          >
            <ul ref={listRef} className="divide-y divide-separator">
              {posts.map((post) => (
                <li
                  key={post.id}
                  tabIndex={-1}
                  data-flip-id={`p${post.id}`}
                  data-demo="post"
                  data-fresh={fresh.includes(post.id) || undefined}
                  className={cn('flex gap-2.5 outline-none transition-colors', compact ? 'px-3 py-2' : 'px-4 py-3.5', reduced ? 'duration-150' : 'duration-700')}
                  style={{ background: fresh.includes(post.id) ? 'var(--chip-on)' : 'transparent' }}
                >
                  <span
                    aria-hidden
                    className={cn('mt-0.5 grid shrink-0 place-items-center rounded-full font-semibold text-foreground', compact ? 'size-5 text-[8px]' : 'size-8 text-xs')}
                    style={{ background: `color-mix(in oklab, ${post.color} 28%, var(--card))`, boxShadow: `inset 0 0 0 1.5px ${post.color}` }}
                  >
                    {post.initial}
                  </span>
                  <div className="min-w-0">
                    <div className={cn('flex items-baseline gap-1.5', compact ? 'text-[10px]' : 'text-[13px]')}>
                      <span className="font-semibold text-foreground">{post.author}</span>
                      <span className="text-muted-foreground tabular-nums">{post.time}</span>
                    </div>
                    <p className={cn('mt-0.5 text-foreground', compact ? 'line-clamp-1 text-[10px] leading-snug' : 'text-[13px] leading-relaxed')}>{t(post.text)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            data-demo="pill"
            onClick={reveal}
            tabIndex={visible ? 0 : -1}
            aria-hidden={visible ? undefined : true}
            className={cn(
              'absolute top-3 left-1/2 inline-flex items-center gap-1.5 rounded-full bg-foreground font-medium whitespace-nowrap text-background shadow-[var(--shadow-popover)] outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-card',
              compact ? 'h-6 px-2.5 text-[10px]' : 'h-8 px-3.5 text-[13px]',
              visible ? 'opacity-100' : 'pointer-events-none opacity-0',
            )}
            style={{
              visibility: visible ? 'visible' : 'hidden',
              transform: `translateX(-50%) translateY(${visible || reduced ? 0 : -8}px)`,
              transition: `opacity ${reduced ? 120 : 200}ms ease-out, transform ${reduced ? 0 : 240}ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${visible ? 0 : 200}ms`,
            }}
          >
            <ArrowUpIcon className={compact ? 'size-3' : 'size-3.5'} aria-hidden />
            <span data-demo="pill-label">{label || t('New posts')}</span>
          </button>
        </div>
        <span role="status" className="sr-only">
          {enhanced && pending.length > 0 ? t('{label} available', { label }) : ''}
        </span>
      </div>
    </div>
  )
}

const SCROLLER = '[data-demo="scroller"]'
const PILL = '[data-demo="pill"]'

export const script: ScriptFactory<NewContentPillConfig> = (b, { config, variant, size }) => {
  const baseline = variant === 'baseline'
  const arrive = b.call(({ api }) => (api.arrive as () => void)())
  const back = baseline
    ? [b.scroll(SCROLLER, { to: 'start', duration: 700 })]
    : [...b.click(PILL, { moveDuration: 700 }), b.wait(config.scrollDuration + 250)]
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.6, 0.6] }),
      b.scroll(SCROLLER, { by: 90, duration: 700 }),
      arrive,
      b.wait(250),
      arrive,
      b.wait(650),
      ...back,
      b.wait(700),
    ]
  }
  return [
    b.mark('Reading'),
    b.caption('The reader has scrolled down the feed'),
    b.pointer('mouse', { at: [0.55, 0.6] }),
    b.scroll(SCROLLER, { by: 300, duration: 1300 }),
    b.wait(300),
    b.mark('New posts arrive'),
    b.caption(baseline ? 'New posts are inserted at the top and push the content down' : 'New posts arrive above the reader, but nothing moves'),
    arrive,
    b.wait(900),
    arrive,
    b.wait(700),
    arrive,
    b.notice(baseline ? 'The post being read keeps moving away' : 'A pill collects them and keeps count', { target: baseline ? '[data-demo="post"]:nth-child(5)' : PILL, placement: baseline ? 'right' : 'bottom', hold: 2200 }),
    b.wait(1100),
    b.mark('Catch up'),
    b.caption(baseline ? 'The reader has to scroll back up by hand' : 'Activating the pill scrolls to the top and highlights the new posts'),
    ...back,
    b.notice(baseline ? 'No hint about what is new' : 'The new posts are highlighted for a moment', { target: '[data-demo="post"]', placement: 'bottom', hold: 2000 }),
    b.wait(1400),
    b.mark('At the top'),
    b.caption('When the reader is already at the top, new posts insert directly'),
    arrive,
    b.notice(baseline ? 'Same behaviour as before' : 'The post slides in and the list makes room smoothly', { target: '[data-demo="post"]', placement: 'bottom', hold: 1900 }),
    b.wait(1500),
    b.caption(null),
  ]
}
