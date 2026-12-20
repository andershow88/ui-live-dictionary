import { useRef, useState } from 'react'
import { LockKeyholeIcon, RotateCcwIcon } from 'lucide-react'
import { useDemoTimeline, useReducedMotionAlternative, useTween } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { TextScrambleConfig } from './index'
import { scrambleFrame, totalDuration } from './scramble'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

export const MESSAGES = [
  { id: 'deploy', label: 'Deployment', text: 'Deployment complete. 3 services are live.' },
  { id: 'export', label: 'Export', text: 'Your export is ready to download.' },
  { id: 'welcome', label: 'Welcome', text: 'Welcome back, Alex.' },
] as const

/** The message in the active language: the scramble, its duration and the accessible name all use it. */
const messageText = (index: number) => t(MESSAGES[index].text)

export default function TextScrambleDemo({ config, variant, size }: DemoProps<TextScrambleConfig>) {
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const tween = useTween()
  const [index, setIndex] = useState(0)
  const text = messageText(index)
  const total = totalDuration(text, config)
  const [time, setTime] = useState(Number.POSITIVE_INFINITY) // idle: fully decoded
  const cancelRef = useRef<(() => void) | null>(null)
  const indexRef = useRef(0)
  indexRef.current = index
  const configRef = useRef(config)
  configRef.current = config

  const instant = variant === 'baseline' || reduced

  const decode = (next: number) => {
    cancelRef.current?.()
    cancelRef.current = null
    setIndex(next)
    indexRef.current = next
    if (instant) {
      setTime(Number.POSITIVE_INFINITY)
      return
    }
    const duration = totalDuration(messageText(next), configRef.current)
    const run = tween({ from: 0, to: duration, duration, onUpdate: setTime })
    cancelRef.current = run.cancel
    void run.promise.then((done) => {
      if (done) setTime(Number.POSITIVE_INFINITY)
    })
  }

  // Scrubbable: the display is a pure function of time, so the whole effect can be seeked.
  useDemoTimeline(total, (progress) => {
    cancelRef.current?.()
    cancelRef.current = null
    setTime(progress >= 1 ? Number.POSITIVE_INFINITY : progress * totalDuration(messageText(indexRef.current), configRef.current))
  })

  const frame = scrambleFrame(text, time, config)
  const settled = frame.filter((c) => c.resolved && c.char.trim()).length
  const letters = frame.filter((c) => c.char.trim()).length
  const progress = Number.isFinite(time) ? Math.min(1, time / total) : 1

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden p-4">
      <div
        className={cn(
          'flex w-full flex-col rounded-2xl border border-border bg-card shadow-md',
          compact ? 'max-w-[270px] gap-2.5 p-3.5' : 'max-w-[600px] gap-5 p-6',
        )}
      >
        <div className="flex items-center gap-2">
          <span className="grid size-6 place-items-center rounded-md bg-muted text-muted-foreground">
            <LockKeyholeIcon className="size-3.5" />
          </span>
          <span className="text-[13px] font-semibold tracking-tight">{t('Secure Messages')}</span>
          <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">{t('Incoming')}</span>
        </div>

        <div className={cn('rounded-xl border border-border bg-background', compact ? 'p-3' : 'px-5 py-5')}>
          <p
            data-demo="message"
            role="img"
            aria-label={text}
            className={cn('font-mono font-medium tracking-tight break-words whitespace-pre-wrap', compact ? 'min-h-[2.7em] text-[15px] leading-[1.35]' : 'min-h-[2.8em] text-[26px] leading-[1.4]')}
          >
            {frame.map((c, i) => (
              <span key={i} aria-hidden className={cn('transition-colors duration-150', c.resolved ? 'text-foreground' : 'text-accent-blue-text')}>
                {c.char}
              </span>
            ))}
          </p>
          <div className="mt-3 flex items-center gap-3">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-accent-blue" style={{ width: `${progress * 100}%` }} />
            </div>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {t('{settled}/{letters} decoded', { settled, letters })}
            </span>
          </div>
        </div>

        {!compact ? (
          <div className="flex items-center gap-2">
            {MESSAGES.map((message, i) => (
              <button
                key={message.id}
                type="button"
                data-demo={`message-${i}`}
                aria-pressed={index === i}
                onClick={() => decode(i)}
                className={cn(
                  'h-8 rounded-full border px-3 text-[12.5px] font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-focus',
                  index === i ? 'border-chip-on-border bg-chip-on text-foreground' : 'border-border bg-secondary text-muted-foreground',
                )}
              >
                {t(message.label)}
              </button>
            ))}
            <Button variant="outline" className="ml-auto" data-demo="decode" onClick={() => decode(index)}>
              <RotateCcwIcon /> {t('Decode again')}
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

export const script: ScriptFactory<TextScrambleConfig> = (b, { config, size }) => {
  const settle = (i: number) => totalDuration(messageText(i), config) + 350
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      b.timeline({ duration: settle(0) }),
      b.wait(700),
      b.hidePointer(),
    ]
  }
  const orderNote = {
    'left-to-right': 'Characters settle one by one, from left to right',
    'right-to-left': 'Characters settle one by one, from right to left',
    'center-out': 'Characters settle one by one, from the centre outward',
    random: 'Characters settle one by one, in a random order',
  }[config.direction]
  return [
    b.mark('Trigger'),
    b.caption('A new message arrives'),
    b.pointer('mouse', { at: [0.86, 0.88] }),
    ...b.click('[data-demo="message-1"]', { moveDuration: 1000 }),
    b.mark('Decode'),
    b.caption('Every character cycles through random glyphs'),
    b.wait(Math.round(totalDuration(messageText(1), config) * 0.3)),
    b.notice(orderNote, { target: '[data-demo="message"]', placement: 'top', hold: 2000 }),
    b.wait(settle(1) - Math.round(totalDuration(messageText(1), config) * 0.3)),
    b.notice('Real text stays in the accessibility tree; the scrambled glyphs are decoration', { target: '[data-demo="message"]', placement: 'bottom', hold: 2200 }),
    b.wait(1000),
    b.mark('Replay'),
    b.caption('The same seed always produces the same sequence'),
    ...b.click('[data-demo="message-2"]', { moveDuration: 700 }),
    b.wait(settle(2) + 400),
    ...b.click('[data-demo="decode"]', { moveDuration: 800 }),
    b.wait(settle(2) + 900),
    b.hidePointer(),
    b.caption(null),
  ]
}
