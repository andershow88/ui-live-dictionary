import { memo, useState } from 'react'
import { Link } from 'react-router'
import {
  AlertTriangleIcon,
  BookOpenIcon,
  BrainIcon,
  ChevronRightIcon,
  CircleStopIcon,
  CopyPlusIcon,
  GlobeIcon,
  LayoutGridIcon,
  LibraryIcon,
  Loader2Icon,
  RefreshCwIcon,
  RotateCcwIcon,
  ShieldAlertIcon,
  TerminalIcon,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { CopyButton } from '@/components/ui/misc'
import { Tip } from '@/components/ui/tooltip'
import { formatCurrency, formatNumber, useT, type Translator } from '@/i18n'
import { ownValue } from '@/lib/storage'
import { cn } from '@/lib/utils'
import { notRunningText, serverErrorText } from './wording'
import { usePatternLookup } from '@/registry/localize'
import { PatternStrip, ProposalCard, PromptCard, PromptDraft } from './cards'
import { imageUrl } from './images'
import { Markdown } from './Markdown'
import { estimateNote, modelName, useCustomModels, useModels } from './models'
import { MAX_ROUNDS } from './runner'
import type { Activity, AssistantItem, Conversation, Part, Source, StoredImage, TurnError, Usage, UserItem } from './types'

export interface ThreadActions {
  /** Sends a message in this conversation (the prompt card's "in the other language"). */
  onAsk: (text: string) => void
  onRetry: () => void
  onShowRequests: () => void
}


const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

/* ———————————————————— The user's message ———————————————————— */

const UserMessage = memo(function UserMessage({ item, images }: { item: UserItem; images: Record<string, StoredImage> }) {
  const t = useT()
  const [zoomed, setZoomed] = useState<StoredImage | null>(null)
  const attached = item.images.map((id) => ownValue(images, id)).filter((image): image is StoredImage => !!image)
  return (
    <div className="flex flex-col items-end gap-1.5" data-message="user">
      <span className="sr-only">{t('You')}:</span>
      {attached.length ? (
        <ul className="flex max-w-[85%] flex-wrap justify-end gap-2" aria-label={t('Attached images')}>
          {attached.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                onClick={() => setZoomed(image)}
                className="block overflow-hidden rounded-xl border bg-muted transition-transform duration-(--duration-hover) hover:scale-[1.015]"
                aria-label={t('Enlarge image {number}', { number: index + 1 })}
              >
                <img src={imageUrl(image)} alt={image.name || t('Attached image {number}', { number: index + 1 })} width={image.width} height={image.height} className="max-h-[220px] w-auto max-w-[min(100%,340px)] object-contain" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {item.text ? <div className="max-w-[85%] rounded-2xl rounded-br-md bg-secondary px-3.5 py-2.5 text-[14.5px] leading-relaxed break-words whitespace-pre-wrap text-secondary-foreground">{item.text}</div> : null}
      <Dialog open={!!zoomed} onOpenChange={(open) => !open && setZoomed(null)}>
        <DialogContent className="max-w-[min(1100px,calc(100vw-32px))] bg-popover p-2" aria-describedby={undefined}>
          <DialogTitle className="sr-only">{zoomed?.name || t('Attached image')}</DialogTitle>
          {zoomed ? <img src={imageUrl(zoomed)} alt={zoomed.name || t('Attached image')} className="max-h-[calc(100svh-64px)] w-full rounded-xl object-contain" /> : null}
        </DialogContent>
      </Dialog>
    </div>
  )
})

/* ———————————————————— What the model did ———————————————————— */

function runningLabel(t: Translator, name: string): string {
  switch (name) {
    case 'search_library':
      return t('Searching the library…')
    case 'get_pattern':
      return t('Reading a pattern…')
    case 'show_patterns':
      return t('Choosing patterns to show…')
    case 'propose_pattern':
      return t('Writing a proposal…')
    case 'deliver_prompt':
      return t('Writing the prompt…')
    default:
      return t('Working…')
  }
}

function activityLabel(t: Translator, activity: Activity, state: 'running' | 'done' | 'failed', nameOf: (slug: string) => string | undefined): string {
  switch (activity.tool) {
    case 'search_library':
      return t.n(activity.found, 'Searched the library: {queries} · {count} match', 'Searched the library: {queries} · {count} matches', { queries: activity.queries.join(', ') })
    case 'get_pattern':
      return activity.name ? t('Read “{name}”', { name: nameOf(activity.slug) ?? activity.name }) : t('No pattern with the slug “{slug}”', { slug: activity.slug })
    case 'show_patterns':
      return activity.shown ? t.n(activity.shown, 'Showed {count} pattern', 'Showed {count} patterns') : t('None of the patterns to show exists')
    case 'propose_pattern':
      if (activity.outcome === 'shown') return t('Prepared a proposal: {name}', { name: activity.name })
      if (activity.outcome === 'duplicate') return t('Checked “{name}”: it exists already', { name: activity.name })
      return t('The proposal was incomplete and went back to the model')
    case 'deliver_prompt':
      return t('Wrote the prompt “{title}”', { title: activity.title })
    case 'web_search':
      if (state === 'running') return activity.query ? t('Searching the web for “{query}”…', { query: activity.query }) : t('Searching the web…')
      if (activity.failed || state === 'failed') return t('The web search for “{query}” failed', { query: activity.query })
      return t.n(activity.sources.length, 'Searched the web for “{query}” · {count} result', 'Searched the web for “{query}” · {count} results', { query: activity.query })
    case 'other':
      if (state === 'running') return runningLabel(t, activity.name)
      return t('A tool call ({name}) was invalid and went back to the model', { name: activity.name })
    // A conversation from another version of the application can know a tool this one does not.
    default:
      return runningLabel(t, '')
  }
}

const ACTIVITY_ICONS = { search_library: LibraryIcon, get_pattern: BookOpenIcon, show_patterns: LayoutGridIcon, propose_pattern: CopyPlusIcon, deliver_prompt: TerminalIcon, web_search: GlobeIcon } as const

function ActivityRow({ part }: { part: Extract<Part, { type: 'activity' }> }) {
  const t = useT()
  const lookup = usePatternLookup()
  const [open, setOpen] = useState(false)
  const { activity, state } = part
  // The name comes from a stored conversation or from a file: one that every object has (`constructor`) finds no icon.
  const Icon = ownValue<LucideIcon>(ACTIVITY_ICONS, activity.tool === 'other' ? activity.name : activity.tool) ?? BrainIcon
  const sources = activity.tool === 'web_search' && state === 'done' ? activity.sources : []
  const label = activityLabel(t, activity, state, (slug) => lookup(slug)?.name)
  const failed = state === 'failed' || (activity.tool === 'get_pattern' && !activity.name)
  const row = (
    <>
      {state === 'running' ? <Loader2Icon className="size-3.5 shrink-0 animate-spin" aria-hidden /> : <Icon className="size-3.5 shrink-0" strokeWidth={1.9} aria-hidden />}
      <span className="min-w-0 truncate">{label}</span>
    </>
  )
  return (
    <div className={cn('text-[13px]', failed ? 'text-warning-text' : 'text-muted-foreground')} data-activity={activity.tool} data-state={state}>
      {sources.length ? (
        <>
          <button type="button" className="flex max-w-full items-center gap-2 rounded-md py-0.5 text-left transition-colors duration-(--duration-hover) hover:text-foreground" aria-expanded={open} onClick={() => setOpen(!open)}>
            {row}
            <ChevronRightIcon className={cn('size-3.5 shrink-0 transition-transform duration-(--duration-small)', open && 'rotate-90')} aria-hidden />
          </button>
          {open ? <SourceList sources={sources} className="mt-1.5 ml-5.5" /> : null}
        </>
      ) : (
        <div className="flex items-center gap-2 py-0.5">{row}</div>
      )}
      {activity.tool === 'other' && state === 'running' && activity.preview ? (
        <div className="mt-2">
          <PromptDraft text={activity.preview} />
        </div>
      ) : null}
    </div>
  )
}

function SourceList({ sources, className }: { sources: readonly Source[]; className?: string }) {
  return (
    <ol className={cn('flex flex-wrap gap-1.5', className)}>
      {sources.map((source, index) => (
        <li key={source.url} className="max-w-full">
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            title={source.title}
            className="inline-flex max-w-full items-center gap-1.5 rounded-full border bg-card py-0.5 pr-2.5 pl-1 text-xs text-foreground transition-colors duration-(--duration-hover) hover:bg-muted"
          >
            <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] font-semibold text-muted-foreground tabular">{index + 1}</span>
            <span className="truncate">{source.title}</span>
            <span className="shrink-0 text-muted-foreground">{hostOf(source.url)}</span>
          </a>
        </li>
      ))}
    </ol>
  )
}

function Thinking({ text, active }: { text: string; active: boolean }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  return (
    <div className="text-[13px] text-muted-foreground" data-thinking>
      <button type="button" className="flex items-center gap-2 rounded-md py-0.5 transition-colors duration-(--duration-hover) hover:text-foreground" aria-expanded={open} onClick={() => setOpen(!open)}>
        <BrainIcon className={cn('size-3.5 shrink-0', active && 'animate-pulse')} strokeWidth={1.9} aria-hidden />
        {active ? t('Thinking…') : t('Thought process')}
        <ChevronRightIcon className={cn('size-3.5 shrink-0 transition-transform duration-(--duration-small)', open && 'rotate-90')} aria-hidden />
      </button>
      {open ? <div className="mt-1.5 ml-[7px] border-l-2 border-separator pl-3.5 text-[13px] leading-relaxed break-words whitespace-pre-wrap">{text}</div> : null}
    </div>
  )
}

/* ———————————————————— How a turn ended ———————————————————— */

function errorText(t: Translator, error: TurnError): string {
  switch (error.code) {
    case 'no_key':
      return t('No API key is configured.')
    case 'invalid_key':
      return t('The API key was not accepted.')
    case 'forbidden':
      return t('The API key has no access to this model or feature.')
    case 'unknown_model':
      return t('This model cannot be used: the API does not know it, or not for your key, or it is no longer on the list. Check the list under Settings → AI assistant → Models.')
    case 'billing':
      return t('The account behind the API key cannot pay for this request. Check its credits in the Claude Console.')
    case 'rate_limited':
      return t('The rate limit of the API was reached. Try again in a moment.')
    case 'overloaded':
      return t('The API is overloaded right now. Try again in a moment.')
    case 'bad_request':
      return t('The API rejected the request.')
    case 'too_large':
      return t('The conversation has become too large for one request: every image in it is sent again with each question. Start a new conversation.')
    case 'not_local':
      return t('The assistant only answers requests from this computer.')
    case 'network':
      return t('The Anthropic API could not be reached. Check the internet connection.')
    case 'unavailable':
      return notRunningText(t)
    case 'interrupted':
      return t('The answer broke off before it was complete.')
    case 'conflict':
    case 'not_found':
    case 'server':
      return serverErrorText(t)
  }
}

function Notice({ tone, icon, children, action }: { tone: 'neutral' | 'warning' | 'error'; icon: React.ReactNode; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border px-3.5 py-2.5 text-[13.5px]',
        tone === 'neutral' && 'bg-muted/40',
        tone === 'warning' && 'border-[color-mix(in_oklch,var(--warning)_40%,var(--border))] bg-[color-mix(in_oklch,var(--warning)_9%,transparent)]',
        tone === 'error' && 'border-[color-mix(in_oklch,var(--destructive)_35%,var(--border))] bg-[color-mix(in_oklch,var(--destructive)_7%,transparent)]',
      )}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <span className={cn('shrink-0 [&_svg]:size-4', tone === 'error' ? 'text-destructive' : 'text-muted-foreground')}>{icon}</span>
      <div className="min-w-[200px] flex-1 leading-relaxed">{children}</div>
      {action}
    </div>
  )
}

function Ending({ item, last, busy, actions }: { item: AssistantItem; last: boolean; busy: boolean; actions: ThreadActions }) {
  const t = useT()
  const retry = last ? (
    <Button variant="outline" size="sm" onClick={actions.onRetry} disabled={busy}>
      <RefreshCwIcon />
      {t('Try again')}
    </Button>
  ) : undefined
  switch (item.state) {
    case 'stopped':
      return (
        <Notice tone="neutral" icon={<CircleStopIcon />} action={retry}>
          {t('You stopped this answer.')}
        </Notice>
      )
    case 'failed': {
      const error = item.error ?? { code: 'server' as const, message: '' }
      const keyProblem = error.code === 'no_key' || error.code === 'invalid_key'
      const showDetail = !!error.message && ['bad_request', 'forbidden', 'server', 'rate_limited', 'too_large'].includes(error.code)
      return (
        <Notice
          tone="error"
          icon={<AlertTriangleIcon />}
          action={
            keyProblem ? (
              <Button asChild variant="outline" size="sm">
                <Link to="/settings#ai">{t('Open Settings')}</Link>
              </Button>
            ) : (
              retry
            )
          }
        >
          <div className="font-medium">{errorText(t, error)}</div>
          {showDetail || error.requestId ? (
            <details className="mt-0.5 text-xs text-muted-foreground">
              <summary className="cursor-pointer">{t('Technical details')}</summary>
              {showDetail ? <div className="mt-1 break-words">{error.message}</div> : null}
              {error.requestId ? (
                <div className="mt-1">
                  {t('Request ID')}: <code className="font-mono">{error.requestId}</code>
                </div>
              ) : null}
            </details>
          ) : null}
        </Notice>
      )
    }
    case 'declined':
      return (
        <Notice tone="warning" icon={<ShieldAlertIcon />}>
          <div className="font-medium">{t('A safety filter declined this request.')}</div>
          <div className="text-xs text-muted-foreground">{t('It was removed from the conversation, so it does not affect your next question. Rephrase it or ask something else.')}</div>
        </Notice>
      )
    case 'truncated':
      return (
        <Notice
          tone="warning"
          icon={<AlertTriangleIcon />}
          action={
            last ? (
              <Button variant="outline" size="sm" onClick={() => actions.onAsk(t('Please continue where you stopped.'))} disabled={busy}>
                {t('Continue')}
              </Button>
            ) : undefined
          }
        >
          {t('The answer reached the length limit and stops here.')}
        </Notice>
      )
    case 'exhausted':
      return (
        <Notice
          tone="warning"
          icon={<RotateCcwIcon />}
          action={
            last ? (
              <Button variant="outline" size="sm" onClick={actions.onRetry} disabled={busy}>
                {t('Continue')}
              </Button>
            ) : undefined
          }
        >
          {t('Paused after {count} steps without a final answer.', { count: MAX_ROUNDS })}
        </Notice>
      )
    default:
      return null
  }
}

function UsageLine({ item }: { item: AssistantItem }) {
  const t = useT()
  const models = useModels()
  const custom = useCustomModels()
  // A request that never reached the model has no numbers to show.
  const usage: Usage | null = item.usage?.requests ? item.usage : null
  const text = item.parts.flatMap((part) => (part.type === 'text' ? [part.text] : [])).join('\n\n')
  const compact = (value: number) => formatNumber(value, { notation: 'compact', maximumFractionDigits: 1 })
  const cost = usage?.cost != null ? formatCurrency(usage.cost, 'USD', { minimumFractionDigits: 2, maximumFractionDigits: usage.cost < 0.1 ? 3 : 2 }) : null
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
      {text ? <CopyButton text={text} variant="ghost" size="icon-xs" showLabel={false} tooltip={t('Copy answer')} label={t('Copy answer')} className="-ml-1" /> : null}
      <span>{modelName(item.model, models)}</span>
      {usage ? (
        <Tip
          label={
            <span className="block text-left leading-relaxed">
              <span className="block">{t('Input: {tokens} tokens', { tokens: formatNumber(usage.input) })}</span>
              {usage.cacheRead ? <span className="block">{t('of which read from the cache: {tokens}', { tokens: formatNumber(usage.cacheRead) })}</span> : null}
              <span className="block">{t('Output: {tokens} tokens', { tokens: formatNumber(usage.output) })}</span>
              {usage.searches ? <span className="block">{t.n(usage.searches, '{count} web search', '{count} web searches')}</span> : null}
              <span className="block">{t.n(usage.requests, '{count} request to the API', '{count} requests to the API')}</span>
              <span className="mt-1 block opacity-80">{cost ? estimateNote(t, custom) : t('No cost estimate: there is no list price on file for the model that answered.')}</span>
            </span>
          }
        >
          <button type="button" className="cursor-default rounded tabular underline decoration-dotted decoration-border underline-offset-[3px]">
            {cost ? t('{input} in · {output} out · about {cost}', { input: compact(usage.input), output: compact(usage.output), cost }) : t('{input} in · {output} out', { input: compact(usage.input), output: compact(usage.output) })}
          </button>
        </Tip>
      ) : null}
    </div>
  )
}

