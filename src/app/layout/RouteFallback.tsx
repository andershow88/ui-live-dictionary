import { useT } from '@/i18n'

/** Shown while a lazily loaded route chunk downloads — a quiet skeleton rather than a spinner. */
export function RouteFallback() {
  const t = useT()
  return (
    <div role="status" className="mx-auto w-full max-w-[1500px] px-(--page-padding) py-6">
      <span className="sr-only">{t('Loading…')}</span>
      <div className="h-6 w-48 animate-pulse rounded-md bg-muted" aria-hidden />
      <div className="mt-2 h-4 w-80 max-w-full animate-pulse rounded-md bg-muted/70" aria-hidden />
      <div className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4" aria-hidden>
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-64 animate-pulse rounded-xl bg-muted/60" />
        ))}
      </div>
    </div>
  )
}
