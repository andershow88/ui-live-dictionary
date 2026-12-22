import * as React from 'react'
import { ArrowDownIcon, ArrowUpIcon, XIcon } from 'lucide-react'
import { CopyButton } from '@/components/ui/misc'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { Slider, Switch } from '@/components/ui/controls'
import { cubicBezier } from '@/engine/animation/easing'
import { msg, useT } from '@/i18n'
import { cn, clamp } from '@/lib/utils'
import { Chip, Panel, PanelTitle, Param, ToolIntro, TransportBar, fmt, useTimeline } from './shared'

type FnName =
  | 'translateX' | 'translateY' | 'translateZ'
  | 'scale' | 'scaleX' | 'scaleY'
  | 'rotate' | 'rotateX' | 'rotateY' | 'rotateZ'
  | 'skewX' | 'skewY' | 'perspective'

interface FnSpec {
  unit: 'px' | 'deg' | ''
  min: number
  max: number
  step: number
  identity: number
  initial: number
  hint: string
}

const FN: Record<FnName, FnSpec> = {
  translateX: { unit: 'px', min: -200, max: 200, step: 1, identity: 0, initial: 80, hint: 'Moves along the x axis of the current coordinate system.' },
  translateY: { unit: 'px', min: -200, max: 200, step: 1, identity: 0, initial: 40, hint: 'Moves along the y axis; positive is down.' },
  translateZ: { unit: 'px', min: -400, max: 400, step: 1, identity: 0, initial: 100, hint: 'Moves toward or away from the viewer. Needs perspective to be visible.' },
  scale: { unit: '', min: 0.1, max: 2.5, step: 0.01, identity: 1, initial: 1.4, hint: 'Uniform scale on x and y.' },
  scaleX: { unit: '', min: 0.1, max: 2.5, step: 0.01, identity: 1, initial: 1.5, hint: 'Scales along x only.' },
  scaleY: { unit: '', min: 0.1, max: 2.5, step: 0.01, identity: 1, initial: 1.5, hint: 'Scales along y only.' },
  rotate: { unit: 'deg', min: -360, max: 360, step: 1, identity: 0, initial: 45, hint: 'Rotates around the origin in the plane; same as rotateZ.' },
  rotateX: { unit: 'deg', min: -360, max: 360, step: 1, identity: 0, initial: 45, hint: 'Tilts around the horizontal axis.' },
  rotateY: { unit: 'deg', min: -360, max: 360, step: 1, identity: 0, initial: 45, hint: 'Turns around the vertical axis.' },
  rotateZ: { unit: 'deg', min: -360, max: 360, step: 1, identity: 0, initial: 45, hint: 'Rotates in the plane of the screen.' },
  skewX: { unit: 'deg', min: -80, max: 80, step: 1, identity: 0, initial: 20, hint: 'Shears along x.' },
  skewY: { unit: 'deg', min: -80, max: 80, step: 1, identity: 0, initial: 20, hint: 'Shears along y.' },
  perspective: { unit: 'px', min: 100, max: 1600, step: 10, identity: 800, initial: 600, hint: 'perspective() as a transform function: applies only to the functions after it.' },
}
const FN_NAMES = Object.keys(FN) as FnName[]

interface Layer {
  id: number
  fn: FnName
  value: number
}

let nextId = 1
const mk = (fn: FnName, value = FN[fn].initial): Layer => ({ id: nextId++, fn, value })

interface Preset {
  label: string
  layers: () => Layer[]
  perspective?: number
  origin?: [number, number]
}

const PRESETS: Preset[] = [
  { label: msg('Translate, then rotate'), layers: () => [mk('translateX', 90), mk('rotate', 45)] },
  { label: msg('Rotate, then translate'), layers: () => [mk('rotate', 45), mk('translateX', 90)] },
  { label: msg('Scale, then translate'), layers: () => [mk('scale', 1.5), mk('translateX', 60)] },
  { label: msg('3D tilt'), layers: () => [mk('rotateX', 40), mk('rotateY', -35)], perspective: 800 },
  { label: msg('Card flip'), layers: () => [mk('rotateY', 180)], perspective: 800 },
  { label: msg('Rotate around a corner'), layers: () => [mk('rotate', 30)], origin: [0, 0] },
]

