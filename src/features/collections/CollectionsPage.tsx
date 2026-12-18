import { useState } from 'react'
import { Link } from 'react-router'
import { FolderIcon, FolderPlusIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { getPattern } from '@/registry/patterns'
import { useLibrary } from '@/stores/library'
import type { Collection } from '@/stores/library'
import { Page, PageHeader } from '@/app/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/controls'
import { ConfirmDialog, Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { EmptyState } from '@/components/ui/misc'
import { EditPatternsDialog } from './EditPatternsDialog'
import { formatRelativeTime, plural } from '@/lib/utils'

const SUGGESTED_NAMES = ['Ideas for MyUsage', 'Dashboard Improvements', 'Navigation Ideas', 'Button Animations', 'Mobile Interactions', 'Premium Microinteractions', 'Favorite UX Principles', 'Future Projects']

export function CollectionsPage() {
  const collections = useLibrary((s) => s.collections)
  const createCollection = useLibrary((s) => s.createCollection)
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [renaming, setRenaming] = useState<Collection | null>(null)
  const [deleting, setDeleting] = useState<Collection | null>(null)
  const unusedSuggestions = SUGGESTED_NAMES.filter((n) => !collections.some((c) => c.name === n))

  return (
    <Page wide>
      <PageHeader
        title="Collections"
        icon={<FolderIcon />}
        description="Group patterns for projects and ideas. A pattern can belong to several collections. Collections are stored on this device."
        actions={
          <Button size="sm" onClick={() => (setName(''), setCreating(true))}>
            <PlusIcon /> New Collection
          </Button>
        }
      />

      {collections.length === 0 ? (
        <EmptyState icon={<FolderPlusIcon />} title="No collections yet" description="Create one for a project — then add patterns from the inspector or from here.">
          {unusedSuggestions.slice(0, 4).map((suggestion) => (
            <Button key={suggestion} variant="outline" size="sm" onClick={() => (createCollection(suggestion), toast.success(`Created “${suggestion}”`))}>
              <PlusIcon /> {suggestion}
            </Button>
          ))}
        </EmptyState>
      ) : (
        <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-4">
          {collections.map((collection) => (
            <CollectionCard key={collection.id} collection={collection} onRename={() => (setName(collection.name), setRenaming(collection))} onDelete={() => setDeleting(collection)} />
          ))}
        </div>
      )}

      <Dialog open={creating || renaming !== null} onOpenChange={(open) => !open && (setCreating(false), setRenaming(null))}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{renaming ? 'Rename collection' : 'New collection'}</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const trimmed = name.trim()
              if (!trimmed) return
              if (renaming) useLibrary.getState().renameCollection(renaming.id, trimmed)
              else {
                createCollection(trimmed)
                toast.success(`Created “${trimmed}”`)
              }
              setCreating(false)
              setRenaming(null)
            }}
          >
            <DialogBody>
              <Input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Ideas for MyUsage" aria-label="Collection name" maxLength={80} />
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
                Cancel
              </Button>
              <Button type="submit" disabled={!name.trim()}>
                {renaming ? 'Rename' : 'Create'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete “${deleting?.name ?? ''}”?`}
        description="The collection is removed. The patterns themselves are not affected. You can undo this right after."
        confirmLabel="Delete collection"
        onConfirm={() => {
          if (!deleting) return
          const snapshot = deleting
          const index = useLibrary.getState().collections.findIndex((c) => c.id === snapshot.id)
          useLibrary.getState().deleteCollection(snapshot.id)
          toast(`Deleted “${snapshot.name}”`, { action: { label: 'Undo', onClick: () => useLibrary.getState().restoreCollection(snapshot, index) } })
        }}
      />
    </Page>
  )
}

function CollectionCard({ collection, onRename, onDelete }: { collection: Collection; onRename: () => void; onDelete: () => void }) {
  const patterns = collection.slugs.map((slug) => getPattern(slug)).filter((p): p is NonNullable<typeof p> => !!p)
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
            {plural(patterns.length, 'pattern')} · updated {formatRelativeTime(collection.updatedAt)}
          </p>
        </div>
      </div>
      <ul className="mt-3 min-h-[60px] space-y-1 text-[13px] text-foreground/85">
        {patterns.slice(0, 3).map((pattern) => (
          <li key={pattern.slug} className="truncate">
            {pattern.name}
          </li>
        ))}
        {patterns.length > 3 ? <li className="text-xs text-muted-foreground">+{patterns.length - 3} more</li> : null}
        {patterns.length === 0 ? <li className="text-xs text-muted-foreground">Empty — add patterns from the inspector or with “Edit Patterns”.</li> : null}
      </ul>
      <div className="relative z-10 mt-3 flex items-center gap-1 border-t border-separator pt-2.5">
        <EditPatternsDialog collection={collection} />
        <div className="flex-1" />
        <Button variant="ghost" size="icon-xs" aria-label={`Rename ${collection.name}`} onClick={onRename}>
          <PencilIcon />
        </Button>
        <Button variant="ghost" size="icon-xs" aria-label={`Delete ${collection.name}`} onClick={onDelete}>
          <Trash2Icon />
        </Button>
      </div>
    </article>
  )
}

/** Add or remove patterns of a collection from one searchable checklist (spec §14). */
