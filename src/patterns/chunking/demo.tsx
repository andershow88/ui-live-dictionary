import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent, ClipboardEvent, KeyboardEvent, MouseEvent } from 'react'
import { CopyIcon } from 'lucide-react'
import { useDemoApi } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ChunkingConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

export type FormatId = 'licence' | 'phone' | 'reference'
type Format = { id: FormatId; name: string; label: string; groups: number[]; alnum: boolean; sample: string; typed: string; hint: string }

export const FORMATS: Record<FormatId, Format> = {
  licence: { id: 'licence', name: 'Licence key', label: 'Licence key (illustrative)', groups: [4, 4, 4, 4, 4], alnum: true, sample: 'DEMO7K3Y0ABC4D5E6F7G', typed: 'demo7k3y0abc4d5e6f7g', hint: 'Letters and digits, in groups of four' },
  phone: { id: 'phone', name: 'Phone', label: 'Phone number (fictional)', groups: [3, 3, 4], alnum: false, sample: '5550100199', typed: '5550100199', hint: 'Ten digits: 3 + 3 + 4' },
  reference: { id: 'reference', name: 'Reference', label: 'Account reference (example)', groups: [4, 4, 4], alnum: false, sample: '000012345678', typed: '000012345678', hint: 'Twelve digits, in groups of four' },
}

const total = (f: Format) => f.groups.reduce((a, b) => a + b, 0)

/** Keeps only the significant characters (upper-case letters and digits, or digits). */
export function clean(value: string, alnum: boolean) {
  return alnum ? value.toUpperCase().replace(/[^A-Z0-9]/g, '') : value.replace(/\D/g, '')
}

/** Splits `raw` into the given group sizes joined by `sep` (no trailing separator). */
export function formatGroups(raw: string, groups: number[], sep: string) {
  const parts: string[] = []
  let at = 0
  for (const size of groups) {
    if (at >= raw.length) break
    parts.push(raw.slice(at, at + size))
    at += size
  }
  return parts.join(sep)
}

/** Caret index in `formatted` that sits after `sig` significant characters. */
export function caretFor(formatted: string, sig: number, alnum: boolean) {
  if (sig <= 0) return 0
  let seen = 0
  for (let i = 0; i < formatted.length; i++) {
    if (clean(formatted[i], alnum)) seen++
    if (seen === sig) return i + 1
  }
  return formatted.length
}

const WALL =
  'Orders placed before 2 pm on a working day ship the same day, while later orders ship the next working day. Standard delivery takes three to five working days and costs $4.90, free for orders above $60, and express delivery arrives the next working day for $12. You can return unworn items within 30 days if they are in their original packaging, and the refund reaches your original payment method within five working days after we receive the parcel. Orders to the islands may take up to two days longer.'

const CHUNKS: Array<{ title: string; items: string[] }> = [
  { title: 'Delivery times', items: ['Ordered before 2 pm: ships the same working day', 'Standard: 3–5 working days', 'Express: next working day', 'Islands: up to 2 days longer'] },
  { title: 'Costs', items: ['Standard: $4.90 (free above $60)', 'Express: $12'] },
  { title: 'Returns', items: ['Within 30 days, original packaging', 'Refund within 5 working days of receipt'] },
]

