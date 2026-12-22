import { useId, useState } from 'react'
import type { CSSProperties, FocusEvent, ReactNode } from 'react'
import { FileTextIcon, FolderIcon, HexagonIcon, ImageIcon, MoreHorizontalIcon, PresentationIcon, SearchIcon, Share2Icon, UploadIcon } from 'lucide-react'
import { showsFocus, useReducedMotionAlternative } from '@/engine'
import type { ScriptBuilder, ScriptFactory, ScriptItem } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { HoverFeedbackConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type Kind = 'row' | 'card' | 'icon' | 'primary'

const TREATMENT_LABELS: Record<string, string> = {
  background: 'Background',
  elevation: 'Elevation',
  scale: 'Scale',
  border: 'Border',
  color: 'Colour',
  underline: 'Underline sweep',
  combined: 'Combined',
}

const TREATMENT_PROPERTIES: Record<string, string> = {
  background: 'background-color',
  elevation: 'box-shadow + translateY',
  scale: 'transform: scale()',
  border: 'border-color',
  color: 'color',
  underline: 'transform: scaleX() + transform-origin',
  combined: 'background + border + shadow + translateY + scale',
}

const BASE: Record<Kind, { bg: string; border: string; text: string; shadow: string }> = {
  row: { bg: 'transparent', border: 'transparent', text: 'var(--foreground)', shadow: '0 0 0 rgb(0 0 0 / 0)' },
  card: { bg: 'var(--card)', border: 'var(--border)', text: 'var(--foreground)', shadow: 'var(--shadow-xs)' },
  icon: { bg: 'transparent', border: 'transparent', text: 'var(--muted-foreground)', shadow: '0 0 0 rgb(0 0 0 / 0)' },
  primary: { bg: 'var(--foreground)', border: 'transparent', text: 'var(--background)', shadow: '0 1px 2px rgb(0 0 0 / 0.15)' },
}

const SCALE_FACTOR: Record<Kind, number> = { row: 0.012, card: 0.022, icon: 0.12, primary: 0.035 }
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Computes the inline style of one interactive element for the current treatment. Exported for tests. */
export function feedbackStyle(
  kind: Kind,
  config: HoverFeedbackConfig,
  state: { hovered: boolean; pressed: boolean; enabled: boolean; reduced: boolean },
): CSSProperties {
  const base = BASE[kind]
  const style: CSSProperties = {
    backgroundColor: base.bg,
    borderColor: base.border,
    color: base.text,
    boxShadow: base.shadow,
    transform: 'translateY(0) scale(1)',
  }
  if (!state.enabled) return style
  const i = config.intensity
  const t = config.treatment
  const useBackground = t === 'background' || t === 'combined'
  const useElevation = t === 'elevation' || t === 'combined'
  const useScale = t === 'scale'
  const useBorder = t === 'border' || t === 'combined'
  const useColor = t === 'color'
  let scale = 1
  let lift = 0

  if (state.hovered) {
    if (useBackground) {
      const mix = { row: 6, card: 4, icon: 9, primary: 100 - 22 * i }[kind] * (kind === 'primary' ? 1 : i)
      style.backgroundColor =
        kind === 'primary'
          ? `color-mix(in oklch, var(--foreground) ${clamp(mix, 35, 100)}%, var(--background))`
          : `color-mix(in oklch, var(--foreground) ${clamp(mix, 0, 30)}%, ${base.bg === 'transparent' ? 'transparent' : base.bg})`
      if (kind === 'icon') style.color = 'var(--foreground)'
    }
    if (useElevation) {
      style.boxShadow = `0 ${4 * i}px ${14 * i}px rgb(0 0 0 / ${0.1 + 0.04 * i}), 0 1px 3px rgb(0 0 0 / 0.08), inset 0 1px 0 color-mix(in oklch, var(--foreground) 7%, transparent)`
      if (kind === 'row' || kind === 'icon') {
        style.backgroundColor = 'var(--card)'
        style.borderColor = 'var(--border)'
      }
      if (!state.reduced) lift = 1.5 * i
    }
    if (useScale && !state.reduced) scale = 1 + SCALE_FACTOR[kind] * i
    if (useBorder) {
      style.borderColor = `color-mix(in oklch, var(--accent-blue) ${clamp(70 * i, 20, 100)}%, transparent)`
      if (kind === 'primary') style.boxShadow = `0 0 0 3px color-mix(in oklch, var(--accent-blue) ${clamp(26 * i, 10, 60)}%, transparent)`
      if (t === 'combined' && !state.reduced) lift = 1 * i
    }
    if (t === 'combined' && !state.reduced) scale = 1 + SCALE_FACTOR[kind] * 0.5 * i
    if (useScale && state.reduced) style.backgroundColor = kind === 'primary' ? 'color-mix(in oklch, var(--foreground) 80%, var(--background))' : 'color-mix(in oklch, var(--foreground) 6%, transparent)'
    if (useColor) {
      if (kind === 'primary') {
        // Darkened with black, not with the theme's foreground: white text keeps 4.5 : 1 in both themes.
        style.backgroundColor = `color-mix(in oklch, var(--accent-blue-solid) ${clamp(70 + 30 * (i - 0.5), 55, 100)}%, black)`
        style.color = '#fff'
      } else {
        style.color = `color-mix(in oklch, var(--accent-blue) ${clamp(80 * i, 40, 100)}%, var(--foreground))`
      }
    }
  }
  if (state.pressed && config.pressFeedback) scale *= state.reduced ? 1 : 0.97
  style.transform = `translateY(${-lift}px) scale(${scale})`
  return style
}

function Item({
  kind,
  config,
  enabled,
  reduced,
  className,
  demo,
  label,
  children,
}: {
  kind: Kind
  config: HoverFeedbackConfig
  enabled: boolean
  reduced: boolean
  className?: string
  demo: string
  label: string
  children: ReactNode
}) {
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const style = feedbackStyle(kind, config, { hovered, pressed, enabled, reduced })
  return (
    <button
      type="button"
      data-demo={demo}
      data-hovered={hovered ? 'true' : undefined}
      aria-label={kind === 'icon' ? label : undefined}
      className={cn('border outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus', className)}
      style={{
        ...style,
        transitionProperty: enabled ? 'background-color, border-color, box-shadow, color, transform' : 'none',
        transitionDuration: `${config.duration}ms`,
        transitionTimingFunction: config.easing,
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false)
        setPressed(false)
      }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
    >
      {children}
    </button>
  )
}

/** Underline thickness: 2 px at intensity 1×, in half-pixel steps from 1 to 4 px. */
const underlineThickness = (intensity: number) => Math.min(4, Math.max(1, Math.round(4 * intensity) / 2))

/**
 * The underline of a sweep link. Shown, it grows from the left edge; hidden, it shrinks towards the right edge, so
 * it sweeps through the link. With reduced motion it fades instead. Exported for tests.
 */
export function underlineStyle(config: HoverFeedbackConfig, state: { shown: boolean; enabled: boolean; reduced: boolean }): CSSProperties {
  const height = underlineThickness(config.intensity)
  if (state.reduced)
    return {
      height,
      opacity: state.shown ? 1 : 0,
      transitionProperty: state.enabled ? 'opacity' : 'none',
      transitionDuration: `${Math.min(config.duration, 150)}ms`,
      transitionTimingFunction: 'ease-out',
    }
  return {
    height,
    transform: state.shown ? 'scaleX(1)' : 'scaleX(0)',
    transformOrigin: state.shown ? 'left' : 'right',
    transitionProperty: state.enabled ? 'transform' : 'none',
    transitionDuration: `${config.duration}ms`,
    transitionTimingFunction: config.easing,
  }
}

type LinkProps = { config: HoverFeedbackConfig; enabled: boolean; reduced: boolean; keyboard: boolean; demo: string; href: string; className?: string; children: ReactNode }

/** Hover and keyboard focus, tracked in state: the simulated pointer and scripted Tab presses cannot trigger :hover. */
function useLinkState(keyboard: boolean) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  return {
    hovered,
    ring: focused && keyboard,
    handlers: {
      onClick: (event: { preventDefault: () => void }) => event.preventDefault(),
      onPointerEnter: () => setHovered(true),
      onPointerLeave: () => setHovered(false),
      onFocus: () => setFocused(true),
      onBlur: () => setFocused(false),
    },
  }
}

