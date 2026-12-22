import * as React from 'react'
import { PlusIcon, XIcon } from 'lucide-react'
import { Badge, CopyButton } from '@/components/ui/misc'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { Select } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { useT } from '@/i18n'
import { cn, clamp } from '@/lib/utils'
import {
  Chip, Panel, PanelTitle, Param, Plot, Rail, SERIES_COLORS, Stat, ToolIntro, TransportBar, fmtDisplay, sample, useTimeline, type PlotScale,
} from './shared'
import {
  BEZIER_Y, CSS_KEYWORDS, MATH_FAMILIES, MATH_SOURCE, resolveEasing, bezierCss,
  type Bez, type EasingSelection, type MathDir, type ResolvedEasing, type StepPosition,
} from './easing-data'
import { BezierFields } from './BezierFields'
import { EASING_PRESETS, type EasingFn } from '@/engine/animation/easing'

const W = 420
const H = 400
/** The values the graph shows at least; it grows with a control point that is set beyond them. */
const Y_DOMAIN = [-0.5, 1.5] as const
const HANDLE_COLORS = ['var(--chart-3)', 'var(--chart-4)']

interface CompareItem {
  key: string
  label: string
  css: string
  fn: EasingFn
  kind: 'css' | 'math'
}

function presetItem(id: string): CompareItem {
  const p = EASING_PRESETS.find((e) => e.id === id)!
  return { key: id, label: p.label, css: p.css, fn: p.fn, kind: p.kind === 'css' && p.family === 'CSS' ? 'css' : p.kind }
}

const DEFAULT_COMPARE = ['linear', 'ease-out', 'ease-in', 'ease-in-out'].map(presetItem)

