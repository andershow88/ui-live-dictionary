import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ArrowDownIcon, BotMessageSquareIcon, ChartColumnIcon, FileTextIcon, FlaskConicalIcon, ImageIcon, ImagePlusIcon, KeyRoundIcon, LightbulbIcon, MessagesSquareIcon, PanelLeftIcon, PlusIcon, SearchIcon, ServerOffIcon, TerminalIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Badge, EmptyState, Kbd } from '@/components/ui/misc'
import { Tip } from '@/components/ui/tooltip'
import { useMediaQuery } from '@/hooks/use-media'
import { formatNumber, useT, type Translator } from '@/i18n'
import { desktopApp } from '@/lib/desktop-app'
import { ownValue } from '@/lib/storage'
import { MOD, cn } from '@/lib/utils'
import { notRunningText, restartText } from './wording'
import { Composer, type ComposerHandle } from './Composer'
import { ConversationList } from './ConversationList'
import { useAssistantPreferences } from './preferences'
import { RequestsDialog } from './RequestsDialog'
import { blockedBy, useAssistantServer, type ServerState } from './server'
import { useAssistant } from './store'
import { Thread, type ThreadActions } from './Thread'
import type { Conversation, StoredImage } from './types'

/** A header button with its label. Where the label is not shown, a tooltip carries it. */
function Labelled({ label, compact, children }: { label: string; compact: boolean; children: (label: string) => React.ReactElement }) {
  return compact ? <Tip label={label}>{children(label)}</Tip> : children(label)
}

/** Starters put a beginning into the message field. They never send anything: the user decides what is asked. */
function starters(t: Translator) {
  return [
    { icon: ImageIcon, label: t('Name a pattern from a screenshot'), text: t('What is the pattern in this screenshot called, and do we have it in the library?') },
    { icon: SearchIcon, label: t('Check what the library has'), text: t('Do we have a pattern for ') },
    { icon: LightbulbIcon, label: t('Find patterns for an idea'), text: t('Which patterns fit this idea: ') },
    { icon: MessagesSquareIcon, label: t('Get advice on an interface question'), text: t('What is the better solution here: ') },
    { icon: TerminalIcon, label: t('Have a prompt written'), text: t('Write a prompt for Claude Code that implements ') },
  ]
}

function blockedText(t: Translator, server: ServerState, otherRunning: boolean): string | null {
  const reason = blockedBy(server)
  if (reason === 'loading') return t('Connecting to the assistant…')
  if (reason === 'unavailable') return notRunningText(t)
  if (reason === 'no-key') return t('No API key is configured.')
  return otherRunning ? t('Another conversation is still being answered.') : null
}

/** What stands between the user and an answer, with the way out. */
function ServerNotice({ server }: { server: ServerState }) {
  const t = useT()
  const reason = blockedBy(server)
  if (reason === 'unavailable') {
    return (
      <div className="flex items-start gap-3 rounded-xl border bg-muted/40 px-4 py-3 text-[13.5px]" role="status" data-notice="unavailable">
        <ServerOffIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
        <div className="leading-relaxed">
          <div className="font-medium">{desktopApp ? notRunningText(t) : t('The assistant needs the local server of this application.')}</div>
          <div className="text-muted-foreground">
            {desktopApp
              ? restartText(t)
              : t.rich('Start the application with <code>npm run dev</code> or <code>npm run preview</code>. A static copy of the site has no assistant, because the API key must never reach the browser.', {
                  code: (children) => <code className="rounded bg-muted px-1 py-0.5 font-mono text-[12px] text-foreground">{children}</code>,
                })}
          </div>
        </div>
      </div>
    )
  }
  if (reason === 'no-key') {
    return (
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-muted/40 px-4 py-3 text-[13.5px]" role="status" data-notice="no-key">
        <KeyRoundIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <div className="min-w-[200px] flex-1 leading-relaxed">
          <div className="font-medium">{t('No API key is configured.')}</div>
          <div className="text-muted-foreground">{t('The assistant uses the Claude API and needs a key for it.')}</div>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/settings#ai">{t('Open Settings')}</Link>
        </Button>
      </div>
    )
  }
  return null
}

/**
 * Says for a screen reader that an answer is being written and that it is there. The text itself arrives in pieces
 * nobody could follow; how an answer ended otherwise is said by the notice under it.
 */
