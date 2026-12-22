import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent } from 'react'
import { BellIcon, ChevronRightIcon, MousePointer2Icon, KeyboardIcon } from 'lucide-react'
import { focusWithin, layoutBox, showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { FocusVisibleConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const HEADER = 52

export const steps: StepDefinition[] = [
  { title: 'Pointer click', description: 'A mouse click focuses the button, but the browser does not draw a focus ring: the pointer already shows where the user is.', highlight: '[data-demo="change-photo"]', property: ':focus without :focus-visible' },
  { title: 'Keyboard focus', description: 'Pressing Tab switches the input modality to keyboard. Focus now matches :focus-visible and a ring appears.', highlight: '[data-demo="ring"]', property: ':focus-visible → outline' },
  { title: 'Text fields always show it', description: 'Text inputs match :focus-visible however they receive focus, because the user is about to type.', highlight: '[data-demo="name"]', property: 'input:focus-visible' },
  { title: 'Not obscured', description: 'The container reserves space for the sticky header with scroll padding, so a focused control is never hidden beneath it.', highlight: '[data-demo="header"]', property: 'scroll-padding-top' },
]

const STEP_TARGET = ['change-photo', 'change-photo', 'name', 'save']

type Ring = { x: number; y: number; w: number; h: number; r: string }

export default function FocusVisibleDemo({ config, variant, mode, step, size }: DemoProps<FocusVisibleConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const visible = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [ring, setRing] = useState<Ring | null>(null)
  const [pointerInput, setPointerInput] = useState(false)
  const [emailOn, setEmailOn] = useState(true)
  const [updatesOn, setUpdatesOn] = useState(false)
  const [stepRing, setStepRing] = useState<Ring | null>(null)
  const pointerRef = useRef(false)
  const isStep = mode === 'step'

  const { ringWidth, ringOffset, transitionMs, scrollPadding } = config
  const extent = ringWidth + ringOffset
  const pad = scrollPadding ? (compact ? 36 : HEADER) + extent + 8 : 0

  const setModality = (pointer: boolean) => {
    pointerRef.current = pointer
    setPointerInput(pointer)
  }

  const place = (target: HTMLElement) => {
    const scroller = scrollerRef.current
    if (!scroller) return null
    // In layout pixels, like the ring's transform and the scroll position (the stage may be shown scaled).
    const r = layoutBox(target, scroller)
    return { x: r.left + scroller.scrollLeft, y: r.top + scroller.scrollTop, w: r.width, h: r.height, r: getComputedStyle(target).borderRadius, top: r.top, bottom: r.bottom }
  }

  const reveal = (target: HTMLElement) => {
    const scroller = scrollerRef.current
    const box = place(target)
    if (!scroller || !box) return
    let next = scroller.scrollTop
    const bottomPad = scrollPadding ? extent + 8 : 0
    if (box.top < pad) next -= pad - box.top
    else if (box.bottom > scroller.clientHeight - bottomPad) next += box.bottom - (scroller.clientHeight - bottomPad)
    if (Math.abs(next - scroller.scrollTop) > 1) scroller.scrollTo({ top: Math.max(0, next), behavior: reduced ? 'auto' : 'smooth' })
  }

  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement
    const key = target.dataset.fk
    if (!key) return
    if (showsFocus(target)) setModality(false)
    const box = place(target)
    if (!box) return
    const isText = target instanceof HTMLInputElement
    // The modality heuristic: text fields always show a ring; other controls only for keyboard input.
    const show = visible && (isText || !pointerRef.current)
    reveal(target)
    setRing(show ? { x: box.x, y: box.y, w: box.w, h: box.h, r: box.r } : null)
  }

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setRing(null)
    }
  }

  // Step Through renders the state from the step index, using the same geometry.
  useLayoutEffect(() => {
    if (!isStep) return
    const scroller = scrollerRef.current
    const target = scroller?.querySelector<HTMLElement>(`[data-demo="${STEP_TARGET[Math.min(step, 3)]}"]`)
    if (!scroller || !target) return
    if (step >= 3) reveal(target)
    const box = place(target)
    if (box) setStepRing(step === 0 ? null : { x: box.x, y: box.y, w: box.w, h: box.h, r: box.r })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStep, step, scrollPadding])

  // The ring is placed when the focus arrives. When the layout changes under it (a narrower window, the other
  // language, text that wraps differently) it is placed again, so it stays on the focused control.
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller || isStep || typeof ResizeObserver === 'undefined') return
    const replace = () => {
      const focused = focusWithin(scroller)
      if (!focused?.dataset.fk) return
      const box = place(focused)
      if (!box) return
      setRing((current) => (current && (current.x !== box.x || current.y !== box.y || current.w !== box.w || current.h !== box.h) ? { x: box.x, y: box.y, w: box.w, h: box.h, r: box.r } : current))
    }
    const observer = new ResizeObserver(replace)
    observer.observe(scroller)
    if (scroller.firstElementChild) observer.observe(scroller.firstElementChild)
    scroller.querySelectorAll('[data-fk]').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isStep])

  const activeRing = isStep ? stepRing : ring
  const lastInput = isStep ? (step === 0 ? 'Pointer' : 'Keyboard') : pointerInput ? 'Pointer' : 'Keyboard'
  const ringShown = visible && !!activeRing

  const toggleKey = (event: KeyboardEvent, flip: () => void) => {
    if (!event.isTrusted && (event.key === ' ' || event.key === 'Enter')) flip()
  }

  const field = 'h-9 w-full rounded-lg border border-border bg-background px-3 text-[13px] text-foreground outline-none placeholder:text-muted-foreground'
  const button = 'rounded-lg border border-border bg-card px-3.5 py-2 text-[13px] font-medium text-foreground outline-none'
  const ringStyle = {
    transform: activeRing ? `translate3d(${activeRing.x - extent}px, ${activeRing.y - extent}px, 0)` : undefined,
    width: activeRing ? activeRing.w + extent * 2 : 0,
    height: activeRing ? activeRing.h + extent * 2 : 0,
    borderWidth: ringWidth,
    borderRadius: activeRing ? `calc(${activeRing.r.split(' ')[0] || '0px'} + ${extent}px)` : 0,
    opacity: ringShown ? 1 : 0,
    transition: reduced ? 'opacity 100ms linear' : `transform ${transitionMs}ms cubic-bezier(0.22, 1, 0.36, 1), width ${transitionMs}ms cubic-bezier(0.22, 1, 0.36, 1), height ${transitionMs}ms cubic-bezier(0.22, 1, 0.36, 1), border-radius ${transitionMs}ms ease-out, opacity 100ms linear`,
  }

  const renderSwitch = ({ id, label, description, on, flip, fk }: { id: string; label: string; description: string; on: boolean; flip: () => void; fk: string }) => (
    <div key={id} className="flex items-center justify-between gap-4">
      <div className="min-w-0">
        <div id={`${uid}-${id}`} className={cn('font-medium text-foreground', compact ? 'text-[10px]' : 'text-[13px]')}>{t(label)}</div>
        {compact ? null : <div className="text-xs text-muted-foreground">{t(description)}</div>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={`${uid}-${id}`}
        data-fk={fk}
        data-demo={fk}
        onClick={flip}
        onKeyDown={(event) => toggleKey(event, flip)}
        className={cn('relative shrink-0 rounded-full outline-none transition-colors duration-150', compact ? 'h-4 w-7' : 'h-6 w-11', on ? 'bg-accent-blue' : 'bg-muted-foreground/40')}
      >
        <span className={cn('absolute top-0.5 left-0.5 rounded-full bg-white shadow-sm transition-transform duration-150', compact ? 'size-3' : 'size-5', on && (compact ? 'translate-x-3' : 'translate-x-5'))} />
      </button>
    </div>
  )

  return (
    <div className={cn('relative size-full', compact ? 'p-2' : 'p-4')} onPointerDownCapture={() => setModality(true)} onKeyDownCapture={() => setModality(false)}>
      <div className="relative flex size-full flex-col overflow-hidden rounded-xl bg-card shadow-[var(--ring-card)]">
        <div
          ref={scrollerRef}
          data-demo="scroller"
          onFocus={onFocus}
          onBlur={onBlur}
          className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain"
          style={{ scrollPaddingTop: pad, scrollPaddingBottom: scrollPadding ? extent + 8 : 0 }}
        >
          <header
            data-demo="header"
            className={cn('sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card', compact ? 'h-9 px-3' : 'px-6')}
            style={compact ? undefined : { height: HEADER }}
          >
            <h2 className={cn('font-semibold tracking-tight text-foreground', compact ? 'text-[11px]' : 'text-[15px]')}>{t('Account settings')}</h2>
            <BellIcon className={cn('text-muted-foreground', compact ? 'size-3' : 'size-4')} aria-hidden />
          </header>

          <div className={cn('mx-auto flex max-w-[560px] flex-col', compact ? 'gap-2 px-3 py-2.5' : 'gap-5 px-6 py-6')}>
            <section className="flex items-center gap-3">
              <span className={cn('flex shrink-0 items-center justify-center rounded-full bg-accent-blue-solid font-semibold text-white', compact ? 'size-7 text-[10px]' : 'size-12 text-sm')}>{'MB'}</span>
              <div className="flex items-center gap-2">
                <button type="button" data-fk="change-photo" data-demo="change-photo" className={cn(button, compact && 'px-2 py-1 text-[10px]')}>{t('Change photo')}</button>
                {compact ? null : <button type="button" data-fk="remove-photo" data-demo="remove-photo" className={cn(button, 'border-transparent bg-transparent text-muted-foreground')}>{t('Remove')}</button>}
              </div>
            </section>

            <section className={compact ? 'space-y-1.5' : 'space-y-3'}>
              <div>
                <label htmlFor={`${uid}-name`} className={cn('mb-1 block font-medium text-foreground', compact ? 'text-[10px]' : 'text-xs')}>{t('Display name')}</label>
                <input id={`${uid}-name`} data-fk="name" data-demo="name" defaultValue="Mara Brandt" className={cn(field, compact && 'h-6 px-2 text-[10px]')} />
              </div>
              {compact ? null : (
                <div>
                  <label htmlFor={`${uid}-email`} className="mb-1 block text-xs font-medium text-foreground">{t('Email')}</label>
                  <input id={`${uid}-email`} type="email" data-fk="email" data-demo="email" defaultValue="mara@northwind.example" className={field} />
                </div>
              )}
            </section>

            <section className={cn('rounded-xl bg-background shadow-[var(--ring-card)]', compact ? 'space-y-1.5 p-2' : 'space-y-4 p-4')}>
              {renderSwitch({ id: 'email', label: 'Email notifications', description: 'Receive a summary of activity every morning.', on: emailOn, flip: () => setEmailOn((v) => !v), fk: 'switch-email' })}
              {renderSwitch({ id: 'updates', label: 'Product updates', description: 'Hear about new features and improvements.', on: updatesOn, flip: () => setUpdatesOn((v) => !v), fk: 'switch-updates' })}
            </section>

            {compact ? null : (
              <section className="space-y-2.5">
                <a href={`#${uid}-privacy`} data-fk="policy" data-demo="policy" onClick={(event) => event.preventDefault()} className="inline-flex items-center gap-1 rounded-md text-[13px] font-medium text-accent-blue-text outline-none">
                  {t('Privacy policy')}
                  <ChevronRightIcon className="size-3.5" aria-hidden />
                </a>
                <div>
                  <button type="button" data-fk="export" data-demo="export" className={button}>{t('Export my data')}</button>
                </div>
              </section>
            )}

            <div className={cn('flex items-center justify-end gap-2', compact ? 'pb-1' : 'pt-2 pb-2')}>
              <button type="button" data-fk="cancel" data-demo="cancel" className={cn(button, compact && 'px-2 py-1 text-[10px]')}>{t('Cancel')}</button>
              <button type="button" data-fk="save" data-demo="save" className={cn(button, 'border-transparent bg-foreground text-background', compact && 'px-2 py-1 text-[10px]')}>{t('Save changes')}</button>
            </div>
          </div>

          <span
            data-demo="ring"
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 z-[5] box-border border-solid border-focus"
            style={ringStyle}
          />
        </div>

        <div className={cn('flex shrink-0 items-center justify-between border-t border-border bg-muted/50 text-muted-foreground', compact ? 'px-2.5 py-1 text-[9px]' : 'px-4 py-2 text-xs')} data-demo="modality">
          <span className="inline-flex items-center gap-1.5">
            {lastInput === 'Keyboard' ? <KeyboardIcon className="size-3.5" aria-hidden /> : <MousePointer2Icon className="size-3.5" aria-hidden />}
            {t.rich('Last input: <b>{input}</b>', { b: (children) => <b className="font-semibold text-foreground">{children}</b> }, { input: t(lastInput) })}
          </span>
          <span>
            {visible
              ? ringShown
                ? t.rich(':focus-visible · ring <b>shown</b>', { b: (children) => <b className="font-semibold text-foreground">{children}</b> })
                : t.rich(':focus-visible · ring <b>hidden</b>', { b: (children) => <b className="font-semibold text-foreground">{children}</b> })
              : t.rich('outline: none · ring <b>never shown</b>', { b: (children) => <b className="font-semibold text-foreground">{children}</b> })}
          </span>
        </div>
      </div>
    </div>
  )
}

