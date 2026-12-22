import { useLayoutEffect, useRef, useState } from 'react'
import { ActivityIcon, DatabaseIcon, MinusIcon, PlusIcon, WalletIcon } from 'lucide-react'
import { useDemoApi, useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { OdometerConfig } from './index'
import { formatCurrency, formatNumber } from '@/i18n'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/* ———————————————————— Tokenising ———————————————————— */

export type Token = { key: string; kind: 'digit' | 'char'; char: string }

const isDigit = (c: string) => c >= '0' && c <= '9'

/**
 * Splits formatted text into tokens with keys that stay stable when the number of digits changes:
 * integer digits are keyed by their place counted from the decimal point (i0 = units, i1 = tens …),
 * fraction digits by their position after it, separators by the number of digits to their right.
 * `decimal` is the decimal separator of the language the text was formatted in ('.' in English, ',' in German).
 */
export function tokenize(text: string, decimal = '.'): Token[] {
  const chars = [...text]
  const first = chars.findIndex(isDigit)
  let last = -1
  chars.forEach((c, i) => {
    if (isDigit(c)) last = i
  })
  if (first === -1) return chars.map((char, i) => ({ key: `c${i}`, kind: 'char', char }))
  const decimalAt = chars.findIndex((c, i) => c === decimal && i > first && i < last)
  const intEnd = decimalAt === -1 ? last + 1 : decimalAt
  const digitsRight = (from: number) => {
    let count = 0
    for (let i = from; i < intEnd; i++) if (isDigit(chars[i])) count++
    return count
  }
  return chars.map((char, i): Token => {
    if (i < first) return { key: `pre${i}`, kind: 'char', char }
    if (i > last) return { key: `suf${i - last}`, kind: 'char', char }
    if (isDigit(char)) return { key: i < intEnd ? `i${digitsRight(i + 1)}` : `f${i - decimalAt}`, kind: 'digit', char }
    if (i === decimalAt) return { key: 'dot', kind: 'char', char }
    return { key: `s${digitsRight(i + 1)}`, kind: 'char', char }
  })
}

/* ———————————————————— Digit column ———————————————————— */

const COPIES = 5
const CELL = 1.2 // em
const BASE = 20 // normalised strip position (second-to-middle copy) – ≥ 10 cells of margin on both sides
const STRIP_TEXT = Array.from({ length: COPIES }, () => '0\n1\n2\n3\n4\n5\n6\n7\n8\n9').join('\n')
const translate = (index: number) => `translateY(${(-index * 100) / (COPIES * 10)}%)`

interface ColumnProps {
  digit: number
  delay: number
  trend: 'up' | 'down'
  animateIn: boolean
  config: OdometerConfig
}

function DigitColumn({ digit, delay, trend, animateIn, config }: ColumnProps) {
  const wrapRef = useRef<HTMLSpanElement>(null)
  const stripRef = useRef<HTMLSpanElement>(null)
  const animation = useRef<Animation | null>(null)
  const previous = useRef<number | null>(null)
  const settled = useRef(BASE)
  const latest = useLatest({ config, delay, trend })

  const currentIndex = () => {
    const strip = stripRef.current!
    if (!animation.current) return settled.current
    const matrix = new DOMMatrixReadOnly(getComputedStyle(strip).transform)
    return (-matrix.m42 / strip.offsetHeight) * COPIES * 10
  }

  const rollTo = (target: number, dir: 'up' | 'down') => {
    const strip = stripRef.current!
    const { config: c, delay: d } = latest.current
    let from = currentIndex()
    animation.current?.cancel()
    animation.current = null
    while (from >= BASE + 10) from -= 10
    while (from < BASE) from += 10
    let to = target
    for (let k = 0; k < COPIES; k++) {
      const candidate = target + 10 * k
      if (dir === 'up' && candidate > from + 0.001) {
        to = candidate
        break
      }
      if (dir === 'down' && candidate < from - 0.001) to = candidate
    }
    settled.current = BASE + target
    const run = strip.animate([{ transform: translate(from) }, { transform: translate(to) }], {
      duration: c.duration,
      delay: d,
      easing: c.easing,
      fill: 'both',
    })
    animation.current = run
    run.onfinish = () => {
      strip.style.transform = translate(settled.current)
      run.cancel()
      if (animation.current === run) animation.current = null
    }
  }

  useLayoutEffect(() => {
    const wrap = wrapRef.current
    const strip = stripRef.current
    if (!wrap || !strip) return
    const last = previous.current
    previous.current = digit
    const { config: c, delay: d, trend: t } = latest.current
    const direction = c.direction === 'always-up' ? 'up' : c.direction === 'always-down' ? 'down' : t
    if (last === null) {
      settled.current = BASE + (animateIn ? 0 : digit)
      strip.style.transform = translate(settled.current)
      if (animateIn) {
        wrap.animate([{ opacity: 0, width: '0ch' }, { opacity: 1, width: '1ch' }], { duration: c.duration * 0.6, delay: d, easing: 'ease-out', fill: 'backwards' })
        if (digit !== 0) rollTo(digit, 'up')
      }
      return
    }
    if (last !== digit) rollTo(digit, direction)
    // The roll uses the latest configuration through a ref; it must only run when the digit changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digit])

  useLayoutEffect(
    () => () => {
      animation.current?.cancel()
      animation.current = null
      // Lets a re-mount (React StrictMode) run the mount logic again.
      previous.current = null
    },
    [],
  )

  return (
    <span
      ref={wrapRef}
      aria-hidden
      className="relative inline-block overflow-hidden text-center"
      style={{
        width: '1ch',
        height: `${CELL}em`,
        maskImage: config.fadeEdges ? 'linear-gradient(to bottom, transparent 0, #000 14%, #000 86%, transparent 100%)' : undefined,
        WebkitMaskImage: config.fadeEdges ? 'linear-gradient(to bottom, transparent 0, #000 14%, #000 86%, transparent 100%)' : undefined,
      }}
    >
      <span
        ref={stripRef}
        className="absolute inset-x-0 top-0 block whitespace-pre will-change-transform"
        style={{ height: `${CELL * COPIES * 10}em`, lineHeight: `${CELL}em` }}
      >
        {STRIP_TEXT}
      </span>
    </span>
  )
}

/** A separator or other static character. Entering ones grow in; leaving ones (ghosts) shrink away. */
function CharCell({ char, animateIn, delay, duration }: { char: string; animateIn: boolean; delay: number; duration: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    if (animateIn) ref.current?.animate([{ opacity: 0, maxWidth: '0ch' }, { opacity: 1, maxWidth: '1ch' }], { duration: duration * 0.6, delay, easing: 'ease-out', fill: 'backwards' })
    // Only on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <span ref={ref} aria-hidden className="inline-block overflow-hidden whitespace-pre text-center" style={{ height: `${CELL}em`, lineHeight: `${CELL}em` }}>
      {char}
    </span>
  )
}

function Ghost({ char, duration, onDone }: { char: string; duration: number; onDone: () => void }) {
  const ref = useRef<HTMLSpanElement>(null)
  const done = useLatest(onDone)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const run = el.animate([{ opacity: 1, maxWidth: '1ch' }, { opacity: 0, maxWidth: '0ch' }], { duration: duration * 0.6, easing: 'ease-in', fill: 'forwards' })
    run.onfinish = () => done.current()
    return () => run.cancel()
  }, [duration, done])
  return (
    <span ref={ref} aria-hidden className="inline-block overflow-hidden whitespace-pre text-center" style={{ height: `${CELL}em`, lineHeight: `${CELL}em`, width: isDigit(char) ? '1ch' : undefined }}>
      {char}
    </span>
  )
}

/* ———————————————————— Odometer ———————————————————— */

interface GhostEntry {
  id: number
  char: string
  beforeKey: string
}

interface Snapshot {
  text: string
  value: number
  tokens: Token[]
  trend: 'up' | 'down'
  delays: Record<string, number>
}

function OdometerValue({ text, value, config, instant, className }: { text: string; value: number; config: OdometerConfig; instant: boolean; className?: string }) {
  const tokens = tokenize(text, formatNumber(1.5).charAt(1))
  const [snap, setSnap] = useState<Snapshot>({ text, value, tokens, trend: 'up', delays: {} })
  const [ghosts, setGhosts] = useState<GhostEntry[]>([])
  const ghostId = useRef(0)
  const mounted = useRef(false)

  // Derive roll order, direction and leaving characters during render so that nothing flashes.
  if (snap.text !== text) {
    const previousByKey = new Map(snap.tokens.map((t) => [t.key, t]))
    const nextKeys = new Set(tokens.map((t) => t.key))
    const changed = tokens.filter((t) => t.kind === 'digit' && previousByKey.get(t.key)?.char !== t.char)
    const ordered = config.staggerFrom === 'last' ? [...changed].reverse() : changed
    const delays: Record<string, number> = {}
    ordered.forEach((t, rank) => {
      delays[t.key] = rank * config.stagger
    })
    // Entering separators and symbols appear together with the digit on their left.
    tokens.forEach((t, index) => {
      if (t.kind === 'char' && !previousByKey.has(t.key)) delays[t.key] = tokens[index - 1] ? (delays[tokens[index - 1].key] ?? 0) : 0
    })
    const added: GhostEntry[] = []
    let pending: Token[] = []
    for (const t of snap.tokens) {
      if (nextKeys.has(t.key)) {
        for (const p of pending) added.push({ id: ++ghostId.current, char: p.char, beforeKey: t.key })
        pending = []
      } else pending.push(t)
    }
    for (const p of pending) added.push({ id: ++ghostId.current, char: p.char, beforeKey: 'end' })
    setGhosts((current) => [...current.filter((g) => g.beforeKey === 'end' || nextKeys.has(g.beforeKey)), ...added])
    setSnap({ text, value, tokens, trend: value >= snap.value ? 'up' : 'down', delays })
  }

  useLayoutEffect(() => {
    mounted.current = true
  }, [])

  const sr = <span className="sr-only">{text}</span>
  if (instant) {
    return (
      <span className={cn('inline-block tabular-nums', className)}>
        {sr}
        <span aria-hidden>{text}</span>
      </span>
    )
  }

  const animateIn = mounted.current
  const before = (key: string) =>
    ghosts
      .filter((g) => g.beforeKey === key)
      .map((g) => <Ghost key={`ghost-${g.id}`} char={g.char} duration={config.duration} onDone={() => setGhosts((current) => current.filter((x) => x.id !== g.id))} />)

  return (
    <span className={cn('relative inline-flex items-center tabular-nums', className)} style={{ fontVariantNumeric: 'tabular-nums' }}>
      {sr}
      {tokens.map((t) => (
        <span key={t.key} className="contents">
          {before(t.key)}
          {t.kind === 'digit' ? (
            <DigitColumn digit={Number(t.char)} delay={snap.delays[t.key] ?? 0} trend={snap.trend} animateIn={animateIn} config={config} />
          ) : (
            <CharCell char={t.char} animateIn={animateIn} delay={snap.delays[t.key] ?? 0} duration={config.duration} />
          )}
        </span>
      ))}
      {before('end')}
    </span>
  )
}

/* ———————————————————— Demo ———————————————————— */

type Metrics = { requests: number; sessions: number; balance: number; storage: number }

const START: Metrics = { requests: 998_420, sessions: 2_418, balance: 1_284.5, storage: 68.4 }
const BATCH = { requests: 1_250, sessions: 13, balance: 12.4, storage: 0.5 }

const int = (n: number) => formatNumber(n)
const money = (n: number) => formatCurrency(n, 'USD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const gb = (n: number) => `${formatNumber(n, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false })} GB`
const round = (n: number, digits = 2) => Math.round(n * 10 ** digits) / 10 ** digits

function Tile({ icon, label, children, compact }: { icon: React.ReactNode; label: string; children: React.ReactNode; compact: boolean }) {
  return (
    <div className={cn('min-w-0 rounded-lg border border-border bg-background', compact ? 'px-2.5 py-1.5' : 'px-3.5 py-3')}>
      <div className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.06em] whitespace-nowrap text-muted-foreground uppercase">
        {icon}
        {label}
      </div>
      <div className={cn('mt-1 font-semibold tracking-tight', compact ? 'text-[15px]' : 'text-[22px]')}>{children}</div>
    </div>
  )
}

export default function OdometerDemo({ config, variant, size }: DemoProps<OdometerConfig>) {
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const instant = variant === 'baseline' || reduced
  const [m, setM] = useState<Metrics>(START)

  const apply = (sign: 1 | -1) =>
    setM((current) => ({
      requests: Math.max(0, current.requests + sign * BATCH.requests),
      sessions: Math.max(0, current.sessions + sign * BATCH.sessions),
      balance: round(Math.max(0, current.balance - sign * BATCH.balance)),
      storage: round(Math.max(0, current.storage + sign * BATCH.storage), 1),
    }))

  useDemoApi({ add: () => apply(1), remove: () => apply(-1), reset: () => setM(START) })

  return (
    <div className={cn('relative flex size-full items-center justify-center overflow-hidden', compact ? 'p-3' : 'p-4')}>
      <div
        data-demo="card"
        className={cn('w-full rounded-2xl border border-border bg-card shadow-md', compact ? 'max-w-[260px] p-3' : 'max-w-[560px] p-6')}
      >
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('API Requests')}</div>
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <span className="size-1.5 rounded-full bg-success" /> {t('Dec 1 – Dec 31')}
          </span>
        </div>
        <div data-demo="primary" className={cn('mt-1 font-semibold tracking-tight', compact ? 'text-[30px]' : 'text-[60px]')}>
          <OdometerValue text={int(m.requests)} value={m.requests} config={config} instant={instant} />
        </div>
        <div className={cn('grid gap-2', compact ? 'mt-1.5 grid-cols-2' : 'mt-5 grid-cols-3 gap-3')}>
          <Tile compact={compact} icon={<ActivityIcon className="size-3" />} label={t('Sessions')}>
            <OdometerValue text={int(m.sessions)} value={m.sessions} config={config} instant={instant} />
          </Tile>
          <Tile compact={compact} icon={<WalletIcon className="size-3" />} label={t('Balance')}>
            <OdometerValue text={money(m.balance)} value={m.balance} config={config} instant={instant} />
          </Tile>
          {!compact ? (
            <Tile compact={compact} icon={<DatabaseIcon className="size-3" />} label={t('Storage')}>
              <OdometerValue text={gb(m.storage)} value={m.storage} config={config} instant={instant} />
            </Tile>
          ) : null}
        </div>
        {!compact ? (
          <div className="mt-5 flex items-center justify-end gap-2 border-t border-border pt-4">
            <span className="mr-auto text-[12px] text-muted-foreground">{t('Simulated traffic batch: 1,250 requests')}</span>
            <Button variant="outline" data-demo="remove" onClick={() => apply(-1)}>
              <MinusIcon /> {t('Remove batch')}
            </Button>
            <Button variant="default" data-demo="add" onClick={() => apply(1)}>
              <PlusIcon /> {t('Add batch')}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export const script: ScriptFactory<OdometerConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const settle = config.duration + config.stagger * 6 + 250
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      b.call(({ api }) => (api.add as () => void)(), { duration: settle }),
      b.call(({ api }) => (api.add as () => void)(), { duration: settle }),
      b.call(({ api }) => (api.remove as () => void)(), { duration: settle }),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Increase'),
    b.caption('A batch of requests arrives and the counters increase'),
    b.pointer('mouse', { at: [0.86, 0.86] }),
    ...b.click('[data-demo="add"]', { moveDuration: 1000 }),
    b.wait(Math.round(config.duration * 0.5)),
    b.notice(plain ? 'The number is replaced in one frame: easy to miss' : config.direction === 'always-up' ? 'Only digits that changed roll, always upward' : config.direction === 'always-down' ? 'Only digits that changed roll, always downward' : 'Only digits that changed roll, in the direction of the change', { target: '[data-demo="primary"]', placement: 'top', hold: 2000 }),
    b.wait(settle),
    b.mark('More digits'),
    b.caption('Crossing 999,999 adds a digit and a separator'),
    ...b.click('[data-demo="add"]', { moveDuration: 500 }),
    b.wait(Math.round(config.duration * 0.4)),
    b.notice(plain ? 'The number gets wider with a jump' : 'The new leading digit and its separator grow in; existing columns keep their identity', { target: '[data-demo="primary"]', placement: 'top', hold: 2200 }),
    b.wait(settle + 300),
    b.mark('Decrease'),
    b.caption(plain ? 'Removing a batch looks the same as adding one' : config.direction === 'always-up' ? 'Removing a batch rolls the digits upward as well' : 'Removing a batch rolls the digits downward'),
    ...b.click('[data-demo="remove"]', { moveDuration: 800 }),
    b.wait(Math.round(config.duration * 0.4)),
    b.notice(plain ? 'Up or down? Nothing shows the direction' : config.stagger > 0 ? t('Each digit starts {stagger} ms after its neighbour', { stagger: config.stagger }) : 'All digits start at the same time', { target: '[data-demo="primary"]', placement: 'bottom', hold: 2000 }),
    b.wait(settle + 400),
    ...b.click('[data-demo="remove"]', { moveDuration: 300 }),
    b.wait(settle + 600),
    b.hidePointer(),
    b.caption(null),
  ]
}