function layerCss(layers: Layer[], p = 1): string {
  if (layers.length === 0) return 'none'
  return layers
    .map((l) => {
      const spec = FN[l.fn]
      const v = l.fn === 'perspective' ? l.value : spec.identity + (l.value - spec.identity) * p
      return `${l.fn}(${fmt(v, 2)}${spec.unit})`
    })
    .join(' ')
}

/** The computed matrix, or null when the browser cannot compute it. */
function matrixOf(css: string): string | null {
  try {
    const m = new DOMMatrix(css === 'none' ? undefined : css)
    const f = (n: number) => fmt(n, 3)
    return m.is2D
      ? `matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(f).join(', ')})`
      : `matrix3d(${Array.from(m.toFloat64Array()).map(f).join(', ')})`
  } catch {
    return null
  }
}

/**
 * Whether two transform lists put an element in the same place. Two different lists can: moves along both axes, or a
 * turn and an even scale, may be written in either order. Without a browser that computes matrices only the text counts.
 */
export function sameTransform(a: string, b: string): boolean {
  if (a === b) return true
  try {
    const [first, second] = [a, b].map((css) => new DOMMatrix(css === 'none' ? undefined : css).toFloat64Array())
    return first.every((value, index) => Math.abs(value - second[index]) <= 1e-6 * Math.max(1, Math.abs(value)))
  } catch {
    return false
  }
}

const ORIGIN_CELLS: Array<[number, number]> = [[0, 0], [50, 0], [100, 0], [0, 50], [50, 50], [100, 50], [0, 100], [50, 100], [100, 100]]
const EASE = cubicBezier(0.65, 0, 0.35, 1)

