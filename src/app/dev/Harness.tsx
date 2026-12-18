import { useState } from 'react'
import { PATTERNS, getPattern } from '@/registry/patterns'
import { DemoStage, useController, useControllerSnapshot } from '@/components/preview/DemoStage'
import type { AnyPattern, DemoVariant } from '@/registry/types'
import type { CanvasBackground } from '@/stores/settings'

/**
 * Development harness: /__harness/<slug>. Renders a pattern's demo at stage and card size with
 * raw playback controls, so a demonstration can be verified in isolation (also by automation).
 */
export function Harness({ slug }: { slug: string }) {
  const pattern = getPattern(slug)
  if (!pattern) {
    return (
      <div className="p-6 text-sm">
        <h1 className="mb-3 text-lg font-semibold">Harness</h1>
        <ul className="grid grid-cols-3 gap-1">
          {PATTERNS.map((p) => (
            <li key={p.slug}>
              <a className="text-accent-blue-text underline" href={`/__harness/${p.slug}`}>
                {p.number}. {p.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    )
  }
  return <HarnessPattern key={pattern.slug} pattern={pattern} />
}

function HarnessPattern({ pattern }: { pattern: AnyPattern }) {
  const controller = useController({ mode: 'automatic', supportsSeek: pattern.supports.seek })
  const card = useController({ mode: 'thumbnail' })
  const snapshot = useControllerSnapshot(controller)
  const cardSnapshot = useControllerSnapshot(card)
  const [variant, setVariant] = useState<DemoVariant>('enhanced')
  const [background, setBackground] = useState<CanvasBackground>('dots')
  const [reduced, setReduced] = useState(false)
  const button = 'h-7 rounded-md border px-2 text-xs hover:bg-muted'
  return (
    <div className="h-svh overflow-auto bg-background p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
        <a href="/__harness" className="text-muted-foreground underline">All</a>
        <strong className="text-sm">
          {pattern.number}. {pattern.name}
        </strong>
        <span data-testid="status" className="rounded bg-muted px-1.5 py-0.5">
          {snapshot.mode} · {snapshot.status} · {Math.round(snapshot.progress * 100)}% · step {snapshot.step + 1}/{snapshot.stepCount} · {snapshot.ready ? 'ready' : 'loading'}
          {snapshot.error ? ` · ERROR: ${snapshot.error}` : ''}
        </span>
        <button className={button} data-testid="play" onClick={() => controller.play()}>Play</button>
        <button className={button} onClick={() => controller.togglePlay()}>Pause/Resume</button>
        <button className={button} onClick={() => controller.reset()}>Reset</button>
        <button className={button} data-testid="manual" onClick={() => controller.setMode('manual')}>Manual</button>
        <button className={button} onClick={() => controller.setMode('step')}>Step mode</button>
        <button className={button} onClick={() => controller.previousStep()}>◀ Step</button>
        <button className={button} onClick={() => controller.nextStep()}>Step ▶</button>
        <button className={button} onClick={() => controller.setSpeed(controller.clock.speed === 1 ? 0.25 : 1)}>Speed {snapshot.speed}×</button>
        <button className={button} onClick={() => setVariant(variant === 'enhanced' ? 'baseline' : 'enhanced')}>Variant: {variant}</button>
        <button className={button} onClick={() => setBackground(background === 'dark' ? 'light' : background === 'light' ? 'dots' : 'dark')}>Canvas: {background}</button>
        <button className={button} onClick={() => setReduced(!reduced)}>Reduced motion alt: {String(reduced)}</button>
        {snapshot.seekable ? (
          <input type="range" min={0} max={1} step={0.01} value={snapshot.progress} onChange={(e) => controller.seek(Number(e.target.value))} />
        ) : null}
      </div>
      <div className="flex flex-wrap items-start gap-5">
        <DemoStage
          pattern={pattern}
          controller={controller}
          config={pattern.defaults}
          variant={variant}
          size="stage"
          background={background}
          reducedMotion={reduced}
          onTakeOver={() => controller.setMode('manual')}
          className="h-[520px] w-[880px] rounded-xl border"
          label="Stage"
        />
        <div className="flex flex-col gap-2">
          <div
            onPointerEnter={() => card.play()}
            onPointerLeave={() => card.reset()}
            className="w-[320px]"
            data-testid="card"
          >
            <DemoStage pattern={pattern} controller={card} config={pattern.defaults} size="card" background={background} className="h-[190px] w-[320px] rounded-xl border" />
          </div>
          <span className="text-xs text-muted-foreground">Card (hover to play) · {cardSnapshot.status}</span>
        </div>
      </div>
    </div>
  )
}
