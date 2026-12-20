import { cn } from '@/lib/utils'
import { useT } from '@/i18n'
import { DOCS_TABS, type DocsTab } from './docs-tabs'

export function DocsSkeleton() {
  const t = useT()
  return (
    <div role="status" className="space-y-3">
      <span className="sr-only">{t('Loading documentation…')}</span>
      <div className="h-4 w-40 animate-pulse rounded bg-muted" aria-hidden />
      <div className="h-3 w-full max-w-2xl animate-pulse rounded bg-muted/70" aria-hidden />
      <div className="h-3 w-full max-w-xl animate-pulse rounded bg-muted/70" aria-hidden />
      <div className="h-3 w-full max-w-lg animate-pulse rounded bg-muted/70" aria-hidden />
    </div>
  )
}

/** Shown while the documentation chunk loads: the same tab bar geometry, so nothing shifts. */
export function DocsPlaceholder({ tab }: { tab: DocsTab }) {
  const t = useT()
  return (
    <div className="min-w-0">
      <div className="no-scrollbar -mx-1 flex gap-0.5 overflow-x-auto border-b px-1" aria-hidden>
        {DOCS_TABS.map((entry) => (
          <span
            key={entry.value}
            className={cn(
              'relative flex h-10 shrink-0 items-center rounded-t-md px-3 text-[13px] font-medium whitespace-nowrap text-muted-foreground',
              entry.value === tab && 'text-foreground after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:rounded-full after:bg-foreground',
            )}
          >
            {t(entry.label)}
          </span>
        ))}
      </div>
      <div className="pt-6 pb-16">
        <DocsSkeleton />
      </div>
    </div>
  )
}