export const script: ScriptFactory<FocusVisibleConfig> = (b, { config, variant, size }) => {
  const baseline = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.8, 0.8] }),
      ...b.click('[data-demo="change-photo"]', { moveDuration: 600 }),
      b.wait(500),
      b.tab(),
      b.tab(),
      b.tab(),
      b.key(' '),
      b.tab(),
      b.wait(500),
    ]
  }
  return [
    b.mark('Pointer'),
    b.caption(baseline ? 'Without a focus style, the focused element is invisible' : 'Clicking a button does not draw a focus ring'),
    b.pointer('mouse', { at: [0.7, 0.3] }),
    ...b.click('[data-demo="change-photo"]', { moveDuration: 800 }),
    b.notice(baseline ? 'Focus is here, but nothing shows it' : 'Focused by mouse: no ring', { target: '[data-demo="modality"]', placement: 'top', hold: 2200 }),
    b.wait(1000),
    b.mark('Keyboard'),
    b.caption(baseline ? 'Keyboard users cannot tell where they are' : 'Tab switches to keyboard input: the ring appears and moves'),
    b.tab({ hold: 50 }),
    b.tab({ hold: 50 }),
    b.notice(baseline ? 'Nothing marks the focused field' : config.transitionMs > 0 ? 'The ring glides to the next control' : 'The ring is on the next control at once', { target: '[data-demo="name"]', placement: 'right', hold: 2200 }),
    b.tab({ hold: 50 }),
    b.tab({ hold: 50 }),
    b.key(' '),
    b.tab({ hold: 50 }),
    b.mark('Not obscured'),
    b.caption(config.scrollPadding ? 'The container scrolls so the sticky header never covers the focus' : 'Without scroll padding, the sticky header can cover the focus'),
    b.tab({ hold: 50 }),
    b.tab({ hold: 50 }),
    b.tab({ hold: 50 }),
    b.tab({ hold: 50 }),
    b.notice(config.scrollPadding ? 'Scroll padding keeps the focused control clear of the header' : 'The browser counts what lies under the header as visible', { target: '[data-demo="header"]', placement: 'bottom', hold: 2400 }),
    b.wait(1400),
    b.caption(null),
  ]
}
