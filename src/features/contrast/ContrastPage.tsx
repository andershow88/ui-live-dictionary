import { useId, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ArrowDownUpIcon, CheckIcon, ContrastIcon, InfoIcon, XIcon } from 'lucide-react'
import { Page, PageHeader } from '@/app/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { FieldLabel, Input } from '@/components/ui/controls'
import { SectionLabel } from '@/components/ui/misc'
import { useExternalUrl, useUrlWriter } from '@/hooks/use-url-state'
import { desktopApp } from '@/lib/desktop-app'
import { cn } from '@/lib/utils'
import { formatNumber, msg, useT } from '@/i18n'
import { THRESHOLDS, checks, composite, contrastRatio, formatRatio, parseHex, suggestForeground, toHex, type Rgb, type Suggestion } from './contrast'

const DEFAULT_FOREGROUND = '#6b7280'
const DEFAULT_BACKGROUND = '#ffffff'
const WHITE: Rgb = { r: 255, g: 255, b: 255 }
const CONTEXT_KEYWORDS = /^(currentcolor|inherit|initial|unset|revert|revert-layer|transparent)$/i

type Rgba = Rgb & { a: number }

/** A ratio as `formatRatio` shows it (two decimals, truncated), in the number format of the language. */
function ratioText(ratio: number) {
  return formatNumber(Number(formatRatio(ratio)), { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

let canvas: HTMLCanvasElement | null = null
function context() {
  if (!canvas) {
    canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 1
  }
  return canvas.getContext('2d', { willReadFrequently: true })
}

/**
 * Any CSS colour the browser understands (hex, rgb(), hsl(), oklch(), named colours…) → 8-bit sRGB and alpha.
 * The canvas parses the value; sRGB colours come back exactly in its serialisation, other colour spaces are
 * converted to sRGB by the browser when painted on a 1 × 1 canvas.
 */
function resolveColor(value: string): Rgba | null {
  const text = value.trim()
  const hex = parseHex(text)
  if (hex) return hex
  if (!text || CONTEXT_KEYWORDS.test(text)) return null
  const ctx = context()
  if (!ctx) return null
  // A value the canvas rejects leaves fillStyle unchanged, so it is applied over two different colours.
  ctx.fillStyle = '#000000'
  ctx.fillStyle = text
  const normalized = String(ctx.fillStyle)
  ctx.fillStyle = '#ffffff'
  ctx.fillStyle = text
  if (String(ctx.fillStyle) !== normalized) return null
  const opaque = parseHex(normalized)
  if (opaque) return opaque
  const rgba = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)$/.exec(normalized)
  if (rgba) return { r: Number(rgba[1]), g: Number(rgba[2]), b: Number(rgba[3]), a: Number(rgba[4]) }
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillRect(0, 0, 1, 1)
  const [r = 0, g = 0, b = 0, a = 0] = ctx.getImageData(0, 0, 1, 1).data
  return { r, g, b, a: a / 255 }
}

interface Measured {
  foreground: Rgb
  background: Rgb
  ratio: number
  translucentForeground: boolean
  translucentBackground: boolean
}

/** WCAG measures what is rendered: a translucent text colour over the background, a translucent background over white. */
function measure(foreground: Rgba, background: Rgba): Measured {
  const bg = background.a < 1 ? composite(background, WHITE) : background
  const fg = foreground.a < 1 ? composite(foreground, bg) : foreground
  return { foreground: fg, background: bg, ratio: contrastRatio(fg, bg), translucentForeground: foreground.a < 1, translucentBackground: background.a < 1 }
}

export function ContrastPage() {
  const [params, setParams] = useSearchParams()
  const [foregroundText, setForegroundText] = useState(() => params.get('fg') ?? DEFAULT_FOREGROUND)
  const [backgroundText, setBackgroundText] = useState(() => params.get('bg') ?? DEFAULT_BACKGROUND)
  // A link or Back/Forward that brings other colours while the page is open is adopted.
  useExternalUrl(() => {
    const fg = params.get('fg')
    const bg = params.get('bg')
    if (fg !== null) setForegroundText(fg)
    if (bg !== null) setBackgroundText(bg)
  })
  const foreground = useMemo(() => resolveColor(foregroundText), [foregroundText])
  const background = useMemo(() => resolveColor(backgroundText), [backgroundText])
  const result = foreground && background ? measure(foreground, background) : null

  // The colours live in the URL, so a link reproduces the check. Dragging in the system's colour picker changes them
  // many times per second; the URL follows when it pauses.
  const fg = foregroundText.trim()
  const bg = backgroundText.trim()
  useUrlWriter(params.get('fg') !== fg || params.get('bg') !== bg, `${fg}|${bg}`, () => setParams({ fg, bg }, { replace: true, preventScrollReset: true }))

  const swap = () => {
    setForegroundText(backgroundText)
    setBackgroundText(foregroundText)
  }
  const t = useT()

  return (
    <Page>
      <PageHeader
        title={t('Contrast Checker')}
        icon={<ContrastIcon />}
        description={t('Check a text or interface colour against its background with the WCAG 2.2 contrast requirements. Any CSS colour works: hex, rgb(), hsl(), oklch() or a colour name.')}
      />
      <div className="mt-6 grid items-start gap-5 pb-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <section aria-label={t('Colours')} className="rounded-xl border bg-card p-4 shadow-xs">
          <ColorField
            label={t('Text or foreground colour')}
            pickLabel={t('Pick text or foreground colour')}
            value={foregroundText}
            onChange={setForegroundText}
            resolved={foreground}
          />
          <div className="my-2 flex justify-center">
            <Button variant="ghost" size="sm" onClick={swap} className="text-muted-foreground">
              <ArrowDownUpIcon /> {t('Swap colours')}
            </Button>
          </div>
          <ColorField label={t('Background colour')} pickLabel={t('Pick background colour')} value={backgroundText} onChange={setBackgroundText} resolved={background} />
          {result ? <Preview result={result} /> : null}
        </section>

        <section aria-label={t('Result')} className="space-y-5">
          {result ? (
            <>
              <Results result={result} />
              <Suggestions result={result} onUse={(hex) => setForegroundText(hex)} />
            </>
          ) : (
            <div className="rounded-xl border bg-card p-5 text-sm text-muted-foreground shadow-xs">{t('Enter two valid colours to see the contrast ratio.')}</div>
          )}
          <Method />
        </section>
      </div>
    </Page>
  )
}

function ColorField({
  label,
  pickLabel,
  value,
  onChange,
  resolved,
}: {
  label: string
  pickLabel: string
  value: string
  onChange: (value: string) => void
  resolved: Rgba | null
}) {
  const id = useId()
  const hintId = `${id}-hint`
  const t = useT()
  const hex = resolved ? toHex(resolved) : '#000000'
  const measured = resolved
    ? resolved.a < 1
      ? t('Measured as {color} · {opacity} % opacity', { color: hex, opacity: formatNumber(Math.round(resolved.a * 100)) })
      : t('Measured as {color}', { color: hex })
    : null
  return (
    <div className="space-y-1.5">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="flex items-center gap-2">
        {/* The picker itself is invisible: its swatch shows the focus. */}
        <span
          className="relative size-8 shrink-0 overflow-hidden rounded-lg border shadow-xs has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-focus"
          style={{ background: resolved ? `rgb(${resolved.r} ${resolved.g} ${resolved.b} / ${resolved.a})` : undefined }}
        >
          <input
            type="color"
            aria-label={pickLabel}
            value={hex}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </span>
        <Input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={!resolved || undefined}
          aria-describedby={hintId}
          className="font-mono text-[13px]"
        />
      </div>
      <p id={hintId} className={cn('min-h-4 text-xs', resolved ? 'text-muted-foreground' : 'text-error-text')}>
        {resolved ? (value.trim().toLowerCase() === hex && resolved.a === 1 ? ' ' : measured) : desktopApp ? t('Not a colour this application understands.') : t('Not a colour this browser understands.')}
      </p>
    </div>
  )
}

function Preview({ result }: { result: Measured }) {
  const fg = toHex(result.foreground)
  const bg = toHex(result.background)
  const t = useT()
  return (
    // Renders the chosen colours on purpose — including combinations that fail. Hidden from assistive technology:
    // it repeats the inputs visually.
    <div aria-hidden data-contrast-preview className="mt-4 overflow-hidden rounded-lg border" style={{ background: bg, color: fg }}>
      <div className="space-y-3 p-4">
        <p className="text-[24px] leading-tight font-semibold tracking-tight">{t('Large text')}</p>
        <p className="text-[15px] leading-relaxed">{t('Body text at 15 px. Your changes are saved automatically and can be restored from the version history.')}</p>
        <p className="text-[12px]">{t('Small print at 12 px — captions and metadata.')}</p>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border-2 px-3 text-[13px] font-medium" style={{ borderColor: fg }}>
            <CheckIcon className="size-4" /> {t('Outlined button')}
          </span>
          <span className="inline-flex h-8 w-40 items-center rounded-lg border px-2.5 text-[13px]" style={{ borderColor: fg }}>
            {t('Input border')}
          </span>
          <InfoIcon className="size-5" />
        </div>
      </div>
    </div>
  )
}

function Verdict({ pass }: { pass: boolean }) {
  const t = useT()
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1 rounded-full px-2 text-[12px] font-medium',
        // The text tones of the status colours keep ≥ 4.5 : 1 on their tint in both themes.
        pass
          ? 'bg-[color-mix(in_oklch,var(--success)_14%,transparent)] text-success-text'
          : 'bg-[color-mix(in_oklch,var(--destructive)_12%,transparent)] text-error-text',
      )}
    >
      {pass ? <CheckIcon className="size-3.5" aria-hidden /> : <XIcon className="size-3.5" aria-hidden />}
      {pass ? t('Pass') : t('Fail')}
    </span>
  )
}

