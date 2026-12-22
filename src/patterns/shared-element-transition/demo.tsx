import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeftIcon, CalendarIcon, DownloadIcon, UsersIcon, XIcon, CircleCheckIcon } from 'lucide-react'
import { layoutBox, screenScale, useDemoTimers, useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { SharedElementConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Project = { id: string; title: string; sub: string; hue: number; owner: string; updated: string; desc: string; members: number }

const PROJECTS: Project[] = [
  { id: 'aurora', title: 'Aurora Design System', sub: 'Components · Tokens', hue: 255, owner: 'Mara Lindqvist', updated: '2 hours ago', members: 12, desc: 'Shared tokens and components used across the web and mobile products.' },
  { id: 'harbor', title: 'Harbor Analytics', sub: 'Dashboards · Reports', hue: 200, owner: 'Jonas Weber', updated: 'Yesterday', members: 8, desc: 'Usage dashboards and scheduled reports for the customer success team.' },
  { id: 'northwind', title: 'Northwind Mobile', sub: 'iOS · Android', hue: 150, owner: 'Priya Nair', updated: '3 days ago', members: 15, desc: 'The companion app with offline mode and push notifications.' },
  { id: 'atlas', title: 'Atlas Roadmap', sub: 'Planning · Q1', hue: 35, owner: 'Tomás Rivera', updated: 'Last week', members: 6, desc: 'Quarterly planning board with milestones, owners and dependencies.' },
  { id: 'meridian', title: 'Meridian Docs', sub: 'Guides · API', hue: 330, owner: 'Hannah Fischer', updated: '5 days ago', members: 9, desc: 'Developer guides and the public API reference.' },
  { id: 'lumen', title: 'Lumen Photo Kit', sub: 'Assets · Brand', hue: 85, owner: 'Ethan Brooks', updated: '2 weeks ago', members: 4, desc: 'Brand photography, icon sets and licensed illustrations.' },
  { id: 'cobalt', title: 'Cobalt Billing', sub: 'Payments · Invoices', hue: 285, owner: 'Sofia Marino', updated: 'Today', members: 7, desc: 'Subscription billing, invoices and payment recovery.' },
  { id: 'ember', title: 'Ember Onboarding', sub: 'Flows · Emails', hue: 15, owner: 'Liam O’Connor', updated: '4 days ago', members: 5, desc: 'Guided setup flows and lifecycle emails for new accounts.' },
]

const TARGET_ID = 'harbor'
const ITEM = '[data-demo="item"]'
const CLOSE = '[data-demo="close"]'

function art(hue: number) {
  return `radial-gradient(90% 70% at 15% 0%, oklch(0.94 0.08 ${hue}) 0%, transparent 60%), radial-gradient(70% 80% at 100% 100%, oklch(0.52 0.17 ${hue + 40}) 0%, transparent 70%), linear-gradient(140deg, oklch(0.78 0.13 ${hue}), oklch(0.6 0.16 ${hue + 30}))`
}

type Rect = { left: number; top: number; width: number; height: number }

/** The transform that makes `to` appear exactly where `from` is (the "Invert" step of FLIP). */
function invert(from: DOMRect, to: DOMRect, uniform: boolean, scale: number) {
  // The rectangles are measured on screen; the translate is written in layout pixels (the stage may be scaled).
  const dx = (from.left - to.left) / scale
  const dy = (from.top - to.top) / scale
  const sy = to.height ? from.height / to.height : 1
  const sx = uniform ? sy : to.width ? from.width / to.width : 1
  return `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`
}

export const steps: StepDefinition[] = [
  { title: 'Compact state', description: 'The project cards sit in a grid. Each card contains a media element and a title that will exist again in the detail view.', highlight: '[data-demo="grid"]', property: 'state: closed' },
  { title: 'First: measure', description: 'Before anything changes, the position and size of the shared element are recorded with getBoundingClientRect().', highlight: '[data-card="harbor"] [data-src="media"]', property: 'first = getBoundingClientRect()' },
  { title: 'Last and Invert', description: 'The detail view renders in its final layout. The shared element is measured again, then a transform moves it back to where it started, so nothing appears to jump.', highlight: '[data-dst="media"]', property: 'transform: translate() scale()' },
  { title: 'Play', description: 'The inverted transform is animated to none. The image and title travel and scale into place while only compositor-friendly properties change.', highlight: '[data-dst="media"]', property: 'transform → none' },
  { title: 'Reverse', description: 'Closing runs the same measurement in the other direction: the shared element returns to the card, then the detail view is removed.', highlight: '[data-dst="media"]', property: 'transform: none → inverted' },
]

export default function SharedElementDemo({ config, mode, variant, step, size }: DemoProps<SharedElementConfig>) {
  const rootRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const timers = useDemoTimers()
  const reduced = useReducedMotionAlternative()
  const shared = variant === 'enhanced' && !reduced
  const compact = size === 'card'
  const { example } = config

  const [openId, setOpenId] = useState<string | null>(null)
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [closing, setClosing] = useState(false)
  const [ghost, setGhost] = useState<{ first?: Rect; last?: Rect } | null>(null)
  const howRef = useRef<'animate' | 'frozen' | 'instant'>('animate')
  const cancelClose = useRef<(() => void) | null>(null)
  const configRef = useLatest(config)

  const items = example === 'thumbnail' ? PROJECTS : PROJECTS.slice(0, example === 'list' ? (compact ? 4 : 6) : 6)

  const pairs = (id: string) => {
    const root = rootRef.current
    const card = root?.querySelector<HTMLElement>(`[data-card="${id}"]`)
    return (['media', 'title'] as const).map((part) => ({
      uniform: part === 'title',
      src: card?.querySelector<HTMLElement>(`[data-src="${part}"]`) ?? null,
      dst: root?.querySelector<HTMLElement>(`[data-dst="${part}"]`) ?? null,
    }))
  }
  const parts = () => {
    const root = rootRef.current
    return {
      overlay: root?.querySelector<HTMLElement>('[data-part="overlay"]') ?? null,
      backdrop: root?.querySelector<HTMLElement>('[data-part="backdrop"]') ?? null,
      reveals: Array.from(root?.querySelectorAll<HTMLElement>('[data-reveal]') ?? []),
    }
  }
  const relative = (element: Element): Rect => layoutBox(element, rootRef.current!)

  const clearInline = () => {
    const { backdrop, reveals } = parts()
    for (const { dst } of pairs(openId ?? '')) if (dst) dst.style.transform = ''
    if (backdrop) backdrop.style.opacity = ''
    for (const el of reveals) el.style.opacity = ''
  }

  /** Invert + Play: animates the detail view in from the card. */
  const play = (id: string) => {
    const { duration, easing, staggerContent } = configRef.current
    const { overlay, backdrop, reveals } = parts()
    if (!shared) {
      overlay?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duration * 0.6, easing: 'ease-out', fill: 'backwards' })
      return
    }
    const scale = screenScale(rootRef.current)
    for (const { src, dst, uniform } of pairs(id)) {
      if (!dst) continue
      if (!src) continue
      dst.animate(
        [{ transformOrigin: '0 0', transform: invert(src.getBoundingClientRect(), dst.getBoundingClientRect(), uniform, scale) }, { transformOrigin: '0 0', transform: 'none' }],
        { duration, easing, fill: 'backwards' },
      )
    }
    backdrop?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duration * 0.7, easing: 'ease-out', fill: 'backwards' })
    reveals.forEach((el, index) => {
      el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], {
        duration: Math.min(320, Math.max(160, duration * 0.5)),
        delay: staggerContent ? duration * 0.5 + index * 70 : duration * 0.5,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'backwards',
      })
    })
  }

  /** Last + Invert without Play: freezes the detail view at the inverted state (Step Through). */
  const freeze = (id: string) => {
    const { backdrop, reveals } = parts()
    const next: { first?: Rect; last?: Rect } = {}
    const scale = screenScale(rootRef.current)
    for (const { src, dst, uniform } of pairs(id)) {
      if (!dst || !src) continue
      const from = src.getBoundingClientRect()
      const to = dst.getBoundingClientRect()
      if (!uniform) {
        next.first = relative(src)
        next.last = relative(dst)
      }
      dst.style.transformOrigin = '0 0'
      dst.style.transform = invert(from, to, uniform, scale)
    }
    if (backdrop) backdrop.style.opacity = '0'
    for (const el of reveals) el.style.opacity = '0'
    setGhost(next)
  }

  const open = (id: string, how: 'animate' | 'frozen' | 'instant' = 'animate') => {
    cancelClose.current?.()
    setClosing(false)
    howRef.current = how
    setOpenId(id)
  }

  const close = () => {
    if (!openId || closing) return
    const id = openId
    const { duration, easing } = configRef.current
    const { overlay, backdrop, reveals } = parts()
    setClosing(true)
    if (!shared) {
      overlay?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration * 0.6, easing: 'ease-in', fill: 'forwards' })
      cancelClose.current = timers.after(duration * 0.6, finishClose)
    } else {
      const scale = screenScale(rootRef.current)
      for (const { src, dst, uniform } of pairs(id)) {
        if (!dst || !src) continue
        dst.animate(
          [{ transformOrigin: '0 0', transform: 'none' }, { transformOrigin: '0 0', transform: invert(src.getBoundingClientRect(), dst.getBoundingClientRect(), uniform, scale) }],
          { duration, easing, fill: 'forwards' },
        )
      }
      backdrop?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration * 0.75, delay: duration * 0.25, easing: 'ease-in', fill: 'forwards' })
      for (const el of reveals) el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: Math.max(120, duration * 0.3), easing: 'ease-in', fill: 'forwards' })
      cancelClose.current = timers.after(duration, finishClose)
    }
  }
  const finishClose = () => {
    const id = openIdRef.current
    setOpenId(null)
    setClosing(false)
    if (id && mode !== 'step') rootRef.current?.querySelector<HTMLElement>(`[data-card="${id}"]`)?.focus({ preventScroll: true })
  }
  const openIdRef = useRef(openId)
  openIdRef.current = openId

  useLayoutEffect(() => {
    if (!openId) return
    const how = howRef.current
    howRef.current = 'animate'
    if (how === 'frozen') freeze(openId)
    else if (how === 'animate') play(openId)
    if (how !== 'frozen') setGhost(null)
    if (mode !== 'step') closeRef.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId])

  // Step Through: render each stage deterministically with the same code paths as live interaction.
  const latest = useLatest({ open, close, play, freeze, clearInline, openId })
  useEffect(() => {
    if (mode !== 'step') return
    const api = latest.current
    if (step <= 1) {
      cancelClose.current?.()
      setClosing(false)
      setOpenId(null)
      if (step === 1) {
        const media = rootRef.current?.querySelector<HTMLElement>(`[data-card="${TARGET_ID}"] [data-src="media"]`)
        if (media) setGhost({ first: relative(media) })
      } else setGhost(null)
    } else if (step === 2) {
      if (api.openId) {
        api.clearInline()
        api.freeze(TARGET_ID)
      } else api.open(TARGET_ID, 'frozen')
    } else if (step === 3) {
      if (api.openId) {
        const id = api.openId
        api.clearInline()
        api.play(id)
        setGhost(null)
      } else api.open(TARGET_ID, 'animate')
    } else if (step >= 4) {
      if (api.openId) api.close()
      else {
        api.open(TARGET_ID, 'instant')
        cancelClose.current = timers.after(400, () => latest.current.close())
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, step, example, variant])

  // Changing the example resets the demonstration to its compact state.
  useEffect(() => {
    cancelClose.current?.()
    setClosing(false)
    setOpenId(null)
    setGhost(null)
  }, [example])

  const selected = PROJECTS.find((p) => p.id === openId) ?? null
  const stats: Array<[string, string, typeof UsersIcon]> = selected
    ? [
        ['Members', String(selected.members), UsersIcon],
        ['Updated', t(selected.updated), CalendarIcon],
        ['Status', t('On track'), CircleCheckIcon],
      ]
    : []

  const closeButton = (icon: 'back' | 'x') => (
    <button
      ref={closeRef}
      type="button"
      data-demo="close"
      aria-label={t('Close')}
      onClick={close}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg text-[12px] font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-focus',
        icon === 'back' ? 'h-7 pr-2.5 pl-1.5' : 'size-7 justify-center bg-card shadow-xs ring-1 ring-border',
      )}
    >
      {icon === 'back' ? <ArrowLeftIcon className="size-3.5" /> : <XIcon className="size-3.5" />}
      {icon === 'back' ? t('Projects') : null}
    </button>
  )

  return (
    <div ref={rootRef} className="relative size-full overflow-hidden text-foreground" data-demo="root">
      {/* Compact state */}
      <div
        data-demo="grid"
        className={cn(
          'absolute inset-0 flex flex-col',
          example === 'list' ? (compact ? 'p-3' : 'p-5') : compact ? 'p-3' : 'p-5',
        )}
        inert={openId !== null && !closing ? true : undefined}
      >
        {!compact ? (
          <div className="mb-3 flex items-baseline justify-between">
            <div className="text-[15px] font-semibold tracking-tight">{example === 'thumbnail' ? t('Brand Gallery') : t('Projects')}</div>
            <div className="text-[11px] text-muted-foreground">{example === 'thumbnail' ? t.n(items.length, '{count} image', '{count} images') : t.n(items.length, '{count} project', '{count} projects')}</div>
          </div>
        ) : null}
        <div
          className={cn(
            'grid min-h-0 flex-1 content-start',
            example === 'card' && (compact ? 'grid-cols-3 gap-2' : 'grid-cols-3 grid-rows-2 gap-3.5'),
            example === 'thumbnail' && (compact ? 'grid-cols-4 gap-1.5' : 'grid-cols-4 gap-3'),
            example === 'list' && (compact ? 'grid-cols-1 gap-1' : 'grid-cols-1 gap-1.5'),
          )}
        >
          {items.map((project) => {
            const hidden = openId === project.id
            const hovered = hoverId === project.id && !openId
            const media = (
              <div
                data-src="media"
                className={cn(
                  'shrink-0 transition-[box-shadow] duration-200',
                  example === 'card' && (compact ? 'aspect-[16/9] w-full rounded-lg' : 'min-h-0 w-full flex-1 rounded-lg'),
                  example === 'thumbnail' && 'aspect-square w-full rounded-xl',
                  example === 'list' && (compact ? 'size-6 rounded-md' : 'size-10 rounded-lg'),
                  hovered && example === 'thumbnail' && 'shadow-md',
                )}
                style={{ background: art(project.hue), visibility: hidden ? 'hidden' : undefined }}
              />
            )
            return (
              <button
                key={project.id}
                type="button"
                data-demo="item"
                data-card={project.id}
                aria-label={example === 'thumbnail' ? t('Open {title}', { title: project.title }) : undefined}
                onClick={() => open(project.id)}
                onPointerEnter={() => setHoverId(project.id)}
                onPointerLeave={() => setHoverId((current) => (current === project.id ? null : current))}
                className={cn(
                  'text-left outline-none transition-[transform,box-shadow,background-color] duration-200 focus-visible:ring-2 focus-visible:ring-focus',
                  example === 'card' && 'flex min-h-0 flex-col rounded-xl border border-border bg-card shadow-xs',
                  example === 'card' && (compact ? 'p-1.5' : 'p-2'),
                  example === 'card' && hovered && '-translate-y-0.5 shadow-md',
                  example === 'thumbnail' && 'rounded-xl',
                  example === 'thumbnail' && hovered && '-translate-y-0.5',
                  example === 'list' && 'flex items-center gap-3 rounded-lg border border-transparent',
                  example === 'list' && (compact ? 'px-1.5 py-1' : 'px-2.5 py-2'),
                  example === 'list' && (hovered ? 'bg-muted' : 'bg-card/60 border-border/60'),
                )}
              >
                {media}
                {example !== 'thumbnail' ? (
                  <div className={cn('min-w-0', example === 'card' && (compact ? 'mt-1' : 'mt-2.5 px-0.5 pb-0.5'))}>
                    <div
                      data-src="title"
                      className={cn('w-fit max-w-full truncate font-semibold tracking-tight', compact ? 'text-[9px] leading-3' : 'text-[13px] leading-5')}
                      style={{ visibility: hidden ? 'hidden' : undefined }}
                    >
                      {project.title}
                    </div>
                    {!compact ? <div className="truncate text-[11px] text-muted-foreground">{t(project.sub)}</div> : null}
                  </div>
                ) : null}
              </button>
            )
          })}
        </div>
      </div>

      {/* Detail view */}
      {selected ? (
        <div
          data-part="overlay"
          role="dialog"
          aria-label={selected.title}
          className={cn('absolute z-10', example === 'list' ? 'inset-y-0 right-0 w-[58%]' : 'inset-0')}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              close()
            }
          }}
        >
          <div
            data-part="backdrop"
            className={cn('absolute inset-0', example === 'list' ? 'border-l border-border bg-card shadow-popover' : 'bg-background')}
          />
          {example === 'card' ? (
            <div className={cn('relative flex size-full flex-col', compact ? 'p-3' : 'p-6 [@container_demo_(max-height:440px)]:p-4')}>
              <div data-reveal className="flex items-center justify-between">
                {closeButton('back')}
                {!compact ? <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-success-text">{t('Active')}</span> : null}
              </div>
              <div data-dst="media" className={cn('mt-3 w-full rounded-2xl', compact ? 'min-h-0 flex-1' : 'h-[44%] shrink-0 [@container_demo_(max-height:440px)]:h-auto [@container_demo_(max-height:440px)]:min-h-0 [@container_demo_(max-height:440px)]:flex-1')} style={{ background: art(selected.hue) }} />
              <div data-dst="title" className={cn('w-fit font-semibold tracking-tight', compact ? 'mt-2 text-sm' : 'mt-5 text-[22px] leading-7 [@container_demo_(max-height:440px)]:mt-3 [@container_demo_(max-height:440px)]:text-lg [@container_demo_(max-height:440px)]:leading-6')}>
                {selected.title}
              </div>
              {!compact ? (
                <>
                  <p data-reveal className="mt-1.5 max-w-[34rem] [@container_demo_(max-height:440px)]:hidden text-[13px] leading-5 text-muted-foreground">{t(selected.desc)}</p>
                  <div className="mt-4 grid grid-cols-3 gap-2.5 [@container_demo_(max-height:440px)]:mt-3">
                    {stats.map(([label, value, Icon]) => (
                      <div key={label} data-reveal className="rounded-xl border border-border bg-card px-3 py-2.5">
                        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><Icon className="size-3.5" />{t(label)}</div>
                        <div className="mt-0.5 text-[13px] font-medium">{value}</div>
                      </div>
                    ))}
                  </div>
                  <div data-reveal className="mt-auto flex items-center gap-2 pt-3">
                    <span className="inline-flex h-8 items-center rounded-lg bg-primary px-3.5 text-[12px] font-medium text-primary-foreground">{t('Open project')}</span>
                    <span className="text-[12px] text-muted-foreground">{t('Owner · {owner}', { owner: selected.owner })}</span>
                  </div>
                </>
              ) : null}
            </div>
          ) : null}
          {example === 'thumbnail' ? (
            <div className="relative flex size-full flex-col items-center justify-center">
              <div data-reveal className="absolute top-3 right-3">{closeButton('x')}</div>
              <div data-dst="media" className={cn('aspect-[16/10] rounded-2xl shadow-dialog', compact ? 'h-[62%]' : 'w-[58%]')} style={{ background: art(selected.hue) }} />
              <div data-reveal className={cn('flex items-center justify-between', compact ? 'mt-2 w-[62%]' : 'mt-4 w-[58%]')}>
                <div className="min-w-0">
                  <div className={cn('truncate font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-[15px]')}>{selected.title}</div>
                  {!compact ? <div className="text-[12px] text-muted-foreground">{t(selected.sub)} · 2400 × 1500</div> : null}
                </div>
                {!compact ? (
                  <span className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-[12px] font-medium text-primary-foreground"><DownloadIcon className="size-3.5" />{t('Download')}</span>
                ) : null}
              </div>
            </div>
          ) : null}
          {example === 'list' ? (
            <div className={cn('relative flex size-full flex-col', compact ? 'p-2.5' : 'p-5')}>
              <div data-reveal className="flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Inspector')}</span>
                {closeButton('x')}
              </div>
              <div data-dst="media" className={cn('mt-2.5 w-full rounded-xl', compact ? 'h-[46%]' : 'aspect-[2/1]')} style={{ background: art(selected.hue) }} />
              <div data-dst="title" className={cn('w-fit font-semibold tracking-tight', compact ? 'mt-2 text-[12px]' : 'mt-4 text-lg leading-6')}>{selected.title}</div>
              {!compact ? (
                <>
                  <p data-reveal className="mt-1 text-[12px] leading-5 text-muted-foreground">{t(selected.desc)}</p>
                  <dl className="mt-4 divide-y divide-border rounded-xl border border-border bg-background text-[12px]">
                    {([['Owner', selected.owner], ['Members', String(selected.members)], ['Updated', t(selected.updated)]] as const).map(([label, value]) => (
                      <div key={label} data-reveal className="flex items-center justify-between px-3 py-2">
                        <dt className="text-muted-foreground">{t(label)}</dt>
                        <dd className="font-medium">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Step Through guides: the measured First and Last rectangles. */}
      {mode === 'step' && ghost
        ? (['first', 'last'] as const).map((key) =>
            ghost[key] ? (
              <div
                key={key}
                aria-hidden
                className={cn('pointer-events-none absolute z-20 rounded-xl border-2 border-dashed', key === 'first' ? 'border-accent-blue' : 'border-warning')}
                style={{ left: ghost[key]!.left, top: ghost[key]!.top, width: ghost[key]!.width, height: ghost[key]!.height }}
              >
                <span className={cn('absolute -top-5 left-0 rounded px-1.5 py-0.5 text-[10px] font-semibold', key === 'first' ? 'bg-accent-blue-solid text-white' : 'bg-warning text-warning-foreground')}>{key === 'first' ? 'First' : 'Last'}</span>
              </div>
            ) : null,
          )
        : null}
    </div>
  )
}

export const script: ScriptFactory<SharedElementConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const d = config.duration
  const item = (index: number) => ({ selector: ITEM, index })
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.85] }),
      ...b.click(item(1), { moveDuration: 600 }),
      b.wait(d + 900),
      ...b.click(CLOSE, { moveDuration: 550 }),
      b.wait(d + 500),
    ]
  }
  return [
    b.mark('Select'),
    b.caption('Select a project to open it'),
    b.pointer('mouse', { at: [0.88, 0.88] }),
    ...b.click(item(1), { moveDuration: 900 }),
    b.wait(d * 0.45),
    b.mark('Expand'),
    b.caption(plain ? 'The whole detail view fades in' : config.example === 'thumbnail' ? 'The same image travels into the detail view' : 'The same image and title travel into the detail view'),
    b.notice(plain ? 'Nothing connects this image with the card that was clicked' : 'The image is the same element in both views — it moves and scales from the card instead of fading in', { target: '[data-dst="media"]', placement: 'bottom', hold: 1700 }),
    b.wait(d * 0.7 + 1500),
    b.notice(plain ? 'Image, title and text arrive together' : 'The rest of the content waits until the shared elements have arrived', { target: config.example === 'thumbnail' ? '[data-dst="media"]' : '[data-dst="title"]', placement: config.example === 'thumbnail' ? 'bottom' : 'right', hold: 2400 }),
    b.wait(2000),
    b.mark('Collapse'),
    b.caption(plain ? 'Closing fades the view out again' : 'Closing runs the transition in reverse'),
    ...b.click(CLOSE, { moveDuration: 800 }),
    b.wait(d * 0.5),
    b.notice(plain ? 'Which card was it? The grid does not say' : 'The element returns to exactly where it came from', { target: `[data-card="${TARGET_ID}"]`, placement: 'bottom', hold: 2200 }),
    b.wait(d * 0.6 + 600),
    b.mark('Another item'),
    b.caption('Any item can be opened the same way'),
    ...b.click(item(3), { moveDuration: 900 }),
    b.wait(d + 1400),
    ...b.click(CLOSE, { moveDuration: 700 }),
    b.wait(d + 500),
    b.hidePointer(),
    b.caption(null),
  ]
}
