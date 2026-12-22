import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent, ReactNode } from 'react'
import { PaperclipIcon, SendIcon, SparklesIcon } from 'lucide-react'
import { useDemoTimers } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { GhostTextConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/** Scripted "model": the completion that belongs to the text before the caret. No network, no model. */
const RULES: Array<{ prefix: string; completion: string }> = [
  { prefix: 'Thanks for the revised proposal. ', completion: 'I reviewed it with the team and we have two small questions about the timeline.' },
  // The script types "Could ", pauses for this one, consumes "you " from it and breaks it with "share".
  { prefix: 'Could ', completion: 'you send the updated schedule by Friday so we can plan the review?' },
  { prefix: 'Could you ', completion: 'send the updated schedule by Friday so we can plan the review?' },
  { prefix: 'Could you share ', completion: 'the updated schedule by Friday so we can plan the review?' },
]
export const INITIAL_BODY = 'Hi Maya,\n\nThanks for the revised proposal. '
const INITIAL_COMPACT = 'Thanks for the revised proposal. '
/** The rules match the text in the current language, so the German demo suggests German continuations. */
const suggest = (value: string) => {
  const rule = RULES.find((entry) => value.endsWith(t(entry.prefix)))
  return rule ? t(rule.completion) : null
}
const nextWord = (text: string) => text.match(/^\s*\S+\s*/)?.[0] ?? text

const FIELD = 'w-full px-3.5 py-3 text-[14px] leading-[1.65] whitespace-pre-wrap break-words'
const FIELD_COMPACT = 'w-full px-3 py-2 text-[11.5px] leading-[1.55] whitespace-pre-wrap break-words'

function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded-[5px] border border-border bg-muted px-1.5 py-px font-mono text-[11px] font-medium text-foreground">{children}</kbd>
}

