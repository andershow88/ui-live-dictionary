import * as React from 'react'
import type { CodeLanguage } from '@/registry/types'
import { Badge, CopyButton } from '@/components/ui/misc'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { Select } from '@/components/ui/controls'
import { subscribeFrame } from '@/engine/clock'
import { dampingRatio, settlingTime, solveSpring, stepSpring, type SpringConfig, type SpringState } from '@/engine/animation/spring'
import { msg, useT, type Vars } from '@/i18n'
import { cn, clamp } from '@/lib/utils'
import { Chip, Panel, PanelTitle, Param, Plot, Stat, ToolIntro, TransportBar, fmt, fmtDisplay, sample, useTimeline } from './shared'

const DISTANCE = 100

interface Preset {
  id: string
  label: string
  cfg: Required<SpringConfig>
  blurb: string
}

const base = { velocity: 0, restSpeed: 2, restDelta: 0.5 }
const PRESETS: Preset[] = [
  { id: 'gentle', label: msg('Gentle'), cfg: { stiffness: 120, damping: 14, mass: 1, ...base }, blurb: msg('Soft, slow, with a visible overshoot.') },
  { id: 'balanced', label: msg('Balanced'), cfg: { stiffness: 170, damping: 26, mass: 1, ...base }, blurb: msg('Close to critical damping: fast, almost no overshoot.') },
  { id: 'responsive', label: msg('Responsive'), cfg: { stiffness: 300, damping: 28, mass: 1, ...base }, blurb: msg('Quick reaction with a slight overshoot.') },
  { id: 'snappy', label: msg('Snappy'), cfg: { stiffness: 600, damping: 45, mass: 1, ...base }, blurb: msg('Very fast and firm; barely overshoots.') },
  { id: 'bouncy', label: msg('Bouncy'), cfg: { stiffness: 300, damping: 12, mass: 1, ...base }, blurb: msg('Low damping: several visible oscillations.') },
  { id: 'highly-damped', label: msg('Highly Damped'), cfg: { stiffness: 200, damping: 60, mass: 1, ...base }, blurb: msg('Overdamped: no overshoot, slow creep to the target.') },
]

const PARAM_HELP = {
  stiffness: { text: msg('Higher stiffness: the element accelerates more strongly toward its target.'), range: [1, 1000, 1, 0] },
  damping: { text: msg('Higher damping: the movement loses energy faster and produces less oscillation.'), range: [0.5, 120, 0.5, 1] },
  mass: { text: msg('Higher mass: the element has greater inertia and generally responds more slowly under the same forces.'), range: [0.1, 10, 0.1, 1] },
  velocity: { text: msg('Initial velocity in px/s (target is 100 px away). Positive values launch the element toward the target; negative values push it away first.'), range: [-2000, 2000, 10, 0] },
  restSpeed: { text: msg('The animation can only end once speed is below this value (px/s). A lower value keeps small wobbles alive longer.'), range: [0.01, 20, 0.01, 2] },
  restDelta: { text: msg('The animation can only end once the distance to the target is below this value (px). Lower values settle later but land more precisely.'), range: [0.01, 5, 0.01, 2] },
} as const

type ParamKey = keyof typeof PARAM_HELP
const PARAM_LABEL: Record<ParamKey, string> = {
  stiffness: msg('Stiffness'),
  damping: msg('Damping'),
  mass: msg('Mass'),
  velocity: msg('Initial velocity'),
  restSpeed: msg('Rest speed'),
  restDelta: msg('Rest delta'),
}
const PARAM_UNIT: Record<ParamKey, string> = { stiffness: '', damping: '', mass: '', velocity: ' px/s', restSpeed: ' px/s', restDelta: ' px' }

type Library = 'motion' | 'react-spring' | 'css' | 'swiftui' | 'json'

function niceStep(max: number, target = 5) {
  const raw = max / target
  const steps = [10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000]
  return steps.find((s) => s >= raw) ?? 2000
}

