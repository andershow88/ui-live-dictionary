import * as React from 'react'
import { CopyButton } from '@/components/ui/misc'
import { CodeBlock } from '@/components/ui/code-block'
import { Select } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { CSS_EASING_OPTIONS, parseCssEasing } from '@/engine/animation/easing'
import { msg, useT } from '@/i18n'
import { cn, clamp } from '@/lib/utils'
import { Panel, PanelTitle, ToolIntro, TransportBar, fmtDisplay, useTimeline } from './shared'

const DURATIONS = [
  { ms: 75, name: msg('Instant'), use: msg('Pressed states, toggles, checkbox ticks. Change reads as immediate.') },
  { ms: 100, name: msg('Immediate'), use: msg('Hover and focus feedback, small color or opacity changes.') },
  { ms: 150, name: msg('Snappy'), use: msg('Menus, tooltips and small controls appearing. Quick without feeling abrupt.') },
  { ms: 200, name: msg('Responsive'), use: msg('A common default for popovers, switches and small layout changes.') },
  { ms: 250, name: msg('Smooth'), use: msg('Dialogs, sheets and medium-sized elements entering.') },
  { ms: 300, name: msg('Deliberate'), use: msg('Larger surfaces, sidebars and panels that travel a longer distance.') },
  { ms: 400, name: msg('Relaxed'), use: msg('Full-width transitions and content that needs a moment to be tracked.') },
  { ms: 500, name: msg('Slow'), use: msg('Large-scale movement. Starts to add noticeable waiting time.') },
  { ms: 750, name: msg('Dramatic'), use: msg('Rare, expressive moments such as onboarding or hero reveals.') },
  { ms: 1000, name: msg('Cinematic'), use: msg('Showpiece sequences only. Too slow for repeated interaction.') },
] as const

const CYCLE = 1000

