import { useMemo, useState } from 'react'
import { PlusIcon, SearchIcon } from 'lucide-react'
import { PATTERNS } from '@/registry/patterns'
import { useLibrary } from '@/stores/library'
import type { Collection } from '@/stores/library'
import { Button } from '@/components/ui/button'
import { SearchField } from '@/components/ui/controls'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { searchPatterns } from '@/features/search/search'
import { cn, plural } from '@/lib/utils'

/** Add or remove patterns of a collection. Its own module: the library uses it without loading the Collections page. */
export function EditPatternsDialog({ collection, trigger }: { collection: Collection; trigger?: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const live = useLibrary((s) => s.collections.find((c) => c.id === collection.id)) ?? collection
  const addToCollection = useLibrary((s) => s.addToCollection)
  const removeFromCollection = useLibrary((s) => s.removeFromCollection)
  const list = useMemo(() => (query.trim() ? searchPatterns(PATTERNS, query).map((m) => m.item) : [...PATTERNS]), [query])
  return (
    <>
      {trigger ? (
        <span onClick={() => setOpen(true)}>{trigger}</span>
      ) : (
        <Button variant="ghost" size="xs" onClick={() => setOpen(true)}>
          <PlusIcon /> Edit Patterns
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit “{live.name}”</DialogTitle>
            <DialogDescription>{plural(live.slugs.length, 'pattern')} selected</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <SearchField value={query} onValueChange={setQuery} placeholder="Search patterns" aria-label="Search patterns" autoFocus />
            <ul className="mt-3 max-h-[50vh] space-y-px overflow-y-auto" role="list">
              {list.map((pattern) => {
                const member = live.slugs.includes(pattern.slug)
                return (
                  <li key={pattern.slug}>
                    <label className={cn('flex cursor-pointer items-center gap-3 rounded-lg px-2 py-1.5 text-[13px] hover:bg-muted/60', member && 'font-medium')}>
                      <input
                        type="checkbox"
                        checked={member}
                        onChange={() => (member ? removeFromCollection(live.id, pattern.slug) : addToCollection(live.id, pattern.slug))}
                        className="size-4 accent-[var(--chart-1)]"
                      />
                      <span className="flex-1 truncate">{pattern.name}</span>
                      <span className="truncate text-xs text-muted-foreground">{pattern.interactionLabel}</span>
                    </label>
                  </li>
                )
              })}
              {list.length === 0 ? (
                <li className="flex items-center gap-2 px-2 py-6 text-sm text-muted-foreground">
                  <SearchIcon className="size-4" /> No patterns match “{query}”.
                </li>
              ) : null}
            </ul>
          </DialogBody>
          <DialogFooter>
            <Button onClick={() => setOpen(false)}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
