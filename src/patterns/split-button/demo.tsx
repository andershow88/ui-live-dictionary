import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent } from 'react'
import { CheckCircle2Icon, ChevronDownIcon, GitMergeIcon, GitPullRequestIcon, RotateCcwIcon } from 'lucide-react'
import { layoutBox, showsFocus, useDemoApi, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { SplitButtonConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type ActionId = 'merge' | 'squash' | 'rebase'
type Action = { id: ActionId; label: string; hint: string; done: string }

export const ACTIONS: Action[] = [
  { id: 'merge', label: 'Merge pull request', hint: 'Keeps all commits and adds a merge commit', done: 'Merged with a merge commit' },
  { id: 'squash', label: 'Squash and merge', hint: 'Combines 3 commits into one', done: 'Squashed 3 commits and merged' },
  { id: 'rebase', label: 'Rebase and merge', hint: 'Replays the commits onto main', done: 'Rebased 3 commits onto main' },
]

const CHECKS = ['Build', 'Unit tests', 'Lint']

export default function SplitButtonDemo({ config, variant, size }: DemoProps<SplitButtonConfig>) {
  const menuId = useId()
  const compact = size === 'card'
  const split = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const rootRef = useRef<HTMLDivElement>(null)
  const groupRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLButtonElement>(null)
  const arrowRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const reopenRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef(new Map<ActionId, HTMLElement>())
  const pendingFocus = useRef<'first' | 'last' | 'none'>('none')
  const typed = useRef({ buffer: '', time: 0 })

  // The remembered default follows the parameter "Initial Default" when it changes (base/override pair).
  const [remembered, setRemembered] = useState<{ base: string; value: ActionId }>({ base: config.defaultAction, value: config.defaultAction as ActionId })
  const defaultId = remembered.base === config.defaultAction ? remembered.value : (config.defaultAction as ActionId)
  const setDefaultId = (value: ActionId) => setRemembered({ base: config.defaultAction, value })
  const [open, setOpen] = useState(false)
  const [dropUp, setDropUp] = useState(false)
  const [activeId, setActiveId] = useState<ActionId | null>(null)
  const [merged, setMerged] = useState<ActionId | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const [focused, setFocused] = useState<string | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [pressed, setPressed] = useState<string | null>(null)
  const [announce, setAnnounce] = useState('')

  const current = ACTIONS.find((a) => a.id === (split ? defaultId : 'merge')) ?? ACTIONS[0]
  const duration = reduced ? 120 : config.duration

  const closeMenu = (returnFocus: boolean) => {
    setOpen(false)
    setActiveId(null)
    if (returnFocus) (split ? arrowRef : mainRef).current?.focus({ preventScroll: true })
  }

  const openMenu = (where: 'first' | 'last' | 'none') => {
    pendingFocus.current = where
    const root = rootRef.current
    const group = groupRef.current
    if (root && group) {
      // Layout pixels, the unit of the menu height and margins (the stage may be shown scaled).
      const r = layoutBox(root, root)
      const g = layoutBox(group, root)
      const menuHeight = ACTIONS.length * (compact ? 40 : 52) + 10
      setDropUp(g.bottom + menuHeight + 8 > r.bottom && g.top - menuHeight - 8 > r.top)
    }
    setOpen(true)
  }

  useLayoutEffect(() => {
    if (!open) return
    if (pendingFocus.current === 'none') return
    const id = pendingFocus.current === 'first' ? ACTIONS[0].id : ACTIONS[ACTIONS.length - 1].id
    itemRefs.current.get(id)?.focus({ preventScroll: true })
  }, [open])

  const run = (id: ActionId, remember: boolean) => {
    const action = ACTIONS.find((a) => a.id === id)!
    setMerged(id)
    setOpen(false)
    setActiveId(null)
    if (remember && config.rememberChoice) setDefaultId(id)
    setAnnounce(
      remember && config.rememberChoice && split
        ? t('{done}. {action} is now the default.', { done: t(action.done), action: t(action.label) })
        : t('{done}.', { done: t(action.done) }),
    )
  }

  useLayoutEffect(() => {
    if (!keyboard) return
    if (merged) reopenRef.current?.focus({ preventScroll: true })
    else mainRef.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [merged])

  const reopen = () => {
    setMerged(null)
    setAnnounce(t('Pull request reopened'))
  }

  useDemoApi({
    toggleMenu: () => (open ? closeMenu(false) : openMenu('none')),
    highlight: (id: string | null) => setActiveId(id as ActionId | null),
    choose: (id: string) => run(id as ActionId, true),
    runDefault: () => run(current.id, false),
    reopen,
  })

  const onArrowKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    setKeyboard(true)
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!open) openMenu('first')
      else itemRefs.current.get(ACTIONS[0].id)?.focus({ preventScroll: true })
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) openMenu('last')
    } else if (event.key === 'Escape' && open) closeMenu(true)
  }

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    setKeyboard(true)
    const index = ACTIONS.findIndex((a) => a.id === activeId)
    const go = (i: number) => itemRefs.current.get(ACTIONS[(i + ACTIONS.length) % ACTIONS.length].id)?.focus({ preventScroll: true })
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        go(index + 1)
        return
      case 'ArrowUp':
        event.preventDefault()
        go(index === -1 ? ACTIONS.length - 1 : index - 1)
        return
      case 'Home':
        event.preventDefault()
        go(0)
        return
      case 'End':
        event.preventDefault()
        go(ACTIONS.length - 1)
        return
      case 'Escape':
        event.preventDefault()
        closeMenu(true)
        return
      case 'Tab':
        closeMenu(false)
        return
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (index !== -1) run(ACTIONS[index].id, true)
        return
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = event.timeStamp
      const typing = typed.current
      typing.buffer = now - typing.time > 700 ? event.key : typing.buffer + event.key
      typing.time = now
      const match = ACTIONS.findIndex((a) => t(a.label).toLowerCase().startsWith(typing.buffer.toLowerCase()))
      if (match !== -1) {
        event.preventDefault()
        go(match)
      }
    }
  }

  const onFocusCapture = (event: FocusEvent<HTMLDivElement>) => {
    const key = (event.target as HTMLElement).dataset.focusKey ?? null
    setFocused(key)
    if (key && showsFocus(event.target)) setKeyboard(true)
  }

  const ring = (key: string) =>
    cn(
      'outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus',
      keyboard && focused === key && 'outline-2 outline-solid outline-offset-2 outline-focus',
    )

  const h = compact ? 'h-8' : 'h-10'
  const mainBase = cn(
    'inline-flex items-center gap-2 bg-accent-blue-solid font-medium text-white transition-[filter,transform,background-color] duration-100 select-none',
    h,
    compact ? 'px-3 text-[12px]' : 'px-4 text-[13.5px]',
  )

  const group = split ? (
    <div ref={groupRef} data-demo="group" className="relative inline-flex rounded-lg shadow-xs">
      <button
        ref={mainRef}
        type="button"
        data-demo="main"
        data-focus-key="main"
        onClick={() => run(current.id, false)}
        onPointerEnter={() => setHover('main')}
        onPointerLeave={() => { setHover(null); setPressed(null) }}
        onPointerDown={() => { setKeyboard(false); setPressed('main') }}
        onPointerUp={() => setPressed(null)}
        onKeyDown={() => setKeyboard(true)}
        className={cn(mainBase, 'rounded-l-lg', ring('main'), hover === 'main' && 'bg-accent-blue-solid-hover', pressed === 'main' && 'brightness-95')}
      >
        <GitMergeIcon className="size-4" aria-hidden />
        <span data-demo="main-label">{t(current.label)}</span>
      </button>
      <span aria-hidden className="w-px bg-[color-mix(in_srgb,white_35%,var(--accent-blue-solid))]" />
      <button
        ref={arrowRef}
        type="button"
        data-demo="arrow"
        data-focus-key="arrow"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={t('More merge options')}
        onClick={() => (open ? closeMenu(false) : openMenu('none'))}
        onKeyDown={onArrowKeyDown}
        onPointerEnter={() => setHover('arrow')}
        onPointerLeave={() => { setHover(null); setPressed(null) }}
        onPointerDown={() => { setKeyboard(false); setPressed('arrow') }}
        onPointerUp={() => setPressed(null)}
        className={cn('inline-flex items-center justify-center rounded-r-lg bg-accent-blue-solid text-white transition-[filter,background-color] duration-100', h, compact ? 'w-8' : 'w-10', ring('arrow'), (hover === 'arrow' || open) && 'bg-accent-blue-solid-hover', pressed === 'arrow' && 'brightness-95')}
      >
        <ChevronDownIcon className={cn('size-4 transition-transform', open && !reduced && 'rotate-180')} style={{ transitionDuration: `${duration}ms` }} aria-hidden />
      </button>
    </div>
  ) : (
    <div ref={groupRef} data-demo="group" className="relative inline-flex rounded-lg shadow-xs">
      <button
        ref={mainRef}
        type="button"
        data-demo="main"
        data-focus-key="main"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => (open ? closeMenu(false) : openMenu('none'))}
        onKeyDown={onArrowKeyDown}
        onPointerEnter={() => setHover('main')}
        onPointerLeave={() => setHover(null)}
        onPointerDown={() => setKeyboard(false)}
        className={cn(mainBase, 'rounded-lg', ring('main'), (hover === 'main' || open) && 'bg-accent-blue-solid-hover')}
      >
        <GitMergeIcon className="size-4" aria-hidden />
        {t('Merge')}
        <ChevronDownIcon data-demo="arrow" className="size-4" aria-hidden />
      </button>
    </div>
  )

  const menu = (
    <div
      ref={menuRef}
      id={menuId}
      role="menu"
      aria-label={split ? t('More merge options') : t('Merge options')}
      data-demo="menu"
      data-state={open ? 'open' : 'closed'}
      onKeyDown={onMenuKeyDown}
      onPointerLeave={() => setActiveId(null)}
      className={cn(
        'absolute right-0 z-20 rounded-xl bg-popover p-1 text-popover-foreground shadow-popover ring-1 ring-border',
        dropUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
        compact ? 'w-[200px]' : 'w-[272px]',
      )}
      style={{
        opacity: open ? 1 : 0,
        transform: open || reduced ? 'translateY(0)' : `translateY(${dropUp ? 4 : -4}px)`,
        visibility: open ? 'visible' : 'hidden',
        pointerEvents: open ? 'auto' : 'none',
        transition: `opacity ${duration}ms ease-out, transform ${duration}ms ease-out, visibility 0s linear ${open ? 0 : duration}ms`,
      }}
    >
      {ACTIONS.map((action) => {
        const isDefault = split && action.id === defaultId
        return (
          <div
            key={action.id}
            ref={(el) => {
              if (el) itemRefs.current.set(action.id, el)
              else itemRefs.current.delete(action.id)
            }}
            role="menuitem"
            tabIndex={-1}
            data-demo={`item-${action.id}`}
            data-focus-key={`item-${action.id}`}
            onClick={() => run(action.id, true)}
            onFocus={() => setActiveId(action.id)}
            onPointerMove={() => {
              if (activeId !== action.id) itemRefs.current.get(action.id)?.focus({ preventScroll: true })
              setActiveId(action.id)
            }}
            className={cn(
              'flex cursor-default flex-col justify-center rounded-lg px-2.5 outline-none select-none',
              compact ? 'h-[38px]' : 'h-[50px]',
              activeId === action.id && 'bg-muted',
              keyboard && focused === `item-${action.id}` && 'outline-2 -outline-offset-2 outline-solid outline-focus',
            )}
          >
            <span className="flex items-center gap-2">
              <span className={cn('font-medium', compact ? 'text-[12px]' : 'text-[13px]')}>{t(action.label)}</span>
              {isDefault ? <span className="rounded bg-muted px-1.5 text-[10.5px] font-medium text-muted-foreground">{t('Default')}</span> : null}
            </span>
            {!compact ? <span className="text-[12px] text-muted-foreground">{t(action.hint)}</span> : null}
          </div>
        )
      })}
    </div>
  )

  const doneAction = ACTIONS.find((a) => a.id === merged)

  return (
    <div
      ref={rootRef}
      className="relative flex size-full items-center justify-center overflow-hidden p-4"
      onFocusCapture={onFocusCapture}
      onBlurCapture={(event) => {
        setFocused(null)
        // Focus that leaves the button and its menu (Tab away) closes a menu that was opened with the mouse.
        const next = event.relatedTarget as Node | null
        if (open && next && !menuRef.current?.contains(next) && !groupRef.current?.contains(next)) closeMenu(false)
      }}
      onPointerDown={(event) => {
        if (open && !menuRef.current?.contains(event.target as Node) && !groupRef.current?.contains(event.target as Node)) closeMenu(false)
      }}
    >
      <div className={cn('w-full rounded-2xl border border-border bg-card shadow-[var(--shadow-md)]', compact ? 'max-w-[290px] p-3' : 'max-w-[460px] p-5')}>
        <div className="flex items-start gap-3">
          <span className={cn('mt-0.5 flex shrink-0 items-center justify-center rounded-full', compact ? 'size-6' : 'size-8', merged ? 'bg-accent-blue/15 text-accent-blue-text' : 'bg-success/15 text-success')}>
            {merged ? <GitMergeIcon className={compact ? 'size-3.5' : 'size-4'} aria-hidden /> : <GitPullRequestIcon className={compact ? 'size-3.5' : 'size-4'} aria-hidden />}
          </span>
          <div className="min-w-0 flex-1">
            <div className={cn('truncate font-semibold tracking-tight', compact ? 'text-[12.5px]' : 'text-[15px]')}>{t('Add keyboard shortcuts to the command palette')}</div>
            <div className={cn('text-muted-foreground', compact ? 'text-[11px]' : 'text-[12.5px]')}>{t('#482 · mara-ellis wants to merge 3 commits into main')}</div>
          </div>
        </div>
        {!compact ? (
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-separator pt-3 text-[12.5px] text-muted-foreground" aria-label={t('Checks')}>
            {CHECKS.map((check) => (
              <li key={check} className="flex items-center gap-1.5 whitespace-nowrap">
                <CheckCircle2Icon className="size-3.5 text-success" aria-hidden />
                {t('{check} passed', { check: t(check) })}
              </li>
            ))}
          </ul>
        ) : null}
        <div className={cn('flex items-center justify-between gap-3', compact ? 'mt-3' : 'mt-4 border-t border-separator pt-4')}>
          <div data-demo="status" className={cn('min-w-0 shrink truncate', compact ? 'text-[11px]' : 'text-[13px]', merged ? 'font-medium text-foreground' : 'text-muted-foreground')}>
            {doneAction ? t(doneAction.done) : compact ? t('Ready') : t('No conflicts')}
          </div>
          {merged ? (
            <button
              ref={reopenRef}
              type="button"
              data-demo="reopen"
              data-focus-key="reopen"
              onClick={reopen}
              onPointerDown={() => setKeyboard(false)}
              onKeyDown={() => setKeyboard(true)}
              className={cn('inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 font-medium', h, compact ? 'text-[12px]' : 'text-[13px]', ring('reopen'))}
            >
              <RotateCcwIcon className="size-3.5" aria-hidden />
              {t('Reopen')}
            </button>
          ) : (
            <div className="relative shrink-0">
              {group}
              {menu}
            </div>
          )}
        </div>
      </div>
      <div className="sr-only" role="status" aria-live="polite">{announce}</div>
    </div>
  )
}

