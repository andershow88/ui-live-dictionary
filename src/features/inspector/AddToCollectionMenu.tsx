import { useState } from 'react'
import { Link } from 'react-router'
import { CheckIcon, FolderPlusIcon, PlusIcon } from 'lucide-react'
import { toast } from 'sonner'
import { useLibrary } from '@/stores/library'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/controls'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/menu'
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tip } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

/** "Add to Collection" — toggles membership and creates collections inline (spec §14). */
export function AddToCollectionMenu({ slug, name, variant = 'button' }: { slug: string; name: string; variant?: 'button' | 'icon' | 'inline' }) {
  const collections = useLibrary((s) => s.collections)
  const addToCollection = useLibrary((s) => s.addToCollection)
  const removeFromCollection = useLibrary((s) => s.removeFromCollection)
  const createCollection = useLibrary((s) => s.createCollection)
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')
  const memberOf = collections.filter((c) => c.slugs.includes(slug))

  const toggle = (id: string, collectionName: string, member: boolean) => {
    if (member) {
      removeFromCollection(id, slug)
      toast(`Removed from “${collectionName}”`)
    } else {
      addToCollection(id, slug)
      toast.success(`Added to “${collectionName}”`)
    }
  }

  const trigger =
    variant === 'icon' ? (
      <Button variant="ghost" size="icon-sm" aria-label="Add to collection" className={cn(memberOf.length && 'text-accent-blue-text')}>
        <FolderPlusIcon />
      </Button>
    ) : (
      <Button variant="outline" size="sm" className={cn(variant === 'inline' && 'w-full justify-start')}>
        <FolderPlusIcon />
        {memberOf.length ? `In ${memberOf.length === 1 ? `“${memberOf[0].name}”` : `${memberOf.length} collections`}` : 'Add to Collection'}
      </Button>
    )

  return (
    <>
      <DropdownMenu>
        {variant === 'icon' ? (
          <Tip label="Add to collection">
            <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
          </Tip>
        ) : (
          <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
        )}
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel>Collections</DropdownMenuLabel>
          {collections.length === 0 ? <div className="px-2 pb-1.5 text-[13px] text-muted-foreground">No collections yet.</div> : null}
          {collections.map((collection) => {
            const member = collection.slugs.includes(slug)
            return (
              <DropdownMenuItem key={collection.id} onSelect={(event) => (event.preventDefault(), toggle(collection.id, collection.name, member))}>
                <CheckIcon className={cn(member ? 'opacity-100' : 'opacity-0')} />
                <span className="flex-1 truncate">{collection.name}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{collection.slugs.length}</span>
              </DropdownMenuItem>
            )
          })}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => (setNewName(''), setCreating(true))}>
            <PlusIcon /> New Collection…
          </DropdownMenuItem>
          {collections.length ? (
            <DropdownMenuItem asChild>
              <Link to="/collections">Manage Collections</Link>
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>New collection</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const trimmed = newName.trim()
              if (!trimmed) return
              createCollection(trimmed, [slug])
              setCreating(false)
              toast.success(`Created “${trimmed}” with ${name}`)
            }}
          >
            <DialogBody>
              <Input autoFocus value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="e.g. MyUsage Enhancements" aria-label="Collection name" maxLength={80} />
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setCreating(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={!newName.trim()}>
                Create
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
