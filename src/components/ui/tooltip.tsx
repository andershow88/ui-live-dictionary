import * as React from 'react'
import { Tooltip as TooltipPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'
import { ignoreScriptedEscape } from '@/lib/shortcuts'

/** Tooltips appear after a short delay (spec §37), never obscure their target and show shortcuts. */
export function TooltipProvider({ delayDuration = 450, skipDelayDuration = 250, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} skipDelayDuration={skipDelayDuration} {...props} />
}

export const Tooltip = TooltipPrimitive.Root
export const TooltipTrigger = TooltipPrimitive.Trigger

export function TooltipContent({ className, sideOffset = 6, children, ...props }: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        collisionPadding={8}
        // Shown for a moment and gone with the pointer: "Find on this page" does not count it (src/features/find/search.ts).
        data-find-ignore=""
        className={cn(
          'z-[60] inline-flex w-fit max-w-xs origin-(--radix-tooltip-content-transform-origin) items-center gap-1.5 rounded-md bg-foreground px-2.5 py-1.5 text-xs leading-snug text-background shadow-popover',
          'data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-[state=instant-open]:animate-in data-[state=instant-open]:fade-in-0 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95',
          className,
        )}
        {...props}
        onEscapeKeyDown={ignoreScriptedEscape(props.onEscapeKeyDown)}
      >
        {children}
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

/** Keyboard shortcut chip shown inside tooltips and menus. */
export function Shortcut({ keys, className, inverted = true }: { keys: string; className?: string; inverted?: boolean }) {
  return (
    <span className={cn('ml-1 inline-flex items-center gap-0.5', className)} aria-hidden>
      {keys.split(' ').map((key) => (
        <kbd
          key={key}
          className={cn(
            'inline-flex h-4 min-w-4 items-center justify-center rounded-[4px] px-1 font-sans text-[10px] font-medium',
            inverted ? 'bg-background/20 text-background' : 'border border-border bg-muted text-muted-foreground',
          )}
        >
          {key}
        </kbd>
      ))}
    </span>
  )
}

/** Convenience wrapper: <Tip label="Replay" shortcut="R"><Button …/></Tip> */
export function Tip({
  label,
  shortcut,
  side,
  children,
  disabled,
}: {
  label: React.ReactNode
  shortcut?: string
  side?: 'top' | 'bottom' | 'left' | 'right'
  children: React.ReactElement
  disabled?: boolean
}) {
  if (disabled) return children
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side={side}>
        {label}
        {shortcut ? <Shortcut keys={shortcut} /> : null}
      </TooltipContent>
    </Tooltip>
  )
}
