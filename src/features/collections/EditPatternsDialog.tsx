import { useMemo, useState } from 'react'
import { PlusIcon, SearchIcon } from 'lucide-react'
import { usePatterns } from '@/registry/localize'
import { useLibrary } from '@/stores/library'
import type { Collection } from '@/stores/library'
import { Button } from '@/components/ui/button'
import { SearchField } from '@/components/ui/controls'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { searchPatterns } from '@/features/search/search'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'

/** Add or remove patterns of a collection. Its own module: the library uses it without loading the Collections page. */
export function EditPatternsDialog({ collection, trigger }: { collection: Collection; trigger?: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const live = useLibrary((s) => s.collections.find((c) => c.id === collection.id)) ?? collection
  const addToCollection = useLibrary((s) => s.addToCollection)
  const removeFromCollection = useLibrary((s) => s.removeFromCollection)
  const t = useT()
  // Names in the application language, searched as they read.
  const patterns = usePatterns()
  const language = t.language
  const list = useMemo(() => (query.trim() ? searchPatterns(patterns, query, { language }).map((m) => m.item) : [...patterns]), [patterns, language, query])
  return (
    <>
      {trigger ? (
        <span onClick={() => setOpen(true)}>{trigger}</span>
      ) : (
        <Button variant="ghost" size="xs" onClick={() => setOpen(true)}>
          <PlusIcon /> {t('Edit Patterns')}
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{t('Edit “{name}”', { name: live.name })}</DialogTitle>
            <DialogDescription>{t.n(live.slugs.length, '{count} pattern selected', '{count} patterns selected')}</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <SearchField value={query} onValueChange={setQuery} placeholder={t('Search patterns')} aria-label={t('Search patterns')} autoFocus />
            {/* A fixed height: the dialog is centred, so a list that shrinks with the matches would move the search field. */}
            <ul className="mt-3 h-[50vh] space-y-px overflow-y-auto" role="list">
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
                  <SearchIcon className="size-4" /> {t('No patterns match “{query}”.', { query })}
                </li>
              ) : null}
            </ul>
          </DialogBody>
          <DialogFooter>
            <Button onClick={() => setOpen(false)}>{t('Done')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