const LINK_RING = 'outline-2 outline-offset-4 outline-solid outline-focus'

/** A navigation link whose underline sweeps in on hover and keyboard focus. */
function SweepLink({ config, enabled, reduced, keyboard, demo, href, className, children }: LinkProps) {
  const { hovered, ring, handlers } = useLinkState(keyboard)
  const shown = enabled && (hovered || ring)
  return (
    <a
      href={href}
      data-demo={demo}
      data-hovered={hovered ? 'true' : undefined}
      data-underline={shown ? 'shown' : 'hidden'}
      className={cn('relative inline-block rounded-[3px] font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-solid focus-visible:outline-focus', ring && LINK_RING, className)}
      {...handlers}
    >
      {children}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 -bottom-0.5 block rounded-full bg-current" style={underlineStyle(config, { shown, enabled, reduced })} />
    </a>
  )
}

/** A link inside running text: underlined at rest, the underline only gets stronger on hover and focus. */
function TextLink({ config, enabled, keyboard, demo, href, className, children }: LinkProps) {
  const { hovered, ring, handlers } = useLinkState(keyboard)
  const strong = enabled && (hovered || ring)
  return (
    <a
      href={href}
      data-demo={demo}
      data-hovered={hovered ? 'true' : undefined}
      className={cn(
        'rounded-[3px] font-medium text-accent-blue-text underline underline-offset-[3px] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus',
        strong ? 'decoration-accent-blue decoration-2' : 'decoration-accent-blue/50 decoration-1',
        ring && 'outline-2 outline-offset-2 outline-solid outline-focus',
        className,
      )}
      style={{ transitionProperty: enabled ? 'text-decoration-color, text-decoration-thickness' : 'none', transitionDuration: `${Math.min(config.duration, 150)}ms` }}
      {...handlers}
    >
      {children}
    </a>
  )
}