const MAIN = '[data-demo="main"]'
const ARROW = '[data-demo="arrow"]'
const item = (id: string) => `[data-demo="item-${id}"]`
const REOPEN = '[data-demo="reopen"]'

export const script: ScriptFactory<SplitButtonConfig> = (b, { config, variant, size }) => {
  const alt = config.defaultAction === 'squash' ? 'rebase' : 'squash'
  const api = (name: string, ...args: unknown[]) => b.call(({ api: a }) => (a[name] as (...x: unknown[]) => void)(...args), { duration: 0 })
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.5, 0.8] }),
      b.moveTo(variant === 'baseline' ? MAIN : ARROW, { duration: 600 }),
      api('toggleMenu'),
      b.wait(500),
      api('highlight', alt),
      b.wait(450),
      api('choose', alt),
      b.wait(700),
      api('reopen'),
      b.wait(400),
      b.moveTo(MAIN, { duration: 450 }),
      variant === 'baseline' ? api('toggleMenu') : api('runDefault'),
      b.wait(900),
    ]
  }
  if (variant === 'baseline') {
    return [
      b.mark('Two clicks'),
      b.caption('Menu-only button: even the common action needs two clicks'),
      b.pointer('mouse', { at: [0.5, 0.85] }),
      ...b.click(MAIN, { moveDuration: 800 }),
      b.notice('The first click only opens a menu', { target: '[data-demo="menu"]', placement: 'bottom', hold: 1500 }),
      b.wait(500),
      ...b.click(item('merge'), { moveDuration: 600 }),
      b.wait(900),
      ...b.click(REOPEN, { moveDuration: 600 }),
      b.caption('Every merge repeats the same two clicks'),
      ...b.click(MAIN, { moveDuration: 600 }),
      ...b.click(item('merge'), { moveDuration: 600 }),
      b.wait(1000),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Primary action'),
    b.caption('The main part runs the default action in one click'),
    b.pointer('mouse', { at: [0.5, 0.85] }),
    ...b.click(MAIN, { moveDuration: 900 }),
    b.notice('One click, no menu: the common action stays fast', { target: '[data-demo="status"]', placement: 'top', hold: 1800 }),
    b.wait(900),
    ...b.click(REOPEN, { moveDuration: 600 }),
    b.mark('Alternatives'),
    b.caption('The arrow opens the alternatives'),
    ...b.click(ARROW, { moveDuration: 700 }),
    b.notice('A separate button with aria-expanded and the name “More merge options”', { target: ARROW, placement: 'top', hold: 2000 }),
    b.wait(600),
    ...b.click(item(alt), { moveDuration: 700 }),
    b.mark(config.rememberChoice ? 'New default' : 'One-off'),
    b.caption(config.rememberChoice ? 'The chosen action runs and becomes the remembered default' : 'The chosen action runs once; the default stays as it was'),
    b.wait(900),
    ...b.click(REOPEN, { moveDuration: 600 }),
    b.notice(config.rememberChoice ? 'The main button now carries the remembered label' : 'The main button still carries its default', { target: '[data-demo="main-label"]', placement: 'top', hold: 2000 }),
    b.wait(900),
    b.mark('Keyboard'),
    b.caption('Keyboard: ArrowDown on the arrow opens the menu'),
    b.focus(ARROW),
    b.key('ArrowDown'),
    b.key('ArrowDown'),
    b.key('Enter'),
    b.wait(1000),
    b.hidePointer(),
    b.caption(null),
  ]
}