export function EasingTool() {
  const [sel, setSel] = React.useState<EasingSelection>({ kind: 'css', id: 'custom' })
  const [custom, setCustom] = React.useState<Bez>([0.22, 1, 0.36, 1])
  const [stepCount, setStepCount] = React.useState(5)
  const [stepPos, setStepPos] = React.useState<StepPosition>('jump-end')
  const [duration, setDuration] = React.useState(1200)
  const [loop, setLoop] = React.useState(true)
  const [speed, setSpeed] = React.useState(1)
  const [format, setFormat] = React.useState<'css' | 'js'>('css')
  const [compare, setCompare] = React.useState<CompareItem[]>(DEFAULT_COMPARE)
  const timeline = useTimeline({ duration, loop, speed })
  const t = useT()

  const easing = React.useMemo(() => resolveEasing(sel, custom, stepCount, stepPos), [sel, custom, stepCount, stepPos])
  const p = clamp(timeline.time / duration, 0, 1)
  const value = easing.fn(p)

  const onHandles = (next: Bez) => {
    setCustom(next)
    setSel({ kind: 'css', id: 'custom' })
  }
  const beginEdit = () => {
    if (easing.bez && !(sel.kind === 'css' && sel.id === 'custom')) setCustom(easing.bez)
  }

  const addToCompare = () => {
    const key = `${easing.css}|${easing.label}`
    if (compare.some((c) => c.key === key) || compare.length >= 8) return
    setCompare([...compare, { key, label: easing.label, css: easing.css, fn: easing.fn, kind: easing.kind }])
  }

  return (
    <div>
      <ToolIntro title={t('Easing curve visualizer')}>
        {t(
          'An easing function maps elapsed time (x) to animation progress (y). Drag the control points of a native CSS cubic-bezier, or switch to the mathematical functions that CSS cannot express directly. The same clock drives the graph, the preview and every comparison row below.',
        )}
      </ToolIntro>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
        <Panel>
          <PanelTitle
            aside={
              <Badge variant={easing.kind === 'css' ? 'accent' : 'warning'}>{easing.kind === 'css' ? t('Native CSS') : t('Mathematical function')}</Badge>
            }
          >
            {t('Curve')}
          </PanelTitle>
          <SegmentedControl
            aria-label={t('Easing family')}
            size="sm"
            fullWidth
            value={sel.kind}
            onValueChange={(v) => setSel(v === 'css' ? { kind: 'css', id: 'ease-out' } : { kind: 'math', family: 'Quint', dir: 'Out' })}
            options={[
              { value: 'css', label: t('Native CSS values') },
              { value: 'math', label: t('Mathematical functions') },
            ]}
          />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {sel.kind === 'css' ? (
              <>
                {CSS_KEYWORDS.map((k) => (
                  <Chip key={k.id} active={sel.id === k.id} onClick={() => setSel({ kind: 'css', id: k.id })}>
                    {k.label}
                  </Chip>
                ))}
                <Chip active={sel.id === 'custom'} onClick={() => { beginEdit(); setSel({ kind: 'css', id: 'custom' }) }}>
                  {t('Custom cubic-bezier')}
                </Chip>
                <Chip active={sel.id === 'steps'} onClick={() => setSel({ kind: 'css', id: 'steps' })}>
                  {t('Steps')}
                </Chip>
              </>
            ) : (
              <>
                {MATH_FAMILIES.map((f) => (
                  <Chip key={f} active={sel.family === f} onClick={() => setSel({ kind: 'math', family: f, dir: sel.dir })}>
                    {f}
                  </Chip>
                ))}
              </>
            )}
          </div>
          {sel.kind === 'math' ? (
            <SegmentedControl
              aria-label={t('Easing direction')}
              size="sm"
              className="mt-2.5"
              value={sel.dir}
              onValueChange={(dir) => setSel({ kind: 'math', family: sel.family, dir: dir as MathDir })}
              options={[
                { value: 'In', label: 'In' },
                { value: 'Out', label: 'Out' },
                { value: 'InOut', label: 'In Out' },
              ]}
            />
          ) : null}

          <div className="mt-3 rounded-lg canvas-surface canvas-bg-dots p-1.5">
            <BezierGraph easing={easing} custom={custom} p={p} value={value} onChange={onHandles} onGrab={beginEdit} editable={easing.bez !== null} />
          </div>

          {sel.kind === 'css' && sel.id === 'steps' ? (
            <div className="mt-3 grid grid-cols-2 gap-3">
              {/* Without a jump at either end there are two steps at least: CSS takes no steps(1, jump-none). */}
              <Param label={t('Steps')} value={stepCount} min={stepPos === 'jump-none' ? 2 : 1} max={20} onChange={setStepCount} />
              <div className="space-y-1">
                <span className="text-[13px] font-medium">{t('Jump')}</span>
                <Select
                  aria-label={t('Step position')}
                  value={stepPos}
                  onValueChange={(v) => {
                    setStepPos(v as StepPosition)
                    if (v === 'jump-none') setStepCount((count) => Math.max(2, count))
                  }}
                  options={[
                    { value: 'jump-end', label: 'jump-end' },
                    { value: 'jump-start', label: 'jump-start' },
                    { value: 'jump-none', label: 'jump-none' },
                    { value: 'jump-both', label: 'jump-both' },
                  ]}
                />
              </div>
            </div>
          ) : null}

          {easing.bez && sel.kind === 'css' && sel.id !== 'steps' ? (
            <div className="mt-3">
              <BezierFields value={easing.bez} onChange={onHandles} />
            </div>
          ) : null}
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t(easing.note.text, easing.note.vars)}</p>
        </Panel>

        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelTitle aside={<span className="font-mono text-xs text-muted-foreground tabular-nums">{t(easing.label)}</span>}>{t('Live preview')}</PanelTitle>
            <div className="canvas-surface canvas-bg-dots rounded-lg px-2 py-3">
              <Rail value={value} />
              <div className="mt-3 grid grid-cols-3 gap-3 px-3">
                <PreviewCell label={t('Scale')}>
                  <div className="size-8 rounded-lg bg-accent-blue" style={{ transform: `scale(${0.4 + 0.6 * value})` }} />
                </PreviewCell>
                <PreviewCell label={t('Opacity')}>
                  <div className="size-8 rounded-lg bg-accent-blue" style={{ opacity: clamp(value, 0, 1) }} />
                </PreviewCell>
                <PreviewCell label={t('Rotate')}>
                  <div className="size-8 rounded-lg bg-accent-blue" style={{ transform: `rotate(${value * 180}deg)` }} />
                </PreviewCell>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <Stat label={t('Time t')} value={fmtDisplay(p, 3)} />
              <Stat label={t('Progress f(t)')} value={fmtDisplay(value, 3)} tone={value > 1 || value < 0 ? 'warning' : 'accent'} />
              <Stat label={t('Elapsed')} value={`${Math.round(Math.min(timeline.time, duration))} ms`} />
            </div>
            <TransportBar className="mt-3" timeline={timeline} loop={loop} onLoopChange={setLoop} speed={speed} onSpeedChange={setSpeed} />
            <Param className="mt-3" label={t('Duration')} value={duration} min={200} max={4000} step={50} unit=" ms" onChange={setDuration} />
          </Panel>

          <Panel>
            <PanelTitle
              aside={
                <SegmentedControl
                  aria-label={t('Output format')}
                  size="xs"
                  value={format}
                  onValueChange={setFormat}
                  options={[
                    { value: 'css', label: 'CSS' },
                    { value: 'js', label: easing.kind === 'math' ? 'JavaScript' : 'Web Animations' },
                  ]}
                />
              }
            >
              {t('Copyable code')}
            </PanelTitle>
            <div className="mb-2 flex items-center gap-2 rounded-lg border bg-muted/40 py-1 pr-1 pl-2.5">
              <code className="min-w-0 flex-1 truncate font-mono text-[13px]">{easing.css}</code>
              <CopyButton text={easing.css} variant="ghost" size="xs" label={t('Copy value')} />
            </div>
            <CodeBlock className="mt-2" language={format === 'css' ? 'css' : 'js'} maxHeight={260} code={buildCode(easing, duration, format)} />
            {easing.kind === 'math' && easing.fit && easing.fitError !== null ? (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>
                  {t.rich(
                    'Bezier fit deviates by at most <value>{deviation}</value> from the exact function.',
                    { value: (children) => <span className="font-mono text-foreground tabular-nums">{children}</span> },
                    { deviation: fmtDisplay(easing.fitError, 3) },
                  )}
                </span>
                {easing.linearCss ? <CopyButton text={easing.linearCss} size="xs" variant="outline" label={t('Copy linear() version')} /> : null}
              </div>
            ) : null}
          </Panel>
        </div>
      </div>

      <Panel className="mt-4">
        <PanelTitle
          aside={
            <Button size="xs" variant="outline" onClick={addToCompare} disabled={compare.length >= 8}>
              <PlusIcon /> {t('Add current curve')}
            </Button>
          }
        >
          {t('Compare curves, synchronized')}
        </PanelTitle>
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
          <div className="space-y-1">
            {compare.map((c, i) => (
              <div key={c.key} className="group grid grid-cols-[132px_minmax(0,1fr)_auto] items-center gap-2 rounded-lg px-1 hover:bg-muted/50">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="size-2 shrink-0 rounded-full" style={{ background: SERIES_COLORS[i % SERIES_COLORS.length] }} />
                  <span className="truncate text-[13px] font-medium">{t(c.label)}</span>
                </div>
                <Rail value={c.fn(p)} color={SERIES_COLORS[i % SERIES_COLORS.length]} />
                <div className="flex items-center">
                  <CopyButton
                    text={c.css}
                    variant="ghost"
                    size="icon-xs"
                    showLabel={false}
                    label={t('Copy {name} value', { name: t(c.label) })}
                    tooltip={c.css.length > 40 ? t('Copy linear() value') : t('Copy {value}', { value: c.css })}
                  />
                  <Button variant="ghost" size="icon-xs" aria-label={t('Remove {name}', { name: t(c.label) })} onClick={() => setCompare(compare.filter((x) => x.key !== c.key))}>
                    <XIcon />
                  </Button>
                </div>
              </div>
            ))}
            {compare.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">{t('Add the current curve to start comparing.')}</p> : null}
          </div>
          <Plot
            width={340}
            height={210}
            x={[0, 1]}
            y={[-0.25, 1.25]}
            xTicks={[0, 0.5, 1]}
            yTicks={[0, 0.5, 1]}
            xLabel={t('time')}
            yLabel={t('progress')}
            cursorX={p}
            label={t('All compared easing curves')}
            series={compare.map((c, i) => ({ id: c.key, color: SERIES_COLORS[i % SERIES_COLORS.length], points: sample(c.fn, 0, 1, c.css.startsWith('steps') ? 300 : 100), width: 1.75 }))}
            over={({ sx, sy }) => (
              <g>
                {compare.map((c, i) => (
                  <circle key={c.key} cx={sx(p)} cy={sy(c.fn(p))} r={3.5} fill={SERIES_COLORS[i % SERIES_COLORS.length]} stroke="var(--card)" strokeWidth={1.5} />
                ))}
              </g>
            )}
          />
        </div>
      </Panel>
    </div>
  )
}