export function SpringTool() {
  const [cfg, setCfg] = React.useState<Required<SpringConfig>>(PRESETS[1].cfg)
  const [presetId, setPresetId] = React.useState<string | null>('balanced')
  const [library, setLibrary] = React.useState<Library>('motion')
  const [loop, setLoop] = React.useState(true)
  const [speed, setSpeed] = React.useState(1)
  const t = useT()

  const analysis = React.useMemo(() => {
    const solve = solveSpring(cfg, 0, DISTANCE)
    const settle = settlingTime(cfg, DISTANCE)
    const T = Math.max(300, Math.round((settle * 1.12) / 50) * 50)
    let peak = -Infinity
    let tPeak = 0
    let minPos = Infinity
    let minV = Infinity
    let maxV = -Infinity
    for (let ms = 0; ms <= T; ms += 4) {
      const { position, velocity } = solve(ms / 1000)
      if (position > peak) {
        peak = position
        tPeak = ms
      }
      minPos = Math.min(minPos, position)
      minV = Math.min(minV, velocity)
      maxV = Math.max(maxV, velocity)
    }
    const zeta = dampingRatio(cfg)
    const omega0 = Math.sqrt(cfg.stiffness / cfg.mass)
    return {
      solve, settle, T, peak, tPeak, minPos, minV, maxV, zeta, omega0,
      overshootPx: Math.max(0, peak - DISTANCE),
      regime: Math.abs(zeta - 1) < 0.005 ? msg('Critically damped') : zeta < 1 ? msg('Underdamped') : msg('Overdamped'),
    }
  }, [cfg])

  const timeline = useTimeline({ duration: analysis.T, loop, speed, hold: 900 })
  const tSec = timeline.time / 1000
  const now = analysis.solve(tSec)
  const settled = timeline.time >= analysis.settle
  const state = timeline.time <= 0 && !timeline.playing
    ? msg('At start')
    : settled
      ? msg('At rest')
      : now.position > DISTANCE + cfg.restDelta
        ? msg('Overshooting')
        : timeline.time > analysis.tPeak && analysis.overshootPx > 0
          ? msg('Settling')
          : msg('Accelerating toward target')

  const setParam = (key: ParamKey, v: number) => {
    setCfg((c) => ({ ...c, [key]: v }))
    setPresetId(null)
  }

  const code = React.useMemo(() => buildSpringCode(library, cfg, analysis.settle), [library, cfg, analysis.settle])
  const { T } = analysis
  const posHi = Math.max(DISTANCE, analysis.peak) + 10
  const posLo = Math.min(0, analysis.minPos) - 8
  const vPad = Math.max(50, (analysis.maxV - analysis.minV) * 0.08)

  return (
    <div>
      <ToolIntro title={t('Spring physics playground')}>
        {t(
          'A spring has no fixed duration. Its motion follows a damped harmonic oscillator, so how long it takes and how far it overshoots emerge from stiffness, damping, mass and initial velocity. The graphs below plot the exact analytic solution for a 100 px move.',
        )}
      </ToolIntro>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,370px)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelTitle>{t('Presets')}</PanelTitle>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <Chip key={p.id} active={presetId === p.id} onClick={() => { setCfg(p.cfg); setPresetId(p.id) }}>
                  {t(p.label)}
                </Chip>
              ))}
            </div>
            <p className="mt-2.5 min-h-8 text-xs leading-snug text-muted-foreground">
              {t(PRESETS.find((p) => p.id === presetId)?.blurb ?? msg('Custom configuration.'))}
            </p>
          </Panel>
          <Panel>
            <PanelTitle aside={<Button variant="ghost" size="xs" onClick={() => { setCfg(PRESETS[1].cfg); setPresetId('balanced') }}>{t('Reset')}</Button>}>{t('Parameters')}</PanelTitle>
            <div className="space-y-4">
              {(Object.keys(PARAM_HELP) as ParamKey[]).map((key) => {
                const [min, max, step, digits] = PARAM_HELP[key].range
                return (
                  <Param
                    key={key}
                    label={t(PARAM_LABEL[key])}
                    unit={PARAM_UNIT[key]}
                    value={cfg[key]}
                    min={min}
                    max={max}
                    step={step}
                    digits={digits}
                    hint={t(PARAM_HELP[key].text)}
                    onChange={(v) => setParam(key, v)}
                  />
                )
              })}
            </div>
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelTitle aside={<Badge variant={state === 'At rest' ? 'success' : state === 'Overshooting' ? 'warning' : 'secondary'}>{t(state)}</Badge>}>{t('Live spring')}</PanelTitle>
            <div className="canvas-surface canvas-bg-dots rounded-lg px-3 py-4">
              <SpringStage position={now.position} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat label={t('Position')} value={`${fmtDisplay(now.position, 1)} px`} />
              <Stat label={t('Velocity')} value={`${fmtDisplay(now.velocity, 0)} px/s`} />
              <Stat
                label={t('Overshoot')}
                value={
                  analysis.overshootPx > 0.005
                    ? t('+{distance} px ({percent}%)', { distance: fmtDisplay(analysis.overshootPx, 1), percent: fmtDisplay((analysis.overshootPx / DISTANCE) * 100, 1) })
                    : t('none')
                }
                tone={analysis.overshootPx > 0.005 ? 'warning' : undefined}
              />
              <Stat label={t('Settles ≈')} value={`${analysis.settle} ms`} tone="accent" />
            </div>
            <TransportBar className="mt-3" timeline={timeline} loop={loop} onLoopChange={setLoop} speed={speed} onSpeedChange={setSpeed} />
          </Panel>

          <div className="grid gap-4 xl:grid-cols-2">
            <Panel>
              <PanelTitle>{t('Position over time')}</PanelTitle>
              <Plot
                width={440}
                height={250}
                x={[0, T]}
                y={[posLo, posHi]}
                xTicks={ticks(T)}
                yTicks={[0, 50, 100]}
                xFormat={(v) => `${v}`}
                yFormat={(v) => fmtDisplay(v, 0)}
                xLabel={t('time (ms)')}
                yLabel={t('position (px)')}
                label={t('Spring position over time')}
                cursorX={timeline.time}
                series={[{ id: 'pos', color: 'var(--chart-1)', points: sample((ms) => analysis.solve(ms / 1000).position, 0, T, 200), width: 2.25 }]}
                under={({ sx, sy, left, right }) => (
                  <g>
                    {analysis.overshootPx > 0.005 ? (
                      <rect x={left} y={sy(analysis.peak)} width={right - left} height={sy(DISTANCE) - sy(analysis.peak)} fill="var(--chart-4)" opacity={0.16} />
                    ) : null}
                    <line x1={left} x2={right} y1={sy(DISTANCE)} y2={sy(DISTANCE)} stroke="var(--chart-2)" strokeWidth={1.25} strokeDasharray="5 3" opacity={0.8} />
                    <text x={right - 4} y={sy(DISTANCE) + 12} textAnchor="end" fontSize={10} fill="var(--chart-2)">
                      {t('target 100')}
                    </text>
                    <line x1={sx(analysis.settle)} x2={sx(analysis.settle)} y1={sy(posHi)} y2={sy(posLo)} stroke="currentColor" opacity={0.3} strokeDasharray="3 3" />
                  </g>
                )}
                over={({ sx, sy }) => (
                  <g>
                    {analysis.overshootPx > 0.005 ? (
                      <>
                        <circle cx={sx(analysis.tPeak)} cy={sy(analysis.peak)} r={3.5} fill="var(--chart-4)" stroke="var(--card)" strokeWidth={1.5} />
                        <text x={sx(analysis.tPeak) + 8} y={sy(analysis.peak) - 4} fontSize={10} fill="currentColor" opacity={0.75}>
                          {t('peak +{distance} px @ {time} ms', { distance: fmtDisplay(analysis.overshootPx, 1), time: analysis.tPeak })}
                        </text>
                      </>
                    ) : null}
                    <text x={sx(analysis.settle) - 4} y={sy(posLo) - 6} textAnchor="end" fontSize={10} fill="currentColor" opacity={0.6}>
                      {t('settles ≈ {time} ms', { time: analysis.settle })}
                    </text>
                    <circle cx={sx(timeline.time)} cy={sy(now.position)} r={4.5} fill="var(--chart-1)" stroke="var(--card)" strokeWidth={2} />
                  </g>
                )}
              />
            </Panel>
            <Panel>
              <PanelTitle>{t('Velocity over time')}</PanelTitle>
              <Plot
                width={440}
                height={250}
                x={[0, T]}
                y={[Math.min(0, analysis.minV) - vPad, analysis.maxV + vPad]}
                xTicks={ticks(T)}
                yTicks={velocityTicks(Math.min(0, analysis.minV), analysis.maxV)}
                xFormat={(v) => `${v}`}
                yFormat={(v) => fmtDisplay(v, 0)}
                xLabel={t('time (ms)')}
                yLabel={t('velocity (px/s)')}
                label={t('Spring velocity over time')}
                cursorX={timeline.time}
                series={[{ id: 'vel', color: 'var(--chart-3)', points: sample((ms) => analysis.solve(ms / 1000).velocity, 0, T, 200), width: 2.25 }]}
                under={({ sx, sy, left, right }) => (
                  <g>
                    <line x1={left} x2={right} y1={sy(0)} y2={sy(0)} stroke="currentColor" opacity={0.35} />
                    <line x1={sx(analysis.settle)} x2={sx(analysis.settle)} y1={sy(analysis.maxV + vPad)} y2={sy(Math.min(0, analysis.minV) - vPad)} stroke="currentColor" opacity={0.3} strokeDasharray="3 3" />
                  </g>
                )}
                over={({ sx, sy }) => <circle cx={sx(timeline.time)} cy={sy(now.velocity)} r={4.5} fill="var(--chart-3)" stroke="var(--card)" strokeWidth={2} />}
              />
            </Panel>
          </div>

          <Panel>
            <PanelTitle>{t('Derived values')}</PanelTitle>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat label={t('Damping ratio ζ')} value={fmtDisplay(analysis.zeta, 3)} />
              <Stat label={t('Regime')} value={t(analysis.regime)} tone={analysis.regime === 'Underdamped' ? 'warning' : 'success'} />
              <Stat label={t('Natural freq. ω₀')} value={`${fmtDisplay(analysis.omega0, 1)} rad/s`} />
              <Stat label={t('Undamped period')} value={`${fmtDisplay((2 * Math.PI * 1000) / analysis.omega0, 0)} ms`} />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {t(
                'ζ = damping / (2·√(stiffness·mass)). Below 1 the spring oscillates around the target; at 1 it reaches it as fast as possible without overshoot; above 1 it creeps in. Settling time is the last moment the spring is outside the rest delta or above the rest speed (capped at 10 s).',
              )}
            </p>
          </Panel>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel className="h-fit">
          <PanelTitle aside={<span className="text-xs text-muted-foreground">{t('Click the track to move the target')}</span>}>{t('Interrupt and retarget')}</PanelTitle>
          <RetargetDemo cfg={cfg} />
        </Panel>
        <Panel>
          <PanelTitle
            aside={
              <div className="w-40">
                <Select
                  size="sm"
                  aria-label={t('Export format')}
                  value={library}
                  onValueChange={(v) => setLibrary(v as Library)}
                  options={[
                    { value: 'motion', label: 'Motion' },
                    { value: 'react-spring', label: 'React Spring' },
                    { value: 'css', label: 'CSS linear()' },
                    { value: 'swiftui', label: 'SwiftUI' },
                    { value: 'json', label: 'JSON' },
                  ]}
                />
              </div>
            }
          >
            {t('Copy configuration')}
          </PanelTitle>
          <CodeBlock language={code.language} title={code.title} code={code.code} maxHeight={300} />
          <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">{t(code.note, code.noteVars)}</p>
          <div className="mt-2 flex">
            <CopyButton text={code.code} variant="secondary" size="sm" label={t('Copy configuration')} />
          </div>
        </Panel>
      </div>
    </div>
  )
}

