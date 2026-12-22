import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useDemoTimers, useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import type { ProgressiveImageConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type SceneKind = 'coast' | 'forest' | 'city' | 'dunes' | 'lake'
type ImageDef = { id: string; kind: SceneKind; alt: string; ratio: string; factor: number; colors: [string, string, string] }

/** Inline, locally generated illustrations: nothing is fetched. `colors` are the dominant tones used for the placeholder. */
const IMAGES: ImageDef[] = [
  { id: 'hero', kind: 'coast', alt: 'Cliffs above a calm sea at sunrise', ratio: '16 / 9', factor: 1, colors: ['#a9cfe6', '#f1d4b4', '#3f7380'] },
  { id: 'forest', kind: 'forest', alt: 'Pine forest in morning mist', ratio: '4 / 3', factor: 0.8, colors: ['#cfe3cf', '#8fb596', '#2f5d4a'] },
  { id: 'city', kind: 'city', alt: 'City skyline at dusk', ratio: '4 / 3', factor: 1.35, colors: ['#313f73', '#d98f7a', '#1c2447'] },
  { id: 'dunes', kind: 'dunes', alt: 'Sand dunes in warm light', ratio: '4 / 3', factor: 1, colors: ['#f4dcb5', '#d9a46a', '#a8683e'] },
  { id: 'lake', kind: 'lake', alt: 'Snowy mountains above a lake', ratio: '4 / 3', factor: 1.2, colors: ['#b7d3ec', '#6f9cc7', '#2d4f7a'] },
]

function Scene({ kind }: { kind: SceneKind }) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '')
  const g = `g${raw}`
  const shapes: Record<SceneKind, ReactNode> = {
    coast: (
      <>
        <defs><linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8ec1e3" /><stop offset="0.65" stopColor="#f5dcc0" /></linearGradient></defs>
        <rect width="160" height="90" fill={`url(#${g})`} />
        <circle cx="108" cy="48" r="11" fill="#fbe7b5" />
        <rect y="52" width="160" height="38" fill="#5b93a6" />
        <rect y="52" width="160" height="2" fill="#f5dcc0" opacity="0.7" />
        <path d="M0 90 L0 58 L22 50 L42 62 L58 56 L70 90 Z" fill="#2f5a66" />
        <path d="M110 90 L128 66 L144 70 L160 58 L160 90 Z" fill="#244850" />
      </>
    ),
    forest: (
      <>
        <defs><linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6f0e4" /><stop offset="1" stopColor="#a9c9ab" /></linearGradient></defs>
        <rect width="160" height="90" fill={`url(#${g})`} />
        {[18, 48, 82, 116, 144].map((x, i) => (
          <path key={x} d={`M${x} ${58 - (i % 2) * 6} l-14 34 h28 Z M${x} ${40 - (i % 2) * 6} l-11 26 h22 Z`} fill={i % 2 ? '#3f7357' : '#2f5d4a'} />
        ))}
        <rect y="78" width="160" height="12" fill="#27503f" />
      </>
    ),
    city: (
      <>
        <defs><linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c3a6e" /><stop offset="1" stopColor="#e5a07f" /></linearGradient></defs>
        <rect width="160" height="90" fill={`url(#${g})`} />
        {[[8, 44, 20], [30, 30, 18], [50, 50, 16], [68, 24, 22], [92, 40, 18], [112, 32, 24], [138, 46, 18]].map(([x, y, w]) => (
          <g key={x}>
            <rect x={x} y={y} width={w} height={90 - y} fill="#1b2347" />
            {[0, 1, 2].map((r) => <rect key={r} x={x + 4} y={y + 6 + r * 10} width="3" height="3" fill="#f4d08a" />)}
          </g>
        ))}
      </>
    ),
    dunes: (
      <>
        <defs><linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f8e6c8" /><stop offset="1" stopColor="#e7b983" /></linearGradient></defs>
        <rect width="160" height="90" fill={`url(#${g})`} />
        <path d="M0 60 Q40 36 80 58 T160 50 V90 H0 Z" fill="#d69d62" />
        <path d="M0 76 Q50 56 100 74 T160 70 V90 H0 Z" fill="#b97746" />
      </>
    ),
    lake: (
      <>
        <defs><linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c6dcf0" /><stop offset="1" stopColor="#8fb4d8" /></linearGradient></defs>
        <rect width="160" height="90" fill={`url(#${g})`} />
        <path d="M0 58 L34 24 L56 46 L84 18 L120 54 L140 38 L160 56 V62 H0 Z" fill="#46688f" />
        <path d="M34 24 l-7 9 h14 Z M84 18 l-9 12 h18 Z" fill="#f3f7fb" />
        <rect y="58" width="160" height="32" fill="#5f8fb8" />
      </>
    ),
  }
  return (
    <svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" className="block size-full" aria-hidden>
      {shapes[kind]}
    </svg>
  )
}

type Load = 'idle' | 'loading' | 'loaded'