function PreviewCell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="flex h-10 items-center justify-center">{children}</div>
      <span className="text-[11px] text-muted-foreground">{label}</span>
    </div>
  )
}

function buildCode(e: ResolvedEasing, duration: number, format: 'css' | 'js'): string {
  if (format === 'css') {
    const lines = [`.element {`, `  transition: transform ${duration}ms ${e.css.length > 90 ? 'var(--ease)' : e.css};`, `}`]
    if (e.css.length > 90) lines.unshift(`:root {\n  --ease: ${e.css};\n}\n`)
    if (e.kind === 'math') lines.unshift(`/* ${e.label}: approximation of the mathematical function */`)
    return lines.join('\n')
  }
  if (e.kind === 'math' && e.mathId) {
    return `${MATH_SOURCE[e.mathId]}\n\n// Evaluate per frame: progress = ${e.mathId}(elapsed / duration)\nconst value = from + (to - from) * ${e.mathId}(elapsed / ${duration})`
  }
  return `element.animate(\n  [{ transform: 'translateX(0)' }, { transform: 'translateX(240px)' }],\n  { duration: ${duration}, easing: '${e.css}', fill: 'forwards' },\n)`
}

/* ——— Graph with draggable handles ——— */

function BezierGraph({
  easing, custom, p, value, onChange, onGrab, editable,
}: {
  easing: ResolvedEasing
  custom: Bez
  p: number
  value: number
  onChange: (b: Bez) => void
  onGrab: () => void
  editable: boolean
}) {
  const svgRef = React.useRef<SVGSVGElement>(null)
  const t = useT()
  const [drag, setDrag] = React.useState<0 | 1 | null>(null)
  const [focusRing, setFocusRing] = React.useState<0 | 1 | null>(null)
  const bez = easing.bez ?? custom
  const reach = easing.bez ? [easing.bez[1], easing.bez[3]] : []
  // Up to the next half beyond the outermost point: there is always room to drag it further, as far as it may go.
  const fitting: readonly [number, number] = [
    Math.max(BEZIER_Y[0], Math.min(Y_DOMAIN[0], Math.ceil(Math.min(...reach, 0) * 2) / 2 - 0.5)),
    Math.min(BEZIER_Y[1], Math.max(Y_DOMAIN[1], Math.floor(Math.max(...reach, 1) * 2) / 2 + 0.5)),
  ]
  // While a point is dragged the graph keeps its scale: under the pointer it must not run away.
  const [held, setHeld] = React.useState<readonly [number, number] | null>(null)
  const domain = held ?? fitting
  const yTicks = Array.from({ length: Math.round((domain[1] - domain[0]) / 0.5) + 1 }, (_, index) => domain[0] + index * 0.5)
  const isCustom = easing.kind === 'css' && easing.bez !== null && bezierCss(easing.bez) === bezierCss(custom)

  const move = (index: 0 | 1, e: React.PointerEvent, scale: PlotScale) => {
    const svg = svgRef.current
    if (!svg) return
    const r = svg.getBoundingClientRect()
    const pos = scale.inv(((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height)
    const next = [...bez] as Bez
    next[index * 2] = clamp(Math.round(pos.x * 100) / 100, 0, 1)
    next[index * 2 + 1] = clamp(Math.round(pos.y * 100) / 100, domain[0], domain[1])
    onChange(next)
  }
  const release = () => {
    setDrag(null)
    setHeld(null)
  }
  const nudge = (index: 0 | 1, e: React.KeyboardEvent) => {
    const d = e.shiftKey ? 0.1 : 0.01
    const dx = e.key === 'ArrowRight' ? d : e.key === 'ArrowLeft' ? -d : 0
    const dy = e.key === 'ArrowUp' ? d : e.key === 'ArrowDown' ? -d : 0
    if (!dx && !dy) return
    e.preventDefault()
    onGrab()
    const next = [...bez] as Bez
    next[index * 2] = clamp(Math.round((next[index * 2] + dx) * 100) / 100, 0, 1)
    next[index * 2 + 1] = clamp(Math.round((next[index * 2 + 1] + dy) * 100) / 100, BEZIER_Y[0], BEZIER_Y[1])
    onChange(next)
  }

  const series = [
    ...(easing.fit ? [{ id: 'fit', color: 'var(--chart-4)', points: sample(easing.fit, 0, 1, 120), dashed: true, width: 1.75, opacity: 0.9 }] : []),
    { id: 'curve', color: 'var(--chart-1)', points: sample(easing.fn, 0, 1, easing.css.startsWith('steps') ? 400 : 160), width: 2.5 },
  ]

  return (
    <Plot
      role="group"
      svgRef={svgRef}
      width={W}
      height={H}
      x={[0, 1]}
      y={domain}
      xTicks={[0, 0.25, 0.5, 0.75, 1]}
      yTicks={yTicks}
      xLabel={t('time (fraction of duration)')}
      yLabel={t('progress')}
      cursorX={p}
      series={series}
      label={t('Easing curve {name}', { name: t(easing.label) })}
      under={({ sx, sy }) => (
        <g>
          <rect x={sx(0)} y={sy(1)} width={sx(1) - sx(0)} height={sy(0) - sy(1)} fill="currentColor" opacity={0.035} />
          <line x1={sx(0)} y1={sy(0)} x2={sx(1)} y2={sy(1)} stroke="currentColor" opacity={0.2} strokeDasharray="3 4" />
        </g>
      )}
      over={(scale) => {
        const { sx, sy } = scale
        return (
          <g>
            {editable && easing.bez ? (
              <>
                <line x1={sx(0)} y1={sy(0)} x2={sx(bez[0])} y2={sy(bez[1])} stroke={HANDLE_COLORS[0]} strokeWidth={1.5} opacity={isCustom ? 0.8 : 0.45} />
                <line x1={sx(1)} y1={sy(1)} x2={sx(bez[2])} y2={sy(bez[3])} stroke={HANDLE_COLORS[1]} strokeWidth={1.5} opacity={isCustom ? 0.8 : 0.45} />
              </>
            ) : null}
            <circle cx={sx(0)} cy={sy(0)} r={3.5} fill="currentColor" opacity={0.6} />
            <circle cx={sx(1)} cy={sy(1)} r={3.5} fill="currentColor" opacity={0.6} />
            <line x1={scale.left} x2={sx(p)} y1={sy(value)} y2={sy(value)} stroke="var(--chart-1)" strokeWidth={1} opacity={0.5} strokeDasharray="2 3" />
            <circle cx={sx(p)} cy={sy(value)} r={5} fill="var(--chart-1)" stroke="var(--card)" strokeWidth={2} />
            {editable && easing.bez
              ? ([0, 1] as const).map((i) => (
                  <g key={i}>
                    {focusRing === i ? (
                      <circle cx={sx(bez[i * 2])} cy={sy(bez[i * 2 + 1])} r={13} fill="none" stroke="var(--focus)" strokeWidth={2} pointerEvents="none" />
                    ) : null}
                    <circle
                      cx={sx(bez[i * 2])}
                      cy={sy(bez[i * 2 + 1])}
                      r={drag === i ? 9 : 7}
                      fill="var(--card)"
                      stroke={HANDLE_COLORS[i]}
                      strokeWidth={drag === i ? 3.5 : 2.5}
                      tabIndex={0}
                      role="slider"
                      aria-label={t('Control point {number}', { number: i + 1 })}
                      aria-valuemin={0}
                      aria-valuemax={1}
                      aria-valuenow={bez[i * 2]}
                      aria-valuetext={t('x {x}, y {y}', { x: fmtDisplay(bez[i * 2]), y: fmtDisplay(bez[i * 2 + 1]) })}
                      className={cn('cursor-grab outline-none', drag === i && 'cursor-grabbing')}
                      onFocus={(e) => setFocusRing(e.currentTarget.matches(':focus-visible') ? i : null)}
                      onBlur={() => setFocusRing(null)}
                      style={{ touchAction: 'none', transition: 'r 120ms ease-out' }}
                      onPointerDown={(e) => {
                        if (e.button !== 0) return
                        e.currentTarget.setPointerCapture(e.pointerId)
                        onGrab()
                        setHeld(fitting)
                        setDrag(i)
                      }}
                      onPointerMove={(e) => drag === i && move(i, e, scale)}
                      onPointerUp={release}
                      onPointerCancel={release}
                      onKeyDown={(e) => nudge(i, e)}
                    />
                    <text x={sx(bez[i * 2]) + 12} y={sy(bez[i * 2 + 1]) - 10} fontSize={10.5} fill="currentColor" opacity={0.7} pointerEvents="none">
                      P{i + 1}
                    </text>
                  </g>
                ))
              : null}
          </g>
        )
      }}
    />
  )
}