function ticks(T: number) {
  const step = niceStep(T)
  const out: number[] = []
  for (let t = 0; t <= T; t += step) out.push(t)
  return out
}

function velocityTicks(lo: number, hi: number) {
  const span = hi - lo
  const step = niceStep(span * 20, 4) / 20
  const out: number[] = []
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) out.push(Math.round(v))
  return out
}

/** Horizontal stage: start, target marker at 80 %, ball driven by the spring position (0…100 px → 8 %…80 %). */
function SpringStage({ position }: { position: number }) {
  const t = useT()
  const x = 8 + (position / DISTANCE) * 72
  const scale = 0.6 + 0.4 * clamp(position / DISTANCE, 0, 1.4)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_96px] items-center gap-4">
      <div className="relative h-14 overflow-hidden rounded-md">
        <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
        <div className="absolute top-2 bottom-2 w-px border-l border-dashed border-success/70" style={{ left: '80%' }} />
        <div className="absolute top-0.5 text-[10px] text-success-text" style={{ left: 'calc(80% + 5px)' }}>
          {t('target')}
        </div>
        <div className="absolute top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-blue shadow-[0_2px_8px_rgb(0_0_0/0.25)]" style={{ left: `${x}%` }} />
      </div>
      <div className="flex h-14 items-center justify-center">
        <div className="size-10 rounded-xl bg-accent-blue shadow-[0_2px_8px_rgb(0_0_0/0.25)]" style={{ transform: `scale(${scale})` }} />
      </div>
    </div>
  )
}

