import * as React from 'react'
import { CopyButton } from '@/components/ui/misc'
import { Input } from '@/components/ui/controls'
import { cubicBezier } from '@/engine/animation/easing'
import { settlingTime, solveSpring } from '@/engine/animation/spring'
import { msg, useT } from '@/i18n'
import { clamp } from '@/lib/utils'
import { Chip, Panel, PanelTitle, Param, Plot, Rail, SERIES_COLORS, ToolIntro, TransportBar, fmtDisplay, sample, useTimeline } from './shared'

type Bez = [number, number, number, number]

interface System {
  id: string
  label: string
  kind: 'Duration-based' | 'Physics-based'
  color: string
  /** progress 0…1 at time t (ms) */
  at: (t: number) => number
  /** ms until the motion has ended */
  end: number
  css?: string
  interrupt: string
}

const SPRING_PRESETS = [
  { label: msg('Balanced'), k: 170, c: 26, m: 1 },
  { label: msg('Snappy'), k: 600, c: 45, m: 1 },
  { label: msg('Bouncy'), k: 300, c: 12, m: 1 },
] as const

export function CurvesTool() {
  const [duration, setDuration] = React.useState(600)
  const [bez, setBez] = React.useState<Bez>([0.22, 1, 0.36, 1])
  const [k, setK] = React.useState(170)
  const [c, setC] = React.useState(26)
  const [m, setM] = React.useState(1)
  const [tau, setTau] = React.useState(220)
  const [loop, setLoop] = React.useState(true)
  const [speed, setSpeed] = React.useState(1)
  const t = useT()

  const systems = React.useMemo<System[]>(() => {
    const easeOut = cubicBezier(0, 0, 0.58, 1)
    const custom = cubicBezier(...bez)
    const spring = { stiffness: k, damping: c, mass: m, restDelta: 0.5, restSpeed: 2 }
    const solve = solveSpring(spring, 0, 1)
    const springEnd = settlingTime(spring, 100)
    const decayEnd = Math.round(-tau * Math.log(0.005))
    const decayNorm = 1 - Math.exp(-decayEnd / tau)
    const D = duration
    return [
      { id: 'ease-out', label: 'CSS Ease Out', kind: msg('Duration-based'), color: SERIES_COLORS[0], at: (ms) => easeOut(clamp(ms / D, 0, 1)), end: D, css: `${D}ms ease-out`, interrupt: msg('A new transition starts from the current value. The old velocity is not carried over.') },
      { id: 'bezier', label: msg('Custom cubic-bezier'), kind: msg('Duration-based'), color: SERIES_COLORS[1], at: (ms) => custom(clamp(ms / D, 0, 1)), end: D, css: `${D}ms cubic-bezier(${bez.map((n) => Number(n.toFixed(2))).join(', ')})`, interrupt: msg('A new transition starts from the current value with the curve\'s own initial velocity.') },
      { id: 'spring', label: msg('Spring physics'), kind: msg('Physics-based'), color: SERIES_COLORS[2], at: (ms) => solve(ms / 1000).position, end: springEnd, interrupt: msg('Position and velocity carry over to the new target, so motion stays continuous.') },
      { id: 'linear', label: msg('Linear interpolation'), kind: msg('Duration-based'), color: SERIES_COLORS[3], at: (ms) => clamp(ms / D, 0, 1), end: D, css: `${D}ms linear`, interrupt: msg('Constant speed, so it starts and stops abruptly. A new transition restarts at full speed.') },
      { id: 'inertia', label: msg('Inertial motion'), kind: msg('Physics-based'), color: SERIES_COLORS[4], at: (ms) => (1 - Math.exp(-Math.min(ms, decayEnd) / tau)) / decayNorm, end: decayEnd, interrupt: msg('Velocity carries over; the decay simply continues from the current speed.') },
    ]
  }, [duration, bez, k, c, m, tau])

  const T = Math.max(...systems.map((s) => s.end))
  const timeline = useTimeline({ duration: T, loop, speed, hold: 800 })
  const now = timeline.time
  const velocity = (s: System, at: number) => ((s.at(at + 0.5) - s.at(Math.max(0, at - 0.5))) / (at < 0.5 ? at + 0.5 : 1)) * 1000
  const vMax = Math.max(...systems.map((s) => Math.max(...sample((x) => velocity(s, x), 0, T, 120).map((p) => p[1]))))
  const vStep = [0.5, 1, 2, 5, 10, 20].find((n) => n >= vMax / 3) ?? 20
  const vTicks: number[] = []
  for (let v = 0; v <= vMax; v += vStep) vTicks.push(v)
  const step = T > 2500 ? 500 : T > 1200 ? 250 : 100
  const ticks: number[] = []
  for (let x = 0; x <= T; x += step) ticks.push(x)

  return (
    <div>
      <ToolIntro title={t('Animation curve comparison')}>
        {t(
          'Five animation systems move the same element between the same start and end positions. Duration-based systems are told how long to take. Physics-based systems are told which forces act, and their duration emerges. Watch the end of each curve in the velocity chart.',
        )}
      </ToolIntro>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelTitle>{t('Same motion, five systems')}</PanelTitle>
            <div className="space-y-1">
              {systems.map((s) => (
                <div key={s.id} className="grid grid-cols-[150px_minmax(0,1fr)_76px] items-center gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="size-2 shrink-0 rounded-full" style={{ background: s.color }} />
                      <span className="truncate text-[13px] font-medium">{t(s.label)}</span>
                    </div>
                    <div className="pl-4 text-[11px] text-muted-foreground">{t(s.kind)}</div>
                  </div>
                  <Rail value={s.at(now)} color={s.color} />
                  <span className="text-right font-mono text-xs text-muted-foreground tabular-nums">{`${Math.round(s.end)} ms`}</span>
                </div>
              ))}
            </div>
            <TransportBar className="mt-3 border-t pt-3" timeline={timeline} loop={loop} onLoopChange={setLoop} speed={speed} onSpeedChange={setSpeed} />
          </Panel>

          <div className="grid gap-4 xl:grid-cols-2">
            <Panel>
              <PanelTitle>{t('Position over time')}</PanelTitle>
              <Plot
                width={440}
                height={260}
                x={[0, T]}
                y={[-0.05, 1.25]}
                xTicks={ticks}
                yTicks={[0, 0.5, 1]}
                xFormat={(v) => `${v}`}
                xLabel={t('time (ms)')}
                yLabel={t('progress')}
                label={t('Position over time for all five systems')}
                cursorX={now}
                series={systems.map((s) => ({ id: s.id, color: s.color, points: sample(s.at, 0, T, 240), width: 2 }))}
                over={({ sx, sy }) => (
                  <g>
                    {systems.map((s) => (
                      <circle key={s.id} cx={sx(now)} cy={sy(s.at(now))} r={3.5} fill={s.color} stroke="var(--card)" strokeWidth={1.5} />
                    ))}
                  </g>
                )}
              />
            </Panel>
            <Panel>
              <PanelTitle>{t('Velocity over time')}</PanelTitle>
              <Plot
                width={440}
                height={260}
                x={[0, T]}
                y={[-0.2, vMax * 1.1]}
                xTicks={ticks}
                yTicks={vTicks}
                xFormat={(v) => `${v}`}
                yFormat={(v) => fmtDisplay(v, 1)}
                xLabel={t('time (ms)')}
                yLabel={t('velocity (distances / s)')}
                label={t('Velocity over time for all five systems')}
                cursorX={now}
                series={systems.map((s) => ({ id: s.id, color: s.color, points: sample((x) => velocity(s, x), 0, T, 240), width: 2 }))}
              />
            </Panel>
          </div>

          <Panel>
            <PanelTitle>{t('What happens when the target changes mid-motion')}</PanelTitle>
            <div className="divide-y">
              {systems.map((s) => (
                <div key={s.id} className="grid gap-1 py-2 text-[13px] first:pt-0 last:pb-0 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-3">
                  <span className="flex items-center gap-2 font-medium">
                    <span className="size-2 rounded-full" style={{ background: s.color }} />
                    {t(s.label)}
                  </span>
                  <span className="text-muted-foreground">{t(s.interrupt)}</span>
                </div>
              ))}
            </div>
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelTitle>{t('Parameters')}</PanelTitle>
            <div className="space-y-4">
              <Param label={t('Duration (CSS / bezier / linear)')} value={duration} min={100} max={2000} step={10} unit=" ms" onChange={setDuration} />
              <div>
                <div className="mb-1.5 text-[13px] font-medium">{t('Custom cubic-bezier')}</div>
                <div className="grid grid-cols-4 gap-2">
                  {['x1', 'y1', 'x2', 'y2'].map((name, i) => (
                    <label key={name} className="space-y-1">
                      <span className="block text-[11px] text-muted-foreground uppercase">{name}</span>
                      <Input
                        type="number"
                        step={0.01}
                        className="h-7 px-2 font-mono text-xs tabular-nums"
                        aria-label={name}
                        value={bez[i]}
                        onChange={(e) => {
                          const n = Number(e.target.value)
                          if (!Number.isFinite(n)) return
                          const next = [...bez] as Bez
                          next[i] = i % 2 === 0 ? clamp(n, 0, 1) : clamp(n, -2, 3)
                          setBez(next)
                        }}
                      />
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-[13px] font-medium">{t('Spring')}</span>
                  <div className="flex gap-1">
                    {SPRING_PRESETS.map((p) => (
                      <Chip key={p.label} className="h-6 px-2 text-xs" active={k === p.k && c === p.c && m === p.m} onClick={() => { setK(p.k); setC(p.c); setM(p.m) }}>
                        {t(p.label)}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <Param label={t('Stiffness')} value={k} min={20} max={1000} onChange={setK} />
                  <Param label={t('Damping')} value={c} min={1} max={100} onChange={setC} />
                  <Param label={t('Mass')} value={m} min={0.2} max={5} step={0.1} digits={1} onChange={setM} />
                </div>
              </div>
              <Param
                label={t('Inertia time constant τ')}
                value={tau}
                min={60}
                max={800}
                unit=" ms"
                hint={t('The remaining distance shrinks by a factor of e every τ. Motion ends below 0.5 % of the distance.')}
                onChange={setTau}
              />
            </div>
          </Panel>
          <Panel>
            <PanelTitle>{t('Duration-based vs physics-based')}</PanelTitle>
            <div className="space-y-3 text-[13px] leading-relaxed">
              <p>
                {t.rich(
                  '<b>Duration-based.</b> You choose the start, the end and how long it takes. A curve (easing) turns elapsed time into progress. The result is predictable and easy to coordinate, but the curve knows nothing about what the element was doing before.',
                  { b: (children) => <span className="font-medium">{children}</span> },
                )}
              </p>
              <p>
                {t.rich(
                  '<b>Physics-based.</b> You choose forces (stiffness, damping, mass) and an initial velocity. Duration is an outcome, not an input. Because state includes velocity, interrupting and retargeting stays continuous, which is why springs suit gestures and interruptible UI.',
                  { b: (children) => <span className="font-medium">{children}</span> },
                )}
              </p>
              <p className="text-muted-foreground">
                {t(
                  'Inertial motion is the same idea without a target spring: speed decays exponentially, here tuned so the element stops at the shared end position.',
                )}
              </p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {systems
                .filter((s) => s.css)
                .map((s) => (
                  <CopyButton key={s.id} text={`transition: transform ${s.css};`} size="xs" variant="outline" label={t('Copy {name}', { name: t(s.label) })} />
                ))}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}