const NAV_LINKS = ['Overview', 'Activity', 'Analytics', 'Settings']
const FOOTER_LINKS = ['Privacy', 'Terms', 'Status', 'Help']

/** The Underline sweep treatment applies to text links, so it gets a surface made of them. */
function LinkSurface({ compact, uid, ...common }: Omit<LinkProps, 'demo' | 'href' | 'children' | 'className'> & { compact: boolean; uid: string }) {
  const href = (label: string) => `#${uid}-${label.toLowerCase().replace(/\s+/g, '-')}`
  const nav = compact ? NAV_LINKS.slice(0, 3) : NAV_LINKS
  const footer = compact ? FOOTER_LINKS.slice(0, 3) : FOOTER_LINKS
  return (
    <div data-demo="links" className={cn('w-full rounded-2xl bg-card text-card-foreground shadow-sm ring-card', compact ? 'max-w-[270px] px-3 py-2.5' : 'max-w-[620px] px-6 py-5 @max-[559px]/demo:px-4')}>
      <div className={cn('flex items-center justify-between border-b border-separator', compact ? 'gap-2 pb-2' : 'gap-4 pb-3')}>
        <span className="flex items-center gap-2 font-semibold tracking-tight">
          <HexagonIcon aria-hidden className={cn('text-accent-blue-text', compact ? 'size-3.5' : 'size-4')} />
          {compact ? null : <span className="text-sm @max-[559px]/demo:hidden">{'Northwind'}</span>}
        </span>
        <nav aria-label={t('Primary')}>
          <ul className={cn('flex items-center', compact ? 'gap-3' : 'gap-5 @max-[559px]/demo:gap-3.5')}>
            {nav.map((label, index) => (
              <li key={label}>
                <SweepLink {...common} demo={`link-${index + 1}`} href={href(label)} className={cn('text-foreground', compact ? 'text-[11px]' : 'text-[13.5px]')}>
                  {t(label)}
                </SweepLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className={compact ? 'py-2' : 'py-4'}>
        <p className={cn('font-semibold', compact ? 'text-[12px]' : 'text-[15px]')}>{t('Your export is ready')}</p>
        <p className={cn('text-muted-foreground', compact ? 'mt-0.5 text-[10.5px] leading-snug' : 'mt-1 text-[13px] leading-relaxed')}>
          {t.rich('The usage report for March finished at 09:42. <link>Download the report</link> or find it later under Reports.', {
            // The href is an id: built from the lower-case form, it stays the same in every language.
            link: (children) => (
              <TextLink {...common} demo="inline-link" href={href('download the report')}>
                {children}
              </TextLink>
            ),
          })}
        </p>
      </div>
      <ul className={cn('flex flex-wrap items-center border-t border-separator', compact ? 'gap-x-3 pt-2' : 'gap-x-5 gap-y-1 pt-3')}>
        {footer.map((label, index) => (
          <li key={label}>
            <SweepLink {...common} demo={`footer-${index + 1}`} href={href(label)} className={cn('text-muted-foreground', compact ? 'text-[10px]' : 'text-[12px]')}>
              {t(label)}
            </SweepLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

const FILES = [
  { name: 'Design System.fig', meta: 'Edited 2 hours ago', icon: PresentationIcon },
  { name: 'Monthly Report.pdf', meta: '2.4 MB · Yesterday', icon: FileTextIcon },
  { name: 'Product Roadmap.md', meta: '18 KB · Monday', icon: FileTextIcon },
  { name: 'Brand Guidelines.pdf', meta: '8.1 MB · Last week', icon: ImageIcon },
]

export default function HoverFeedbackDemo({ config, variant, size }: DemoProps<HoverFeedbackConfig>) {
  const reduced = useReducedMotionAlternative()
  const uid = useId()
  const enabled = variant === 'enhanced'
  const compact = size === 'card'
  const files = compact ? FILES.slice(0, 2) : FILES
  const common = { config, enabled, reduced }
  // Keyboard mode: keys and a real Tab (:focus-visible) switch it on, the pointer off. Scripted Tab presses move focus
  // programmatically, which :focus-visible may not match, so focus styling for links is drawn from this state.
  const [keyboard, setKeyboard] = useState(true)
  const onFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (showsFocus(event.target)) setKeyboard(true)
  }

  return (
    <div
      className="relative flex size-full flex-col items-center justify-center gap-4 overflow-hidden p-4"
      onPointerDown={() => setKeyboard(false)}
      onKeyDown={() => setKeyboard(true)}
      onFocus={onFocus}
    >
      {config.treatment === 'underline' ? (
        <LinkSurface {...common} keyboard={keyboard} compact={compact} uid={uid} />
      ) : (
        <div className={cn('w-full rounded-2xl bg-card text-card-foreground shadow-sm ring-card', compact ? 'max-w-[270px] p-2' : 'max-w-[620px] p-4')}>
          <div className={cn('flex items-center justify-between', compact ? 'mb-1 px-1' : 'mb-3 px-1')}>
            <div className="flex items-center gap-2">
              <FolderIcon className={cn('text-accent-blue-text', compact ? 'size-3.5' : 'size-4')} />
              <span className={cn('font-semibold', compact ? 'text-xs' : 'text-sm')}>{t('Project Assets')}</span>
              {!compact ? <span className="text-xs text-muted-foreground">{t('12 items')}</span> : null}
            </div>
            <div className="flex items-center gap-0.5">
              <Item kind="icon" demo="icon-1" label={t('Search')} className={cn('grid place-items-center rounded-lg', compact ? 'size-6' : 'size-8')} {...common}>
                <SearchIcon className={compact ? 'size-3.5' : 'size-4'} />
              </Item>
              <Item kind="icon" demo="icon-2" label={t('Share')} className={cn('grid place-items-center rounded-lg', compact ? 'size-6' : 'size-8')} {...common}>
                <Share2Icon className={compact ? 'size-3.5' : 'size-4'} />
              </Item>
              <Item kind="icon" demo="icon-3" label={t('More options')} className={cn('grid place-items-center rounded-lg', compact ? 'size-6' : 'size-8')} {...common}>
                <MoreHorizontalIcon className={compact ? 'size-3.5' : 'size-4'} />
              </Item>
            </div>
          </div>

          <div className={cn('grid gap-3', compact ? 'grid-cols-1' : 'grid-cols-[1.35fr_1fr]')}>
            <div className="flex flex-col gap-0.5">
              {files.map((file, index) => (
                <Item
                  key={file.name}
                  kind="row"
                  demo={`row-${index + 1}`}
                  label={file.name}
                  className={cn('flex w-full items-center gap-2.5 rounded-[10px] text-left', compact ? 'px-2 py-1.5' : 'px-3 py-2.5')}
                  {...common}
                >
                  <file.icon className={cn('shrink-0', compact ? 'size-3.5' : 'size-4')} />
                  <span className="min-w-0 flex-1">
                    <span className={cn('block truncate font-medium', compact ? 'text-xs' : 'text-[13px]')}>{file.name}</span>
                    {!compact ? <span className="block truncate text-xs font-normal text-muted-foreground">{t(file.meta)}</span> : null}
                  </span>
                </Item>
              ))}
            </div>
            {!compact ? (
              <Item kind="card" demo="card" label={t('Storage Used')} className="flex flex-col justify-between rounded-xl p-4 text-left" {...common}>
                <span>
                  <span className="block text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Storage Used')}</span>
                  <span className="mt-1 block text-2xl font-semibold tabular-nums">{t('13.6 GB')}</span>
                  <span className="block text-xs font-normal text-muted-foreground">{t('of 20 GB')}</span>
                </span>
                <span className="mt-4 block">
                  <span className="block h-1.5 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full w-[68%] rounded-full bg-accent-blue" />
                  </span>
                  <span className="mt-3 flex justify-between text-xs font-normal text-muted-foreground">
                    <span>{t('Documents')}</span>
                    <span className="tabular-nums">{t('8.2 GB')}</span>
                  </span>
                  <span className="mt-1 flex justify-between text-xs font-normal text-muted-foreground">
                    <span>{t('Images')}</span>
                    <span className="tabular-nums">{t('5.4 GB')}</span>
                  </span>
                </span>
              </Item>
            ) : null}
          </div>

          <div className={cn('flex items-center justify-between', compact ? 'mt-1.5 px-1' : 'mt-4 px-1')}>
            <span className="text-xs text-muted-foreground">{t('Synced 2 minutes ago')}</span>
            <Item
              kind="primary"
              demo="primary"
              label={t('Upload file')}
              className={cn('flex items-center gap-1.5 rounded-lg font-medium', compact ? 'h-7 px-2.5 text-xs' : 'h-9 px-3.5 text-[13px]')}
              {...common}
            >
              <UploadIcon className={compact ? 'size-3' : 'size-3.5'} />
              {t('Upload file')}
            </Item>
          </div>
        </div>
      )}

      {!compact ? (
        <div className="flex items-center gap-2 rounded-full bg-muted px-3 py-1 font-mono text-[11px] text-muted-foreground">
          {enabled ? (
            <>
              <span className="font-semibold text-foreground">{t(TREATMENT_LABELS[config.treatment] ?? config.treatment)}</span>
              <span>{TREATMENT_PROPERTIES[config.treatment]}</span>
              <span>· {config.duration}{' ms'}</span>
            </>
          ) : (
            <span>{t('Hover changes nothing — every element looks the same until it is clicked')}</span>
          )}
        </div>
      ) : null}
    </div>
  )
}

/** The Underline sweep treatment is shown on text links: navigation, a link in running text and keyboard focus. */
function linkScript(b: ScriptBuilder, config: HoverFeedbackConfig, on: boolean, size: 'card' | 'stage'): ScriptItem[] {
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      b.moveTo('[data-demo="link-1"]', { duration: 650 }),
      b.wait(500),
      b.moveTo('[data-demo="link-2"]', { duration: 400 }),
      b.wait(450),
      b.moveTo('[data-demo="link-3"]', { duration: 400 }),
      b.wait(500),
      b.moveTo({ at: [0.85, 0.9] }, { duration: 600 }),
      b.wait(400),
    ]
  }
  const sweeps = config.duration > 0
  return [
    b.mark('Navigation link'),
    b.caption(on ? (sweeps ? 'Over a navigation link, an underline sweeps in from the left' : 'Over a navigation link, an underline appears at once') : 'Over a navigation link, nothing changes'),
    b.pointer('mouse', { at: [0.9, 0.88] }),
    b.moveTo('[data-demo="link-1"]', { duration: 900 }),
    b.notice(on ? t('Underline sweep, {duration} ms', { duration: config.duration }) : 'No response: the pointer gets no confirmation', { target: '[data-demo="link-1"]', placement: 'bottom', hold: 1400 }),
    b.wait(900),
    b.mark('Next link'),
    b.caption(on ? (sweeps ? 'Moving on, it leaves to the right while the next one sweeps in' : 'Moving on, it disappears and the next link gets one') : 'Moving on, no link responds'),
    b.moveTo('[data-demo="link-2"]', { duration: 500 }),
    b.wait(600),
    b.moveTo('[data-demo="link-3"]', { duration: 450 }),
    b.wait(800),
    b.mark('Text link'),
    b.caption(on ? 'A link inside text keeps its underline at rest; hover makes it stronger' : 'The link inside text is underlined, but does not respond either'),
    b.moveTo('[data-demo="inline-link"]', { duration: 800 }),
    b.notice('Links in running text stay underlined, so they never rely on colour alone', { target: '[data-demo="inline-link"]', placement: 'top', hold: 2200 }),
    b.wait(1300),
    b.mark('Keyboard'),
    b.caption(on ? 'Keyboard focus shows the same underline as hover' : 'Keyboard focus shows only the focus ring'),
    b.moveTo({ at: [0.88, 0.92] }, { duration: 700 }),
    b.tab(),
    b.wait(700),
    b.tab(),
    b.wait(900),
    b.caption(null),
    b.wait(400),
  ]
}

export const script: ScriptFactory<HoverFeedbackConfig> = (b, { config, variant, size }) => {
  // The same script runs on both Compare sides: the baseline has no feedback, so it says so.
  const on = variant === 'enhanced'
  if (config.treatment === 'underline') return linkScript(b, config, on, size)
  const label = TREATMENT_LABELS[config.treatment] ?? config.treatment
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      b.moveTo('[data-demo="row-1"]', { duration: 650 }),
      b.wait(450),
      b.moveTo('[data-demo="row-2"]', { duration: 450 }),
      b.wait(350),
      b.moveTo('[data-demo="icon-2"]', { duration: 600 }),
      b.wait(350),
      b.moveTo('[data-demo="primary"]', { duration: 600 }),
      ...b.click(),
      b.wait(300),
    ]
  }
  const press = on ? (config.pressFeedback ? 'Pressing adds a second, shorter feedback state' : 'Press feedback is off: pressing keeps the hover state') : 'Pressing changes nothing either'
  return [
    b.mark('List row'),
    b.caption('The pointer moves over a list row'),
    b.pointer('mouse', { at: [0.9, 0.88] }),
    b.moveTo('[data-demo="row-1"]', { duration: 900 }),
    b.notice(on ? t('{label} treatment, {duration} ms', { label: t(label), duration: config.duration }) : 'No hover feedback: the row looks exactly as before', { target: '[data-demo="row-1"]', placement: 'top', hold: 1400 }),
    b.wait(900),
    b.moveTo('[data-demo="row-2"]', { duration: 500 }),
    b.wait(500),
    b.mark('Card'),
    b.caption(
      on
        ? config.duration > 0
          ? 'Moving to the next element — the previous one eases back to rest'
          : 'Moving to the next element — the previous one is back at rest at once'
        : 'Moving on, nothing marks which element is under the pointer',
    ),
    b.moveTo('[data-demo="card"]', { duration: 800 }),
    b.wait(1000),
    b.mark('Icon button'),
    b.caption(on ? 'Small controls get the same treatment' : 'Small controls give no sign either'),
    b.moveTo('[data-demo="icon-2"]', { duration: 800 }),
    b.notice(on ? 'Feedback confirms the target before the click' : 'Only a click shows whether this icon is a control', { target: '[data-demo="icon-2"]', placement: 'bottom', hold: 1700 }),
    b.wait(900),
    b.mark('Primary button'),
    b.caption(press),
    b.moveTo('[data-demo="primary"]', { duration: 800 }),
    b.wait(500),
    ...b.press(),
    b.wait(350),
    b.release(),
    b.wait(500),
    b.moveTo({ at: [0.1, 0.9] }, { duration: 800 }),
    b.caption(null),
    b.wait(600),
  ]
}
