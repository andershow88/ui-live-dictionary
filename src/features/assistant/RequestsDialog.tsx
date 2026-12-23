import { useState } from 'react'
import { ChevronRightIcon, FileTextIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { ConfirmDialog, Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { HoldButton } from '@/components/ui/hold'
import { Badge, CopyButton } from '@/components/ui/misc'
import { LANGUAGES, formatDate, useT } from '@/i18n'
import { desktopApp } from '@/lib/desktop-app'
import { cn } from '@/lib/utils'
import { Markdown } from './Markdown'
import type { PatternRequest } from './protocol'
import { promptOf } from './request-template'
import { useAssistant } from './store'

/**
 * The patterns the user decided to add. Each is a file in the repository with a prompt for Claude Code; the
 * pattern exists once that prompt was run.
 */
export function RequestsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useT()
  const requests = useAssistant((state) => state.requests)
  const remove = useAssistant((state) => state.removeRequest)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [removing, setRemoving] = useState<PatternRequest | null>(null)
  // Held on the button of a request, or confirmed in the dialog a click opens.
  const deleteRequest = (slug: string) => void remove(slug).catch(() => toast.error(t('The request could not be deleted')))
  const languageName = (id: string) => LANGUAGES.find((language) => language.id === id)?.label ?? id
  const code = (children: React.ReactNode) => <code className="rounded bg-muted px-1 py-0.5 font-mono text-[12px]">{children}</code>

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{t('Pattern requests')}</DialogTitle>
          <DialogDescription>
            {desktopApp
              ? t.rich('Patterns you decided to add. Each is a file in <code>pattern-requests/</code> with a prompt: paste it into Claude Code in the project of the library to build the pattern.', { code })
              : t.rich('Patterns you decided to add. Each is a file in <code>pattern-requests/</code> with a prompt: paste it into Claude Code in this repository to build the pattern.', { code })}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          {requests.length ? (
            <ul className="divide-y divide-separator overflow-hidden rounded-xl border">
              {requests.map((request) => {
                const isOpen = expanded === request.slug
                return (
                  <li key={request.slug} data-request={request.slug}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5">
                      <button type="button" className="flex min-w-0 flex-1 items-center gap-2.5 text-left" aria-expanded={isOpen} onClick={() => setExpanded(isOpen ? null : request.slug)}>
                        <ChevronRightIcon className={cn('size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-small)', isOpen && 'rotate-90')} aria-hidden />
                        <span className="min-w-0">
                          <span className="block truncate text-[13.5px] font-medium">{request.name}</span>
                          <span className="block truncate text-xs text-muted-foreground">
                            <code className="font-mono">{`${request.slug}.md`}</code>
                            {' · '}
                            {formatDate(new Date(request.created))}
                          </span>
                        </span>
                      </button>
                      <Badge variant="outline" lang={request.language}>
                        {languageName(request.language)}
                      </Badge>
                      <CopyButton text={promptOf(request.markdown)} label={t('Copy prompt')} size="sm" />
                      <HoldButton
                        variant="ghost"
                        size="icon-sm"
                        className="text-muted-foreground"
                        tip={t('Delete the request “{name}”', { name: request.name })}
                        aria-label={t('Delete the request “{name}”', { name: request.name })}
                        onAsk={() => setRemoving(request)}
                        onConfirm={() => deleteRequest(request.slug)}
                      >
                        <Trash2Icon />
                      </HoldButton>
                    </div>
                    {isOpen ? (
                      <div className="border-t bg-muted/30 px-4 py-3">
                        <Markdown text={request.markdown} />
                      </div>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <FileTextIcon className="size-5 text-muted-foreground" aria-hidden />
              <p className="mt-3 text-sm font-medium">{t('No requests yet')}</p>
              <p className="mt-1 max-w-sm text-[13px] text-pretty text-muted-foreground">{t('When the assistant proposes a pattern the library lacks and you confirm it, the request appears here.')}</p>
            </div>
          )}
        </DialogBody>
      </DialogContent>
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(next) => !next && setRemoving(null)}
        title={t('Delete this request?')}
        description={t('The file for “{name}” is removed from pattern-requests/. This cannot be undone.', { name: removing?.name ?? '' })}
        onConfirm={() => removing && deleteRequest(removing.slug)}
      />
    </Dialog>
  )
}