/** Stateful spring (numerical integration via stepSpring); retargeting preserves velocity. */
function RetargetDemo({ cfg }: { cfg: Required<SpringConfig> }) {
  const sim = React.useRef<SpringState>({ x: 0, v: 0 })
  const target = React.useRef(0)
  const cfgRef = React.useRef(cfg)
  const [pos, setPos] = React.useState({ x: 0, v: 0 })
  const [targetView, setTargetView] = React.useState(0)
  const [running, setRunning] = React.useState(false)
  const t = useT()

  React.useEffect(() => {
    cfgRef.current = cfg
  }, [cfg])

  React.useEffect(() => {
    if (!running) return
    return subscribeFrame((dt) => {
      const rest = stepSpring(sim.current, target.current, { ...cfgRef.current, velocity: 0 }, dt)
      setPos({ x: sim.current.x, v: sim.current.v })
      if (rest) setRunning(false)
    })
  }, [running])

  const go = (value: number) => {
    target.current = value
    setTargetView(value)
    if (sim.current.x === value && sim.current.v === 0) return
    setRunning(true)
  }
  const onTrack = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    go(Math.round(clamp(((e.clientX - r.left) / r.width - 0.05) / 0.9, 0, 1) * DISTANCE))
  }
  const state = running ? (Math.abs(pos.x - targetView) > cfg.restDelta ? msg('Animating') : msg('Settling')) : msg('At rest')

  return (
    <div>
      <div className="canvas-surface canvas-bg-dots rounded-lg px-2 py-3">
        <div
          role="slider"
          tabIndex={0}
          aria-label={t('Spring target')}
          aria-valuemin={0}
          aria-valuemax={DISTANCE}
          aria-valuenow={targetView}
          className="relative h-14 cursor-pointer overflow-hidden rounded-md outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]"
          onPointerDown={onTrack}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') go(clamp(targetView + 10, 0, DISTANCE))
            if (e.key === 'ArrowLeft') go(clamp(targetView - 10, 0, DISTANCE))
          }}
        >
          <div className="absolute inset-x-[5%] top-1/2 h-px bg-border" />
          <div className="absolute top-3 bottom-3 w-px border-l border-dashed border-success/70" style={{ left: `${5 + targetView * 0.9}%` }} />
          <div className="absolute top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent-blue shadow-[0_2px_8px_rgb(0_0_0/0.25)]" style={{ left: `${5 + pos.x * 0.9}%` }} />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button size="sm" variant="outline" onClick={() => go(0)}>{t('Target 0')}</Button>
        <Button size="sm" variant="outline" onClick={() => go(100)}>{t('Target 100')}</Button>
        <Badge className="ml-auto" variant={running ? 'accent' : 'secondary'}>{t(state)}</Badge>
        <span className={cn('font-mono text-xs text-muted-foreground tabular-nums')}>
          {`x ${fmtDisplay(pos.x, 1)} · v ${fmtDisplay(pos.v, 0)} px/s`}
        </span>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        {t(
          'Change the target while the ball is moving. The spring keeps its current position and velocity, so the motion stays continuous. A duration-based transition would restart its curve from zero velocity.',
        )}
      </p>
    </div>
  )
}

