import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon } from 'lucide-react'
import { useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ScrollShadowsConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Status = 'Paid' | 'Overdue' | 'Sent' | 'Draft'
const ROWS: Array<[string, string, string, string, string, string, Status]> = [
  ['INV-2041', 'Harbor & Pine', 'Brand refresh', 'Nov 02', 'Dec 02', '$12,400', 'Paid'],
  ['INV-2042', 'Lumen Labs', 'Design system', 'Nov 05', 'Dec 05', '$8,750', 'Paid'],
  ['INV-2043', 'Orchard Studio', 'Website redesign', 'Nov 09', 'Dec 09', '$15,200', 'Overdue'],
  ['INV-2044', 'Northgate Foods', 'Packaging', 'Nov 12', 'Dec 12', '$4,980', 'Sent'],
  ['INV-2045', 'Blue Fern', 'Mobile app', 'Nov 14', 'Dec 14', '$22,000', 'Sent'],
  ['INV-2046', 'Kite & Co.', 'Campaign assets', 'Nov 18', 'Dec 18', '$6,300', 'Paid'],
  ['INV-2047', 'Alder Health', 'Patient portal', 'Nov 20', 'Dec 20', '$18,640', 'Sent'],
  ['INV-2048', 'Meridian Bikes', 'Product photography', 'Nov 22', 'Dec 22', '$3,150', 'Draft'],
  ['INV-2049', 'Fieldnote', 'Onboarding flow', 'Nov 25', 'Dec 25', '$9,900', 'Draft'],
  ['INV-2050', 'Stonebridge', 'Annual report', 'Nov 27', 'Dec 27', '$11,200', 'Sent'],
  ['INV-2051', 'Tidewater', 'Dashboard', 'Dec 01', 'Jan 01', '$14,780', 'Draft'],
  ['INV-2052', 'Copperline', 'Brand guidelines', 'Dec 03', 'Jan 03', '$5,400', 'Draft'],
]
const HEAD = ['Invoice', 'Customer', 'Project', 'Issued', 'Due', 'Amount', 'Status']
const TONE: Record<Status, string> = { Paid: 'bg-success', Overdue: 'bg-error', Sent: 'bg-accent-blue', Draft: 'bg-muted-foreground/60' }

export const steps: StepDefinition[] = [
  { title: 'At the top', description: 'There is more content below but none above, so only the bottom edge shows a shadow.', highlight: '[data-demo="scroller"]', property: 'shadow: bottom' },
  { title: 'In the middle', description: 'Content continues in both directions, so both edges carry a shadow.', highlight: '[data-demo="scroller"]', property: 'shadow: top + bottom' },
  { title: 'At the bottom', description: 'The last row has been reached. The bottom shadow is gone, so the edge looks final.', highlight: '[data-demo="scroller"]', property: 'shadow: top' },
  { title: 'Sideways', description: 'A wide table shows left and right shadows with the same logic on the horizontal axis.', highlight: '[data-demo="scroller"]', property: 'shadow: left + right' },
]

const STEP_SCROLL: Array<{ y: number; x: number }> = [{ y: 0, x: 0 }, { y: 0.5, x: 0 }, { y: 1, x: 0 }, { y: 0.5, x: 0.5 }]

type Edges = { top: boolean; bottom: boolean; left: boolean; right: boolean }

/** Pure helper: which edges still have content beyond them. */
export function edgesOf(m: { scrollTop: number; scrollLeft: number; scrollHeight: number; scrollWidth: number; clientHeight: number; clientWidth: number }, tolerance = 1): Edges {
  return {
    top: m.scrollTop > tolerance,
    bottom: m.scrollTop < m.scrollHeight - m.clientHeight - tolerance,
    left: m.scrollLeft > tolerance,
    right: m.scrollLeft < m.scrollWidth - m.clientWidth - tolerance,
  }
}

/** The CSS-only technique: shadows are fixed to the scroller, covers scroll with the content. */
export function localShadowBackground(strength: number, horizontal: boolean, cover = 'var(--card)') {
  const shadow = `rgb(0 0 0 / ${strength})`
  const layers = [
    `linear-gradient(${cover} 30%, transparent) top / 100% 36px no-repeat local`,
    `linear-gradient(transparent, ${cover} 70%) bottom / 100% 36px no-repeat local`,
  ]
  if (horizontal)
    layers.push(
      `linear-gradient(to right, ${cover} 30%, transparent) left / 36px 100% no-repeat local`,
      `linear-gradient(to left, ${cover} 30%, transparent) right / 36px 100% no-repeat local`,
    )
  layers.push(
    `radial-gradient(farthest-side at 50% 0, ${shadow}, transparent) top / 100% 14px no-repeat scroll`,
    `radial-gradient(farthest-side at 50% 100%, ${shadow}, transparent) bottom / 100% 14px no-repeat scroll`,
  )
  if (horizontal)
    layers.push(
      `radial-gradient(farthest-side at 0 50%, ${shadow}, transparent) left / 14px 100% no-repeat scroll`,
      `radial-gradient(farthest-side at 100% 50%, ${shadow}, transparent) right / 14px 100% no-repeat scroll`,
    )
  return `${layers.join(', ')}, ${cover}`
}

export default function ScrollShadowsDemo({ config, variant, mode, step, size }: DemoProps<ScrollShadowsConfig>) {
  const compact = size === 'card'
  const shadows = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState<Edges>({ top: false, bottom: true, left: false, right: true })
  const isStep = mode === 'step'
  const { technique, strength, horizontal } = config
  const css = technique === 'css'
  const columns = horizontal ? HEAD : HEAD.filter((_, i) => [0, 1, 5, 6].includes(i))
  const rows = compact ? ROWS.slice(0, 9) : ROWS

  const measure = () => {
    const el = scrollerRef.current
    if (!el) return
    const next = edgesOf(el)
    setEdges((prev) => (prev.top === next.top && prev.bottom === next.bottom && prev.left === next.left && prev.right === next.right ? prev : next))
  }

  useLayoutEffect(() => {
    measure()
    const el = scrollerRef.current
    if (!el) return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [horizontal, compact])

  useLayoutEffect(() => {
    if (!isStep) return
    const el = scrollerRef.current
    if (!el) return
    const target = STEP_SCROLL[Math.min(step, 3)]
    el.scrollTo({ top: (el.scrollHeight - el.clientHeight) * target.y, left: (el.scrollWidth - el.clientWidth) * target.x, behavior: reduced ? 'auto' : 'smooth' })
  }, [isStep, step, reduced])

  const fade = `opacity ${reduced ? 100 : 160}ms ease-out`
  const overlay = (side: 'top' | 'bottom' | 'left' | 'right') => {
    const on = edges[side]
    const vertical = side === 'top' || side === 'bottom'
    const gradient = `linear-gradient(to ${side === 'top' ? 'bottom' : side === 'bottom' ? 'top' : side === 'left' ? 'right' : 'left'}, rgb(0 0 0 / ${strength}), transparent)`
    if (!vertical && !horizontal) return null
    return (
      <div
        key={side}
        aria-hidden
        data-demo={`shadow-${side}`}
        data-on={on}
        className={cn('pointer-events-none absolute z-10', side === 'top' && 'inset-x-0 top-0 h-3.5', side === 'bottom' && 'inset-x-0 bottom-0 h-3.5', side === 'left' && 'inset-y-0 left-0 w-3.5', side === 'right' && 'inset-y-0 right-0 w-3.5')}
        style={{ background: gradient, opacity: on ? 1 : 0, transition: fade }}
      />
    )
  }

  const chip = (label: string, on: boolean, icon: React.ReactNode) => (
    <span key={label} className={cn('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium', on ? 'bg-accent-blue/10 text-accent-blue-text' : 'bg-muted text-muted-foreground')}>
      {icon}
      {t(label)}
    </span>
  )

  return (
    <div className={cn('relative size-full', compact ? 'p-2' : 'p-4')}>
      <div className="mx-auto flex size-full max-w-[640px] flex-col overflow-hidden rounded-xl bg-card shadow-[var(--ring-card)]">
        <div className={cn('flex shrink-0 items-center justify-between border-b border-border', compact ? 'px-3 py-1.5' : 'px-5 py-3')}>
          <div>
            <h2 className={cn('font-semibold tracking-tight text-foreground', compact ? 'text-[11px]' : 'text-[15px]')}>{t('Invoices')}</h2>
            {compact ? null : <p className="text-xs text-muted-foreground">{t('December · 12 invoices')}</p>}
          </div>
          {shadows && !compact ? (
            <span className="rounded-md bg-muted px-2 py-1 font-mono text-[11px] text-muted-foreground" data-demo="technique">
              {css ? 'background-attachment: local' : t('scroll state → overlays')}
            </span>
          ) : null}
        </div>

        <div className="relative min-h-0 flex-1">
          <div
            ref={scrollerRef}
            data-demo="scroller"
            role="region"
            aria-label={t('Invoices')}
            tabIndex={0}
            onScroll={measure}
            className="size-full overflow-auto overscroll-contain outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus"
            style={shadows && css ? { background: localShadowBackground(strength, horizontal) } : undefined}
          >
            <table className={cn('w-full border-collapse text-left', horizontal ? (compact ? 'min-w-[520px]' : 'min-w-[760px]') : '')}>
              <thead>
                <tr>
                  {columns.map((head) => (
                    <th key={head} scope="col" className={cn('border-b border-border font-semibold whitespace-nowrap text-muted-foreground', compact ? 'px-2.5 py-1.5 text-[9px]' : 'px-5 py-2.5 text-xs', head === 'Amount' && 'text-right')}>{t(head)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell, index) => {
                      if (!columns.includes(HEAD[index])) return null
                      const isStatus = index === 6
                      return (
                        <td key={index} className={cn('border-b border-border/70 whitespace-nowrap', compact ? 'px-2.5 py-1.5 text-[10px]' : 'px-5 py-3 text-[13px]', index === 0 ? 'font-medium text-foreground' : 'text-muted-foreground', index === 5 && 'text-right text-foreground tabular-nums')}>
                          {isStatus ? (
                            <span className="inline-flex items-center gap-1.5 text-foreground">
                              <span className={cn('size-1.5 rounded-full', TONE[cell as Status])} />
                              {t(cell)}
                            </span>
                          ) : index < 2 ? (
                            cell
                          ) : (
                            t(cell)
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {shadows && !css ? (['top', 'bottom', 'left', 'right'] as const).map(overlay) : null}
        </div>

        {shadows && !compact ? (
          <div className="flex shrink-0 items-center gap-1.5 border-t border-border bg-muted/40 px-5 py-2" data-demo="edges">
            <span className="mr-1 text-[11px] text-muted-foreground">{t('More content')}</span>
            {chip('Above', edges.top, <ArrowUpIcon className="size-3" aria-hidden />)}
            {chip('Below', edges.bottom, <ArrowDownIcon className="size-3" aria-hidden />)}
            {horizontal ? chip('Left', edges.left, <ArrowLeftIcon className="size-3" aria-hidden />) : null}
            {horizontal ? chip('Right', edges.right, <ArrowRightIcon className="size-3" aria-hidden />) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}

const SCROLLER = '[data-demo="scroller"]'

export const script: ScriptFactory<ScrollShadowsConfig> = (b, { config, variant, size }) => {
  const none = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.7, 0.7] }),
      b.wait(500),
      b.scroll(SCROLLER, { by: 90, duration: 1000 }),
      b.wait(300),
      ...(config.horizontal ? [b.scroll(SCROLLER, { axis: 'x', by: 160, duration: 900 }), b.wait(300)] : []),
      b.scroll(SCROLLER, { to: 'end', duration: 1100 }),
      b.wait(600),
    ]
  }
  return [
    b.mark('At the top'),
    b.caption(none ? 'Content simply stops at the edge: nothing hints at more rows' : 'Only the bottom edge shows a shadow: more rows below'),
    b.pointer('mouse', { at: [0.7, 0.6] }),
    b.wait(900),
    b.notice(none ? 'No affordance at the clipped edge' : 'A soft shadow marks the edge with more content', { target: '[data-demo="scroller"]', placement: 'top', hold: 2200 }),
    b.mark('Scrolling'),
    b.caption(none ? 'Scrolling reveals content, but the edges look the same throughout' : 'Once content moves out of view, the top shadow appears'),
    b.scroll(SCROLLER, { by: 150, duration: 1400 }),
    b.wait(500),
    b.notice(none ? 'The top edge looks identical' : 'Both edges now have content beyond them', { target: '[data-demo="scroller"]', placement: 'bottom', hold: 2200 }),
    b.scroll(SCROLLER, { to: 'end', duration: 1600 }),
    b.wait(600),
    b.caption(none ? 'The end of the list looks the same as everywhere else' : 'At the end the bottom shadow disappears'),
    ...(config.horizontal
      ? [
          b.mark('Sideways'),
          b.caption(none ? 'A wide table is clipped on the right without a cue' : 'The same logic applies horizontally'),
          b.scroll(SCROLLER, { axis: 'x', to: 'end', duration: 1600 }),
          b.wait(700),
        ]
      : []),
    b.mark('Back'),
    b.scroll(SCROLLER, { to: 'start', duration: 1200 }),
    b.wait(500),
    b.caption(null),
  ]
}