export function TransformTool() {
  const [layers, setLayers] = React.useState<Layer[]>(() => [mk('translateX', 90), mk('rotate', 45)])
  const [origin, setOrigin] = React.useState<[number, number]>([50, 50])
  const [perspective, setPerspective] = React.useState(0)
  const [compare, setCompare] = React.useState(true)
  const [loop, setLoop] = React.useState(false)
  const [speed, setSpeed] = React.useState(1)
  const timeline = useTimeline({ duration: 1600, loop, speed, autoplay: false, initialTime: 1600 })
  const t = useT()
  const p = EASE(clamp(timeline.time / 1600, 0, 1))

  const reversed = React.useMemo(() => [...layers].reverse(), [layers])
  const cssA = layerCss(layers)
  const cssB = layerCss(reversed)
  const same = layers.length < 2 || sameTransform(cssA, cssB)

  const update = (id: number, patch: Partial<Layer>) => setLayers((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)))
  const move = (index: number, dir: -1 | 1) =>
    setLayers((ls) => {
      const j = index + dir
      if (j < 0 || j >= ls.length) return ls
      const next = [...ls]
      ;[next[index], next[j]] = [next[j], next[index]]
      return next
    })

  const code = [
    perspective > 0 ? `.stage {\n  perspective: ${perspective}px;\n}\n\n` : '',
    `.box {\n  transform: ${cssA};\n  transform-origin: ${origin[0]}% ${origin[1]}%;\n}`,
  ].join('')

  return (
    <div>
      <ToolIntro title={t('Transform playground')}>
        {t(
          'Build a transform list and reorder it. Functions are applied in sequence: each one moves the coordinate system that the functions after it work in, so the same functions in a different order give a different result. The comparison stage shows your order next to its reverse.',
        )}
      </ToolIntro>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,370px)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelTitle aside={<Button variant="ghost" size="xs" onClick={() => setLayers([])}>{t('Clear')}</Button>}>{t('Transform list')}</PanelTitle>
            <ol className="space-y-2" aria-label={t('Transform functions in order')}>
              {layers.map((l, i) => {
                const spec = FN[l.fn]
                return (
                  <li key={l.id} className="rounded-lg border bg-background/40 p-2">
                    <div className="flex items-center gap-1.5">
                      <span className="grid size-5 place-items-center rounded-md bg-muted font-mono text-[11px] text-muted-foreground tabular-nums">{i + 1}</span>
                      <span className="font-mono text-[13px] font-medium">{l.fn}</span>
                      <span className="ml-auto font-mono text-xs text-muted-foreground tabular-nums">
                        {fmt(l.value, 2)}
                        {spec.unit}
                      </span>
                      <Button variant="ghost" size="icon-xs" aria-label={t('Move {name} up', { name: l.fn })} disabled={i === 0} onClick={() => move(i, -1)}>
                        <ArrowUpIcon />
                      </Button>
                      <Button variant="ghost" size="icon-xs" aria-label={t('Move {name} down', { name: l.fn })} disabled={i === layers.length - 1} onClick={() => move(i, 1)}>
                        <ArrowDownIcon />
                      </Button>
                      <Button variant="ghost" size="icon-xs" aria-label={t('Remove {name}', { name: l.fn })} onClick={() => setLayers((ls) => ls.filter((x) => x.id !== l.id))}>
                        <XIcon />
                      </Button>
                    </div>
                    <Slider className="mt-1.5" aria-label={l.fn} min={spec.min} max={spec.max} step={spec.step} value={[l.value]} onValueChange={([v]) => update(l.id, { value: v })} />
                  </li>
                )
              })}
              {layers.length === 0 ? <li className="rounded-lg border border-dashed py-5 text-center text-xs text-muted-foreground">{t('No functions. Add one below.')}</li> : null}
            </ol>
            <div className="mt-3 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Add function')}</div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {FN_NAMES.map((n) => (
                <Chip key={n} className="font-mono text-xs" onClick={() => setLayers((ls) => [...ls, mk(n)])}>
                  + {n}
                </Chip>
              ))}
            </div>
          </Panel>

          <Panel>
            <PanelTitle>{t('Perspective and origin')}</PanelTitle>
            <Param
              label={t('perspective (on parent)')}
              value={perspective}
              min={0}
              max={1600}
              step={10}
              unit=" px"
              hint={perspective === 0 ? t('None. 3D rotations and translateZ look flat.') : t('Smaller values exaggerate depth. Applies to children of the stage.')}
              onChange={setPerspective}
            />
            <div className="mt-4 flex items-start gap-4">
              <div>
                <div className="mb-1.5 text-[13px] font-medium">{'transform-origin'}</div>
                <div role="radiogroup" aria-label={t('Transform origin')} className="grid w-[84px] grid-cols-3 gap-1 rounded-lg border p-1.5">
                  {ORIGIN_CELLS.map(([x, y]) => {
                    const on = origin[0] === x && origin[1] === y
                    return (
                      <button
                        key={`${x}-${y}`}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        aria-label={t('Origin {x}% {y}%', { x, y })}
                        onClick={() => setOrigin([x, y])}
                        className={cn('size-5 rounded-[5px] transition-colors duration-(--duration-hover) outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus)]', on ? 'bg-accent-blue' : 'bg-muted hover:bg-border')}
                      />
                    )
                  })}
                </div>
              </div>
              <div className="min-w-0 flex-1 space-y-3">
                <Param label={t('Origin X')} value={origin[0]} min={-50} max={150} unit="%" onChange={(v) => setOrigin([v, origin[1]])} />
                <Param label={t('Origin Y')} value={origin[1]} min={-50} max={150} unit="%" onChange={(v) => setOrigin([origin[0], v])} />
              </div>
            </div>
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelTitle
              aside={
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Switch size="sm" checked={compare} onCheckedChange={setCompare} aria-label={t('Compare with reversed order')} />
                  {t('Compare reversed order')}
                </label>
              }
            >
              {t('Preview')}
            </PanelTitle>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {PRESETS.map((pr) => (
                <Chip
                  key={pr.label}
                  onClick={() => {
                    setLayers(pr.layers())
                    if (pr.perspective !== undefined) setPerspective(pr.perspective)
                    setOrigin(pr.origin ?? [50, 50])
                  }}
                >
                  {t(pr.label)}
                </Chip>
              ))}
            </div>
            <div className={cn('grid gap-3', compare && 'sm:grid-cols-2')}>
              <TransformStage title={t('As listed')} css={cssA} layers={layers} p={p} origin={origin} perspective={perspective} />
              {compare ? <TransformStage title={t('Reversed order')} css={cssB} layers={reversed} p={p} origin={origin} perspective={perspective} tone="b" /> : null}
            </div>
            {compare ? (
              <p className={cn('mt-3 rounded-lg px-3 py-2 text-xs leading-relaxed', same ? 'bg-muted/60 text-muted-foreground' : 'bg-[color-mix(in_oklch,var(--warning)_14%,transparent)] text-foreground')}>
                {layers.length < 2
                  ? t('Add at least two functions to see order matter.')
                  : same
                    ? t('These functions commute for the current values: both orders produce the same result. Try combining rotate with translateX.')
                    : t('The two stages use identical functions and values. Only the order differs, and the result is different.')}
              </p>
            ) : null}
            <TransportBar className="mt-3 border-t pt-3" timeline={timeline} loop={loop} onLoopChange={setLoop} speed={speed} onSpeedChange={setSpeed} />
            <p className="mt-1.5 text-xs text-muted-foreground">{t('Scrub or play to interpolate every function from its identity value (0, or 1 for scale) to the value set.')}</p>
          </Panel>

          <Panel>
            <PanelTitle aside={<CopyButton text={code} size="xs" variant="outline" label={t('Copy CSS')} />}>{t('Generated CSS')}</PanelTitle>
            <CodeBlock language="css" code={code} maxHeight={200} />
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <MatrixCell label={t('As listed')} value={matrixOf(cssA) ?? t('unavailable')} />
              {compare ? <MatrixCell label={t('Reversed')} value={matrixOf(cssB) ?? t('unavailable')} /> : null}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {t(
                'The browser multiplies the list into one matrix. Matrix multiplication is not commutative, which is why order matters. Values shown include the effect of perspective() functions in the list but not the parent perspective property.',
              )}
            </p>
          </Panel>
        </div>
      </div>
    </div>
  )
}