function Picture({ def, state, enhanced, config, reduced, compact, lazyIdle }: { def: ImageDef; state: Load; enhanced: boolean; config: ProgressiveImageConfig; reduced: boolean; compact: boolean; lazyIdle: boolean }) {
  const loaded = state === 'loaded'
  const fade = reduced ? 120 : config.fade
  const [a, b, c] = def.colors
  const ratio = compact && def.id !== 'hero' ? '16 / 7' : def.ratio
  if (!enhanced) {
    // Baseline: no reserved box, no placeholder. The picture appears abruptly and pushes the content below it.
    return loaded ? (
      <div data-demo="picture" role="img" aria-label={t(def.alt)} className="overflow-hidden rounded-xl" style={{ aspectRatio: ratio }}>
        <Scene kind={def.kind} />
      </div>
    ) : null
  }
  return (
    <div data-demo="picture" data-state={state} className="relative overflow-hidden rounded-xl bg-muted" style={{ aspectRatio: ratio, backgroundColor: a }}>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: `radial-gradient(60% 70% at 30% 35%, ${b}, transparent 70%), radial-gradient(70% 60% at 75% 80%, ${c}, transparent 70%), ${a}`,
          filter: `blur(${config.blur}px)`,
          transform: 'scale(1.2)',
          opacity: loaded ? 0 : 1,
          transition: `opacity ${fade}ms ease-out`,
        }}
      />
      <div role="img" aria-label={t(def.alt)} className="absolute inset-0" style={{ opacity: loaded ? 1 : 0, transition: `opacity ${fade}ms ease-out` }}>
        <Scene kind={def.kind} />
      </div>
      {!loaded && !compact ? (
        <span className="absolute bottom-2 left-2 rounded-full bg-card/85 px-2 py-0.5 text-[10px] font-medium text-foreground">{lazyIdle ? t('Not requested yet · below the fold') : t('Loading…')}</span>
      ) : null}
    </div>
  )
}