export default function GhostTextDemo({ config, variant, size }: DemoProps<GhostTextConfig>) {
  const compact = size === 'card'
  const ghost = variant === 'enhanced'
  const timers = useDemoTimers()
  const hintId = useId()
  const [value, setValue] = useState(() => t(compact ? INITIAL_COMPACT : INITIAL_BODY))
  const [suggestion, setSuggestion] = useState<string | null>(() => suggest(t(compact ? INITIAL_COMPACT : INITIAL_BODY)))
  const [focused, setFocused] = useState<'body' | 'send' | null>(null)
  const [announce, setAnnounce] = useState('')
  const keyboard = useRef(false)
  const dismissedAt = useRef<string | null>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const mirrorRef = useRef<HTMLDivElement>(null)

  // After a short pause in typing, ask the (scripted) model for a completion.
  useEffect(() => {
    if (suggestion || (ghost && focused !== 'body') || dismissedAt.current === value) return
    return timers.after(config.pauseDelay, () => {
      // A suggestion belongs to the end of the text: with the caret anywhere else, nothing comes back by itself.
      const el = bodyRef.current
      if (focused === 'body' && el && el.selectionStart !== value.length) return
      const next = suggest(value)
      if (next) setSuggestion(next)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, suggestion, focused, ghost, config.pauseDelay])

  // The text area scrolls inside itself once the text is longer than the field: the mirror with the ghost scrolls along.
  const syncScroll = () => {
    if (mirrorRef.current && bodyRef.current) mirrorRef.current.scrollTop = bodyRef.current.scrollTop
  }
  useLayoutEffect(syncScroll)

  const visible = suggestion !== null
  useEffect(() => {
    setAnnounce(visible && ghost ? t('Suggestion available. Press Tab to accept.') : '')
  }, [visible, ghost])

  const accept = (text: string) => {
    setValue((v) => v + text)
    setSuggestion(suggestion && suggestion.length > text.length ? suggestion.slice(text.length) : null)
    dismissedAt.current = null
  }

  const onChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const next = event.target.value
    dismissedAt.current = null
    if (suggestion && next.length > value.length && next.startsWith(value)) {
      const typed = next.slice(value.length)
      // A matching character consumes the suggestion; a mismatch discards it.
      setSuggestion(suggestion.startsWith(typed) && suggestion.length > typed.length ? suggestion.slice(typed.length) : null)
    } else setSuggestion(null)
    setValue(next)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    keyboard.current = true
    if (!ghost) return
    if (event.key === 'Tab' && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey && suggestion) {
      event.preventDefault() // Tab only accepts while a suggestion is visible; otherwise it moves focus as usual.
      accept(suggestion)
    } else if (event.key === 'ArrowRight' && (event.ctrlKey || event.metaKey) && suggestion && config.wordAccept) {
      event.preventDefault()
      accept(nextWord(suggestion))
    } else if (event.key === 'Escape' && suggestion) {
      event.preventDefault()
      event.stopPropagation()
      dismissedAt.current = value
      setSuggestion(null)
    } else if (['ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key) && suggestion) {
      setSuggestion(null) // moving the caret ends the suggestion
    }
  }

  const insertFromPanel = () => {
    if (suggestion) accept(suggestion)
    bodyRef.current?.focus({ preventScroll: true })
  }

  const showRing = (which: 'body' | 'send') => focused === which && (which === 'body' || keyboard.current)
  const typography = compact ? FIELD_COMPACT : FIELD

  return (
    <div
      className="relative flex size-full items-center justify-center overflow-hidden"
      data-demo="root"
      onPointerDownCapture={() => (keyboard.current = false)}
    >
      <div className={cn('flex flex-col overflow-hidden border border-border bg-card shadow-md', compact ? 'w-[90%] rounded-xl' : 'w-[min(94%,640px)] rounded-2xl')}>
        {!compact ? (
          <div className="hidden border-b border-border @min-[520px]:block [@container_demo_(max-height:520px)]:hidden">
            <div className="flex items-center gap-2 px-4 py-2.5">
              <span className="text-[13px] font-semibold tracking-tight">{t('New message')}</span>
              <span className="ml-auto text-[11.5px] text-muted-foreground">{t('Draft saved')}</span>
            </div>
            <div className="flex items-center gap-3 border-t border-border px-4 py-2 text-[13px]">
              <span className="w-12 text-muted-foreground">{t('To')}</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[12.5px] font-medium">
                <span aria-hidden className="grid size-4 place-items-center rounded-full bg-accent-blue/20 text-[9px] font-semibold text-accent-blue-text">{'MO'}</span>
                {'Maya Okafor'}
              </span>
            </div>
            <div className="flex items-center gap-3 border-t border-border px-4 py-2 text-[13px]">
              <span className="w-12 text-muted-foreground">{t('Subject')}</span>
              <span className="font-medium">{t('Revised proposal timeline')}</span>
            </div>
          </div>
        ) : null}
        <div className={cn('items-center gap-2 border-b border-border px-3 py-1.5 text-[10.5px]', compact ? 'flex' : 'flex @min-[520px]:hidden [@container_demo_(max-height:520px)]:flex')}>
            <span className="text-muted-foreground">{t('To')}</span>
            <span className="font-medium">{'Maya Okafor'}</span>
            <span className="ml-auto text-muted-foreground">{t('Revised proposal timeline')}</span>
          </div>

        <div className={cn('relative', focused === 'body' && 'bg-background/60')}>
          <div className={cn('relative', compact ? 'h-[104px]' : 'h-[190px] @min-[520px]:h-[232px] [@container_demo_(max-height:520px)]:h-[190px]')}>
            <div ref={mirrorRef} aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden text-foreground', typography)} data-demo="mirror">
              <span className="invisible">{value}</span>
              {ghost && suggestion ? (
                <span data-demo="ghost" className="text-muted-foreground">
                  {suggestion}
                </span>
              ) : null}
            </div>
            <textarea
              ref={bodyRef}
              data-demo="body"
              aria-label={t('Message body')}
              aria-autocomplete={ghost ? 'inline' : undefined}
              aria-describedby={ghost ? hintId : undefined}
              spellCheck={false}
              value={value}
              onChange={onChange}
              onKeyDown={onKeyDown}
              onScroll={syncScroll}
              onFocus={(event) => {
                setFocused('body')
                const el = event.currentTarget
                if (el.selectionStart === 0 && el.selectionEnd === 0) el.setSelectionRange(el.value.length, el.value.length)
              }}
              onBlur={() => setFocused((f) => (f === 'body' ? null : f))}
              onClick={(event) => {
                if (event.currentTarget.selectionStart !== value.length) setSuggestion(null)
              }}
              className={cn('absolute inset-0 block size-full resize-none overflow-hidden border-0 bg-transparent text-foreground caret-accent-blue outline-none', typography)}
            />
            {focused === 'body' ? <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-accent-blue" /> : null}
          </div>

          {!ghost && suggestion ? (
            <div data-demo="panel" className={cn('mx-3 mb-3 flex items-start gap-2.5 rounded-xl border border-border bg-muted', compact ? 'p-2' : 'p-3')}>
              <SparklesIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
              <div className="min-w-0 flex-1">
                <div className={cn('font-medium text-muted-foreground', compact ? 'text-[9px]' : 'text-[11px]')}>{t('Suggested continuation')}</div>
                <p className={cn('text-foreground', compact ? 'text-[10.5px] leading-[1.45]' : 'text-[13px] leading-[1.5]')}>{suggestion}</p>
              </div>
              <Button variant="outline" size={compact ? 'xs' : 'sm'} data-demo="insert" onClick={insertFromPanel}>
                {t('Insert')}
              </Button>
            </div>
          ) : null}
        </div>

        <div className={cn('flex items-center gap-3 border-t border-border', compact ? 'px-3 py-1.5' : 'px-4 py-2.5')}>
          <span
            id={hintId}
            data-demo="hint"
            className={cn(ghost && suggestion && config.showHint ? 'flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground' : 'sr-only', compact ? 'text-[10px]' : 'text-[12px]')}
          >
            <span>{t.rich('<k>Tab</k> to accept', { k: (children) => <Kbd>{children}</Kbd> })}</span>
            {config.wordAccept && !compact ? (
              <span>{t.rich('<k>⌘→</k> next word', { k: (children) => <Kbd>{children}</Kbd> })}</span>
            ) : null}
            {!compact ? (
              <span>{t.rich('<k>Esc</k> dismiss', { k: (children) => <Kbd>{children}</Kbd> })}</span>
            ) : null}
          </span>
          {!(ghost && suggestion && config.showHint) && !compact ? (
            <span aria-hidden className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <PaperclipIcon className="size-3.5" /> {t('Attach')}
            </span>
          ) : null}
          <Button
            variant="accent"
            size={compact ? 'xs' : 'sm'}
            data-demo="send"
            className={cn('ml-auto', showRing('send') && 'ring-2 ring-focus ring-offset-2 ring-offset-card')}
            onFocus={() => setFocused('send')}
            onBlur={() => setFocused((f) => (f === 'send' ? null : f))}
          >
            <SendIcon /> {t('Send')}
          </Button>
        </div>
      </div>
      <div role="status" className="sr-only">
        {announce}
      </div>
    </div>
  )
}

export const script: ScriptFactory<GhostTextConfig> = (b, { config, variant, size }) => {
  const pause = config.pauseDelay + 700
  const body = '[data-demo="body"]'
  const ctrl = { ctrlKey: true }
  if (variant === 'baseline') {
    const intro = [b.pointer('mouse', { at: [0.85, 0.9] }), ...b.click(body, { moveDuration: 700 }), b.focus(body), b.wait(500)]
    const rest = [
      ...b.click('[data-demo="insert"]', { moveDuration: 800 }),
      b.type(body, t('\n\nCould you '), { perChar: 70 }),
      b.wait(pause),
      ...b.click('[data-demo="insert"]', { moveDuration: 800 }),
      b.wait(1000),
      b.hidePointer(),
    ]
    if (size === 'card') return [...intro, ...rest]
    return [
      b.mark('Suggestion'),
      b.caption('The suggestion sits in a separate panel'),
      ...intro,
      b.notice('The reader must look away from the text and click to use it', { target: '[data-demo="panel"]', placement: 'top', hold: 2200 }),
      ...rest,
      b.caption(null),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.9, 0.9] }),
      ...b.click(body, { moveDuration: 600 }),
      b.focus(body),
      b.wait(500),
      b.key('Tab', { target: body }),
      b.type(body, t('\n\nCould '), { perChar: 60 }),
      b.wait(pause),
      b.key('ArrowRight', { target: body, modifiers: ctrl }),
      b.wait(800),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Suggest'),
    b.caption('A muted suggestion follows the caret'),
    b.pointer('mouse', { at: [0.85, 0.9] }),
    ...b.click(body, { moveDuration: 800 }),
    b.focus(body),
    b.notice('The suggestion is not part of the text yet', { target: '[data-demo="ghost"]', placement: 'bottom', hold: 2200 }),
    b.wait(900),
    b.mark('Accept'),
    b.caption('Tab accepts the whole suggestion'),
    b.key('Tab', { target: body }),
    b.wait(500),
    b.caption('After a short pause in typing, a new suggestion appears'),
    b.type(body, t('\n\nCould '), { perChar: 80 }),
    b.wait(pause),
    b.mark('Consume'),
    b.caption('Typing matching characters consumes the suggestion'),
    b.type(body, t('you '), { perChar: 110 }),
    b.wait(500),
    b.caption('A character that does not match discards it'),
    b.type(body, t('share '), { perChar: 110 }),
    b.wait(pause),
    b.mark('Word by word'),
    b.caption(config.wordAccept ? 'Ctrl or ⌘ + → accepts the next word' : 'Accepting is all-or-nothing in this configuration'),
    ...(config.wordAccept
      ? [b.key('ArrowRight', { target: body, modifiers: ctrl }), b.wait(300), b.key('ArrowRight', { target: body, modifiers: ctrl }), b.wait(500)]
      : [b.wait(600)]),
    b.caption('Escape dismisses it'),
    b.key('Escape', { target: body }),
    b.wait(500),
    b.caption('With no suggestion visible, Tab keeps moving focus'),
    b.tab({ to: '[data-demo="send"]' }),
    b.wait(1100),
    b.hidePointer(),
    b.caption(null),
  ]
}
