import * as React from 'react'
import { cn } from '@/lib/utils'

/**
 * Segmented control with a sliding selection indicator (the shell's own, restrained version of
 * pattern #28). Matches the `.segmented` / `.btn-group` style of News-Site and Agent Dashboard:
 * 1px border, 2px inner padding, secondary background for the selected segment.
 * Implements the WAI-ARIA radio group keyboard model (arrow keys move and select).
 */
export function SegmentedControl<T extends string>({
  value,
  onValueChange,
  options,
  className,
  size = 'default',
  'aria-label': ariaLabel,
  fullWidth = false,
}: {
  value: T
  onValueChange: (value: T) => void
  options: ReadonlyArray<{ value: T; label: React.ReactNode; icon?: React.ReactNode; title?: string; disabled?: boolean }>
  className?: string
  size?: 'default' | 'sm' | 'xs'
  'aria-label': string
  fullWidth?: boolean
}) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const indicatorRef = React.useRef<HTMLSpanElement>(null)
  const [ready, setReady] = React.useState(false)

  const measure = React.useCallback(() => {
    const container = containerRef.current
    const indicator = indicatorRef.current
    if (!container || !indicator) return
    const active = container.querySelector<HTMLElement>('[data-active="true"]')
    if (!active) {
      indicator.style.opacity = '0'
      return
    }
    indicator.style.opacity = '1'
    indicator.style.width = `${active.offsetWidth}px`
    indicator.style.transform = `translateX(${active.offsetLeft}px)`
  }, [])

  React.useLayoutEffect(() => {
    measure()
    if (!ready) requestAnimationFrame(() => setReady(true))
  }, [measure, value, options, ready])

  React.useEffect(() => {
    const container = containerRef.current
    if (!container || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    return () => observer.disconnect()
  }, [measure])

  const enabled = options.filter((option) => !option.disabled)
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const index = enabled.findIndex((option) => option.value === value)
    let next = index
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index - 1 + enabled.length) % enabled.length
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % enabled.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = enabled.length - 1
    const target = enabled[next]
    if (target) {
      onValueChange(target.value)
      requestAnimationFrame(() => containerRef.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(target.value)}"]`)?.focus())
    }
  }

  const height = size === 'xs' ? 'h-6 text-xs' : size === 'sm' ? 'h-7 text-[0.8rem]' : 'h-8 text-sm'

  return (
    <div
      ref={containerRef}
      role="radiogroup"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      className={cn('relative inline-flex items-center gap-0.5 rounded-lg border p-0.5', fullWidth && 'flex w-full', className)}
    >
      <span
        ref={indicatorRef}
        aria-hidden
        className={cn(
          'pointer-events-none absolute top-0.5 bottom-0.5 left-0 rounded-[7px] bg-secondary shadow-xs dark:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_6%)]',
          ready && 'transition-[transform,width] duration-(--duration-panel) ease-(--ease-out)',
        )}
      />
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            data-active={active}
            data-value={option.value}
            disabled={option.disabled}
            title={option.title}
            tabIndex={active ? 0 : -1}
            onClick={() => onValueChange(option.value)}
            className={cn(
              'relative z-[1] inline-flex items-center justify-center gap-1.5 rounded-[7px] px-2.5 font-medium whitespace-nowrap text-muted-foreground transition-colors duration-(--duration-hover) hover:text-foreground disabled:opacity-40 [&_svg]:size-3.5',
              height,
              active && 'text-foreground',
              fullWidth && 'flex-1',
            )}
          >
            {option.icon}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
