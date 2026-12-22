import { useId, useRef, useState } from 'react'
import type { ClipboardEvent, KeyboardEvent } from 'react'
import { TagIcon, XIcon } from 'lucide-react'
import { useDemoApi, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { TagInputConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

const INITIAL = ['design', 'frontend']

/** Splits raw text on commas and line breaks into trimmed, non-empty labels. */
export function splitTags(raw: string): string[] {
  return raw
    .split(/[,\n]/)
    .map((part) => part.trim().replace(/\s+/g, ' '))
    .filter(Boolean)
}

const INPUT = '[data-demo="tag-input"]'

export default function TagInputDemo({ config, variant, size }: DemoProps<TagInputConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const baseline = variant === 'baseline'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  /** A repeat restarts the highlight instead of inheriting the earlier timer, which would end it early. */
  const cancelFlash = useRef<(() => void) | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [tags, setTags] = useState<string[]>(INITIAL)
  const [text, setText] = useState('')
  const [armed, setArmed] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [focused, setFocused] = useState(false)
  const [hover, setHover] = useState<string | null>(null)
  const [note, setNote] = useState('')
  const [announce, setAnnounce] = useState('')
  const [plain, setPlain] = useState(INITIAL.join(', '))
  const tagsRef = useRef(tags)
  tagsRef.current = tags
  const cfg = useRef(config)
  cfg.current = config

  const say = (message: string) => setAnnounce(message)

  /** Adds labels, skipping duplicates and respecting the limit. Returns nothing; announces the outcome. */
  const addTags = (raw: string[]) => {
    const current = [...tagsRef.current]
    const added: string[] = []
    let duplicate: string | null = null
    let full = false
    for (const label of raw) {
      const existing = current.find((t) => t.toLowerCase() === label.toLowerCase())
      if (existing) {
        duplicate = existing
        continue
      }
      if (current.length >= cfg.current.maxTags) {
        full = true
        continue
      }
      current.push(label)
      added.push(label)
    }
    if (added.length) {
      setTags(current)
      tagsRef.current = current
    }
    setArmed(null)
    if (duplicate) {
      setFlash(duplicate)
      cancelFlash.current?.()
      cancelFlash.current = timers.after(900, () => setFlash(null))
      setNote(t('“{label}” is already added.', { label: duplicate }))
    } else if (full) setNote(t('You can add up to {max} labels.', { max: cfg.current.maxTags }))
    else setNote('')
    if (added.length === 1) say(t.n(current.length, '{label} added. {count} label.', '{label} added. {count} labels.', { label: added[0] }))
    else if (added.length > 1) say(t('{added} labels added. {count} labels.', { added: added.length, count: current.length }))
    else if (duplicate) say(t('{label} is already added.', { label: duplicate }))
    else if (full) say(t('Limit of {max} labels reached.', { max: cfg.current.maxTags }))
  }

  const removeTag = (label: string, refocus = true) => {
    const next = tagsRef.current.filter((t) => t !== label)
    setTags(next)
    tagsRef.current = next
    setArmed(null)
    setNote('')
    say(t.n(next.length, '{label} removed. {count} label.', '{label} removed. {count} labels.', { label }))
    if (refocus) inputRef.current?.focus({ preventScroll: true })
  }

  const onChange = (raw: string) => {
    if (baseline) {
      setPlain(raw)
      return
    }
    setArmed(null)
    if (raw.includes(',')) {
      const parts = raw.split(',')
      const rest = parts.pop() ?? ''
      addTags(parts.map((p) => p.trim()).filter(Boolean))
      setText(rest.trimStart())
    } else setText(raw)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (baseline) return
    // An input method that is composing owns Enter and Backspace (keyCode 229 on browsers that do not report isComposing).
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    if (event.key === 'Enter') {
      event.preventDefault()
      const label = text.trim()
      if (label) {
        addTags([label])
        setText('')
      }
    } else if (event.key === 'Backspace' && text === '' && tagsRef.current.length > 0) {
      const last = tagsRef.current[tagsRef.current.length - 1]
      if (!cfg.current.confirmBackspace || armed === last) removeTag(last)
      else {
        setArmed(last)
        say(t('{label} selected. Press Backspace again to remove it.', { label: last }))
      }
    } else if (event.key === 'Escape') setArmed(null)
  }

  const onPaste = (event: ClipboardEvent<HTMLInputElement>) => {
    if (baseline) return
    const raw = event.clipboardData.getData('text')
    if (!/[,\n]/.test(raw)) return
    event.preventDefault()
    addTags(splitTags(text + raw))
    setText('')
  }

  const onBlur = () => {
    setFocused(false)
    setArmed(null)
    if (!baseline && cfg.current.addOnBlur && text.trim()) {
      addTags([text.trim()])
      setText('')
    }
  }

  useDemoApi({
    paste: (raw: string) => {
      if (baseline) setPlain((p) => (p ? `${p}, ${raw}` : raw))
      else addTags(splitTags(raw))
      inputRef.current?.focus({ preventScroll: true })
    },
  })

  const chipH = compact ? 'h-6 text-[11px]' : 'h-7 text-[13px]'
  const noteId = `${uid}-note`
  const hintId = `${uid}-hint`
  const shownTags = compact ? tags.slice(-5) : tags

  return (
    <div data-demo="screen" className="relative flex size-full items-center justify-center overflow-hidden bg-card">
      <div className={cn('w-full', compact ? 'max-w-[296px] px-3' : 'max-w-[460px] px-6')}>
        <div className={cn('flex items-center gap-2', compact ? 'mb-1.5' : 'mb-1')}>
          <TagIcon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4')} aria-hidden />
          <p className={cn('font-semibold tracking-tight', compact ? 'text-[13px]' : 'text-[16px]')}>{t('Edit issue labels')}</p>
        </div>
        {!compact ? <p className="mb-5 text-[13px] text-muted-foreground">{t('Checkout form loses focus after a validation error')}</p> : null}
        <label htmlFor={`${uid}-input`} className={cn('block font-medium', compact ? 'mb-1 text-[11px]' : 'mb-1.5 text-[13px]')}>
          {t('Labels')}
        </label>

        {baseline ? (
          <input
            ref={inputRef}
            id={`${uid}-input`}
            data-demo="tag-input"
            type="text"
            value={plain}
            spellCheck={false}
            aria-describedby={hintId}
            onChange={(event) => onChange(event.target.value)}
            className={cn('w-full rounded-lg bg-background px-3 text-foreground shadow-xs ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-focus', compact ? 'h-8 text-[12px]' : 'h-10 text-[14px]')}
          />
        ) : (
          <div
            data-demo="field"
            onPointerDown={(event) => {
              if (event.target === event.currentTarget) {
                event.preventDefault()
                inputRef.current?.focus({ preventScroll: true })
              }
            }}
            className={cn(
              'flex flex-wrap items-center rounded-lg bg-background shadow-xs ring-1 transition-shadow duration-150',
              focused ? 'ring-2 ring-focus' : 'ring-border',
              compact ? 'min-h-[34px] gap-1 p-1' : 'min-h-[44px] gap-1.5 p-1.5',
            )}
          >
            <ul className="contents" aria-label={t('Current labels')}>
              {shownTags.map((tag) => {
                const isArmed = armed === tag
                const isFlash = flash === tag
                return (
                  <li
                    key={tag}
                    data-demo={`chip-${tag.toLowerCase().replace(/\s+/g, '-')}`}
                    data-state={isArmed ? 'armed' : isFlash ? 'duplicate' : 'idle'}
                    className={cn(
                      'flex items-center rounded-md pl-2.5 font-medium text-foreground ring-1 transition-[transform,box-shadow,background-color] duration-200',
                      chipH,
                      reduced ? 'animate-fade-in' : 'animate-scale-in',
                      isArmed ? 'bg-accent-blue/15 ring-2 ring-focus' : isFlash ? 'bg-warning/20 ring-2 ring-warning' : 'bg-muted ring-border',
                      isFlash && !reduced && 'scale-[1.06]',
                    )}
                  >
                    <span className="truncate">{tag}</span>
                    <button
                      type="button"
                      data-demo={`remove-${tag.toLowerCase().replace(/\s+/g, '-')}`}
                      aria-label={t('Remove {label}', { label: tag })}
                      onMouseDown={(event) => event.preventDefault()}
                      onPointerEnter={() => setHover(tag)}
                      onPointerLeave={() => setHover(null)}
                      onClick={() => removeTag(tag)}
                      className={cn(
                        'mx-0.5 flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground outline-none transition-colors duration-100 focus-visible:ring-2 focus-visible:ring-focus',
                        hover === tag && 'bg-foreground/10 text-foreground',
                      )}
                    >
                      <XIcon className="size-3" aria-hidden />
                    </button>
                  </li>
                )
              })}
            </ul>
            <input
              ref={inputRef}
              id={`${uid}-input`}
              data-demo="tag-input"
              type="text"
              value={text}
              spellCheck={false}
              autoComplete="off"
              placeholder={tags.length === 0 ? t('Add a label') : ''}
              aria-describedby={[hintId, note ? noteId : null].filter(Boolean).join(' ')}
              onChange={(event) => onChange(event.target.value)}
              onKeyDown={onKeyDown}
              onPaste={onPaste}
              onFocus={() => setFocused(true)}
              onBlur={onBlur}
              className={cn('min-w-[72px] flex-1 bg-transparent px-1 text-foreground outline-none placeholder:text-tertiary', compact ? 'h-6 text-[12px]' : 'h-7 text-[14px]')}
            />
          </div>
        )}

        <div className={cn('flex items-start justify-between gap-3', compact ? 'mt-1 min-h-4' : 'mt-2 min-h-5')}>
          <p id={hintId} className={cn('text-tertiary', compact ? 'text-[10.5px]' : 'text-[12.5px]')}>
            {baseline ? t('Separate labels with commas.') : compact ? t('Enter or comma adds a label') : t('Press Enter or comma to add. Backspace removes the last label.')}
          </p>
          {!baseline && !compact ? (
            <p className="shrink-0 text-[12.5px] text-tertiary tabular-nums">
              {t('{count} of {max}', { count: tags.length, max: config.maxTags })}
            </p>
          ) : null}
        </div>
        {note && !baseline ? (
          <p id={noteId} data-demo="note" className={cn('mt-0.5 text-foreground', compact ? 'text-[10.5px]' : 'text-[12.5px]', !reduced && 'animate-fade-in')}>
            {note}
          </p>
        ) : null}
      </div>
      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>
    </div>
  )
}

export const script: ScriptFactory<TagInputConfig> = (b, { variant, size, config }) => {
  const per = size === 'card' ? 70 : 100
  const paste = (text: string, ms = 600) => b.call(({ api }) => (api.paste as (t: string) => void)(text), { duration: ms })
  if (variant === 'baseline') {
    // The card preview has no room for sentences.
    const stage = size === 'stage'
    return [
      stage && b.caption('The labels are one text, separated by commas'),
      b.pointer('mouse', { at: [0.8, 0.8] }),
      ...b.click(INPUT, { moveDuration: 700 }),
      b.type(INPUT, ', accessibility', { perChar: per }),
      b.wait(900),
      b.key('Enter'),
      b.type(INPUT, ', design', { perChar: per }),
      stage && b.notice('“design” is there twice now, and nothing objects', { target: INPUT, placement: 'bottom', hold: 1900 }),
      b.wait(stage ? 1900 : 1100),
      stage && b.caption('A pasted list joins the text as it is'),
      paste('docs, onboarding, QA', 700),
      stage && b.notice('A label can only be removed by editing the text', { target: INPUT, placement: 'bottom', hold: 1900 }),
      b.wait(stage ? 1900 : 1500),
      b.caption(null),
      b.hidePointer(),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.8, 0.8] }),
      ...b.click(INPUT, { moveDuration: 600 }),
      b.type(INPUT, 'a11y,', { perChar: per }),
      b.wait(500),
      b.type(INPUT, 'design', { perChar: per }),
      b.key('Enter'),
      b.wait(700),
      b.key('Backspace'),
      b.key('Backspace'),
      b.wait(500),
      paste('docs, qa', 600),
      b.wait(900),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Add'),
    b.caption('Type a label and press comma or Enter to turn it into a chip'),
    b.pointer('mouse', { at: [0.8, 0.85] }),
    ...b.click(INPUT, { moveDuration: 800 }),
    b.type(INPUT, 'accessibility,', { perChar: per }),
    b.wait(500),
    b.type(INPUT, 'api', { perChar: per }),
    b.key('Enter'),
    b.wait(600),
    b.mark('Duplicate'),
    b.caption('A duplicate is rejected and the existing chip is highlighted'),
    b.type(INPUT, 'design', { perChar: per }),
    b.key('Enter'),
    b.notice('The existing chip flashes instead of a second copy being added', { target: '[data-demo="chip-design"]', placement: 'top', hold: 2000 }),
    b.wait(1400),
    b.mark('Remove'),
    b.caption(config.confirmBackspace ? 'Backspace on an empty field selects the last chip; again removes it' : 'Backspace on an empty field removes the last chip'),
    b.key('Backspace'),
    ...(config.confirmBackspace
      ? [
          b.notice('The last chip is highlighted first, so nothing is deleted by accident', { target: '[data-demo="chip-api"]', placement: 'top', hold: 1900 }),
          b.wait(900),
          b.key('Backspace'),
        ]
      : []),
    b.wait(800),
    b.mark('Paste'),
    b.caption('Pasting a comma-separated list creates several chips'),
    paste('docs, onboarding, QA', 700),
    b.wait(1600),
    b.hidePointer(),
    b.caption(null),
  ]
}
