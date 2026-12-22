import { useRef, useState } from 'react'
import { focusWithin, showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { AvatarStackConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const PEOPLE: Array<{ initials: string; name: string; role: string; hue: number }> = [
  { initials: 'MB', name: 'Mara Brandt', role: 'Design lead', hue: 255 },
  { initials: 'JW', name: 'Jonas Weber', role: 'Engineer', hue: 200 },
  { initials: 'PN', name: 'Priya Nair', role: 'Product manager', hue: 150 },
  { initials: 'TR', name: 'Tomás Rivera', role: 'Researcher', hue: 35 },
  { initials: 'HF', name: 'Hannah Fischer', role: 'Content designer', hue: 330 },
  { initials: 'EB', name: 'Ethan Brooks', role: 'Engineer', hue: 85 },
  { initials: 'SM', name: 'Sofia Marino', role: 'Designer', hue: 285 },
  { initials: 'LO', name: 'Liam O’Connor', role: 'QA engineer', hue: 15 },
]

const AVATAR = '[data-demo="avatar"]'

export const steps: StepDefinition[] = [
  { title: 'Collapsed stack', description: 'Avatars overlap so that many people fit into a small space. A “+N” chip stands for everyone who is not shown.', highlight: '[data-demo="stack"]', property: 'translateX(i × (size − overlap))' },
  { title: 'Fan-out', description: 'On hover, focus or click, every avatar moves to its own slot. The container has a fixed width, so nothing around the stack moves.', highlight: '[data-demo="stack"]', property: 'translateX(i × (size + gap))' },
  { title: 'Individual target', description: 'Each avatar is now a separate button. The one under the pointer or focus lifts slightly and shows a tooltip with the person’s name.', highlight: '[data-demo="avatar"][data-index="2"]', property: 'tooltip + translateY(-3px)' },
  { title: 'Selection', description: 'Activating an avatar acts on that person only, for example opening their profile. The state is shown with a ring and in the header.', highlight: '[data-demo="avatar"][data-index="2"]', property: 'aria-pressed="true"' },
  { title: 'Collapse', description: 'When the pointer and focus leave (or Escape is pressed), the avatars move back in reverse order and the stack is compact again.', highlight: '[data-demo="stack"]', property: 'translateX → overlapped' },
]

export default function AvatarStackDemo({ config, mode, variant, step, size }: DemoProps<AvatarStackConfig>) {
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const interactive = variant === 'enhanced'
  const isStep = mode === 'step'
  const rootRef = useRef<HTMLDivElement>(null)
  const stackRef = useRef<HTMLDivElement>(null)
  const keyboardRef = useRef(false)

  const [pointerIn, setPointerIn] = useState(false)
  const [focusIn, setFocusIn] = useState(false)
  const [clickExpanded, setClickExpanded] = useState(false)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)
  const [focusIdx, setFocusIdx] = useState<number | null>(null)
  const [selected, setSelected] = useState<number | null>(null)

  const hoverMode = config.trigger === 'hover'
  const visible = Math.min(config.maxVisible, PEOPLE.length - 1)
  const hidden = PEOPLE.slice(visible)
  const count = visible + 1 // avatars + overflow chip

  const diameter = compact ? 32 : 44
  const step0 = diameter - config.overlap
  const step1 = diameter + config.gap
  const width = (count - 1) * step1 + diameter

  const expanded = !interactive
    ? false
    : isStep
      ? step >= 1 && step <= 3
      : hoverMode
        ? pointerIn || focusIn
        : clickExpanded
  const activeIdx = !interactive ? null : isStep ? (step >= 2 && step <= 3 ? 2 : null) : (focusIdx ?? hoverIdx)
  const selectedIdx = isStep ? (step === 3 ? 2 : null) : selected
  const stagger = reduced ? 0 : config.stagger
  const duration = reduced ? 120 : config.duration

  const collapsedWidth = (count - 1) * step0 + diameter
  const base = expanded ? 0 : compact ? (width - collapsedWidth) / 2 : width - collapsedWidth
  const xFor = (i: number) => base + i * (expanded ? step1 : step0)
  const ring = compact ? 'var(--canvas)' : 'var(--card)'

  const collapse = () => {
    setClickExpanded(false)
    setHoverIdx(null)
    setFocusIdx(null)
  }

  const focusItem = (i: number) => {
    const buttons = stackRef.current?.querySelectorAll<HTMLButtonElement>('button')
    buttons?.[Math.max(0, Math.min(count - 1, i))]?.focus({ preventScroll: true })
  }

  const activate = (i: number) => {
    if (!interactive) return
    if (!hoverMode && !clickExpanded) {
      setClickExpanded(true)
      return
    }
    if (i < visible) setSelected((current) => (current === i ? null : i))
    else if (!hoverMode) setClickExpanded(false)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    keyboardRef.current = true
    const current = focusIdx ?? 0
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusItem(current + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusItem(current - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusItem(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusItem(count - 1)
    } else if (event.key === 'Escape') {
      event.stopPropagation()
      collapse()
      focusWithin(event.currentTarget)?.blur()
    }
  }

  const tooltipFor = (i: number) => {
    if (i < visible) return { title: PEOPLE[i].name, subtitle: t(PEOPLE[i].role) }
    return { title: t('{count} more', { count: hidden.length }), subtitle: hidden.map((p) => p.name.split(' ')[0]).join(', ') }
  }

  const header = isStep ? selectedIdx : (selectedIdx ?? (expanded ? activeIdx : null))
  const subtitle = header !== null && header < visible ? t('{name} · {role}', { name: PEOPLE[header].name, role: t(PEOPLE[header].role) }) : t('{count} members', { count: PEOPLE.length })

  const stack = (
    <div
      ref={stackRef}
      data-demo="stack"
      role="group"
      aria-label={t('Project members')}
      aria-expanded={interactive ? expanded : undefined}
      className="relative shrink-0"
      style={{ width, height: diameter }}
      onPointerEnter={() => interactive && setPointerIn(true)}
      onPointerLeave={() => {
        setPointerIn(false)
        setHoverIdx(null)
      }}
      onFocus={() => setFocusIn(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocusIn(false)
          setFocusIdx(null)
        }
      }}
      onKeyDown={interactive ? onKeyDown : undefined}
    >
      {Array.from({ length: count }, (_, i) => {
        const isChip = i === visible
        const person = isChip ? null : PEOPLE[i]
        const isActive = activeIdx === i && expanded
        const delayIndex = expanded ? i : count - 1 - i
        const style = {
          width: diameter,
          height: diameter,
          zIndex: isActive ? count + 1 : count - i,
          transform: `translateX(${xFor(i)}px) translateY(${isActive ? -3 : 0}px) scale(${isActive ? 1.08 : 1})`,
          transition: `transform ${duration}ms cubic-bezier(0.34, 1.35, 0.64, 1) ${delayIndex * stagger}ms`,
          boxShadow: `0 0 0 2px ${ring}${selectedIdx === i ? ', 0 0 0 4px var(--accent-blue)' : ''}${focusIdx === i && keyboardRef.current ? ', 0 0 0 4px var(--focus)' : ''}`,
          ...(person
            ? { background: `oklch(0.9 0.06 ${person.hue})`, color: `oklch(0.36 0.1 ${person.hue})` }
            : {}),
        } as const
        const className = cn(
          'absolute top-0 left-0 grid place-items-center rounded-full font-semibold outline-none',
          compact ? 'text-[10px]' : 'text-[13px]',
          isChip && 'bg-muted text-muted-foreground',
        )
        const label = isChip ? `+${hidden.length}` : person!.initials
        if (!interactive) {
          return (
            <span key={i} data-index={i} className={className} style={style} aria-hidden>
              {label}
            </span>
          )
        }
        return (
          <button
            key={i}
            type="button"
            data-demo={isChip ? 'overflow' : 'avatar'}
            data-index={i}
            aria-pressed={isChip ? undefined : selectedIdx === i}
            className={className}
            style={style}
            onPointerEnter={() => setHoverIdx(i)}
            onPointerLeave={() => setHoverIdx((current) => (current === i ? null : current))}
            onPointerDown={() => (keyboardRef.current = false)}
            onFocus={(event) => {
              // A focus that arrives by Tab shows its ring at once; one that follows a press does not.
              keyboardRef.current = showsFocus(event.currentTarget)
              setFocusIdx(i)
            }}
            onClick={() => activate(i)}
          >
            <span aria-hidden>{label}</span>
            <span className="sr-only">{isChip ? t('{count} more members: {names}', { count: hidden.length, names: hidden.map((p) => p.name).join(', ') }) : t('{name}, {role}', { name: person!.name, role: t(person!.role) })}</span>
          </button>
        )
      })}
      {/* Tooltip, positioned inside the demo (no portal) */}
      {interactive && expanded && activeIdx !== null ? (
        <div
          role="tooltip"
          data-demo="tooltip"
          className="pointer-events-none absolute z-50 -translate-x-1/2 rounded-lg bg-primary px-2.5 py-1.5 text-center whitespace-nowrap text-primary-foreground shadow-popover"
          style={{ left: xFor(activeIdx) + diameter / 2, bottom: diameter + (compact ? 8 : 12) }}
        >
          <div className={cn('font-medium', compact ? 'text-[9px] leading-3' : 'text-[12px] leading-4')}>{tooltipFor(activeIdx).title}</div>
          <div className={cn('opacity-70', compact ? 'text-[8px] leading-3' : 'text-[11px] leading-4')}>{tooltipFor(activeIdx).subtitle}</div>
        </div>
      ) : null}
    </div>
  )

  return (
    <div
      ref={rootRef}
      data-demo="root"
      className="relative flex size-full items-center justify-center overflow-hidden"
      onPointerDown={(event) => {
        if (!hoverMode && clickExpanded && !stackRef.current?.contains(event.target as Node)) collapse()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') collapse()
      }}
    >
      {compact ? (
        <div className="flex flex-col items-center gap-3 pt-6">
          <div className="text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Project members')}</div>
          {stack}
        </div>
      ) : (
        <div className="flex w-[min(640px,92%)] items-center justify-between gap-6 rounded-2xl border border-border bg-card px-6 py-5 shadow-md">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Project')}</div>
            <div className="mt-0.5 truncate text-[17px] font-semibold tracking-tight">{'Design System'}</div>
            <div data-demo="subtitle" className="mt-0.5 h-5 truncate text-[13px] text-muted-foreground">{subtitle}</div>
          </div>
          {stack}
        </div>
      )}
    </div>
  )
}

export const script: ScriptFactory<AvatarStackConfig> = (b, { config, variant, size }) => {
  const hover = config.trigger === 'hover'
  const settle = config.duration + config.stagger * 6 + 150
  const avatar = (index: number) => ({ selector: AVATAR, index })
  // The fourth person is behind the "+N" chip when only three are shown.
  const other = config.maxVisible > 3 ? 3 : 0
  if (variant === 'baseline' && size !== 'card') {
    // The static stack has no buttons: the same gestures land on the stack and nothing responds.
    const spot = (x: number) => ({ selector: '[data-demo="stack"]', anchor: [x, 0.5] as [number, number] })
    return [
      b.mark('Collapsed'),
      b.caption(config.overlap > 0 ? 'Many people, little space: the avatars overlap' : 'Without an overlap, the avatars stand side by side'),
      b.pointer('mouse', { at: [0.9, 0.9] }),
      b.wait(600),
      b.mark(hover ? 'Hover' : 'Click'),
      b.caption(hover ? 'Hovering the stack changes nothing' : 'Clicking the stack changes nothing'),
      ...(hover ? [b.moveTo(spot(0.2), { duration: 1000 })] : b.click(spot(0.2), { moveDuration: 1000 })),
      b.wait(settle),
      b.notice(config.overlap > 0 ? 'The avatars stay overlapped: small, partly hidden faces' : 'The avatars stay as they are: small faces without a name', { target: '[data-demo="stack"]', placement: 'bottom', hold: 2600 }),
      b.mark('Individual targets'),
      b.caption('No one can be picked out or named'),
      b.moveTo(spot(0.3), { duration: 700 }),
      b.wait(1200),
      ...b.click(spot(0.4), { moveDuration: 600 }),
      b.wait(1100),
      b.mark('Keyboard'),
      b.caption('The keyboard cannot reach anyone in the stack'),
      b.wait(2400),
      b.mark('Collapse'),
      b.caption('Nothing to collapse: the stack never changed'),
      b.wait(settle + 600),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.85] }),
      ...(hover
        ? [b.moveTo(avatar(1), { duration: 650 }), b.wait(settle), b.moveTo(avatar(3), { duration: 600 }), b.wait(500), b.moveTo({ at: [0.1, 0.9] }, { duration: 600 }), b.wait(settle)]
        : [...b.click(avatar(1), { moveDuration: 650 }), b.wait(settle), b.moveTo(avatar(3), { duration: 600 }), b.wait(500), ...b.click(avatar(3)), b.wait(400), b.key('Escape'), b.wait(settle)]),
    ]
  }
  return [
    b.mark('Collapsed'),
    b.caption(config.overlap > 0 ? 'Many people, little space: the avatars overlap' : 'Without an overlap, the avatars stand side by side'),
    b.pointer('mouse', { at: [0.9, 0.9] }),
    b.wait(600),
    b.mark(hover ? 'Hover' : 'Click'),
    b.caption(hover ? 'Hovering the stack fans it out' : 'Clicking the stack fans it out'),
    ...(hover ? [b.moveTo(avatar(1), { duration: 1000 })] : b.click(avatar(1), { moveDuration: 1000 })),
    b.wait(settle),
    b.notice('Every avatar moves to its own slot; the container keeps its width so nothing around it shifts', { target: '[data-demo="stack"]', placement: 'bottom', hold: 2600 }),
    b.mark('Individual targets'),
    b.caption('Each person is now a separate target with a tooltip'),
    b.moveTo(avatar(2), { duration: 700 }),
    b.wait(700),
    b.notice('The avatar under the pointer lifts and shows a name tooltip', { target: avatar(2), placement: 'bottom', hold: 2200 }),
    b.moveTo(avatar(other), { duration: 600 }),
    b.wait(500),
    ...b.click(avatar(other), { moveDuration: 300 }),
    b.wait(600),
    b.mark('Keyboard'),
    b.caption('The same works from the keyboard'),
    b.focus(avatar(0)),
    b.wait(300),
    b.key('ArrowRight'),
    b.key('ArrowRight'),
    b.notice('Arrow keys move between people; focus also expands the stack', { target: '[data-demo="stack"]', placement: 'top', hold: 2200 }),
    b.wait(500),
    b.mark('Collapse'),
    b.caption('The stack collapses again'),
    ...(hover ? [b.key('Escape'), b.moveTo({ at: [0.12, 0.86] }, { duration: 800 })] : [b.key('Escape')]),
    b.wait(settle + 600),
    b.hidePointer(),
    b.caption(null),
  ]
}
