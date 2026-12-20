import * as React from 'react'
import { Popover as PopoverPrimitive, Select as SelectPrimitive, Switch as SwitchPrimitive, Slider as SliderPrimitive } from 'radix-ui'
import { CheckIcon, ChevronDownIcon, SearchIcon, XIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ignoreScriptedEscape } from '@/lib/shortcuts'
import { useT } from '@/i18n'

/* ——— Input ——— */

export function Input({ className, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-sm transition-[border-color,box-shadow] duration-(--duration-hover) outline-none placeholder:text-tertiary focus-visible:border-focus focus-visible:shadow-[0_0_0_3px_color-mix(in_oklch,var(--focus)_22%,transparent)] focus-visible:outline-none aria-invalid:border-destructive dark:bg-input/30',
        className,
      )}
      {...props}
    />
  )
}

export function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'w-full min-w-0 resize-y rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm leading-relaxed outline-none placeholder:text-tertiary focus-visible:border-focus focus-visible:shadow-[0_0_0_3px_color-mix(in_oklch,var(--focus)_22%,transparent)] focus-visible:outline-none dark:bg-input/30',
        className,
      )}
      {...props}
    />
  )
}

/** Search field with leading icon and clear action. */
export const SearchField = React.forwardRef<
  HTMLInputElement,
  Omit<React.ComponentProps<'input'>, 'onChange'> & { value: string; onValueChange: (value: string) => void; trailing?: React.ReactNode; containerClassName?: string }
>(function SearchField({ value, onValueChange, trailing, className, containerClassName, ...props }, ref) {
  const t = useT()
  return (
    <div className={cn('group/search relative flex items-center', containerClassName)}>
      <SearchIcon className="pointer-events-none absolute left-2.5 size-4 text-tertiary transition-colors group-focus-within/search:text-muted-foreground" aria-hidden />
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn(
          'h-8 w-full rounded-lg border border-input bg-muted/50 pr-16 pl-8 text-sm transition-[background-color,border-color,box-shadow] duration-(--duration-small) outline-none placeholder:text-tertiary focus-visible:border-focus focus-visible:bg-background focus-visible:shadow-[0_0_0_3px_color-mix(in_oklch,var(--focus)_22%,transparent)] focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden dark:bg-input/30',
          className,
        )}
        {...props}
      />
      <div className="absolute right-1.5 flex items-center gap-1">
        {value ? (
          <button
            type="button"
            onClick={() => onValueChange('')}
            className="inline-flex size-5 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={t('Clear search')}
          >
            <XIcon className="size-3.5" />
          </button>
        ) : null}
        {trailing}
      </div>
    </div>
  )
})

/* ——— Switch ——— */

export function Switch({ className, size = 'default', ...props }: React.ComponentProps<typeof SwitchPrimitive.Root> & { size?: 'default' | 'sm' }) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        'peer inline-flex shrink-0 items-center rounded-full border border-transparent bg-input transition-colors duration-(--duration-small) data-[state=checked]:bg-accent-blue disabled:opacity-50 dark:bg-input/80',
        size === 'sm' ? 'h-4 w-7' : 'h-5 w-9',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none block rounded-full bg-white shadow-sm ring-0 transition-transform duration-(--duration-small) ease-(--ease-spring) data-[state=unchecked]:translate-x-0.5',
          size === 'sm' ? 'size-3 data-[state=checked]:translate-x-3.5' : 'size-4 data-[state=checked]:translate-x-[17px]',
        )}
      />
    </SwitchPrimitive.Root>
  )
}

/* ——— Select ——— */

export function Select({
  value,
  onValueChange,
  options,
  className,
  triggerClassName,
  'aria-label': ariaLabel,
  id,
  size = 'default',
  placeholder,
}: {
  value: string
  onValueChange: (value: string) => void
  options: ReadonlyArray<{ value: string; label: string; description?: string }>
  className?: string
  triggerClassName?: string
  'aria-label'?: string
  id?: string
  size?: 'default' | 'sm'
  placeholder?: string
}) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger
        id={id}
        aria-label={ariaLabel}
        className={cn(
          'inline-flex w-full items-center justify-between gap-2 rounded-lg border border-input bg-transparent px-2.5 text-left text-sm whitespace-nowrap transition-[background-color,border-color,box-shadow] duration-(--duration-hover) outline-none hover:bg-muted/60 focus-visible:border-focus focus-visible:shadow-[0_0_0_3px_color-mix(in_oklch,var(--focus)_22%,transparent)] data-[state=open]:bg-muted dark:bg-input/30',
          size === 'sm' ? 'h-7 text-[0.8rem]' : 'h-8',
          triggerClassName,
        )}
      >
        <span className="min-w-0 truncate">
          <SelectPrimitive.Value placeholder={placeholder} />
        </span>
        <SelectPrimitive.Icon>
          <ChevronDownIcon className="size-3.5 text-muted-foreground" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={4}
          collisionPadding={8}
          onEscapeKeyDown={ignoreScriptedEscape()}
          className={cn(
            'z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) origin-(--radix-select-content-transform-origin) overflow-hidden rounded-xl border bg-popover p-1 text-popover-foreground shadow-popover duration-150 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95',
            className,
          )}
        >
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className="relative flex h-8 cursor-default items-center rounded-md pr-8 pl-2 text-sm outline-none select-none data-highlighted:bg-muted"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-2 inline-flex">
                  <CheckIcon className="size-4" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

/* ——— Popover ——— */

export const Popover = PopoverPrimitive.Root
export const PopoverTrigger = PopoverPrimitive.Trigger
export const PopoverAnchor = PopoverPrimitive.Anchor
export const PopoverClose = PopoverPrimitive.Close

export function PopoverContent({ className, sideOffset = 6, align = 'start', ...props }: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        sideOffset={sideOffset}
        align={align}
        collisionPadding={8}
        className={cn(
          'z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-xl border bg-popover p-3 text-popover-foreground shadow-popover outline-none duration-150 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
          className,
        )}
        {...props}
        onEscapeKeyDown={ignoreScriptedEscape(props.onEscapeKeyDown)}
      />
    </PopoverPrimitive.Portal>
  )
}

/* ——— Slider ——— */

/**
 * The accessible name and value text belong on the thumb (role="slider"), not on the root element —
 * Radix renders the root as a plain span, where aria-label is not allowed.
 */
export function Slider({
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-valuetext': ariaValueText,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root>) {
  return (
    <SliderPrimitive.Root className={cn('relative flex h-5 w-full touch-none items-center select-none data-disabled:opacity-50', className)} {...props}>
      <SliderPrimitive.Track className="relative h-1 w-full grow overflow-hidden rounded-full bg-[color-mix(in_oklch,var(--foreground)_12%,transparent)]">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-accent-blue" />
      </SliderPrimitive.Track>
      {(props.value ?? props.defaultValue ?? [0]).map((_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-valuetext={ariaValueText}
          className="block size-4 rounded-full border border-black/10 bg-white shadow-[0_1px_3px_rgb(0_0_0/0.25)] transition-[box-shadow,transform] duration-(--duration-hover) hover:scale-110 focus-visible:shadow-[0_0_0_4px_color-mix(in_oklch,var(--focus)_30%,transparent)] focus-visible:outline-none active:scale-105"
        />
      ))}
    </SliderPrimitive.Root>
  )
}

/* ——— Label ——— */

export function FieldLabel({ className, ...props }: React.ComponentProps<'label'>) {
  return <label className={cn('text-[13px] font-medium text-foreground', className)} {...props} />
}
