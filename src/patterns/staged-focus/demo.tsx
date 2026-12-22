import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import {
  ArrowRightIcon,
  CornerDownLeftIcon,
  DownloadIcon,
  FilePlusIcon,
  FileTextIcon,
  FolderIcon,
  HistoryIcon,
  HomeIcon,
  LayersIcon,
  LinkIcon,
  MoonIcon,
  SearchIcon,
  SettingsIcon,
  Share2Icon,
  UserPlusIcon,
  ActivityIcon,
} from 'lucide-react'
import { useLatest, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps, StepDefinition } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { StagedFocusConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const FILES: Array<[string, string, string]> = [
  ['Design System.fig', 'Edited 2 hours ago', 'Figma'],
  ['Monthly Report.pdf', 'Edited yesterday', 'PDF'],
  ['Product Roadmap.md', 'Edited 3 days ago', 'Markdown'],
  ['Project Assets', 'Edited last week', 'Folder'],
  ['Brand Guidelines.pdf', 'Edited 2 weeks ago', 'PDF'],
]

const COMMANDS = [
  { id: 'new', label: 'New document', icon: FilePlusIcon, keys: 'N' },
  { id: 'recent', label: 'Open recent…', icon: HistoryIcon, keys: 'R' },
  { id: 'export', label: 'Export as PDF', icon: DownloadIcon, keys: 'E' },
  { id: 'theme', label: 'Toggle dark mode', icon: MoonIcon, keys: 'D' },
  { id: 'invite', label: 'Invite teammates', icon: UserPlusIcon, keys: 'I' },
]

const PEOPLE: Array<[string, string, string, number]> = [
  ['MB', 'Mara Brandt', 'Can edit', 255],
  ['JW', 'Jonas Weber', 'Can comment', 150],
  ['PN', 'Priya Nair', 'Can view', 330],
]

export const steps: StepDefinition[] = [
  { title: 'Resting interface', description: 'Everything on the screen competes equally for attention. The user has just asked for something new.', highlight: '[data-demo="app"]', property: 'attention: distributed' },
  { title: 'Dim', description: 'A scrim fades in over the interface. Lowering the contrast of everything else is the first and cheapest way to say “look elsewhere”.', highlight: '[data-demo="scrim"]', property: 'opacity: 0 → scrim' },
  { title: 'Blur', description: 'The background is blurred slightly, which removes detail that would still draw the eye.', highlight: '[data-demo="app"]', property: 'filter: blur()' },
  { title: 'Elevate', description: 'The focused surface rises: it fades in, grows from slightly smaller and gains a larger shadow, so it reads as the nearest layer.', highlight: '[data-demo="panel"]', property: 'transform + box-shadow' },
  { title: 'Stagger content', description: 'The contents appear one after another, top to bottom, which guides the reading order.', highlight: '[data-demo="panel"]', property: 'transition-delay: i × stagger' },
]

export default function StagedFocusDemo({ config, mode, variant, step, size }: DemoProps<StagedFocusConfig>) {
  const compact = size === 'card'
  const reduced = useReducedMotionAlternative()
  const staged = variant === 'enhanced' && !reduced
  const isStep = mode === 'step'
  const palette = config.scene === 'palette'

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const results = COMMANDS.filter((c) => t(c.label).toLowerCase().includes(query.trim().toLowerCase()))
  const safeActive = Math.min(active, Math.max(0, results.length - 1))

  const level = isStep
    ? { dim: step >= 1, blur: step >= 2, panel: step >= 3, items: step >= 4 }
    : { dim: open, blur: open, panel: open, items: open }
  const opening = isStep ? true : open
  const { duration, stagger, elevation } = config
  const dur = (ms: number) => (staged ? ms : 0)

  // Delays apply only while opening so closing is quick and uniform.
  const delay = (fraction: number) => (opening && !isStep ? duration * fraction : 0)
  const itemStyle = (index: number): CSSProperties => ({
    opacity: level.items || !staged ? 1 : 0,
    transform: level.items || !staged ? 'none' : 'translateY(8px)',
    transition: `opacity ${dur(duration * 0.7)}ms ease-out ${opening ? (isStep ? index * stagger : duration * 0.55 + index * stagger) : 0}ms, transform ${dur(duration * 0.7)}ms cubic-bezier(0.22, 1, 0.36, 1) ${opening ? (isStep ? index * stagger : duration * 0.55 + index * stagger) : 0}ms`,
  })

  const openSurface = () => {
    if (isStep) return
    setOpen(true)
    setQuery('')
    setActive(0)
  }
  // The app behind the surface is inert until the commit that closes it, so the trigger takes the focus back
  // in an effect after that commit (a focus() call in the handler itself would be ignored).
  const returnFocus = useRef(false)
  const closeSurface = (focusTrigger = true) => {
    setOpen(false)
    if (focusTrigger && !isStep) returnFocus.current = true
  }
  const run = () => closeSurface()

  // Focus the surface when it opens.
  const latest = useLatest({ palette })
  useEffect(() => {
    if (!open) return
    const target = latest.current.palette ? inputRef.current : panelRef.current?.querySelector<HTMLElement>('input')
    target?.focus({ preventScroll: true })
  }, [open, latest])

  useEffect(() => {
    if (open || !returnFocus.current) return
    returnFocus.current = false
    triggerRef.current?.focus({ preventScroll: true })
  }, [open])

  let index = 0
  const next = () => index++

  const dimOpacity = staged ? config.dimming : 0
  const panelVisible = level.panel
  const panelTransform = !staged || !elevation ? 'none' : panelVisible ? 'none' : 'translateY(14px) scale(0.965)'
  const panelShadow = staged && elevation ? 'var(--shadow-dialog)' : 'var(--shadow-popover)'

  return (
    <div className="relative size-full overflow-hidden text-foreground" data-demo="root">
      {/* The interface being focused away from */}
      <div
        data-demo="app"
        inert={level.panel && !isStep ? true : undefined}
        className="absolute inset-0 flex"
        style={{
          filter: staged && level.blur && config.blur > 0 ? `blur(${config.blur}px)` : 'none',
          transform: staged && elevation && level.blur ? 'scale(0.985)' : 'none',
          transition: `filter ${dur(duration)}ms ease-out ${delay(0.08)}ms, transform ${dur(duration)}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay(0.08)}ms`,
        }}
      >
        {!compact ? (
          <aside className="flex w-[168px] shrink-0 flex-col gap-0.5 border-r border-border bg-card/60 p-3">
            <div className="mb-3 flex items-center gap-2 px-1.5 text-[13px] font-semibold tracking-tight">
              <span className="grid size-5 place-items-center rounded-md bg-accent-blue text-white"><LayersIcon className="size-3" /></span>
              {'Northwind'}
            </div>
            {[
              [HomeIcon, 'Overview'],
              [FileTextIcon, 'Documents'],
              [ActivityIcon, 'Activity'],
              [SettingsIcon, 'Settings'],
            ].map(([Icon, label], i) => {
              const I = Icon as typeof HomeIcon
              return (
                <div key={label as string} className={cn('flex items-center gap-2 rounded-md px-2 py-1.5 text-[12px]', i === 1 ? 'bg-muted font-medium' : 'text-muted-foreground')}>
                  <I className="size-3.5" />
                  {t(label as string)}
                </div>
              )
            })}
          </aside>
        ) : null}
        <main className={cn('flex min-w-0 flex-1 flex-col', compact ? 'p-3' : 'p-6')}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className={cn('font-semibold tracking-tight', compact ? 'text-[12px]' : 'text-base')}>{t('Documents')}</div>
              {!compact ? <div className="text-[12px] text-muted-foreground">{t.n(FILES.length, '{count} item · Team workspace', '{count} items · Team workspace')}</div> : null}
            </div>
            <button
              ref={triggerRef}
              type="button"
              data-demo="trigger"
              onClick={openSurface}
              className={cn(
                'inline-flex items-center gap-2 rounded-lg border border-border bg-card font-medium shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-focus',
                compact ? 'h-6 px-2 text-[10px]' : 'h-8 px-3 text-[12px]',
              )}
            >
              {palette ? <SearchIcon className={compact ? 'size-3' : 'size-3.5'} /> : <Share2Icon className={compact ? 'size-3' : 'size-3.5'} />}
              {palette ? t('Search') : t('Share')}
              {palette && !compact ? <kbd className="rounded bg-muted px-1.5 py-0.5 font-sans text-[10px] text-muted-foreground">⌘K</kbd> : null}
            </button>
          </div>
          <div className={cn('mt-3 flex flex-col overflow-hidden rounded-xl border border-border bg-card', compact && 'mt-2')}>
            {FILES.slice(0, compact ? 4 : 5).map(([name, meta, kind], i) => (
              <div key={name} className={cn('flex items-center gap-3', compact ? 'px-2 py-1.5' : 'px-3.5 py-2.5', i > 0 && 'border-t border-border')}>
                <span className={cn('grid shrink-0 place-items-center rounded-md bg-muted text-muted-foreground', compact ? 'size-5' : 'size-7')}>
                  {kind === 'Folder' ? <FolderIcon className={compact ? 'size-3' : 'size-3.5'} /> : <FileTextIcon className={compact ? 'size-3' : 'size-3.5'} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className={cn('truncate font-medium', compact ? 'text-[10px]' : 'text-[13px]')}>{name}</div>
                  {!compact ? <div className="text-[11px] text-muted-foreground">{t(meta)}</div> : null}
                </div>
                {!compact ? <span className="text-[11px] text-muted-foreground">{t(kind)}</span> : null}
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* Stage 1: scrim */}
      <div
        data-demo="scrim"
        aria-hidden
        className="absolute inset-0 bg-black"
        style={{
          opacity: level.dim ? dimOpacity : 0,
          pointerEvents: open && !isStep ? 'auto' : 'none',
          transition: `opacity ${dur(duration)}ms ease-out`,
        }}
        onClick={() => closeSurface()}
      />

      {/* Stages 3 and 4: the focused surface */}
      <div
        ref={panelRef}
        data-demo="panel"
        role="dialog"
        aria-modal="true"
        aria-label={palette ? t('Command palette') : t('Share project')}
        aria-hidden={!panelVisible}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.stopPropagation()
            closeSurface()
          }
        }}
        className={cn(
          'absolute left-1/2 -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground',
          palette ? (compact ? 'top-[14%] w-[84%]' : 'top-[15%] w-[min(520px,84%)]') : compact ? 'top-[12%] w-[78%]' : 'top-[11%] w-[min(460px,84%)]',
        )}
        style={{
          opacity: panelVisible || !staged ? (panelVisible ? 1 : 0) : 0,
          visibility: panelVisible ? 'visible' : 'hidden',
          transform: panelTransform,
          boxShadow: panelShadow,
          transition: staged
            ? `opacity ${duration * 0.8}ms ease-out ${delay(0.3)}ms, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay(0.3)}ms, visibility 0s linear ${panelVisible ? '0ms' : `${duration * 0.8}ms`}`
            : 'none',
        }}
      >
        {palette ? (
          <div>
            <div className={cn('flex items-center gap-2.5 border-b border-border', compact ? 'px-2.5 py-2' : 'px-4 py-3')} style={itemStyle(next())}>
              <SearchIcon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3' : 'size-4')} />
              <input
                ref={inputRef}
                data-demo="input"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActive(0)
                }}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault()
                    setActive((safeActive + 1) % Math.max(1, results.length))
                  } else if (event.key === 'ArrowUp') {
                    event.preventDefault()
                    setActive((safeActive - 1 + results.length) % Math.max(1, results.length))
                  } else if (event.key === 'Enter' && results[safeActive]) {
                    event.preventDefault()
                    run()
                  }
                }}
                placeholder={t('Type a command or search…')}
                aria-label={t('Search commands')}
                className={cn('min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground', compact ? 'text-[10px]' : 'text-[14px]')}
              />
              {!compact ? <kbd className="rounded bg-muted px-1.5 py-0.5 font-sans text-[10px] text-muted-foreground">{'esc'}</kbd> : null}
            </div>
            <div className={compact ? 'p-1' : 'p-1.5'}>
              <div className={cn('font-semibold tracking-[0.05em] text-muted-foreground uppercase', compact ? 'px-1.5 py-0.5 text-[7px]' : 'px-2.5 py-1.5 text-[10px]')} style={itemStyle(next())}>
                {query ? t('Results') : t('Suggestions')}
              </div>
              {results.slice(0, compact ? 3 : 5).map((command, i) => {
                const Icon = command.icon
                const isActive = i === safeActive
                return (
                  <div
                    key={command.id}
                    role="option"
                    aria-selected={isActive}
                    data-demo="command"
                    onPointerEnter={() => setActive(i)}
                    onClick={() => run()}
                    className={cn('flex items-center gap-2.5 rounded-lg', compact ? 'px-1.5 py-1 text-[10px]' : 'px-2.5 py-2 text-[13px]', isActive && 'bg-muted')}
                    style={itemStyle(next())}
                  >
                    <Icon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3' : 'size-4')} />
                    <span className="flex-1 truncate">{t(command.label)}</span>
                    {!compact ? <kbd className="rounded bg-background px-1.5 py-0.5 font-sans text-[10px] text-muted-foreground ring-1 ring-border">⌘{command.keys}</kbd> : null}
                  </div>
                )
              })}
              {results.length === 0 ? <div className="px-2.5 py-5 text-center text-[12px] text-muted-foreground">{t('No commands found')}</div> : null}
            </div>
            {!compact ? (
              <div className="flex items-center gap-4 border-t border-border bg-muted/40 px-4 py-2 text-[11px] text-muted-foreground" style={itemStyle(next())}>
                <span>{t('↑↓ Navigate')}</span>
                <span className="inline-flex items-center gap-1"><CornerDownLeftIcon className="size-3" /> {t('Select')}</span>
                <span>{t('Esc Close')}</span>
              </div>
            ) : null}
          </div>
        ) : (
          <div className={compact ? 'p-3' : 'p-5'}>
            <div style={itemStyle(next())}>
              <div className={cn('font-semibold tracking-tight', compact ? 'text-[11px]' : 'text-[16px]')}>{t('Share “Design System”')}</div>
              {!compact ? <div className="mt-0.5 text-[12px] text-muted-foreground">{t('Invite people or copy a link to this project.')}</div> : null}
            </div>
            <div className={cn('flex items-center gap-2', compact ? 'mt-2' : 'mt-4')} style={itemStyle(next())}>
              <input
                data-demo="input"
                aria-label={t('Email address')}
                placeholder={t('name@company.com')}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className={cn('min-w-0 flex-1 rounded-lg border border-input bg-background outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-6 px-2 text-[10px]' : 'h-9 px-3 text-[13px]')}
              />
              <span className={cn('inline-flex items-center rounded-lg bg-primary font-medium text-primary-foreground', compact ? 'h-6 px-2 text-[10px]' : 'h-9 px-3.5 text-[12px]')}>{t('Invite')}</span>
            </div>
            <div className={compact ? 'mt-2 space-y-1' : 'mt-4 space-y-1'}>
              {PEOPLE.slice(0, compact ? 2 : 3).map(([initials, name, role, hue]) => (
                <div key={name} className="flex items-center gap-2.5" style={itemStyle(next())}>
                  <span
                    className={cn('grid shrink-0 place-items-center rounded-full font-semibold', compact ? 'size-4 text-[7px]' : 'size-7 text-[10px]')}
                    style={{ background: `oklch(0.9 0.06 ${hue})`, color: `oklch(0.38 0.1 ${hue})` }}
                  >
                    {initials}
                  </span>
                  <span className={cn('flex-1 truncate font-medium', compact ? 'text-[9px]' : 'text-[13px]')}>{name}</span>
                  <span className={cn('text-muted-foreground', compact ? 'text-[8px]' : 'text-[12px]')}>{t(role)}</span>
                </div>
              ))}
            </div>
            <div className={cn('flex items-center justify-between', compact ? 'mt-2' : 'mt-5')} style={itemStyle(next())}>
              <span className={cn('inline-flex items-center gap-1.5 text-muted-foreground', compact ? 'text-[8px]' : 'text-[12px]')}><LinkIcon className={compact ? 'size-2.5' : 'size-3.5'} />{t('Copy link')}</span>
              <button
                type="button"
                data-demo="dismiss"
                onClick={() => closeSurface()}
                className={cn('inline-flex items-center gap-1 rounded-lg border border-border bg-card font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-5 px-2 text-[9px]' : 'h-8 px-3 text-[12px]')}
              >
                {t('Done')} <ArrowRightIcon className={compact ? 'size-2.5' : 'size-3'} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const TRIGGER = '[data-demo="trigger"]'

export const script: ScriptFactory<StagedFocusConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  const palette = config.scene === 'palette'
  const d = config.duration
  const settle = d + config.stagger * 5 + 200
  const dims = !plain && config.dimming > 0
  const blurs = !plain && config.blur > 0
  const rises = !plain && config.elevation
  const staggers = !plain && config.stagger > 0
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.85, 0.8] }),
      ...b.click(TRIGGER, { moveDuration: 600 }),
      b.wait(settle + 900),
      palette ? b.key('ArrowDown') : b.wait(300),
      b.key('Escape', { target: '[data-demo="input"]' }),
      b.wait(d + 500),
    ]
  }
  return [
    b.mark('Trigger'),
    b.caption(palette ? 'The user opens the command palette' : 'The user opens the share dialog'),
    b.pointer('mouse', { at: [0.88, 0.86] }),
    ...b.click(TRIGGER, { moveDuration: 1000 }),
    b.mark(dims && blurs ? 'Dim and blur' : 'Background'),
    b.caption(dims && blurs ? 'First the background recedes: it dims and blurs' : dims ? 'First the background recedes: it dims' : blurs ? 'First the background recedes: it blurs' : 'The background stays as it is'),
    b.wait(d * 0.45),
    ...(dims || blurs
      ? [
          b.notice(
            dims && blurs
              ? 'The scrim and blur remove contrast and detail from everything that is not the task'
              : dims ? 'The scrim removes contrast from everything that is not the task' : 'The blur removes detail from everything that is not the task',
            { target: '[data-demo="trigger"]', placement: 'left', hold: 2600 },
          ),
        ]
      : plain ? [b.notice('Everything behind the surface competes with it for attention', { target: '[data-demo="trigger"]', placement: 'left', hold: 2600 })] : []),
    b.wait(Math.max(1300, d * 0.7)),
    b.mark(rises ? 'Elevate' : 'Surface'),
    b.caption(plain ? 'The surface pops up in a single frame' : rises ? 'Then the surface rises into place' : 'Then the surface appears'),
    ...(rises ? [b.notice('Shadow and a small scale-up make the surface read as the nearest layer', { target: '[data-demo="panel"]', placement: 'right', hold: 2400 })] : []),
    b.wait(d * 0.6),
    b.mark(staggers ? 'Stagger' : 'Content'),
    b.caption(staggers ? 'Its content appears one item after another' : 'Its content appears all at once'),
    b.wait(config.stagger * 5 + 900),
    ...(staggers ? [b.notice('Staggered items set a reading order from top to bottom', { target: '[data-demo="panel"]', placement: 'bottom', hold: 2400 })] : []),
    b.wait(900),
    ...(palette
      ? [
          b.mark('Use it'),
          b.caption('The palette is immediately usable'),
          b.type('[data-demo="input"]', 'ex', { perChar: 140 }),
          b.wait(500),
          b.key('Enter'),
        ]
      : [
          b.mark('Dismiss'),
          b.caption(plain ? 'Dismissing makes it vanish just as abruptly' : 'Dismissing reverses the sequence'),
          ...b.click('[data-demo="dismiss"]', { moveDuration: 900 }),
        ]),
    b.wait(d + 900),
    b.hidePointer(),
    b.caption(null),
  ]
}
