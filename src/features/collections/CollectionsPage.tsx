import { useState } from 'react'
import { Link } from 'react-router'
import { FolderIcon, FolderPlusIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { usePatternLookup } from '@/registry/localize'
import { useLibrary } from '@/stores/library'
import type { Collection } from '@/stores/library'
import { Page, PageHeader } from '@/app/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/controls'
import { ConfirmDialog, Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { HOLD, HoldButton } from '@/components/ui/hold'
import { EmptyState } from '@/components/ui/misc'
import { EditPatternsDialog } from './EditPatternsDialog'
import { formatDate, msg, useT, type Translator } from '@/i18n'

/**
 * Names the page suggests for a new collection. A collection's name is the user's own: a suggestion is written
 * in the application language when it is taken, and never translated afterwards.
 */
const SUGGESTED_NAMES = [
  msg('Ideas for MyUsage'),
  msg('Dashboard Improvements'),
  msg('Navigation Ideas'),
  msg('Button Animations'),
  msg('Mobile Interactions'),
  msg('Premium Microinteractions'),
  msg('Favorite UX Principles'),
  msg('Future Projects'),
]

export function CollectionsPage() {
  const collections = useLibrary((s) => s.collections)
  const createCollection = useLibrary((s) => s.createCollection)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [renaming, setRenaming] = useState<Collection | null>(null)
  const [deleting, setDeleting] = useState<Collection | null>(null)
  const t = useT()
  // Held on the button of a card, or confirmed in the dialog a click opens. It can be taken back right after.
  const deleteCollection = (snapshot: Collection) => {
    const index = useLibrary.getState().collections.findIndex((c) => c.id === snapshot.id)
    useLibrary.getState().deleteCollection(snapshot.id)
    toast(t('Deleted “{name}”', { name: snapshot.name }), { action: { label: t('Undo'), onClick: () => useLibrary.getState().restoreCollection(snapshot, index) } })
  }
  const unusedSuggestions = SUGGESTED_NAMES.map((suggestion) => t(suggestion)).filter((n) => !collections.some((c) => c.name === n))

  return (
    <Page wide>
      <PageHeader
        title={t('Collections')}
        icon={<FolderIcon />}
        description={t('Group patterns for projects and ideas. A pattern can belong to several collections. Collections are stored on this device.')}
        actions={
          <Button size="sm" onClick={() => (setName(''), setCreating(true))}>
            <PlusIcon /> {t('New Collection')}
          </Button>
        }
      />

      {collections.length === 0 ? (
        <EmptyState icon={<FolderPlusIcon />} title={t('No collections yet')} description={t('Create one for a project — then add patterns from the inspector or from here.')}>
          {unusedSuggestions.slice(0, 4).map((suggestion) => (
            <Button key={suggestion} variant="outline" size="sm" onClick={() => (createCollection(suggestion), toast.success(t('Created “{name}”', { name: suggestion })))}>
              <PlusIcon /> {suggestion}
            </Button>
          ))}
        </EmptyState>
      ) : (
        <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4">
          {collections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} onRename={() => (setName(collection.name), setRenaming(collection))} onAskDelete={() => setDeleting(collection)} onDelete={() => deleteCollection(collection)} />
          ))}
        </div>
      )}

      <Dialog open={creating || renaming !== null} onOpenChange={(open) => !open && (setCreating(false), setRenaming(null))}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{renaming ? t('Rename collection') : t('New collection')}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const trimmed = name.trim()
              if (!trimmed) return
              if (renaming) useLibrary.getState().renameCollection(renaming.id, trimmed)
              else {
                createCollection(trimmed)
                toast.success(t('Created “{name}”', { name: trimmed }))
              }
              setCreating(false)
              setRenaming(null)
            }}
          >
            <DialogBody>
              <Input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder={t('e.g. Ideas for MyUsage')} aria-label={t('Collection name')} maxLength={80} />
              {!renaming && unusedSuggestions.length ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {unusedSuggestions.slice(0, 5).map((suggestion) => (
                    <button key={suggestion} type="button" onClick={() => setName(suggestion)} className="rounded-full border bg-secondary/60 px-2 py-0.5 text-xs hover:bg-secondary">
                      {suggestion}
                    </button>
                  ))}
                </div>
              ) : null}
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => (setCreating(false), setRenaming(null))}>
                {t('Cancel')}
              </Button>
              <Button type="submit" disabled={!name.trim()}>
                {renaming ? t('Rename') : t('Create')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t('Delete “{name}”?', { name: deleting?.name ?? '' })}
        description={t('The collection is removed. The patterns themselves are not affected. You can undo this right after.')}
        confirmLabel={t('Delete collection')}
        onConfirm={() => deleting && deleteCollection(deleting)}
      />
    </Page>
  )
}

