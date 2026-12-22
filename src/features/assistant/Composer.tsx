import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUpIcon, ChevronDownIcon, GlobeIcon, ImagePlusIcon, SquareIcon, TerminalIcon, XIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger, Textarea } from '@/components/ui/controls'
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/menu'
import { SegmentedControl } from '@/components/ui/segmented'
import { Tip } from '@/components/ui/tooltip'
import { LANGUAGES, translate, useT, type Language } from '@/i18n'
import { cn } from '@/lib/utils'
import { EffortGauge, EffortGlyph, effortLabel } from './EffortGauge'
import { ACCEPTED_IMAGES, ImageError, imageUrl, prepareImage } from './images'
import { modelNote, priceLabel, useChosenModel, useCustomModels, useModels } from './models'
import { useAssistantPreferences } from './preferences'
import { LIMITS, PRICES_AS_OF } from './protocol'
import type { StoredImage } from './types'

/** What is typed but not sent yet, per conversation: it survives leaving the page and coming back. */
const drafts = new Map<string, { text: string; images: StoredImage[] }>()

export interface ComposerHandle {
  focus: () => void
  /** Puts a text into the field (a starter, or a question handed over from another page). */
  fill: (text: string) => void
  addFiles: (files: readonly File[]) => void
}

function imageProblem(error: unknown): string {
  const problem = error instanceof ImageError ? error.problem : 'unreadable'
  if (problem === 'type') return translate('Only PNG, JPEG, WebP and GIF images can be attached.')
  if (problem === 'too-large') return translate('This image is too large, even after scaling it down.')
  return translate('This image could not be read.')
}

const pill = 'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap transition-[background-color,border-color,color] duration-(--duration-hover) outline-none select-none'
const pillOff = 'border-transparent text-muted-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground'

export const Composer = forwardRef<
  ComposerHandle,
  {
    draftKey: string
    /** Why nothing can be sent right now, as a sentence for the send button; null when sending is possible. */
    blocked: string | null
    /** A turn of this conversation is running: the send button becomes a stop button. */
    running: boolean
    /** There is a conversation to write a prompt about. */
    hasConversation: boolean
    large?: boolean
    /** Put the cursor into the field when it appears (not on touch devices, where that opens the keyboard). */
    autoFocus?: boolean
    /** Sends the message; false when it could not be sent, and then nothing of it is lost. */
    onSend: (text: string, images: StoredImage[]) => boolean
    onStop: () => void
  }