/* ———————————————————— The model's answer ———————————————————— */

const AssistantMessage = memo(function AssistantMessage({ item, conversationId, last, busy, actions }: { item: AssistantItem; conversationId: string; last: boolean; busy: boolean; actions: ThreadActions }) {
  const t = useT()
  const models = useModels()
  const streaming = item.state === 'streaming'
  const lastPart = item.parts.at(-1)
  // Between the steps of an answer nothing arrives for a while, and what a model thinks may only be told when it is
  // done thinking: say that the model is at work.
  const waiting = streaming && (item.silent || !lastPart || lastPart.type === 'patterns' || lastPart.type === 'proposal' || lastPart.type === 'prompt' || lastPart.type === 'fallback' || (lastPart.type === 'activity' && lastPart.state !== 'running'))
  return (
    <div className="flex flex-col gap-3" data-message="assistant" data-state={item.state}>
      <span className="sr-only">{t('Assistant')}:</span>
      {item.parts.map((part, index) => {
        switch (part.type) {
          case 'text':
            return (
              <div key={index}>
                <Markdown text={part.text} />
                {part.sources.length ? (
                  <div className="mt-2.5">
                    <div className="mb-1.5 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Sources')}</div>
                    <SourceList sources={part.sources} />
                  </div>
                ) : null}
              </div>
            )
          case 'thinking':
            return <Thinking key={index} text={part.text} active={streaming && index === item.parts.length - 1} />
          // A tool call gives its id to the line that reports it and to what it shows: the key names both.
          case 'activity':
            return <ActivityRow key={`activity:${part.id}`} part={part} />
          case 'patterns':
            return <PatternStrip key={`patterns:${part.id}`} slugs={part.slugs} />
          case 'proposal':
            return <ProposalCard key={`proposal:${part.id}`} conversationId={conversationId} part={part} onShowRequests={actions.onShowRequests} />
          case 'prompt':
            return <PromptCard key={`prompt:${part.id}`} part={part} onAsk={actions.onAsk} busy={busy} />
          case 'fallback':
            return (
              <div key={index} className="flex items-center gap-2 text-[13px] text-muted-foreground">
                <RotateCcwIcon className="size-3.5 shrink-0" aria-hidden />
                {t('{from} declined this request, so {to} answered instead.', { from: modelName(part.from, models), to: modelName(part.to, models) })}
              </div>
            )
        }
      })}
      {waiting ? (
        <div className="flex items-center gap-2.5 py-0.5 text-[13px] text-muted-foreground" data-waiting>
          <span className="relative flex size-2" aria-hidden>
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent-blue opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-accent-blue" />
          </span>
          {item.silent || !item.parts.length ? t('Thinking…') : t('Working…')}
        </div>
      ) : null}
      {streaming ? null : (
        <>
          <Ending item={item} last={last} busy={busy} actions={actions} />
          {item.state === 'done' || item.usage ? <UsageLine item={item} /> : null}
        </>
      )}
    </div>
  )
})

/** The conversation, oldest first. */
export function Thread({ conversation, busy, actions }: { conversation: Conversation; busy: boolean; actions: ThreadActions }) {
  return (
    <div className="flex flex-col gap-6">
      {conversation.items.map((item, index) =>
        item.kind === 'user' ? (
          <UserMessage key={item.id} item={item} images={conversation.images} />
        ) : (
          <AssistantMessage key={item.id} item={item} conversationId={conversation.id} last={index === conversation.items.length - 1} busy={busy} actions={actions} />
        ),
      )}
    </div>
  )
}
