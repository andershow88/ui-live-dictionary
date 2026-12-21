import * as React from 'react'
import { ShuffleIcon } from 'lucide-react'
import { CopyButton } from '@/components/ui/misc'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { Select } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { CSS_EASING_OPTIONS, parseCssEasing } from '@/engine/animation/easing'
import { msg, useT } from '@/i18n'
import { cn, clamp } from '@/lib/utils'
import { Panel, PanelTitle, Param, Stat, ToolIntro, TransportBar, fmt, useTimeline } from './shared'

type Direction = 'first' | 'last' | 'center' | 'edges' | 'random' | 'grid'
type Axis = 'up' | 'down' | 'left' | 'right' | 'none'

const DIRECTIONS: ReadonlyArray<{ value: Direction; label: string }> = [
  { value: 'first', label: msg('First to last') },
  { value: 'last', label: msg('Last to first') },
  { value: 'center', label: msg('Center outward') },
  { value: 'edges', label: msg('Edges inward') },
  { value: 'random', label: msg('Random (seeded)') },
  { value: 'grid', label: msg('Grid-based') },
]

/** Names of the origin cells (x, y in 0 / 0.5 / 1) for screen readers. */
const ORIGIN_LABELS: Record<string, string> = {
  '0,0': msg('Origin top left'),
  '0.5,0': msg('Origin top center'),
  '1,0': msg('Origin top right'),
  '0,0.5': msg('Origin middle left'),
  '0.5,0.5': msg('Origin middle center'),
  '1,0.5': msg('Origin middle right'),
  '0,1': msg('Origin bottom left'),
  '0.5,1': msg('Origin bottom center'),
  '1,1': msg('Origin bottom right'),
}

/** Deterministic PRNG (mulberry32) so a seed always yields the same order. */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Delay of each element in stagger units (multiply by the stagger delay to get ms). */
export function staggerSteps(count: number, direction: Direction, cols: number, origin: [number, number], seed: number): number[] {
  const raw = rawSteps(count, direction, cols, origin, seed)
  const min = Math.min(...raw)
  return raw.map((s) => s - min)
}

function rawSteps(count: number, direction: Direction, cols: number, origin: [number, number], seed: number): number[] {
  const mid = (count - 1) / 2
  const indices = Array.from({ length: count }, (_, i) => i)
  switch (direction) {
    case 'first':
      return indices
    case 'last':
      return indices.map((i) => count - 1 - i)
    case 'center':
      return indices.map((i) => Math.abs(i - mid))
    case 'edges':
      return indices.map((i) => mid - Math.abs(i - mid))
    case 'random': {
      const rand = mulberry32(seed)
      const order = [...indices]
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1))
        ;[order[i], order[j]] = [order[j], order[i]]
      }
      const rank = new Array<number>(count)
      order.forEach((element, position) => (rank[element] = position))
      return rank
    }
    default: {
      const rows = Math.ceil(count / cols)
      const ox = origin[0] * (cols - 1)
      const oy = origin[1] * (rows - 1)
      return indices.map((i) => Math.hypot((i % cols) - ox, Math.floor(i / cols) - oy))
    }
  }
}

function transformFrom(axis: Axis, distance: number, scale: number): string {
  const move =
    axis === 'up' ? `translateY(${distance}px)` : axis === 'down' ? `translateY(${-distance}px)` : axis === 'left' ? `translateX(${distance}px)` : axis === 'right' ? `translateX(${-distance}px)` : ''
  return [move, scale !== 1 ? `scale(${scale})` : ''].filter(Boolean).join(' ') || 'none'
}

