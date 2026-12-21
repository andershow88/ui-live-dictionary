import { useId, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent } from 'react'
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon, BoldIcon, ItalicIcon, LinkIcon, ListIcon, UnderlineIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { RovingTabindexConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Tool = { id: string; label: string; icon: LucideIcon; toggle: boolean }

const TOOLS: Tool[] = [
  { id: 'bold', label: 'Bold', icon: BoldIcon, toggle: true },
  { id: 'italic', label: 'Italic', icon: ItalicIcon, toggle: true },
  { id: 'underline', label: 'Underline', icon: UnderlineIcon, toggle: true },
  { id: 'left', label: 'Align left', icon: AlignLeftIcon, toggle: true },
  { id: 'center', label: 'Align center', icon: AlignCenterIcon, toggle: true },
  { id: 'right', label: 'Align right', icon: AlignRightIcon, toggle: true },
  { id: 'list', label: 'Bulleted list', icon: ListIcon, toggle: true },
  { id: 'link', label: 'Insert link', icon: LinkIcon, toggle: false },
]

/** Pure helper: the roving index after a key press, or null when the key is not handled. */
export function nextIndex(key: string, current: number, count: number, wrap: boolean): number | null {
  if (key === 'ArrowRight') return wrap ? (current + 1) % count : Math.min(count - 1, current + 1)
  if (key === 'ArrowLeft') return wrap ? (current - 1 + count) % count : Math.max(0, current - 1)
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  return null
}

export const steps: StepDefinition[] = [
  { title: 'One Tab stop', description: 'Only the active button has tabindex="0". Every other button has tabindex="-1" and is skipped by Tab.', highlight: '[data-demo="toolbar"]', property: 'tabindex="0" on one item' },
  { title: 'Arrow keys move focus', description: 'Right and Left Arrow move focus to the neighbouring button. The tabindex values move with it: the old stop becomes -1, the new one 0.', highlight: '[data-demo="tab-values"]', property: 'tabindex: 0 ⇄ -1' },
  { title: 'Home and End', description: 'Home jumps to the first button and End to the last, as in other composite widgets.', highlight: '[data-demo="toolbar"]', property: 'Home / End' },
  { title: 'Tab leaves the toolbar', description: 'A single Tab moves to the next control on the page. Coming back returns to the button that was active last.', highlight: '[data-demo="share"]', property: 'Tab → next control' },
]

const STEP_STATE = [
  { active: 0, focused: 'bold' as string | null },
  { active: 2, focused: 'underline' as string | null },
  { active: 7, focused: 'link' as string | null },
  { active: 7, focused: 'share' as string | null },
]

export default function RovingTabindexDemo({ config, variant, mode, step, size }: DemoProps<RovingTabindexConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const roving = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const tools = compact ? TOOLS.slice(0, 5) : TOOLS
  const isStep = mode === 'step'
  const [activeState, setActive] = useState(0)
  const [focusedState, setFocused] = useState<string | null>(null)
  const [pressed, setPressed] = useState<Record<string, boolean>>({ bold: false, left: true })
  const [keyboard, setKeyboard] = useState(true)
  const [presses, setPresses] = useState(0)
  const activeRef = useRef(0)
  const viaArrow = useRef(false)
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const keyboardRef = useRef(true)

  const stepData = STEP_STATE[Math.min(step, STEP_STATE.length - 1)]
  const active = isStep ? Math.min(stepData.active, tools.length - 1) : activeState
  const focused = isStep ? (stepData.focused === 'link' && compact ? 'right' : stepData.focused) : focusedState
  const showRing = isStep || keyboard

  const setModality = (isKeyboard: boolean) => {
    keyboardRef.current = isKeyboard
    setKeyboard(isKeyboard)
  }

  const moveTo = (index: number) => {
    const tool = tools[index]
    activeRef.current = index
    setActive(index)
    viaArrow.current = true
    setFocused(tool.id)
    buttons.current.get(tool.id)?.focus({ preventScroll: true })
    viaArrow.current = false
  }

  const toggle = (tool: Tool) => {
    if (!tool.toggle) return
    setPressed((current) => {
      const next = { ...current, [tool.id]: !current[tool.id] }
      if (['left', 'center', 'right'].includes(tool.id)) for (const id of ['left', 'center', 'right']) if (id !== tool.id) next[id] = false
      return next
    })
  }

  const onToolbarFocus = (event: FocusEvent<HTMLDivElement>) => {
    const id = (event.target as HTMLElement).dataset.tool
    if (!id) return
    const index = tools.findIndex((tool) => tool.id === id)
    if (showsFocus(event.target)) setModality(true)
    setFocused(id)
    if (index !== -1 && roving) {
      activeRef.current = index
      setActive(index)
    }
    if (!viaArrow.current && keyboardRef.current) setPresses((n) => n + 1)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    setModality(true)
    const target = event.target as HTMLElement
    const tool = tools.find((item) => item.id === target.dataset.tool)
    if (!tool) return
    if (roving) {
      const handled = config.homeEnd || (event.key !== 'Home' && event.key !== 'End')
      const next = handled ? nextIndex(event.key, activeRef.current, tools.length, config.wrap) : null
      if (next !== null) {
        event.preventDefault()
        moveTo(next)
        return
      }
    }
    // Synthetic key events have no default action; real Enter/Space click the button natively.
    if (!event.isTrusted && (event.key === ' ' || event.key === 'Enter')) toggle(tool)
  }

  const ring = (id: string) => (showRing && focused === id ? 'outline-2 outline-offset-2 outline-solid outline-focus' : 'outline-none')
  const align = pressed.center ? 'center' : pressed.right ? 'right' : 'left'

  const tabStops = roving ? 1 : tools.length

  return (
    <div
      className={cn('relative size-full', compact ? 'p-2' : 'p-4')}
      onPointerDown={() => setModality(false)}
      onFocus={(event) => {
        const target = event.target as HTMLElement
        if (target.dataset.demo === 'title') {
          setPresses(0)
          setFocused('title')
        } else if (target.dataset.demo === 'share') {
          setFocused('share')
          if (keyboardRef.current) setPresses((n) => n + 1)
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(null)
      }}
      onKeyDown={() => setModality(true)}
    >
      <div className={cn('flex size-full flex-col overflow-hidden rounded-xl bg-card shadow-[var(--ring-card)]', compact ? 'gap-2 p-3' : 'gap-4 p-6')}>
        {compact ? null : (
          <div>
            <label htmlFor={`${uid}-title`} className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Note title')}</label>
            <input
              id={`${uid}-title`}
              data-demo="title"
              defaultValue={t('Release notes · December')}
              className={cn('mt-1.5 block h-9 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none', focused === 'title' && showRing && 'outline-2 outline-offset-1 outline-solid outline-focus')}
            />
          </div>
        )}

        <div className={compact ? '' : 'flex flex-col gap-1.5'}>
          <div
            role="toolbar"
            aria-label={t('Text formatting')}
            aria-orientation="horizontal"
            data-demo="toolbar"
            onFocus={onToolbarFocus}
            onKeyDown={onKeyDown}
            className={cn('inline-flex items-center rounded-xl bg-muted/70 p-1', compact ? 'gap-0.5' : 'gap-1')}
          >
            {tools.map((tool, index) => {
              const Icon = tool.icon
              const isActive = !roving || index === active
              const on = tool.toggle && pressed[tool.id]
              return (
                <button
                  key={tool.id}
                  ref={(element) => {
                    if (element) buttons.current.set(tool.id, element)
                    else buttons.current.delete(tool.id)
                  }}
                  type="button"
                  data-tool={tool.id}
                  data-demo={`tool-${tool.id}`}
                  tabIndex={isActive ? 0 : -1}
                  aria-label={t(tool.label)}
                  aria-pressed={tool.toggle ? Boolean(on) : undefined}
                  onClick={() => {
                    toggle(tool)
                    if (roving) {
                      activeRef.current = index
                      setActive(index)
                    }
                  }}
                  className={cn(
                    'flex items-center justify-center rounded-lg text-foreground',
                    compact ? 'size-7' : 'size-9',
                    on ? 'bg-card shadow-sm' : 'bg-transparent',
                    ring(tool.id),
                    !reduced && 'transition-colors duration-150',
                  )}
                >
                  <Icon className={compact ? 'size-3.5' : 'size-4'} aria-hidden />
                </button>
              )
            })}
          </div>
          <div data-demo="tab-values" aria-hidden className={cn('flex items-center font-mono tabular-nums', compact ? 'mt-1 gap-0.5 p-0.5 pl-1' : 'gap-1 p-1')}>
            {tools.map((tool, index) => {
              const isActive = !roving || index === active
              return (
                <span
                  key={tool.id}
                  className={cn('flex flex-col items-center', compact ? 'w-7 text-[9px]' : 'w-9 text-[10px]', isActive ? 'font-semibold text-accent-blue-text' : 'text-muted-foreground')}
                >
                  <span>{isActive ? '0' : '-1'}</span>
                </span>
              )
            })}
          </div>
          {compact ? null : <div className="text-[11px] text-muted-foreground">{t.rich('Live <code>tabindex</code> value of each button', { code: (children) => <code className="font-mono">{children}</code> })}</div>}
        </div>

        {(
          <div className={cn('min-h-0 flex-1 rounded-xl border border-border bg-background', compact ? 'px-2.5 py-1.5' : 'p-4')} data-demo="preview">
            <ul className={cn('leading-relaxed text-foreground', compact ? 'space-y-0.5 text-[10px]' : 'space-y-1.5 text-sm', pressed.list ? 'list-disc pl-5' : 'list-none')} style={{ textAlign: align }}>
              {(compact ? ['Faster exports for large reports.', 'New keyboard shortcuts.'] : ['Faster exports for reports above ten thousand rows.', 'New keyboard shortcuts for switching workspaces.']).map((line) => (
                <li key={line} className={cn(pressed.bold && 'font-bold', pressed.italic && 'italic', pressed.underline && 'underline underline-offset-2')}>
                  {t(line)}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className={cn('flex items-center justify-between gap-3', compact ? 'mt-auto' : '')}>
          <div className={cn('rounded-lg bg-muted px-2.5 py-1.5 tabular-nums', compact ? 'text-[10px]' : 'text-xs')} data-demo="counter">
            <span className="text-muted-foreground">{t('Tab stops in toolbar')} </span>
            <span className="font-semibold text-foreground">{tabStops}</span>
            {compact ? null : (
              <>
                <span className="text-muted-foreground"> · {t('Tab presses')} </span>
                <span className="font-semibold text-foreground" data-demo="presses">{presses}</span>
              </>
            )}
          </div>
          <button
            type="button"
            data-demo="share"
            className={cn('rounded-lg bg-accent-blue-solid font-semibold text-white', compact ? 'px-2.5 py-1 text-[10px]' : 'px-4 py-2 text-[13px]', ring('share'))}
          >
            {t('Share')}
          </button>
        </div>
      </div>
    </div>
  )
}

export const script: ScriptFactory<RovingTabindexConfig> = (b, { variant, size }) => {
  const card = size === 'card'
  const count = card ? 5 : 8
  if (variant === 'baseline') {
    return [
      b.mark('Every button is a Tab stop'),
      b.caption(card ? null : 'Without roving tabindex, each button is its own Tab stop'),
      ...(card ? [] : [b.focus('[data-demo="title"]')]),
      b.wait(500),
      ...Array.from({ length: count + (card ? 0 : 1) }, () => b.tab({ hold: 40 })),
      b.wait(600),
      b.caption(null),
    ]
  }
  if (card) {
    return [
      b.wait(400),
      b.tab({ to: '[data-demo="tool-bold"]' }),
      b.wait(250),
      b.key('ArrowRight'),
      b.key('ArrowRight'),
      b.wait(200),
      b.key('End'),
      b.wait(300),
      b.tab({ to: '[data-demo="share"]' }),
      b.wait(500),
    ]
  }
  return [
    b.mark('One Tab stop'),
    b.caption('The whole toolbar is a single Tab stop'),
    b.focus('[data-demo="title"]'),
    b.wait(600),
    b.tab(),
    b.notice('Only one button has tabindex="0"', { target: '[data-demo="tab-values"]', placement: 'bottom', hold: 2400 }),
    b.wait(1000),
    b.mark('Arrow keys'),
    b.caption('Arrow keys move focus inside the toolbar'),
    b.key('ArrowRight'),
    b.wait(250),
    b.key('ArrowRight'),
    b.wait(250),
    b.key(' '),
    b.notice('The tabindex values travel with focus', { target: '[data-demo="tab-values"]', placement: 'bottom', hold: 2200 }),
    b.wait(500),
    b.key('End'),
    b.wait(300),
    b.key('Home'),
    b.wait(500),
    b.mark('Leave'),
    b.caption('Tab leaves the toolbar after a single press'),
    b.tab(),
    b.wait(600),
    b.tab({ shift: true }),
    b.notice('Shift+Tab returns to the last active button', { target: '[data-demo="toolbar"]', placement: 'top', hold: 2200 }),
    b.wait(1200),
    b.caption(null),
  ]
}