function MatrixCell({ label, value }: { label: string; value: string }) {
  const t = useT()
  return (
    <div className="min-w-0 rounded-lg bg-muted/60 px-2.5 py-1.5">
      <div className="text-[11px] text-muted-foreground">{t('Computed matrix · {label}', { label })}</div>
      <div className="mt-0.5 font-mono text-[11.5px] leading-snug break-words tabular-nums">{value}</div>
    </div>
  )
}

function TransformStage({
  title, css, layers, p, origin, perspective, tone = 'a',
}: {
  title: string
  css: string
  layers: Layer[]
  p: number
  origin: [number, number]
  perspective: number
  tone?: 'a' | 'b'
}) {
  const live = layerCss(layers, p)
  const color = tone === 'a' ? 'var(--chart-1)' : 'var(--chart-3)'
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium">
        <span className="size-2 rounded-full" style={{ background: color }} />
        {title}
      </div>
      <div className="canvas-surface canvas-bg-grid relative h-[300px] overflow-hidden rounded-lg" style={{ perspective: perspective > 0 ? `${perspective}px` : undefined }}>
        <div className="absolute top-1/2 left-1/2 size-[96px] -translate-x-1/2 -translate-y-1/2">
          <div className="absolute inset-0 rounded-xl border border-dashed border-foreground/30" />
          <div
            className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground/50"
            style={{ left: `${origin[0]}%`, top: `${origin[1]}%` }}
            aria-hidden
          />
          <div
            className="absolute inset-0 flex items-center justify-center rounded-xl text-[44px] leading-none font-bold text-white shadow-[0_4px_16px_rgb(0_0_0/0.25)]"
            style={{
              background: `linear-gradient(135deg, ${color}, color-mix(in oklch, ${color} 60%, black))`,
              transform: live,
              transformOrigin: `${origin[0]}% ${origin[1]}%`,
              transformStyle: 'preserve-3d',
              opacity: 0.92,
            }}
          >
            F
          </div>
        </div>
      </div>
      <code className="mt-1.5 block min-h-8 font-mono text-[11.5px] leading-snug break-words text-muted-foreground">{css}</code>
    </div>
  )
}