const ROWS: Array<{ key: keyof ReturnType<typeof checks>; requirement: string; detail: string; level: string; minimum: number }> = [
  { key: 'normalAA', requirement: msg('Normal text'), detail: 'SC 1.4.3', level: 'AA', minimum: THRESHOLDS.normalAA },
  { key: 'normalAAA', requirement: msg('Normal text'), detail: 'SC 1.4.6', level: 'AAA', minimum: THRESHOLDS.normalAAA },
  { key: 'largeAA', requirement: msg('Large text'), detail: 'SC 1.4.3', level: 'AA', minimum: THRESHOLDS.largeAA },
  { key: 'largeAAA', requirement: msg('Large text'), detail: 'SC 1.4.6', level: 'AAA', minimum: THRESHOLDS.largeAAA },
  { key: 'nonText', requirement: msg('UI components and graphics'), detail: 'SC 1.4.11', level: 'AA', minimum: THRESHOLDS.nonText },
]

function Results({ result }: { result: Measured }) {
  const t = useT()
  const passes = checks(result.ratio)
  const ratio = ratioText(result.ratio)
  const headline = passes.normalAAA
    ? t('Passes every text requirement')
    : passes.normalAA
      ? t('Passes AA for all text')
      : passes.largeAA
        ? t('Large text and UI components only')
        : t('Fails every requirement')
  return (
    <div className="rounded-xl border bg-card p-5 shadow-xs">
      <SectionLabel>{t('Contrast ratio')}</SectionLabel>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-[40px] leading-none font-semibold tracking-tight tabular-nums" data-testid="contrast-ratio">
          {ratio}
          <span className="text-[24px] text-muted-foreground"> : 1</span>
        </span>
        <span className="text-sm font-medium text-muted-foreground">{headline}</span>
      </div>
      <p className="sr-only" aria-live="polite">
        {t('Contrast ratio {ratio} to 1. {headline}.', { ratio, headline })}
      </p>
      <table className="mt-4 w-full text-[13px]">
        <caption className="sr-only">{t('WCAG 2.2 contrast requirements')}</caption>
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th scope="col" className="py-2 font-medium">{t('Requirement')}</th>
            <th scope="col" className="py-2 font-medium">{t('Level')}</th>
            <th scope="col" className="py-2 text-right font-medium">{t('Minimum')}</th>
            <th scope="col" className="py-2 pl-3 text-right font-medium">{t('Result')}</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.key} className="border-b border-separator last:border-0">
              <th scope="row" className="py-2.5 text-left font-normal">
                {t(row.requirement)} <span className="text-xs text-muted-foreground">· {row.detail}</span>
              </th>
              <td className="py-2.5">{row.level}</td>
              <td className="py-2.5 text-right tabular-nums">{formatNumber(row.minimum)} : 1</td>
              <td className="py-2.5 pl-3 text-right">
                <Verdict pass={passes[row.key]} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-muted-foreground">
        {t('Large text is at least 18 pt (24 CSS px), or 14 pt (about 18.7 CSS px) when bold.')}
        {result.translucentForeground ? ` ${t('The translucent text colour is measured over the background.')}` : ''}
        {result.translucentBackground ? ` ${t('The translucent background is measured over white.')}` : ''}
      </p>
    </div>
  )
}