/** `note` is English (translated where shown, with `noteVars`); the code itself is never translated. */
function buildSpringCode(lib: Library, c: Required<SpringConfig>, settleMs: number): { code: string; language: CodeLanguage; title: string; note: string; noteVars?: Vars } {
  const n = (v: number) => Number(v.toFixed(3))
  switch (lib) {
    case 'motion':
      return {
        title: 'Motion · animate()',
        language: 'js',
        code: `import { animate } from "motion"\n\nanimate(element, { x: 100 }, {\n  type: "spring",\n  stiffness: ${n(c.stiffness)},\n  damping: ${n(c.damping)},\n  mass: ${n(c.mass)},\n  velocity: ${n(c.velocity)},\n  restSpeed: ${n(c.restSpeed)},\n  restDelta: ${n(c.restDelta)},\n})`,
        note: msg('Motion spring options use the same physical model as this playground. Rest speed and rest delta are in the units of the animated value (px here).'),
      }
    case 'react-spring':
      return {
        title: 'React Spring · useSpring()',
        language: 'jsx',
        code: `import { useSpring, animated } from "@react-spring/web"\n\nconst styles = useSpring({\n  from: { x: 0 },\n  to: { x: 100 },\n  config: { mass: ${n(c.mass)}, tension: ${n(c.stiffness)}, friction: ${n(c.damping)} },\n})\n\n// <animated.div style={styles} />`,
        note: msg('React Spring calls stiffness "tension" and damping "friction". Initial velocity, rest speed and rest delta are not exported because their units and option names differ in React Spring.'),
      }
    case 'css': {
      const solve = solveSpring({ ...c, velocity: c.velocity / DISTANCE }, 0, 1)
      const count = 40
      const points = Array.from({ length: count + 1 }, (_, i) => fmt(i === count ? 1 : solve(((settleMs / 1000) * i) / count).position, 3))
      return {
        title: 'CSS · linear()',
        language: 'css',
        code: `.element {\n  /* spring: stiffness ${n(c.stiffness)}, damping ${n(c.damping)}, mass ${n(c.mass)} */\n  --spring: linear(${points.join(', ')});\n  transition: transform ${settleMs}ms var(--spring);\n}`,
        note: msg('The curve is sampled into {count} segments and baked to {duration} ms. It reproduces the spring for one fixed move only; unlike a real spring it cannot retarget with preserved velocity.'),
        noteVars: { count, duration: settleMs },
      }
    }
    case 'swiftui':
      return {
        title: 'SwiftUI · interpolatingSpring',
        language: 'ts',
        code: `withAnimation(.interpolatingSpring(\n  mass: ${n(c.mass)},\n  stiffness: ${n(c.stiffness)},\n  damping: ${n(c.damping)},\n  initialVelocity: 0\n)) {\n  offset = 100\n}`,
        note: msg('SwiftUI measures initial velocity relative to the animated distance, so the px/s value is not transferred. Rest speed and rest delta are not configurable.'),
      }
    default:
      return {
        title: 'JSON',
        language: 'json',
        code: JSON.stringify({ stiffness: n(c.stiffness), damping: n(c.damping), mass: n(c.mass), velocity: n(c.velocity), restSpeed: n(c.restSpeed), restDelta: n(c.restDelta) }, null, 2),
        note: msg('Plain configuration: stiffness (N/m), damping (N·s/m), mass (kg), velocity (px/s), rest speed (px/s), rest delta (px).'),
      }
  }
}
