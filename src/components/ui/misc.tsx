import * as React from 'react'
import { CheckIcon, CopyIcon } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { copyText } from '@/lib/clipboard'
import { Button, type ButtonProps } from './button'
import { Tip } from './tooltip'
import { useT } from '@/i18n'

/* ——— Badge (MyUsage badge, neutral) ——— */

export function Badge({ className, variant = 'secondary', ...props }: React.ComponentProps<'span'> & { variant?: 'secondary' | 'outline' | 'accent' | 'success' | 'warning' }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 w-fit shrink-0 items-center gap-1 rounded-full border border-transparent px-2 text-[11px] font-medium whitespace-nowrap [&>svg]:size-3',
        variant === 'secondary' && 'bg-secondary text-secondary-foreground',
        variant === 'outline' && 'border-border text-muted-foreground',
        variant === 'accent' && 'border-chip-on-border bg-chip-on text-foreground',
        variant === 'success' && 'bg-[color-mix(in_oklch,var(--success)_14%,transparent)] text-success',
        variant === 'warning' && 'bg-[color-mix(in_oklch,var(--warning)_18%,transparent)] text-[color-mix(in_oklch,var(--warning),var(--foreground)_35%)]',
        className,
      )}
      {...props}
    />
  )
}

/* ——— Copy feedback: icon crossfades into a checkmark, then returns (spec §37) ——— */

export function useCopy(timeout = 1600) {
  const t = useT()
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  const copy = React.useCallback(
    async (text: string | (() => string | Promise<string>)) => {
      try {
        const value = typeof text === 'function' ? await text() : text
        const ok = await copyText(value)
        if (!ok) throw new Error('Clipboard unavailable')
        setCopied(true)
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setCopied(false), timeout)
        return true
      } catch {
        toast.error(t('Could not copy to the clipboard'))
        return false
      }
    },
    [timeout, t],
  )
  return { copied, copy }
}

export function CopyIcon2({ copied, className }: { copied: boolean; className?: string }) {
  return (
    <span className={cn('relative inline-flex size-4 items-center justify-center', className)} aria-hidden>
      <CopyIcon className={cn('absolute size-4 transition-[opacity,filter,transform] duration-200 ease-out', copied ? 'scale-50 opacity-0 blur-[2px]' : 'scale-100 opacity-100 blur-0')} />
      <CheckIcon className={cn('absolute size-4 text-success transition-[opacity,filter,transform] duration-200 ease-out', copied ? 'scale-100 opacity-100 blur-0' : 'scale-50 opacity-0 blur-[2px]')} />
    </span>
  )
}

export function CopyButton({
  text,
  label: labelProp,
  copiedLabel: copiedLabelProp,
  showLabel = true,
  tooltip,
  shortcut,
  className,
  variant = 'outline',
  size = 'sm',
  onCopied,
  ...props
}: Omit<ButtonProps, 'onClick'> & {
  text: string | (() => string | Promise<string>)
  /** Default: "Copy". */
  label?: string
  /** Default: "Copied". */
  copiedLabel?: string
  showLabel?: boolean
  tooltip?: string
  shortcut?: string
  onCopied?: () => void
}) {
  const t = useT()
  const label = labelProp ?? t('Copy')
  const copiedLabel = copiedLabelProp ?? t('Copied')
  const { copied, copy } = useCopy()
  const button = (
    <Button
      variant={variant}
      size={size}
      className={cn(className)}
      onClick={async () => {
        if (await copy(text)) onCopied?.()
      }}
      aria-label={showLabel ? undefined : copied ? copiedLabel : label}
      {...props}
    >
      <CopyIcon2 copied={copied} className={size === 'xs' || size === 'icon-xs' ? 'size-3.5 [&>svg]:size-3.5' : undefined} />
      {showLabel ? <span className="relative">{copied ? copiedLabel : label}</span> : null}
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? copiedLabel : ''}
      </span>
    </Button>
  )
  if (tooltip) return <Tip label={copied ? copiedLabel : tooltip} shortcut={shortcut}>{button}</Tip>
  return button
}

/* ——— Empty states (spec §38) ——— */

export function EmptyState({
  icon,
  title,
  description,
  children,
  className,
}: {
  icon?: React.ReactNode
  title: string
  description?: React.ReactNode
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('mx-auto flex max-w-md flex-col items-center px-6 py-16 text-center', className)}>
      {icon ? (
        <div className="mb-4 flex size-11 items-center justify-center rounded-xl border bg-card text-muted-foreground shadow-xs [&_svg]:size-5">{icon}</div>
      ) : null}
      <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
      {description ? <div className="mt-1.5 text-sm text-pretty text-muted-foreground">{description}</div> : null}
      {children ? <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{children}</div> : null}
    </div>
  )
}

/* ——— Section heading (uppercase like `.nav-heading` in News-Site) ——— */

export function SectionLabel({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase', className)} {...props} />
}

export function Kbd({ children, className }: { children: React.ReactNode; className?: string }) {
  return <kbd className={cn('kbd', className)}>{children}</kbd>
}

export function Separator({ className, vertical }: { className?: string; vertical?: boolean }) {
  return <div role="separator" aria-orientation={vertical ? 'vertical' : 'horizontal'} className={cn(vertical ? 'h-4 w-px bg-border' : 'h-px w-full bg-border', className)} />
}