export default function ChunkingDemo({ config, variant, size }: DemoProps<ChunkingConfig>) {
  const compact = size === 'card'
  const chunked = variant === 'enhanced'
  const sep = config.separator === 'space' ? ' ' : '-'
  const idBase = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const caret = useRef<number | null>(null)
  const [formatId, setFormatId] = useState<FormatId>(config.format as FormatId)
  const [value, setValue] = useState('')
  const [view, setView] = useState<'wall' | 'chunks'>(config.content === 'wall' ? 'wall' : 'chunks')
  const [copied, setCopied] = useState<string | null>(null)
  const [announce, setAnnounce] = useState('')
  const [, redraw] = useState(0)
  const format = FORMATS[formatId]

  useEffect(() => {
    setFormatId(config.format as FormatId)
    setValue('')
    setCopied(null)
  }, [config.format])
  useEffect(() => setView(config.content === 'wall' ? 'wall' : 'chunks'), [config.content])

  const apply = (next: string, sig: number) => {
    if (!chunked) {
      setValue(next)
      return
    }
    const raw = clean(next, format.alnum).slice(0, total(format))
    const formatted = formatGroups(raw, format.groups, sep)
    caret.current = caretFor(formatted, Math.min(sig, raw.length), format.alnum)
    setValue(formatted)
    // A rejected character leaves the value as it was and React puts the old text back: draw again so the caret goes back too.
    redraw((n) => n + 1)
  }

  const handle = (event: ChangeEvent<HTMLInputElement>) => {
    const el = event.target
    const next = el.value
    const at = el.selectionStart ?? next.length
    const sig = clean(next.slice(0, at), format.alnum).length
    const nativeType = (event.nativeEvent as InputEvent).inputType
    // Backspace over a separator removes nothing significant: remove the character before it instead.
    if (chunked && nativeType === 'deleteContentBackward' && clean(next, format.alnum) === clean(value, format.alnum) && sig > 0) {
      const raw = clean(next, format.alnum)
      apply(raw.slice(0, sig - 1) + raw.slice(sig), sig - 1)
      return
    }
    // Delete in front of a separator: remove the character after it instead.
    if (chunked && nativeType === 'deleteContentForward' && clean(next, format.alnum) === clean(value, format.alnum)) {
      const raw = clean(next, format.alnum)
      apply(raw.slice(0, sig) + raw.slice(sig + 1), sig)
      return
    }
    apply(next, sig)
  }

  useLayoutEffect(() => {
    if (caret.current !== null && inputRef.current) {
      inputRef.current.setSelectionRange(caret.current, caret.current)
      caret.current = null
    }
  })

  const rawValue = clean(value, format.alnum)
  const onCopy = (event: ClipboardEvent<HTMLInputElement>) => {
    const el = event.currentTarget
    const selected = el.value.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0)
    if (!selected || !chunked) return
    event.preventDefault()
    event.clipboardData.setData('text/plain', clean(selected, format.alnum))
  }

  const onCut = (event: ClipboardEvent<HTMLInputElement>) => {
    const el = event.currentTarget
    const from = el.selectionStart ?? 0
    const to = el.selectionEnd ?? 0
    if (from === to || !chunked) return
    event.preventDefault()
    event.clipboardData.setData('text/plain', clean(el.value.slice(from, to), format.alnum))
    apply(el.value.slice(0, from) + el.value.slice(to), clean(el.value.slice(0, from), format.alnum).length)
  }

  const chooseFormat = (id: FormatId) => {
    setFormatId(id)
    setValue('')
    setCopied(null)
  }
  // A radio group is one tab stop; the arrow keys move the choice (and the focus) inside it.
  const onFormatKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    event.preventDefault()
    const ids = Object.keys(FORMATS) as FormatId[]
    const to = ids[(ids.indexOf(formatId) + step + ids.length) % ids.length]
    chooseFormat(to)
    event.currentTarget.parentElement?.querySelector<HTMLElement>(`[data-demo="format-${to}"]`)?.focus({ preventScroll: true })
  }

  const copyValue = (event: MouseEvent) => {
    setCopied(rawValue)
    setAnnounce(rawValue ? t('Copy yields {count} characters without separators', { count: rawValue.length }) : t('Nothing to copy'))
    // The clipboard is the person's: a press of the script shows the copy and leaves what they copied alone.
    if (event.isTrusted) void navigator.clipboard?.writeText(rawValue).catch(() => undefined)
  }

  useDemoApi({
    insertAt: (position: number, char: string) => {
      const el = inputRef.current
      if (!el) return
      el.focus({ preventScroll: true })
      const next = value.slice(0, position) + char + value.slice(position)
      apply(next, clean(next.slice(0, position + 1), format.alnum).length)
    },
    reset: () => {
      setValue('')
      setCopied(null)
    },
    showChunks: (on: boolean) => setView(on ? 'chunks' : 'wall'),
  })

  const mono = 'font-mono tabular-nums tracking-tight'
  const unbroken = format.sample
  const grouped = formatGroups(format.sample, format.groups, sep)

  const strings = (
    <div className="flex flex-col gap-2">
      <div className={cn("rounded-lg bg-muted/60 px-3", compact ? "py-1" : "py-2 @max-[559px]/demo:py-1")}>
        <div className="text-[10.5px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Unbroken')}</div>
        <div data-demo="unbroken" className={cn(mono, compact ? 'text-[12px]' : 'text-[15px] @max-[559px]/demo:text-[12px]')}>{unbroken}</div>
      </div>
      {chunked ? (
        <div className={cn("rounded-lg bg-accent-blue/10 px-3", compact ? "py-1" : "py-2 @max-[559px]/demo:py-1")}>
          <div className="text-[10.5px] font-semibold tracking-[0.06em] text-accent-blue-text uppercase">{t('Grouped')}</div>
          <div data-demo="grouped" className={cn(mono, compact ? 'text-[12px]' : 'text-[15px] @max-[559px]/demo:text-[12px]')}>{grouped}</div>
        </div>
      ) : null}
    </div>
  )

  const field = (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={`${idBase}-input`} className={cn('font-medium', compact ? 'text-[11px]' : 'text-[12.5px]')}>{t(format.label)}</label>
      <div className="flex gap-2 @max-[559px]/demo:flex-col">
        <input
          ref={inputRef}
          id={`${idBase}-input`}
          data-demo="input"
          value={value}
          onChange={handle}
          onCopy={onCopy}
          onCut={onCut}
          autoComplete="off"
          spellCheck={false}
          inputMode={format.alnum ? 'text' : 'numeric'}
          aria-describedby={`${idBase}-hint`}
          placeholder={chunked ? grouped.replace(/[A-Z0-9]/g, '·') : t('Type or paste')}
          className={cn('min-w-0 flex-1 rounded-lg border border-input bg-card px-3 outline-none focus-visible:ring-2 focus-visible:ring-focus', mono, compact ? 'h-8 text-[12px]' : 'h-10 text-[15px] @max-[559px]/demo:h-8 @max-[559px]/demo:flex-none @max-[559px]/demo:px-2 @max-[559px]/demo:text-[12px]')}
        />
        {!compact ? (
          <button type="button" data-demo="copy" onClick={copyValue} className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-3 @max-[559px]/demo:h-7 @max-[559px]/demo:justify-center text-[12.5px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus">
            <CopyIcon className="size-3.5" aria-hidden />
            {t('Copy value')}
          </button>
        ) : null}
      </div>
      <div id={`${idBase}-hint`} className={cn('text-muted-foreground', compact ? 'sr-only' : 'text-[12px] @max-[559px]/demo:sr-only')}>
        {chunked ? t('{hint}. Groups form as you type; copy gives the value without separators.', { hint: t(format.hint) }) : t('No formatting: what you type is what you get.')}
      </div>
      {!compact ? (
        <div data-demo="copied" className="min-h-[18px] text-[12px] @max-[559px]/demo:text-[11px] text-muted-foreground tabular-nums">
          {copied === null ? '' : copied ? t.rich('Copy yields <value>{copied}</value> ({count} characters)', { value: (children) => <span className={cn(mono, 'text-foreground')}>{children}</span> }, { copied, count: copied.length }) : t('Nothing typed yet')}
        </div>
      ) : null}
    </div>
  )

  if (compact)
    return (
      <div className="relative flex size-full flex-col justify-center gap-2 overflow-hidden p-3">
        {strings}
        {field}
        <div className="sr-only" role="status" aria-live="polite">{announce}</div>
      </div>
    )

  return (
    <div className="relative flex size-full flex-row gap-5 overflow-hidden p-5 @max-[559px]/demo:gap-3 @max-[559px]/demo:p-3">
      <div className="flex min-w-0 flex-1 flex-col gap-3.5 @max-[559px]/demo:gap-2">
      <section aria-label={t('Long strings')} className="flex flex-col gap-3.5 @max-[559px]/demo:gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 @max-[559px]/demo:gap-1">
          <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Long strings')}</div>
          {chunked ? (
            <div role="radiogroup" aria-label={t('Example string')} className="inline-flex rounded-lg bg-muted p-0.5">
              {Object.values(FORMATS).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={formatId === f.id}
                  data-demo={`format-${f.id}`}
                  tabIndex={formatId === f.id ? 0 : -1}
                  onClick={() => chooseFormat(f.id)}
                  onKeyDown={onFormatKeyDown}
                  className={cn('h-7 rounded-md px-2.5 text-[12px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus @max-[559px]/demo:px-1.5 @max-[559px]/demo:text-[11px]', formatId === f.id ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground')}
                >
                  {t(f.name)}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        {strings}
        {field}
      </section>
        {/* Under the column of strings, the shorter one: the content beside it fills its column in a low stage. Below
            480 px the strings fill theirs too (the German hint takes four lines). */}
        <p className="mt-auto text-[11.5px] leading-snug text-muted-foreground @max-[559px]/demo:hidden [@container_demo_(max-height:479px)]:hidden">
          {t('Same facts, two structures. Laws of UX describes chunking as breaking information into pieces and grouping them into a meaningful whole. This is an illustration, not a measurement.')}
        </p>
      </div>
      <section aria-label={t('Content')} className="flex min-w-0 flex-1 flex-col gap-2.5 @max-[559px]/demo:gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 @max-[559px]/demo:gap-1">
          <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Content')}</div>
          {chunked ? (
            <div className="inline-flex rounded-lg bg-muted p-0.5">
              {(['wall', 'chunks'] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={view === id}
                  data-demo={`view-${id}`}
                  onClick={() => setView(id)}
                  className={cn('h-7 rounded-md px-2.5 text-[12px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-focus @max-[559px]/demo:px-1.5 @max-[559px]/demo:text-[11px]', view === id ? 'bg-card text-foreground shadow-xs' : 'text-muted-foreground')}
                >
                  {id === 'wall' ? t('One block') : t('Chunked')}
                </button>
              ))}
            </div>
          ) : null}
        </div>
        <article data-demo="content" className="rounded-xl border border-border bg-card p-4 @max-[559px]/demo:p-2.5 [@container_demo_(max-height:440px)]:p-3">
          <h2 className="mb-2 text-[14px] font-semibold @max-[559px]/demo:mb-1 @max-[559px]/demo:text-[13px]">{t('Shipping and returns')}</h2>
          {!chunked || view === 'wall' ? (
            <p data-demo="wall" className="text-[12.5px] leading-[1.5] text-foreground @max-[559px]/demo:text-[11.5px] @max-[559px]/demo:leading-[1.4] [@container_demo_(max-height:440px)]:text-[11.5px] [@container_demo_(max-height:440px)]:leading-[1.4]">{t(WALL)}</p>
          ) : (
            <div data-demo="chunks" className="flex flex-col gap-2.5 @max-[559px]/demo:gap-1.5">
              {CHUNKS.map((chunk) => (
                <div key={chunk.title}>
                  <h3 className="text-[12px] font-semibold">{t(chunk.title)}</h3>
                  <ul className="mt-0.5 list-disc pl-4 text-[12.5px] leading-[1.45] marker:text-muted-foreground @max-[559px]/demo:text-[11.5px] @max-[559px]/demo:leading-[1.35]">
                    {chunk.items.map((item) => <li key={item}>{t(item)}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>
      <div className="sr-only" role="status" aria-live="polite">{announce}</div>
    </div>
  )
}

const INPUT = '[data-demo="input"]'

export const script: ScriptFactory<ChunkingConfig> = (b, { config, variant, size }) => {
  const typed = FORMATS[config.format as FormatId]?.typed ?? FORMATS.licence.typed
  const tap = (name: string, ...args: unknown[]) => b.call(({ api }) => (api[name] as (...x: unknown[]) => void)(...args), { duration: 0 })
  if (size === 'card') return [b.wait(700), b.type(INPUT, typed.slice(0, 12), { perChar: 150 }), b.wait(1300)]
  if (variant === 'baseline') {
    return [
      b.mark('Unbroken'),
      b.caption('Unbroken strings and one block of text are hard to scan'),
      b.pointer('mouse', { at: [0.4, 0.9] }),
      b.moveTo('[data-demo="unbroken"]', { duration: 900 }),
      b.notice('Where does one part end and the next begin?', { target: '[data-demo="unbroken"]', placement: 'bottom', hold: 2000 }),
      b.wait(1200),
      b.type(INPUT, typed, { perChar: 70 }),
      b.wait(1000),
      b.moveTo('[data-demo="wall"]', { duration: 900 }),
      b.notice('The same facts as one paragraph', { target: '[data-demo="wall"]', placement: 'bottom', hold: 2000 }),
      b.wait(1500),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  return [
    b.mark('Strings'),
    b.caption('The same value, unbroken and grouped'),
    b.pointer('mouse', { at: [0.4, 0.92] }),
    b.moveTo('[data-demo="grouped"]', { duration: 900 }),
    b.notice('Grouped into short chunks, the value is easier to read and compare', { target: '[data-demo="grouped"]', placement: 'bottom', hold: 2200 }),
    b.wait(900),
    b.mark('Typing'),
    b.caption('Type into the field: it groups as you go'),
    ...b.click(INPUT, { moveDuration: 700 }),
    b.type(INPUT, typed.slice(0, Math.max(6, typed.length - 3)), { perChar: 75 }),
    tap('insertAt', 3, typed[3] === '0' ? '1' : '0'),
    b.notice('The caret stays in place', { target: INPUT, placement: 'bottom', hold: 2200 }),
    b.wait(1400),
    b.mark('Copy'),
    b.caption('Copy yields the value without separators'),
    ...b.click('[data-demo="copy"]', { moveDuration: 700 }),
    b.notice('Separators are display only', { target: '[data-demo="copied"]', placement: 'top', hold: 2000 }),
    b.wait(1100),
    b.mark('Content'),
    b.caption('The same idea for content: one block versus headed chunks'),
    ...b.click('[data-demo="view-wall"]', { moveDuration: 800 }),
    b.wait(1300),
    ...b.click('[data-demo="view-chunks"]', { moveDuration: 500 }),
    b.notice('Headings and short bullet lists let people scan for what they need', { target: '[data-demo="content"]', placement: 'bottom', hold: 2300 }),
    b.wait(1500),
    b.hidePointer(),
    b.caption(null),
  ]
}
