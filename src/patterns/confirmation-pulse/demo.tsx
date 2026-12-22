import { useRef, useState } from 'react'
import { BookmarkIcon, CheckIcon, FileTextIcon, LinkIcon, SaveIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ConfirmationPulseConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const TONES = {
  success: 'var(--success)',
  accent: 'var(--accent-blue)',
  neutral: 'var(--foreground)',
} as const

type PulseButtonProps = {
  icon: LucideIcon
  label: string
  demo: string
  config: ConfirmationPulseConfig
  enhanced: boolean
  compact: boolean
}

function PulseButton({ icon: Icon, label, demo, config, enhanced, compact }: PulseButtonProps) {
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const bodyRef = useRef<HTMLSpanElement>(null)
  const ringRefs = useRef<Array<HTMLSpanElement | null>>([])
  const clearRef = useRef<(() => void) | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [pressed, setPressed] = useState(false)
  const tone = TONES[config.tone]

  const confirm = () => {
    if (!enhanced) return // baseline: the action happens silently
    clearRef.current?.()
    setConfirmed(true)
    clearRef.current = timers.after(Math.max(1300, config.duration * 1.5), () => setConfirmed(false))
    if (reduced) return // reduced motion: the icon change is the whole confirmation
    for (let i = 0; i < config.rings; i++) {
      ringRefs.current[i]?.animate(
        [
          { boxShadow: `0 0 0 0 color-mix(in oklch, ${tone} 60%, transparent)`, opacity: 1 },
          { boxShadow: `0 0 0 ${config.spread}px color-mix(in oklch, ${tone} 0%, transparent)`, opacity: 0 },
        ],
        { duration: config.duration, delay: i * 120, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', fill: 'backwards' },
      )
    }
    bodyRef.current?.animate(
      [{ transform: 'scale(1)' }, { transform: `scale(${1 + config.bump})`, offset: 0.28 }, { transform: 'scale(1)' }],
      { duration: Math.max(260, config.duration * 0.6), easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }

  const box = compact ? 'size-11' : 'size-14'
  const icon = compact ? 'size-[18px]' : 'size-[22px]'
  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        aria-label={label}
        data-demo={demo}
        data-confirmed={confirmed}
        className={cn('relative rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--canvas)]', box)}
        onClick={confirm}
        onPointerDown={() => setPressed(true)}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
      >
        {[0, 1, 2].map((i) => (
          <span key={i} ref={(el) => void (ringRefs.current[i] = el)} aria-hidden className="pointer-events-none absolute inset-0 rounded-2xl opacity-0" />
        ))}
        <span
          ref={bodyRef}
          className={cn(
            'relative flex size-full items-center justify-center rounded-2xl bg-card shadow-sm ring-1 ring-border transition-[color,box-shadow,transform] duration-150',
            pressed && 'scale-[0.95]',
          )}
          style={{ color: confirmed && enhanced ? tone : undefined }}
        >
          <Icon className={cn(icon, 'absolute transition-[opacity,scale] duration-150', confirmed && enhanced ? 'scale-50 opacity-0' : 'opacity-100')} />
          <CheckIcon className={cn(icon, 'absolute transition-[opacity,scale] duration-150', confirmed && enhanced ? 'opacity-100' : 'scale-50 opacity-0')} strokeWidth={2.5} />
        </span>
      </button>
      <span className={cn('text-muted-foreground', compact ? 'text-[11px]' : 'text-xs')}>{label}</span>
      {/* The confirmation is not only motion: the result is also said in a polite live region. */}
      <span role="status" className="sr-only">{confirmed && enhanced ? t('{action}: done', { action: label }) : ''}</span>
    </div>
  )
}

export default function ConfirmationPulseDemo({ config, variant, size }: DemoProps<ConfirmationPulseConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const shared = { config, enhanced, compact }
  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden px-4">
      <div className={cn('w-full rounded-2xl bg-elevated shadow-md ring-1 ring-border', compact ? 'max-w-[250px]' : 'max-w-[360px]')}>
        {!compact ? (
          <div className="flex items-center gap-3 border-b border-separator px-5 py-4">
            <span className="flex size-10 items-center justify-center rounded-lg bg-accent-blue/12 text-accent-blue-text">
              <FileTextIcon className="size-5" />
            </span>
            <div>
              <div className="text-[15px] font-semibold">{'Monthly Report.pdf'}</div>
              <div className="text-[12.5px] text-muted-foreground">{t('Edited just now · 2.4 MB')}</div>
            </div>
          </div>
        ) : null}
        <div className={cn('flex justify-around', compact ? 'px-3 py-4' : 'px-5 py-6')}>
          <PulseButton icon={SaveIcon} label={t('Save')} demo="pulse-save" {...shared} />
          <PulseButton icon={LinkIcon} label={t('Copy link')} demo="pulse-copy" {...shared} />
          <PulseButton icon={BookmarkIcon} label={t('Bookmark')} demo="pulse-bookmark" {...shared} />
        </div>
      </div>
    </div>
  )
}

export const script: ScriptFactory<ConfirmationPulseConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const SAVE = '[data-demo="pulse-save"]'
  const COPY = '[data-demo="pulse-copy"]'
  const MARK = '[data-demo="pulse-bookmark"]'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.1, 0.85] }),
      ...b.click(SAVE, { moveDuration: 600 }),
      b.wait(900),
      ...b.click(COPY, { moveDuration: 400 }),
      b.wait(900),
      ...b.click(MARK, { moveDuration: 400 }),
      b.wait(700),
    ]
  }
  return [
    b.mark('Save'),
    b.caption('Saving the document'),
    b.pointer('mouse', { at: [0.2, 0.86] }),
    ...b.click(SAVE, { moveDuration: 900 }),
    b.notice(plain ? 'Nothing happens on the screen' : 'A ring expands from the button edge and fades out', { target: SAVE, placement: 'left', hold: 1500 }),
    b.wait(1300),
    b.notice(plain ? 'Was it saved? The icon looks as it did before' : 'The icon changes to a check — confirmation without any text', { target: SAVE, placement: 'left', hold: 1500 }),
    b.wait(1500),
    b.mark('Copy'),
    b.caption('Copying the link'),
    ...b.click(COPY, { moveDuration: 700 }),
    b.wait(1900),
    b.mark('Bookmark'),
    b.caption('Bookmarking the file'),
    ...b.click(MARK, { moveDuration: 700 }),
    ...(!plain && config.bump > 0 ? [b.notice('A slight scale bump adds weight to the acknowledgement', { target: MARK, placement: 'right', hold: 1500 })] : []),
    b.wait(2000),
    b.caption(null),
    b.hidePointer(),
  ]
}