function AnswerStatus({ conversation, running }: { conversation: Conversation | undefined; running: boolean }) {
  const t = useT()
  const [said, setSaid] = useState<'nothing' | 'writing' | 'done'>('nothing')
  const last = conversation?.items.at(-1)
  const complete = last?.kind === 'assistant' && (last.state === 'done' || last.state === 'truncated')
  const id = conversation?.id
  /** What was true when this was looked at last: only a change is worth a word. */
  const before = useRef({ id, running })
  useEffect(() => {
    const { id: earlier, running: ran } = before.current
    before.current = { id, running }
    if (running && !ran) setSaid('writing')
    else if (!running && ran) setSaid(earlier === id && complete ? 'done' : 'nothing')
  }, [id, running, complete])
  return (
    <div role="status" className="sr-only" data-answer-status={said}>
      {said === 'writing' ? t('The assistant is answering…') : said === 'done' ? t('The answer is complete.') : ''}
    </div>
  )
}

export function AssistantPage() {
  const t = useT()
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const init = useAssistant((state) => state.init)
  const open = useAssistant((state) => state.open)
  const send = useAssistant((state) => state.send)
  const retry = useAssistant((state) => state.retry)
  const stop = useAssistant((state) => state.stop)
  const ready = useAssistant((state) => state.ready)
  const runningId = useAssistant((state) => state.running)
  /** Another window of the application is receiving an answer in this conversation. */
  const answeredElsewhere = useAssistant((state) => !!conversationId && state.elsewhere.includes(conversationId))
  // The id is what the address says: a name that every object has already (`constructor`) is no conversation.
  const conversation = useAssistant((state) => ownValue(state.loaded, conversationId))
  const hasHistory = useAssistant((state) => state.summaries.length > 0)
  const requestCount = useAssistant((state) => state.requests.length)
  const server = useAssistantServer((state) => state.server)
  const lookAtServer = useAssistantServer((state) => state.look)
  const listOpen = useAssistantPreferences((state) => state.listOpen)
  const setPreferences = useAssistantPreferences((state) => state.set)
  const wide = useMediaQuery('(min-width: 1100px)')
  /** The conversation in the address that turned out not to exist. */
  const [missingId, setMissingId] = useState<string | null>(null)
  const missing = !!conversationId && missingId === conversationId
  const [listDialog, setListDialog] = useState(false)
  const [requestsOpen, setRequestsOpen] = useState(false)
  /** A narrow header (a phone, or a small window next to both side panels) keeps the title readable: its buttons drop their labels. */
  const header = useRef<HTMLElement>(null)
  const [compact, setCompact] = useState(false)
  useLayoutEffect(() => {
    const element = header.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => {
      // A hidden header has no width: nothing to decide.
      if (entry.contentRect.width > 0) setCompact(entry.contentRect.width < 620)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const [dragging, setDragging] = useState(false)
  /** The conversation whose end the reader has scrolled away from. */
  const [awayIn, setAwayIn] = useState<string | null>(null)
  const away = !!conversationId && awayIn === conversationId
  const setAway = useCallback((value: boolean) => setAwayIn(value ? (conversationId ?? null) : null), [conversationId])
  const composer = useRef<ComposerHandle>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const pinned = useRef(true)
  const dragDepth = useRef(0)

  useEffect(() => void init(), [init])
  // The key and the list of models may have been changed in another window, or in the other form of the application.
  useEffect(() => {
    const look = () => void lookAtServer()
    window.addEventListener('focus', look)
    return () => window.removeEventListener('focus', look)
  }, [lookAtServer])

  useEffect(() => {
    if (!conversationId) return
    let current = true
    void open(conversationId).then((found) => current && !found && setMissingId(conversationId))
    return () => {
      current = false
    }
  }, [conversationId, open])

  // A question handed over from another page (?q=…) is put into the field, not sent.
  const handedOver = params.get('q')
  useEffect(() => {
    if (handedOver === null) return
    if (handedOver.trim()) composer.current?.fill(handedOver)
    setParams((current) => {
      const next = new URLSearchParams(current)
      next.delete('q')
      return next
    }, { replace: true })
  }, [handedOver, setParams])

  /* The thread follows the answer while it is written, unless the reader has scrolled away from the end. */
  const toEnd = useCallback(() => {
    const element = scroller.current
    if (element) element.scrollTop = element.scrollHeight
  }, [])
  const loaded = !!conversation
  useLayoutEffect(() => {
    pinned.current = true
    toEnd()
  }, [conversationId, loaded, toEnd])
  useEffect(() => {
    const element = content.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => pinned.current && toEnd())
    observer.observe(element)
    return () => observer.disconnect()
  }, [conversationId, loaded, toEnd])

  const runningHere = !!conversationId && runningId === conversationId
  const blocked =
    blockedText(t, server, !!runningId && !runningHere) ??
    (answeredElsewhere ? t('This conversation is being answered in another window.') : conversationId && !conversation && !missing ? t('The conversation is still loading.') : null)

  const handleSend = useCallback(
    (text: string, images: StoredImage[]): boolean => {
      const id = send(conversationId ?? null, { text, images })
      if (!id) return false
      pinned.current = true
      setAway(false)
      if (id !== conversationId) navigate(`/assistant/${id}`)
      else requestAnimationFrame(toEnd)
      return true
    },
    [conversationId, navigate, send, setAway, toEnd],
  )

  const actions = useMemo<ThreadActions>(
    () => ({
      onAsk: (text) => void handleSend(text, []),
      onRetry: () => conversationId && retry(conversationId),
      onShowRequests: () => setRequestsOpen(true),
    }),
    [conversationId, handleSend, retry],
  )

  const hasFiles = (event: React.DragEvent) => [...event.dataTransfer.types].includes('Files')
  const showList = listOpen && hasHistory
  const toggleList = () => (wide ? setPreferences({ listOpen: !listOpen }) : setListDialog(true))
  const list = (onNavigate?: () => void) => <ConversationList activeId={conversationId} onNavigate={onNavigate} onRemoved={(id) => id === conversationId && navigate('/assistant', { replace: true })} className="h-full" />
  const mock = server.phase === 'ready' && server.status.mock
  // The start page of a first visit has nothing for a header to hold.
  const hasHeader = !!conversationId || hasHistory || mock || requestCount > 0

  const composerNode = (large: boolean) => (
    <Composer ref={composer} key={conversationId ?? 'new'} draftKey={conversationId ?? 'new'} blocked={blocked} running={runningHere} hasConversation={!!conversation?.items.length} large={large} autoFocus onSend={handleSend} onStop={stop} />
  )

  return (
    <div
      className="relative flex h-full min-h-0"
      data-page-fill
      onDragEnter={(event) => {
        if (!hasFiles(event)) return
        dragDepth.current += 1
        setDragging(true)
      }}
      onDragLeave={(event) => {
        if (!hasFiles(event)) return
        dragDepth.current = Math.max(0, dragDepth.current - 1)
        if (!dragDepth.current) setDragging(false)
      }}
      onDragOver={(event) => hasFiles(event) && event.preventDefault()}
      onDrop={(event) => {
        if (!hasFiles(event)) return
        event.preventDefault()
        dragDepth.current = 0
        setDragging(false)
        composer.current?.addFiles([...event.dataTransfer.files])
      }}
    >
      {wide && showList ? <aside className="w-[264px] shrink-0 border-r bg-sidebar/50" aria-label={t('Conversations')}>{list()}</aside> : null}

      <section className="flex min-w-0 flex-1 flex-col" aria-label={t('Assistant')}>
        <AnswerStatus conversation={conversation} running={runningHere} />
        <header ref={header} className={cn('h-12 shrink-0 items-center gap-1.5 border-b px-3', hasHeader ? 'flex' : 'hidden')}>
          {hasHistory ? (
            <Tip label={wide && showList ? t('Hide conversations') : t('Show conversations')}>
              <Button variant="ghost" size="icon-sm" onClick={toggleList} aria-label={wide && showList ? t('Hide conversations') : t('Show conversations')} aria-expanded={wide ? showList : listDialog}>
                <PanelLeftIcon />
              </Button>
            </Tip>
          ) : null}
          {conversationId ? <h1 className="min-w-0 flex-1 truncate px-1 text-sm font-semibold">{conversation?.title || t('Conversation')}</h1> : <span className="flex-1" />}
          {mock ? (
            <Tip label={t('The server answers from a test script. No AI model is called.')}>
              <Badge variant="warning" className="shrink-0">
                <FlaskConicalIcon aria-hidden />
                <span className={compact ? 'sr-only' : undefined}>{t('Test mode')}</span>
              </Badge>
            </Tip>
          ) : null}
          <Tip label={t('AI statistics')}>
            <Button asChild variant="ghost" size="icon-sm" className="shrink-0">
              <Link to="/assistant/statistics" aria-label={t('AI statistics')}>
                <ChartColumnIcon />
              </Link>
            </Button>
          </Tip>
          {requestCount ? (
            <Labelled label={t.n(requestCount, '{count} request', '{count} requests')} compact={compact}>
              {(label) => (
                <Button variant="ghost" size="sm" className="shrink-0" onClick={() => setRequestsOpen(true)} aria-label={label}>
                  <FileTextIcon />
                  {compact ? <span aria-hidden>{formatNumber(requestCount)}</span> : label}
                </Button>
              )}
            </Labelled>
          ) : null}
          {conversationId ? (
            <Labelled label={t('New conversation')} compact={compact}>
              {(label) => (
                <Button asChild variant="outline" size={compact ? 'icon-sm' : 'sm'} className="shrink-0">
                  <Link to="/assistant" aria-label={label}>
                    <PlusIcon />
                    {compact ? null : label}
                  </Link>
                </Button>
              )}
            </Labelled>
          ) : null}
        </header>

        {conversationId ? (
          missing ? (
            <EmptyState icon={<MessagesSquareIcon />} title={t('This conversation no longer exists')} description={desktopApp ? t('It may have been deleted, or it was started outside this application.') : t('It may have been deleted, or it was started in another browser.')}>
              <Button asChild variant="outline" size="sm">
                <Link to="/assistant">{t('New conversation')}</Link>
              </Button>
            </EmptyState>
          ) : (
            <>
              <div className="relative min-h-0 flex-1">
                <div
                  ref={scroller}
                  className="absolute inset-0 overflow-y-auto [scrollbar-gutter:stable]"
                  onScroll={(event) => {
                    const element = event.currentTarget
                    const atEnd = element.scrollHeight - element.scrollTop - element.clientHeight < 72
                    pinned.current = atEnd
                    setAway(!atEnd)
                  }}
                  tabIndex={-1}
                >
                  <div ref={content} className="mx-auto w-full max-w-[820px] px-(--page-padding) pt-6 pb-8">
                    {conversation ? <Thread conversation={conversation} busy={!!runningId || answeredElsewhere} actions={actions} /> : null}
                  </div>
                </div>
                {away ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-popover shadow-popover"
                    onClick={() => {
                      pinned.current = true
                      setAway(false)
                      toEnd()
                    }}
                  >
                    <ArrowDownIcon />
                    {t('Jump to the latest')}
                  </Button>
                ) : null}
              </div>
              <div className="mx-auto w-full max-w-[820px] shrink-0 space-y-2 px-(--page-padding) pb-3">
                <ServerNotice server={server} />
                {composerNode(false)}
                <p className="text-center text-[11.5px] text-muted-foreground">{t('The assistant can be wrong. Check what matters before you build on it.')}</p>
              </div>
            </>
          )
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex min-h-full w-full max-w-[760px] flex-col justify-center px-(--page-padding) py-10">
              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl border bg-card text-muted-foreground shadow-xs">
                  <BotMessageSquareIcon className="size-6" strokeWidth={1.7} aria-hidden />
                </div>
                <h1 className="text-[22px] leading-tight font-semibold tracking-tight">{t('What are you looking for?')}</h1>
                <p className="mx-auto mt-2 max-w-[520px] text-sm text-pretty text-muted-foreground">
                  {t('Show a screenshot of a pattern you saw somewhere, describe what you want to build, or ask about anything in the library. Nothing is shown or changed until you ask.')}
                </p>
              </div>
              <div className="space-y-2">
                <ServerNotice server={server} />
                {composerNode(true)}
              </div>
              <ul className="mt-4 flex flex-wrap justify-center gap-2" aria-label={t('Ways to start')}>
                {starters(t).map((starter) => (
                  <li key={starter.label}>
                    <button
                      type="button"
                      onClick={() => composer.current?.fill(starter.text)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border bg-card px-3 text-[13px] text-foreground/85 transition-colors duration-(--duration-hover) hover:bg-muted hover:text-foreground"
                    >
                      <starter.icon className="size-3.5 text-muted-foreground" aria-hidden />
                      {starter.label}
                    </button>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-center text-xs text-muted-foreground">
                {t.rich('Paste a screenshot with <k>{keys}</k> or drop an image anywhere on this page.', { k: (children) => <Kbd>{children}</Kbd> }, { keys: `${MOD} V` })}
              </p>
              {ready ? null : <span className="sr-only" role="status">{t('Loading conversations…')}</span>}
            </div>
          </div>
        )}
      </section>

      {dragging ? (
        <div className="pointer-events-none absolute inset-2 z-30 flex items-center justify-center rounded-2xl border-2 border-dashed border-(--focus) bg-background/85 backdrop-blur-sm" aria-hidden>
          <div className="flex items-center gap-2.5 text-sm font-medium">
            <ImagePlusIcon className="size-5 text-accent-blue-text" />
            {t('Drop the image to attach it')}
          </div>
        </div>
      ) : null}

      <Dialog open={listDialog && !wide} onOpenChange={setListDialog}>
        <DialogContent
          // Full height at the window's left edge. In the desktop application the window buttons lie over its top left corner.
          className="top-0 left-0 h-svh max-h-svh w-[min(320px,88vw)] max-w-none translate-x-0 translate-y-0 rounded-none border-y-0 border-l-0 desktop:max-h-svh desktop:pt-(--window-bar)"
          showClose={false}
          aria-describedby={undefined}
        >
          <DialogTitle className="sr-only">{t('Conversations')}</DialogTitle>
          {list(() => setListDialog(false))}
        </DialogContent>
      </Dialog>
      <RequestsDialog open={requestsOpen} onOpenChange={setRequestsOpen} />
    </div>
  )
}