export default function ProgressiveImageDemo({ config, variant, size }: DemoProps<ProgressiveImageConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const cfg = useLatest(config)
  const items = compact ? [IMAGES[0], IMAGES[1], IMAGES[2]] : IMAGES
  const [states, setStates] = useState<Record<string, Load>>({})
  const [announce, setAnnounce] = useState('')
  const [shift, setShift] = useState(0)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const footerRef = useRef<HTMLParagraphElement>(null)
  const lastTop = useRef<number | null>(null)
  const started = useRef(new Set<string>())

  const begin = (def: ImageDef) => {
    if (started.current.has(def.id)) return
    started.current.add(def.id)
    setStates((current) => ({ ...current, [def.id]: 'loading' }))
    const wait = Math.round(cfg.current.loadTime * def.factor)
    timers.after(wait, () => {
      setStates((current) => ({ ...current, [def.id]: 'loaded' }))
      setAnnounce(t('Image loaded: {name}', { name: t(def.alt) }))
    })
  }

  // The timers of a started load end with the mount (the simulated unmount of the development server too): a load
  // that is remembered as started would then never finish.
  useEffect(
    () => () => {
      started.current.clear()
    },
    [],
  )

  // Eager images start at once; the others wait until they approach the scroll container's viewport.
  const hasObserver = typeof IntersectionObserver !== 'undefined'
  useEffect(() => {
    const scroller = scrollerRef.current
    const lazy = cfg.current.lazy && !compact && hasObserver
    const wrappers = Array.from(scroller?.querySelectorAll<HTMLElement>('[data-image]') ?? [])
    if (!lazy) {
      items.forEach(begin)
      return
    }
    items.forEach((def, i) => {
      if (i === 0) begin(def)
    })
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const def = items.find((d) => d.id === (entry.target as HTMLElement).dataset.image)
          if (def) begin(def)
        }
      },
      { root: scroller, rootMargin: '0px 0px 40px 0px' },
    )
    wrappers.forEach((w) => observer.observe(w))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.lazy])

  // Measure how far the content below the pictures moves when a picture appears.
  useLayoutEffect(() => {
    const top = footerRef.current?.offsetTop ?? null
    if (top !== null && lastTop.current !== null && Math.abs(top - lastTop.current) > 0.5) setShift((value) => value + Math.abs(top - lastTop.current!))
    lastTop.current = top
  }, [states])

  const lazyIdle = (id: string) => config.lazy && !compact && (states[id] ?? 'idle') === 'idle'
  const picture = (def: ImageDef) => (
    <div key={def.id} data-image={def.id} className="min-w-0">
      <Picture def={def} state={states[def.id] ?? 'idle'} enhanced={enhanced} config={config} reduced={reduced} compact={compact} lazyIdle={lazyIdle(def.id)} />
    </div>
  )

  const lines = (n: number, widths: string[]) => (
    <div className="flex flex-col gap-1">
      {Array.from({ length: n }, (_, i) => <span key={i} className="h-1.5 rounded-full bg-muted-foreground/25" style={{ width: widths[i % widths.length] }} />)}
    </div>
  )

  return (
    <div data-demo="root" className="relative size-full overflow-hidden">
      {compact ? (
        <div className="flex size-full flex-col gap-2 p-3">
          <div className="grid grid-cols-[1.25fr_1fr] items-center gap-2.5">
            {picture(items[0])}
            <div className="min-w-0">
              <div className="text-[8px] font-semibold tracking-[0.06em] text-accent-blue-text uppercase">{t('Field notes')}</div>
              <div className="mb-1 text-[11px] leading-[14px] font-semibold tracking-tight">{t('A slow week along the northern coast')}</div>
              {lines(3, ['100%', '92%', '60%'])}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">{items.slice(1).map(picture)}</div>
        </div>
      ) : (
        <div className="flex size-full flex-col">
          <div className="flex shrink-0 justify-end px-4 pt-3 pb-1">
            <div data-demo="shift" className="rounded-full border border-border bg-card/95 px-2.5 py-1 text-[11px] font-medium tabular-nums shadow-xs">
              {t('Content moved: {distance} px', { distance: Math.round(shift) })}
            </div>
          </div>
          <div ref={scrollerRef} data-demo="scroller" role="region" tabIndex={0} aria-label={t('Article')} className="min-h-0 w-full flex-1 overflow-y-auto px-6 pt-2 pb-6 outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-inset">
            <article className="mx-auto max-w-[540px]">
              <div className="text-[11px] font-semibold tracking-[0.06em] text-accent-blue-text uppercase">{t('Field notes')}</div>
              <h2 className="mt-1 text-[22px] leading-7 font-semibold tracking-tight">{t('A slow week along the northern coast')}</h2>
              <p className="mt-1 text-[12px] text-muted-foreground">{t('By Elena Marsh · 6 min read')}</p>
              <p className="mt-4 text-[14px] leading-6">{t('We left before sunrise, when the road was still empty and the harbour lights were reflected in the water. The plan was simple: follow the coast for a week and stop wherever the light was good.')}</p>
              <figure className="mt-4" data-demo="hero">
                {picture(IMAGES[0])}
                <figcaption className="mt-1.5 text-[11px] text-muted-foreground">{t('The first morning, looking east from the cliff path.')}</figcaption>
              </figure>
              <p className="mt-4 text-[14px] leading-6" data-demo="below-hero">{t('By the third day the landscape had changed completely. The cliffs gave way to dunes, and the dunes to pine forest, and every stop asked for a slower pace than the one before.')}</p>
              <h3 className="mt-6 mb-2 text-[15px] font-semibold tracking-tight">{t('Gallery')}</h3>
              <div className="grid grid-cols-2 gap-3" data-demo="gallery">{IMAGES.slice(1).map(picture)}</div>
              <p ref={footerRef} className="mt-5 text-[14px] leading-6">{t('Next week: the inland route, and what we would pack differently.')}</p>
            </article>
          </div>
        </div>
      )}
      <div className="sr-only" role="status" aria-live="polite">{announce}</div>
    </div>
  )
}

export const script: ScriptFactory<ProgressiveImageConfig> = (b, { config, variant, size }) => {
  const baseline = variant === 'baseline'
  if (size === 'card') return [b.wait(600), b.wait(Math.round(config.loadTime * 1.4) + config.fade + 300)]
  const hero = config.loadTime + config.fade + 300
  return [
    b.mark('Reserve'),
    b.caption(baseline ? 'No space is reserved: the page has no idea how tall the image will be' : config.blur > 0 ? 'The image box is reserved and a blurred placeholder fills it' : 'The image box is reserved and a placeholder fills it'),
    b.wait(700),
    b.notice(baseline ? 'There is nothing where the picture will be' : 'The text below stays put because the box already has its final size', { target: '[data-demo="hero"]', placement: 'right', hold: 1700 }),
    b.wait(Math.max(300, hero - 700)),
    b.mark('Crossfade'),
    b.caption(baseline ? 'The image pops in and pushes the text down' : 'The full image crossfades over the placeholder'),
    b.wait(900),
    b.mark(config.lazy ? 'Lazy' : 'Gallery'),
    b.caption(config.lazy ? 'Below the fold, images are requested only when they get close' : 'Without lazy loading, every image is requested with the page'),
    b.pointer('mouse', { at: [0.5, 0.6] }),
    b.scroll('[data-demo="scroller"]', { to: 'end', duration: 1700, showIndicator: false }),
    b.wait(600),
    b.notice(baseline ? 'Each picture that arrives moves the content below it' : config.lazy ? 'Placeholders appear as the gallery scrolls into range; layout never moves' : 'Every box was reserved, so the layout never moves', { target: '[data-demo="gallery"]', placement: 'top', hold: 2000 }),
    b.wait(Math.round(config.loadTime * 1.4) + config.fade + 500),
    b.hidePointer(),
    b.caption(null),
  ]
}
