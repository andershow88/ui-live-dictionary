import { useState } from 'react'
import { Link } from 'react-router'
import { ImageIcon, Loader2Icon, MoreHorizontalIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/controls'
import { ConfirmDialog, Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { HoldMenuItem } from '@/components/ui/hold'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/menu'
import { useT } from '@/i18n'
import { desktopApp } from '@/lib/desktop-app'
import { cn, formatRelativeTime } from '@/lib/utils'
import { AnsweredElsewhere, useAssistant } from './store'
import type { ConversationSummary } from './types'

/** Earlier conversations, newest first. They are stored on this device only. */
export function ConversationList({ activeId, onNavigate, onRemoved, className }: { activeId: string | undefined; onNavigate?: () => void; onRemoved: (id: string) => void; className?: string }) {
  const t = useT()
  const summaries = useAssistant((state) => state.summaries)
  const running = useAssistant((state) => state.running)
  const persistent = useAssistant((state) => state.persistent)
  const remove = useAssistant((state) => state.remove)
  const rename = useAssistant((state) => state.rename)
  const [renaming, setRenaming] = useState<ConversationSummary | null>(null)
  const [name, setName] = useState('')
  const [removing, setRemoving] = useState<ConversationSummary | null>(null)

  // Held on the entry of the menu, or confirmed in the dialog a click opens.
  const deleteConversation = (id: string) =>
    void remove(id).then(
      () => onRemoved(id),
      () => toast.error(t('The conversation could not be deleted')),
    )

  const titleOf = (summary: ConversationSummary) => summary.title || (summary.imageOnly ? t('Question about an image') : t('New conversation'))

  return (
    <div className={cn('flex min-h-0 flex-col', className)}>
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b pr-2 pl-4">
        <h2 className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Conversations')}</h2>
        <Button asChild variant="ghost" size="icon-sm" aria-label={t('New conversation')}>
          <Link to="/assistant" onClick={onNavigate}>
            <PlusIcon />
          </Link>
        </Button>
      </div>
      {summaries.length ? (
        <ul className="min-h-0 flex-1 space-y-px overflow-y-auto p-2">
          {summaries.map((summary) => {
            const active = summary.id === activeId
            return (
              <li key={summary.id} className={cn('group/row relative flex items-center rounded-lg transition-colors duration-(--duration-hover)', active ? 'bg-secondary' : 'hover:bg-muted/70')}>
                <Link to={`/assistant/${summary.id}`} onClick={onNavigate} aria-current={active ? 'page' : undefined} className="min-w-0 flex-1 rounded-lg py-1.5 pr-1 pl-2.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-(--focus)">
                  <span className={cn('flex items-center gap-1.5 text-[13px]', active && 'font-medium')}>
                    {summary.imageOnly && !summary.title ? <ImageIcon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden /> : null}
                    <span className="truncate">{titleOf(summary)}</span>
                  </span>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                    {running === summary.id ? (
                      <>
                        <Loader2Icon className="size-3 animate-spin" aria-hidden />
                        {t('Answering…')}
                      </>
                    ) : (
                      formatRelativeTime(summary.updated)
                    )}
                  </span>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className="mr-1 flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity outline-none group-focus-within/row:opacity-100 group-hover/row:opacity-100 hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-(--focus) aria-expanded:opacity-100 [@media(hover:none)]:opacity-100"
                    aria-label={t('Options for “{title}”', { title: titleOf(summary) })}
                  >
                    <MoreHorizontalIcon className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onSelect={() => {
                        setName(summary.title)
                        setRenaming(summary)
                      }}
                    >
                      <PencilIcon />
                      {t('Rename')}
                    </DropdownMenuItem>
                    <HoldMenuItem onAsk={() => setRemoving(summary)} onConfirm={() => deleteConversation(summary.id)}>
                      <Trash2Icon />
                      {t('Delete')}
                    </HoldMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="px-4 py-5 text-[13px] text-muted-foreground">{t('No conversations yet. What you ask is kept here, on this device.')}</p>
      )}
      {persistent ? null : <p className="shrink-0 border-t px-4 py-2.5 text-xs text-muted-foreground">{desktopApp ? t('Conversations cannot be saved right now: they are kept only until the application is closed.') : t('This browser does not allow saving here: conversations are kept only until the tab is closed.')}</p>}

      <Dialog open={!!renaming} onOpenChange={(open) => !open && setRenaming(null)}>
        <DialogContent className="max-w-sm" aria-describedby={undefined}>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (renaming) {
                rename(renaming.id, name).catch((error: unknown) =>
                  toast.error(t('The conversation could not be renamed'), { description: error instanceof AnsweredElsewhere ? t('This conversation is being answered in another window.') : undefined }),
                )
              }
              setRenaming(null)
            }}
          >
            <DialogHeader>
              <DialogTitle>{t('Rename conversation')}</DialogTitle>
            </DialogHeader>
            <DialogBody>
              <Input value={name} onChange={(event) => setName(event.target.value)} aria-label={t('Name of the conversation')} maxLength={120} autoFocus />
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRenaming(null)}>
                {t('Cancel')}
              </Button>
              <Button type="submit" disabled={!name.trim()}>
                {t('Save')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={t('Delete this conversation?')}
        description={t('“{title}” and its images are removed from this device. This cannot be undone.', { title: removing ? titleOf(removing) : '' })}
        onConfirm={() => removing && deleteConversation(removing.id)}
      />
    </div>
  )
}