function CollectionCard({ collection, onRename, onAskDelete, onDelete }: { collection: Collection; onRename: () => void; onAskDelete: () => void; onDelete: () => void }) {
  const t = useT()
  const find = usePatternLookup()
  const patterns = collection.slugs.map((slug) => find(slug)).filter((p): p is NonNullable<typeof p> => !!p)
  return (
    <article className="group relative flex flex-col rounded-xl bg-card p-4 ring-card transition-shadow duration-(--duration-small) hover:shadow-md">
      <div className="flex items-start gap-3">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
          <FolderIcon className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[14px] font-semibold">
            <Link to={`/collections/${collection.id}`} className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-(--focus)">
              {collection.name}
            </Link>
          </h2>
          <p className="text-xs text-muted-foreground">
            {t.n(patterns.length, '{count} pattern · updated {time}', '{count} patterns · updated {time}', { time: relativeTime(collection.updatedAt, t) })}
          </p>
        </div>
      </div>
      <ul className="mt-3 min-h-[60px] space-y-1 text-[13px] text-foreground/85">
        {patterns.slice(0, 3).map((pattern) => (
          <li key={pattern.slug} className="truncate">
            {pattern.name}
          </li>
        ))}
        {patterns.length > 3 ? <li className="text-xs text-muted-foreground">{t('+{count} more', { count: patterns.length - 3 })}</li> : null}
        {patterns.length === 0 ? <li className="text-xs text-muted-foreground">{t('Empty — add patterns from the inspector or with “Edit Patterns”.')}</li> : null}
      </ul>
      <div className="relative z-10 mt-3 flex items-center gap-1 border-t border-separator pt-2.5">
        <EditPatternsDialog collection={collection} />
        <div className="flex-1" />
        <Button variant="ghost" size="icon-xs" aria-label={t('Rename {name}', { name: collection.name })} onClick={onRename}>
          <PencilIcon />
        </Button>
        <HoldButton variant="ghost" size="icon-xs" duration={HOLD.undoable} tip={t('Delete {name}', { name: collection.name })} aria-label={t('Delete {name}', { name: collection.name })} onAsk={onAskDelete} onConfirm={onDelete}>
          <Trash2Icon />
        </HoldButton>
      </div>
    </article>
  )
}

/**
 * "just now", "5 min ago", "Dec 12": `formatRelativeTime` of `@/lib/utils` in the application language (the same
 * English output).
 */
function relativeTime(timestamp: number, t: Translator, now = Date.now()) {
  const seconds = Math.round((now - timestamp) / 1000)
  if (seconds < 45) return t('just now')
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return t('{count} min ago', { count: minutes })
  const hours = Math.round(minutes / 60)
  if (hours < 24) return t('{count} h ago', { count: hours })
  const days = Math.round(hours / 24)
  if (days < 7) return t('{count} d ago', { count: days })
  return formatDate(timestamp, { month: 'short', day: 'numeric' })
}

/** Add or remove patterns of a collection from one searchable checklist (spec §14). */