export function StaggerTool() {
  const [count, setCount] = React.useState(24)
  const [duration, setDuration] = React.useState(600)
  const [initial, setInitial] = React.useState(0)
  const [stagger, setStagger] = React.useState(40)
  const [direction, setDirection] = React.useState<Direction>('center')
  const [origin, setOrigin] = React.useState<[number, number]>([0.5, 0.5])
  const [easing, setEasing] = React.useState('cubic-bezier(0.22, 1, 0.36, 1)')
  const [distance, setDistance] = React.useState(24)
  const [axis, setAxis] = React.useState<Axis>('up')
  const [opacity, setOpacity] = React.useState(0)
  const [scale, setScale] = React.useState(0.6)
  const [layout, setLayout] = React.useState<'grid' | 'list'>('grid')
  const [seed, setSeed] = React.useState(7)
  const [format, setFormat] = React.useState<'css' | 'js'>('css')
  const [loop, setLoop] = React.useState(true)
  const [speed, setSpeed] = React.useState(1)
  const t = useT()

  const cols = layout === 'list' ? 1 : Math.max(1, Math.min(count, Math.round(Math.sqrt(count * 1.7))))
  const steps = React.useMemo(() => staggerSteps(count, direction, cols, origin, seed), [count, direction, cols, origin, seed])
  const delays = steps.map((s) => initial + s * stagger)
  const total = Math.max(...delays) + duration
  const timeline = useTimeline({ duration: total, loop, speed, hold: 700 })
  const ease = React.useMemo(() => parseCssEasing(easing), [easing])
  const rows = Math.ceil(count / cols)

  const code = React.useMemo(() => {
    const from = transformFrom(axis, distance, scale)
    const stepList = steps.map((s) => fmt(s, 2))
    const from3 = `{ opacity: ${opacity}, transform: '${from}' }`
    if (format === 'css') {
      const shown = stepList.length > 10 ? `${stepList.slice(0, 10).join(', ')}, …` : stepList.join(', ')
      return `/* --step per element (${direction}): ${shown} */\n@keyframes enter {\n  from { opacity: ${opacity}; transform: ${from}; }\n  to { opacity: 1; transform: none; }\n}\n\n.item {\n  animation: enter ${duration}ms ${easing} both;\n  animation-delay: calc(${initial}ms + var(--step) * ${stagger}ms);\n}\n\n/* <li class="item" style="--step: ${stepList[0]}"> … */`
    }
    return `const steps = [${stepList.join(', ')}]\n\nitems.forEach((el, i) => {\n  el.animate(\n    [${from3}, { opacity: 1, transform: 'none' }],\n    {\n      duration: ${duration},\n      delay: ${initial} + steps[i] * ${stagger},\n      easing: '${easing}',\n      fill: 'both',\n    },\n  )\n})`
  }, [axis, distance, scale, opacity, steps, format, direction, duration, easing, initial, stagger])

  const origins: Array<[number, number]> = [[0, 0], [0.5, 0], [1, 0], [0, 0.5], [0.5, 0.5], [1, 0.5], [0, 1], [0.5, 1], [1, 1]]
  const gridOnly = direction !== 'grid'
  const itemH = layout === 'list' ? clamp(300 / count - 3, 6, 34) : clamp((298 - (rows - 1) * 8) / rows, 14, 48)

  return (
    <div>
      <ToolIntro title={t('Stagger animation playground')}>
        {t(
          "Staggering offsets the start of each element so a group reads as one coordinated motion instead of a simultaneous flash. Every element runs the same animation; only its delay differs. The timeline below the stage shows each element's start and end.",
        )}
      </ToolIntro>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,330px)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelTitle
              aside={
                <SegmentedControl
                  size="xs"
                  aria-label={t('Layout')}
                  value={layout}
                  onValueChange={setLayout}
                  options={[
                    { value: 'grid', label: t('Grid') },
                    { value: 'list', label: t('List') },
                  ]}
                />
              }
            >
              {t('Stage')}
            </PanelTitle>
            <div className="canvas-surface canvas-bg-dots overflow-hidden rounded-lg p-4" style={{ height: 330 }}>
              <div
                className="grid h-full w-full content-center gap-2"
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: layout === 'list' ? 3 : 8 }}
              >
                {delays.map((delay, i) => {
                  const e = ease(clamp((timeline.time - delay) / duration, 0, 1))
                  const o = opacity + (1 - opacity) * e
                  const s = scale + (1 - scale) * e
                  const dx = axis === 'left' ? distance * (1 - e) : axis === 'right' ? -distance * (1 - e) : 0
                  const dy = axis === 'up' ? distance * (1 - e) : axis === 'down' ? -distance * (1 - e) : 0
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-center rounded-lg bg-accent-blue-solid font-mono text-[10px] text-white"
                      style={{ opacity: o, transform: `translate(${dx}px, ${dy}px) scale(${s})`, height: itemH, minHeight: itemH }}
                    >
                      {itemH && itemH < 14 ? null : i + 1}
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat label={t('Elements')} value={count} />
              <Stat label={t('First starts')} value={`${Math.round(Math.min(...delays))} ms`} />
              <Stat label={t('Last starts')} value={`${Math.round(Math.max(...delays))} ms`} />
              <Stat label={t('Total')} value={`${Math.round(total)} ms`} tone="accent" />
            </div>
            <TransportBar className="mt-3" timeline={timeline} loop={loop} onLoopChange={setLoop} speed={speed} onSpeedChange={setSpeed} />
          </Panel>

          <Panel>
            <PanelTitle>{t('Timeline')}</PanelTitle>
            <div className="relative rounded-lg bg-muted/40 p-2">
              <div className="flex flex-col gap-px">
                {delays.map((delay, i) => (
                  <div key={i} className="relative h-1 rounded-full">
                    <div
                      className="absolute inset-y-0 rounded-full bg-accent-blue/70"
                      style={{ left: `${(delay / total) * 100}%`, width: `${(duration / total) * 100}%` }}
                    />
                  </div>
                ))}
              </div>
              <div className="pointer-events-none absolute inset-y-1 w-px bg-foreground/60" style={{ left: `calc(8px + ${(Math.min(timeline.time, total) / total)} * (100% - 16px))` }} />
            </div>
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-muted-foreground tabular-nums">
              <span>{'0 ms'}</span>
              <span>{`${Math.round(total)} ms`}</span>
            </div>
          </Panel>

          <Panel>
            <PanelTitle
              aside={
                <div className="flex items-center gap-2">
                  <SegmentedControl size="xs" aria-label={t('Code format')} value={format} onValueChange={setFormat} options={[{ value: 'css', label: 'CSS' }, { value: 'js', label: 'Web Animations' }]} />
                  <CopyButton text={code} size="xs" variant="outline" label={t('Copy')} />
                </div>
              }
            >
              {t('Copyable code')}
            </PanelTitle>
            <CodeBlock language={format === 'css' ? 'css' : 'js'} code={code} maxHeight={300} />
          </Panel>
        </div>

        <Panel className="h-fit">
          <PanelTitle>{t('Settings')}</PanelTitle>
          <div className="space-y-4">
            <Param label={t('Elements')} value={count} min={3} max={48} onChange={setCount} />
            <div className="space-y-1.5">
              <span className="text-[13px] font-medium">{t('Direction')}</span>
              <Select
                aria-label={t('Direction')}
                value={direction}
                onValueChange={(v) => setDirection(v as Direction)}
                options={DIRECTIONS.map((option) => ({ value: option.value, label: t(option.label) }))}
              />
              {direction === 'random' ? (
                <Button variant="outline" size="sm" onClick={() => setSeed((s) => s + 1)}>
                  <ShuffleIcon /> {t('Reshuffle')} <span className="font-mono text-muted-foreground tabular-nums">{t('seed {seed}', { seed })}</span>
                </Button>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <div className="flex items-baseline justify-between">
                <span className="text-[13px] font-medium">{t('Origin')}</span>
                <span className="text-xs text-muted-foreground">{gridOnly ? t('Grid-based only') : t('Delay radiates from here')}</span>
              </div>
              {/* Only what cannot be used is dimmed: the words that say why stay readable. */}
              <div
                role="radiogroup"
                aria-label={t('Origin cell')}
                aria-disabled={gridOnly || undefined}
                className={cn('grid w-[84px] grid-cols-3 gap-1 rounded-lg border p-1.5', gridOnly && 'opacity-50')}
              >
                {origins.map(([x, y]) => {
                  const on = origin[0] === x && origin[1] === y
                  return (
                    <button
                      key={`${x}${y}`}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={t(ORIGIN_LABELS[`${x},${y}`])}
                      disabled={gridOnly}
                      onClick={() => setOrigin([x, y])}
                      className={cn('size-5 rounded-[5px] transition-colors duration-(--duration-hover) outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]', on ? 'bg-accent-blue' : 'bg-muted hover:bg-border')}
                    />
                  )
                })}
              </div>
            </div>
            <Param label={t('Duration')} value={duration} min={100} max={2000} step={10} unit=" ms" onChange={setDuration} />
            <Param label={t('Initial delay')} value={initial} min={0} max={1000} step={10} unit=" ms" onChange={setInitial} />
            <Param label={t('Stagger delay')} value={stagger} min={0} max={300} step={1} unit=" ms" onChange={setStagger} />
            <div className="space-y-1.5">
              <span className="text-[13px] font-medium">{t('Easing')}</span>
              <Select aria-label={t('Easing')} value={easing} onValueChange={setEasing} options={CSS_EASING_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) }))} />
            </div>
            <div className="space-y-1.5">
              <span className="text-[13px] font-medium">{t('Enter from')}</span>
              <Select
                aria-label={t('Enter direction')}
                value={axis}
                onValueChange={(v) => setAxis(v as Axis)}
                options={[
                  { value: 'up', label: t('Below (moves up)') },
                  { value: 'down', label: t('Above (moves down)') },
                  { value: 'left', label: t('Left (moves right)') },
                  { value: 'right', label: t('Right (moves left)') },
                  { value: 'none', label: t('No movement') },
                ]}
              />
            </div>
            <Param label={t('Distance')} value={distance} min={0} max={80} unit=" px" onChange={setDistance} />
            <Param label={t('Start opacity')} value={opacity} min={0} max={1} step={0.05} digits={2} onChange={setOpacity} />
            <Param label={t('Start scale')} value={scale} min={0} max={1.5} step={0.05} digits={2} onChange={setScale} />
          </div>
        </Panel>
      </div>
    </div>
  )
}