>(function Composer({ draftKey, blocked, running, hasConversation, large = false, autoFocus = false, onSend, onStop }, ref) {
  const t = useT()
  const preferences = useAssistantPreferences()
  const draft = drafts.get(draftKey)
  const [text, setText] = useState(draft?.text ?? '')
  const [images, setImages] = useState<StoredImage[]>(draft?.images ?? [])
  const [preparing, setPreparing] = useState(0)
  const [promptOpen, setPromptOpen] = useState(false)
  const [promptLanguage, setPromptLanguage] = useState<Language>(t.language)
  const [instructions, setInstructions] = useState('')
  const field = useRef<HTMLTextAreaElement>(null)
  const picker = useRef<HTMLInputElement>(null)
  /** Images attached or on their way, for the limit; counted here because several files can arrive at once. */
  const count = useRef(images.length)
  useEffect(() => {
    count.current = images.length + preparing
  }, [images.length, preparing])

  useEffect(() => {
    if (text || images.length) drafts.set(draftKey, { text, images })
    else drafts.delete(draftKey)
  }, [draftKey, text, images])

  useEffect(() => {
    if (autoFocus && window.matchMedia?.('(pointer: fine)').matches) field.current?.focus({ preventScroll: true })
    // Only when the field appears.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The field grows with its content up to a limit, then scrolls.
  useLayoutEffect(() => {
    const element = field.current
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, large ? 300 : 220)}px`
  }, [text, large])

  const addFiles = (files: readonly File[]) => {
    const pictures = files.filter((file) => file.type.startsWith('image/'))
    if (!pictures.length) {
      if (files.length) toast.error(t('Only images can be attached.'))
      return
    }
    const room = LIMITS.imagesPerMessage - count.current
    if (pictures.length > room) toast.error(t('A message can carry up to {count} images.', { count: LIMITS.imagesPerMessage }))
    const accepted = pictures.slice(0, Math.max(0, room))
    count.current += accepted.length
    for (const file of accepted) {
      setPreparing((value) => value + 1)
      prepareImage(file, file.name)
        .then((image) => setImages((current) => (current.length < LIMITS.imagesPerMessage ? [...current, image] : current)))
        .catch((error: unknown) => toast.error(imageProblem(error)))
        .finally(() => setPreparing((value) => value - 1))
    }
  }

  useImperativeHandle(ref, () => ({
    focus: () => field.current?.focus(),
    fill: (value) => {
      setText(value)
      requestAnimationFrame(() => {
        const element = field.current
        if (!element) return
        element.focus()
        element.setSelectionRange(value.length, value.length)
      })
    },
    addFiles,
  }))

  const empty = !text.trim() && !images.length
  const cannotSend = blocked ?? (preparing ? t('The image is still being prepared.') : null)
  const submit = (message = text) => {
    if (running || cannotSend || (!message.trim() && !images.length)) return
    if (!onSend(message.trim(), images)) return
    setText('')
    setImages([])
    drafts.delete(draftKey)
  }

  const createPrompt = () => {
    const language = promptLanguage === 'de' ? t('German') : t('English')
    const subject = text.trim()
    const request = subject ? `${t('Write a prompt for Claude Code in {language} for this:', { language })}\n\n${subject}` : t('Write a prompt for Claude Code in {language} for what we worked out in this conversation.', { language })
    const wishes = instructions.trim()
    setPromptOpen(false)
    submit(wishes ? `${request}\n\n${t('My instructions for the prompt:')} ${wishes}` : request)
  }

  const models = useModels()
  const custom = useCustomModels()
  const model = useChosenModel(preferences.model)
  const promptPossible = hasConversation || !!text.trim()

  return (
    <div
      className={cn(
        'rounded-2xl border bg-card shadow-sm transition-[border-color,box-shadow] duration-(--duration-small)',
        'focus-within:border-focus focus-within:shadow-[0_0_0_3px_color-mix(in_oklch,var(--focus)_18%,transparent)]',
      )}
      data-composer
    >
      {images.length || preparing ? (
        <ul className="flex flex-wrap gap-2 px-3 pt-3" aria-label={t('Attached images')}>
          {images.map((image, index) => (
            <li key={image.id} className="group/image relative">
              <img src={imageUrl(image)} alt={image.name || t('Attached image {number}', { number: index + 1 })} className="size-16 rounded-lg border object-cover" />
              <button
                type="button"
                onClick={() => setImages((current) => current.filter((entry) => entry.id !== image.id))}
                className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full border bg-popover text-muted-foreground shadow-xs transition-colors hover:text-foreground"
                aria-label={t('Remove image {number}', { number: index + 1 })}
              >
                <XIcon className="size-3" />
              </button>
            </li>
          ))}
          {Array.from({ length: preparing }, (_, index) => (
            <li key={`preparing-${index}`} className="size-16 animate-pulse rounded-lg border bg-muted" aria-label={t('Preparing image…')} />
          ))}
        </ul>
      ) : null}

      <textarea
        ref={field}
        value={text}
        rows={large ? 2 : 1}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          // Enter sends, except while an input method is composing and on touch keyboards, where Enter is a new line.
          if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return
          if (window.matchMedia?.('(pointer: coarse)').matches) return
          event.preventDefault()
          submit()
        }}
        onPaste={(event) => {
          const files = [...event.clipboardData.files]
          if (!files.some((file) => file.type.startsWith('image/'))) return
          // A screenshot has no text; if the clipboard has both, the text is pasted as usual.
          if (!event.clipboardData.getData('text/plain')) event.preventDefault()
          addFiles(files)
        }}
        placeholder={hasConversation ? t('Ask a follow-up question…') : t('Describe a pattern, ask a question, or paste a screenshot…')}
        aria-label={t('Message to the assistant')}
        className={cn('block w-full resize-none bg-transparent px-4 pt-3.5 pb-1 leading-relaxed outline-none placeholder:text-tertiary', large ? 'text-[15px]' : 'text-[14.5px]')}
      />

      <div className="flex flex-wrap items-center gap-1 px-2 pt-1 pb-2">
        <input
          ref={picker}
          type="file"
          accept={ACCEPTED_IMAGES}
          multiple
          hidden
          onChange={(event) => {
            addFiles([...(event.target.files ?? [])])
            event.target.value = ''
          }}
        />
        <Tip label={t('Attach a screenshot or image')}>
          <button type="button" className={cn(pill, pillOff, 'w-7 justify-center px-0')} onClick={() => picker.current?.click()} aria-label={t('Attach a screenshot or image')}>
            <ImagePlusIcon className="size-4" />
          </button>
        </Tip>

        {/* Not modal: a click on the next control of the row closes this menu and reaches that control. */}
        <DropdownMenu modal={false}>
          <Tip label={t('Model')}>
            <DropdownMenuTrigger className={cn(pill, pillOff)} aria-label={t('Model: {name}', { name: model.name })}>
              {model.name.replace(/^Claude /, '')}
              <ChevronDownIcon className="size-3 opacity-60" aria-hidden />
            </DropdownMenuTrigger>
          </Tip>
          <DropdownMenuContent side="top" align="start" className="w-[300px]">
            <DropdownMenuLabel>{t('Model')}</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={model.id} onValueChange={(value) => preferences.set({ model: value })}>
              {models.map((entry) => (
                <DropdownMenuRadioItem key={entry.id} value={entry.id} className="h-auto items-start py-1.5">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{entry.name}</span>
                    <span className="block text-xs [overflow-wrap:anywhere] text-muted-foreground">{modelNote(t, entry, custom)}</span>
                  </span>
                  {entry.price ? <span className="mt-0.5 shrink-0 text-xs text-muted-foreground tabular">{priceLabel(entry)}</span> : null}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
            <p className="px-2 pt-1.5 pb-1 text-[11px] leading-snug text-muted-foreground">
              {custom
                ? t('Prices: US dollars per million tokens of input / output, as entered in your list of models.')
                : t('Prices: US dollars per million tokens of input / output (list prices of {date}).', { date: PRICES_AS_OF })}
            </p>
          </DropdownMenuContent>
        </DropdownMenu>

        <Popover>
          <Tip label={t('Thinking mode')}>
            <PopoverTrigger className={cn(pill, pillOff)} aria-label={t('Thinking mode: {level}', { level: effortLabel(t, preferences.effort) })} data-effort={preferences.effort}>
              <EffortGlyph value={preferences.effort} />
              {effortLabel(t, preferences.effort)}
            </PopoverTrigger>
          </Tip>
          <PopoverContent side="top" align="start" className="w-[304px] px-4 pt-4 pb-3">
            <div className="mb-2 text-center text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Thinking mode')}</div>
            <EffortGauge value={preferences.effort} onChange={(effort) => preferences.set({ effort })} />
          </PopoverContent>
        </Popover>

        <Tip label={preferences.webSearch ? t('Web search is on: the model may look things up and cites its sources. Each search is billed.') : t('Web search is off: the model answers from the library and its own knowledge.')}>
          <button
            type="button"
            aria-pressed={preferences.webSearch}
            onClick={() => preferences.set({ webSearch: !preferences.webSearch })}
            className={cn(pill, preferences.webSearch ? 'border-chip-on-border bg-chip-on text-foreground' : pillOff)}
            data-web-search={preferences.webSearch}
          >
            <GlobeIcon className="size-3.5" aria-hidden />
            {t('Web search')}
          </button>
        </Tip>

        {/* One group, so that on a narrow field the two wrap together and stay at the right edge. */}
        <div className="ml-auto flex items-center gap-1">
        <Popover open={promptOpen} onOpenChange={setPromptOpen}>
          <Tip label={t('Have a prompt for Claude Code written')}>
            <PopoverTrigger className={cn(pill, 'border-border text-foreground hover:bg-muted aria-expanded:bg-muted')} disabled={running}>
              <TerminalIcon className="size-3.5" aria-hidden />
              {t('Prompt')}
            </PopoverTrigger>
          </Tip>
          <PopoverContent side="top" align="end" className="w-[340px] p-4">
            <h3 className="text-sm font-semibold">{t('Prompt for Claude Code')}</h3>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t('The assistant writes a prompt you can paste into Claude Code to build what you found here in your own application.')}</p>
            <div className="mt-3 text-xs font-medium">{t('Language of the prompt')}</div>
            <SegmentedControl<Language>
              value={promptLanguage}
              onValueChange={setPromptLanguage}
              aria-label={t('Language of the prompt')}
              size="sm"
              fullWidth
              className="mt-1.5"
              options={LANGUAGES.map((language) => ({ value: language.id, label: <span lang={language.id}>{language.label}</span> }))}
            />
            <label className="mt-3 block text-xs font-medium" htmlFor="assistant-prompt-instructions">
              {t('Your instructions (optional)')}
            </label>
            <Textarea
              id="assistant-prompt-instructions"
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              rows={3}
              className="mt-1.5 resize-none text-[13px]"
              placeholder={t('For example: for my React app with Tailwind, as a reusable component, keep it short')}
            />
            {promptPossible ? null : <p className="mt-2 text-xs text-muted-foreground">{t('Write in the message field what the prompt is for, or talk to the assistant first.')}</p>}
            <Button variant="accent" size="sm" className="mt-3 w-full" onClick={createPrompt} disabled={!promptPossible || !!cannotSend}>
              {t('Create prompt')}
            </Button>
          </PopoverContent>
        </Popover>

        {running ? (
          <Tip label={t('Stop the answer')}>
            <button type="button" onClick={onStop} className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform duration-(--duration-press) active:scale-95" aria-label={t('Stop the answer')} data-stop>
              <SquareIcon className="size-3 fill-current" />
            </button>
          </Tip>
        ) : (
          <Tip label={cannotSend ?? t('Send')} shortcut={cannotSend ? undefined : '↵'}>
            <button
              type="button"
              onClick={() => submit()}
              aria-disabled={empty || !!cannotSend}
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-full transition-[background-color,transform,opacity] duration-(--duration-hover) active:scale-95',
                empty || cannotSend ? 'bg-secondary text-muted-foreground' : 'bg-accent-blue-solid text-white hover:bg-accent-blue-solid-hover',
              )}
              aria-label={t('Send')}
              data-send
            >
              <ArrowUpIcon className="size-4" strokeWidth={2.4} />
            </button>
          </Tip>
        )}
        </div>
      </div>
    </div>
  )
})