function Suggestions({ result, onUse }: { result: Measured; onUse: (hex: string) => void }) {
  const t = useT()
  const targets = [
    { label: t('AA · normal text'), target: THRESHOLDS.normalAA },
    { label: t('AAA · normal text'), target: THRESHOLDS.normalAAA },
  ]
  return (
    <div className="rounded-xl border bg-card p-5 shadow-xs">
      <SectionLabel>{t('Closest passing text colour')}</SectionLabel>
      <p className="mt-1 text-xs text-muted-foreground">{t('Same hue, the smallest change in OKLCH lightness that reaches the target on this background.')}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {targets.map(({ label, target }) => (
          <SuggestionCard key={target} label={label} target={target} result={result} onUse={onUse} />
        ))}
      </ul>
    </div>
  )
}

function SuggestionCard({ label, target, result, onUse }: { label: string; target: number; result: Measured; onUse: (hex: string) => void }) {
  const suggestion: Suggestion | null = useMemo(() => suggestForeground(result.foreground, result.background, target), [result.foreground, result.background, target])
  const already = result.ratio >= target
  const t = useT()
  return (
    <li className="flex items-center gap-3 rounded-lg border p-3">
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-md border text-[13px] font-semibold"
        style={{ background: toHex(result.background), color: suggestion ? suggestion.hex : toHex(result.foreground) }}
      >
        {'Aa'}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-xs text-muted-foreground">{label}</div>
        {already ? (
          <div className="text-[13px] font-medium">{t('Already passes')}</div>
        ) : suggestion ? (
          <div className="font-mono text-[13px] font-medium">
            {suggestion.hex} <span className="font-sans text-xs font-normal text-muted-foreground">· {ratioText(suggestion.ratio)} : 1</span>
          </div>
        ) : (
          <div className="text-[13px]">{t('Not reachable with this hue on this background')}</div>
        )}
      </div>
      {!already && suggestion ? (
        <Button variant="outline" size="sm" onClick={() => onUse(suggestion.hex)} aria-label={t('Use {color} as text colour', { color: suggestion.hex })}>
          {t('Use')}
        </Button>
      ) : null}
    </li>
  )
}

function Method() {
  const t = useT()
  return (
    <div className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
      <p>
        {t(
          'Relative luminance and contrast ratio follow the WCAG 2.2 definitions. The browser converts each colour to sRGB; ratios are compared unrounded, so 4.49 : 1 does not reach 4.5 : 1. Everything is calculated on this device.',
        )}
      </p>
      <p>
        {t('Read more:')}{' '}
        {/* Titles of the linked W3C documents, which are in English. */}
        <a lang="en" className="text-accent-blue-text underline-offset-2 hover:underline" href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html" target="_blank" rel="noreferrer">
          {'Understanding SC 1.4.3 Contrast (Minimum)'}
        </a>{' '}
        ·{' '}
        <a lang="en" className="text-accent-blue-text underline-offset-2 hover:underline" href="https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html" target="_blank" rel="noreferrer">
          {'Understanding SC 1.4.11 Non-text Contrast'}
        </a>
      </p>
    </div>
  )
}