export function DurationTool() {
  const [easing, setEasing] = React.useState('cubic-bezier(0.22, 1, 0.36, 1)')
  const [kind, setKind] = React.useState<'slide' | 'pop'>('slide')
  const [selected, setSelected] = React.useState(200)
  const [loop, setLoop] = React.useState(true)
  const [speed, setSpeed] = React.useState(1)
  const timeline = useTimeline({ duration: CYCLE, loop, speed, hold: 800 })
  const t = useT()
  const ease = React.useMemo(() => parseCssEasing(easing), [easing])
  const picked = DURATIONS.find((d) => d.ms === selected)!
  const property = kind === 'slide' ? 'transform' : 'transform, opacity'
  const code = `.element {\n  transition: ${property} ${selected}ms ${easing};\n}`

  return (
    <div>
      <ToolIntro title={t('Duration comparison')}>
        {t(
          'All rows run the same motion with the same easing and start at the same instant. Only the duration differs. Slow the playback down to see how the shortest durations behave, and click a row for guidance and code.',
        )}
      </ToolIntro>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,340px)]">
        <Panel>
          <PanelTitle
            aside={
              <div className="flex items-center gap-2">
                <SegmentedControl
                  size="xs"
                  aria-label={t('Motion type')}
                  value={kind}
                  onValueChange={setKind}
                  options={[
                    { value: 'slide', label: t('Slide') },
                    { value: 'pop', label: t('Pop') },
                  ]}
                />
                <div className="w-40">
                  <Select size="sm" aria-label={t('Easing')} value={easing} onValueChange={setEasing} options={CSS_EASING_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) }))} />
                </div>
              </div>
            }
          >
            {t('Same motion, ten durations')}
          </PanelTitle>
          <div className="space-y-0.5" role="listbox" aria-label={t('Durations')}>
            {DURATIONS.map((d) => {
              const p = clamp(timeline.time / d.ms, 0, 1)
              const e = ease(p)
              const active = selected === d.ms
              return (
                <button
                  key={d.ms}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => setSelected(d.ms)}
                  className={cn(
                    'grid w-full grid-cols-[64px_84px_minmax(0,1fr)] items-center gap-3 rounded-lg px-2 py-1.5 text-left outline-none transition-colors duration-(--duration-hover) focus-visible:ring-2 focus-visible:ring-[var(--focus)]',
                    active ? 'bg-accent-blue/10 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--chart-1)_40%,transparent)]' : 'hover:bg-muted/60',
                  )}
                >
                  <span className="font-mono text-[13px] font-medium tabular-nums">{`${d.ms} ms`}</span>
                  <span className="text-xs text-muted-foreground">{t(d.name)}</span>
                  <span className="block">
                    <span className="relative block h-7">
                      {kind === 'slide' ? (
                        <span
                          className="absolute top-1/2 left-0 size-5 -translate-y-1/2 rounded-md bg-accent-blue"
                          style={{ left: `calc(${e} * (100% - 20px))` }}
                        />
                      ) : (
                        <span
                          className="absolute top-1/2 left-1/2 h-5 w-24 -translate-x-1/2 -translate-y-1/2 rounded-md bg-accent-blue"
                          style={{ opacity: clamp(e, 0, 1), transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * e})` }}
                        />
                      )}
                    </span>
                    <span className="relative mt-0.5 block h-0.5 rounded-full bg-border">
                      <span className="absolute inset-y-0 left-0 rounded-full bg-foreground/35" style={{ width: `${(d.ms / CYCLE) * 100}%` }}>
                        <span className="absolute inset-y-0 left-0 rounded-full bg-accent-blue" style={{ width: `${p * 100}%` }} />
                      </span>
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
          <TransportBar className="mt-3 border-t pt-3" timeline={timeline} loop={loop} onLoopChange={setLoop} speed={speed} onSpeedChange={setSpeed} />
        </Panel>

        <div className="flex min-w-0 flex-col gap-4">
          <Panel>
            <PanelTitle>
              {`${picked.ms} ms`} · {t(picked.name)}
            </PanelTitle>
            <p className="text-[13px] leading-relaxed">{t(picked.use)}</p>
            <p className="mt-2 font-mono text-xs text-muted-foreground tabular-nums">
              {t('≈ {frames60} frames at 60 Hz · {frames120} frames at 120 Hz', {
                frames60: fmtDisplay(picked.ms / (1000 / 60), 1),
                frames120: fmtDisplay(picked.ms / (1000 / 120), 1),
              })}
            </p>
            <CodeBlock className="mt-3" language="css" code={code} maxHeight={160} />
            <div className="mt-2">
              <CopyButton text={`${selected}ms ${easing}`} variant="secondary" size="sm" label={t('Copy duration + easing')} />
            </div>
          </Panel>
          <Panel>
            <PanelTitle>{t('How duration changes the feel')}</PanelTitle>
            <dl className="space-y-3 text-[13px] leading-relaxed">
              <div>
                <dt className="font-medium">{t('Perceived responsiveness')}</dt>
                <dd className="text-muted-foreground">
                  {t('Short durations make an action feel direct. Long ones add waiting time between the input and a usable result, especially for actions that repeat.')}
                </dd>
              </div>
              <div>
                <dt className="font-medium">{t('Visual clarity')}</dt>
                <dd className="text-muted-foreground">
                  {t(
                    'The eye needs time to follow what moved and where it went. Too short and a move reads as a jump; too long and the interface feels slow. Larger distances and larger elements generally need more time.',
                  )}
                </dd>
              </div>
              <div>
                <dt className="font-medium">{t('Interface character')}</dt>
                <dd className="text-muted-foreground">
                  {t('Crisp, short motion feels precise and efficient. Medium durations feel smooth and approachable. Long durations feel expressive and suit rare, large moments.')}
                </dd>
              </div>
            </dl>
            <p className="mt-3 border-t pt-3 text-xs leading-relaxed text-muted-foreground">
              {t(
                'These ranges are common practice, not rules. Entering elements can usually take slightly longer than leaving ones, and the right value depends on distance, size and how often the action happens.',
              )}
            </p>
          </Panel>
        </div>
      </div>
    </div>
  )
}
