import * as React from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, ArrowUpRight, BookOpen, ChevronRight, SearchX } from 'lucide-react'
import { useLocalizedGlossary } from '@/content/glossary/localize'
import { GLOSSARY_CATEGORIES, type GlossaryCategory, type GlossaryEntry } from '@/content/glossary/types'
import { GlossaryTerm, linkGlossaryTerms } from '@/components/glossary/GlossaryTerm'
import { TermDemo } from '@/components/glossary/term-demos'
import { SearchField } from '@/components/ui/controls'
import { Badge, EmptyState, SectionLabel } from '@/components/ui/misc'
import { usePatternLookup } from '@/registry/localize'
import { useT } from '@/i18n'
import { cn } from '@/lib/utils'

const CATEGORY_DOT: Record<GlossaryCategory, string> = {
  'animation-fundamentals': 'bg-chart-1',
  'visual-properties': 'bg-chart-2',
  'development-techniques': 'bg-chart-3',
  performance: 'bg-chart-4',
  'interaction-design': 'bg-chart-5',
}
const CATEGORY_IDS = Object.keys(GLOSSARY_CATEGORIES) as GlossaryCategory[]
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

/** The index letter of a term; a translated term such as "Übergang" is filed under its base letter (U). */
const letterOf = (entry: GlossaryEntry) => entry.term.normalize('NFD').charAt(0).toUpperCase()

/** Entries are in the application language; their aliases include the English term, so both languages match. */
function matches(entry: GlossaryEntry, query: string) {
  if (!query) return true
  const haystack = [entry.term, ...entry.aliases, entry.short, entry.detail, entry.id.replace(/-/g, ' ')].join('\n').toLowerCase()
  return query.split(/\s+/).every((word) => haystack.includes(word))
}

export function GlossaryPage() {
  const t = useT()
  const { GLOSSARY, getGlossaryEntry } = useLocalizedGlossary()
  const { termId } = useParams<{ termId?: string }>()
  const navigate = useNavigate()
  const [query, setQuery] = React.useState('')
  const [category, setCategory] = React.useState<GlossaryCategory | 'all'>('all')
  const listRef = React.useRef<HTMLDivElement>(null)
  const detailRef = React.useRef<HTMLElement>(null)

  const entry = getGlossaryEntry(termId)
  const normalised = query.trim().toLowerCase()

  const filtered = React.useMemo(
    () => GLOSSARY.filter((item) => (category === 'all' || item.category === category) && matches(item, normalised)),
    [GLOSSARY, category, normalised],
  )
  const groups = React.useMemo(() => {
    const map = new Map<string, GlossaryEntry[]>()
    for (const item of filtered) {
      const letter = letterOf(item)
      map.set(letter, [...(map.get(letter) ?? []), item])
    }
    return [...map.entries()]
  }, [filtered])
  const availableLetters = React.useMemo(() => new Set(groups.map(([letter]) => letter)), [groups])
  const counts = React.useMemo(() => {
    const result: Record<string, number> = {}
    for (const item of GLOSSARY) result[item.category] = (result[item.category] ?? 0) + 1
    return result
  }, [GLOSSARY])

  // Keep the selected entry visible in the list; on narrow screens bring the detail view to the top.
  React.useEffect(() => {
    if (!termId) return
    const container = listRef.current
    const item = container?.querySelector<HTMLElement>(`[data-term="${CSS.escape(termId)}"]`)
    if (container && item && container.scrollHeight > container.clientHeight + 1) {
      const top = item.offsetTop - container.clientHeight / 2 + item.clientHeight / 2
      container.scrollTo({ top: Math.max(0, top) })
    }
    if (window.matchMedia('(max-width: 1023px)').matches) detailRef.current?.scrollIntoView({ block: 'start' })
  }, [termId])

  const jumpTo = (letter: string) => {
    const container = listRef.current
    const target = container?.querySelector<HTMLElement>(`[data-letter="${letter}"]`)
    if (!container || !target) return
    const smooth = document.documentElement.dataset.reducedMotion !== 'true'
    if (container.scrollHeight > container.clientHeight + 1) {
      container.scrollTo({ top: target.offsetTop - 4, behavior: smooth ? 'smooth' : 'auto' })
    } else {
      target.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' })
    }
  }

  const onListKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('a[data-term]'))
    const index = links.findIndex((link) => link === document.activeElement)
    if (index === -1) return
    event.preventDefault()
    links[Math.min(links.length - 1, Math.max(0, index + (event.key === 'ArrowDown' ? 1 : -1)))]?.focus()
  }

  const showDetailOnNarrow = Boolean(termId)

  return (
    <div className="mx-auto w-full max-w-[1280px] px-[var(--page-padding)] py-6">
      <header className="mb-5">
        <h1 className="text-[20px] font-semibold tracking-tight">{t('Glossary')}</h1>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          {t('The technical vocabulary of UI development and motion design: {count} terms with plain-language definitions, examples, live demonstrations and links to the patterns that use them.', { count: GLOSSARY.length })}
        </p>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* ——— Browser: search, categories, index, list ——— */}
        <section aria-label={t('Browse glossary terms')} className={cn('flex min-w-0 flex-col gap-3 lg:sticky lg:top-4', showDetailOnNarrow ? 'hidden lg:flex' : 'flex')}>
          <div className="flex flex-col gap-3 rounded-xl bg-card p-3 ring-card">
            <SearchField
              value={query}
              onValueChange={setQuery}
              placeholder={t('Search terms, aliases, definitions')}
              aria-label={t('Search the glossary')}
              autoComplete="off"
              spellCheck={false}
            />
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('Filter by category')}>
              <CategoryChip active={category === 'all'} onClick={() => setCategory('all')} label={t('All')} count={GLOSSARY.length} />
              {CATEGORY_IDS.map((id) => (
                <CategoryChip
                  key={id}
                  active={category === id}
                  onClick={() => setCategory(category === id ? 'all' : id)}
                  label={t(GLOSSARY_CATEGORIES[id])}
                  count={counts[id] ?? 0}
                  dot={CATEGORY_DOT[id]}
                />
              ))}
            </div>
            <nav aria-label={t('Alphabetical index')} className="flex flex-wrap gap-px">
              {LETTERS.map((letter) => {
                const enabled = availableLetters.has(letter)
                return (
                  <button
                    key={letter}
                    type="button"
                    disabled={!enabled}
                    onClick={() => jumpTo(letter)}
                    aria-label={t('Jump to {letter}', { letter })}
                    className={cn(
                      'inline-flex size-6 items-center justify-center rounded-md text-[11px] font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                      enabled ? 'text-foreground hover:bg-muted' : 'text-tertiary/50',
                    )}
                  >
                    {letter}
                  </button>
                )
              })}
            </nav>
          </div>

          <div className="overflow-hidden rounded-xl bg-card ring-card">
            <div
              ref={listRef}
              onKeyDown={onListKeyDown}
              className="relative max-h-none overflow-y-auto overscroll-contain lg:max-h-[calc(100vh-330px)] lg:min-h-[260px]"
            >
              {groups.length === 0 ? (
                <EmptyState
                  className="py-10"
                  icon={<SearchX />}
                  title={t('No matching terms')}
                  description={t('Nothing matches “{query}”. Try a shorter word or clear the category filter.', { query })}
                />
              ) : (
                groups.map(([letter, items]) => (
                  <div key={letter} data-letter={letter}>
                    <div className="sticky top-0 z-10 border-b border-border/60 bg-card/95 px-3 py-1 backdrop-blur-sm">
                      <SectionLabel className="text-[10px]">{letter}</SectionLabel>
                    </div>
                    <ul className="p-1">
                      {items.map((item) => {
                        const selected = item.id === termId
                        return (
                          <li key={item.id}>
                            <Link
                              to={`/glossary/${item.id}`}
                              data-term={item.id}
                              aria-current={selected ? 'page' : undefined}
                              className={cn(
                                'group flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
                                selected ? 'bg-accent-blue/10' : 'hover:bg-muted',
                              )}
                            >
                              <span className={cn('size-1.5 shrink-0 rounded-full', CATEGORY_DOT[item.category])} aria-hidden />
                              <span className="min-w-0 flex-1">
                                <span className={cn('block truncate text-[13px] font-medium', selected && 'text-accent-blue-text')}>{item.term}</span>
                                <span className="block truncate text-[11.5px] text-muted-foreground">{item.short}</span>
                              </span>
                              <ChevronRight className="size-3.5 shrink-0 text-tertiary lg:hidden" aria-hidden />
                            </Link>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))
              )}
            </div>
            <div className="border-t border-border/60 px-3 py-1.5 text-[11px] text-muted-foreground" aria-live="polite">
              {t('{count} of {total} terms', { count: filtered.length, total: GLOSSARY.length })}
            </div>
          </div>
        </section>

        {/* ——— Detail ——— */}
        <article
          ref={detailRef}
          aria-label={entry ? entry.term : t('Glossary overview')}
          className={cn('min-w-0 scroll-mt-4', showDetailOnNarrow ? 'block' : 'hidden lg:block')}
        >
          {entry ? (
            <EntryDetail key={entry.id} entry={entry} onBack={() => navigate('/glossary')} />
          ) : termId ? (
            <div className="rounded-xl bg-card ring-card">
              <EmptyState
                icon={<SearchX />}
                title={t('Term not found')}
                description={t('There is no glossary entry called “{term}”.', { term: termId })}
              >
                <Link to="/glossary" className="text-sm font-medium text-accent-blue-text hover:underline">{t('Back to the glossary')}</Link>
              </EmptyState>
            </div>
          ) : (
            <Overview counts={counts} onCategory={setCategory} />
          )}
        </article>
      </div>
    </div>
  )
}

function CategoryChip({ active, onClick, label, count, dot }: { active: boolean; onClick: () => void; label: string; count: number; dot?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[11.5px] font-medium ring-1 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        active ? 'bg-foreground text-background ring-foreground' : 'bg-transparent text-muted-foreground ring-border hover:bg-muted hover:text-foreground',
      )}
    >
      {dot ? <span className={cn('size-1.5 rounded-full', dot)} aria-hidden /> : null}
      {label}
      <span className={cn('tabular-nums', active ? 'opacity-70' : 'text-tertiary')}>{count}</span>
    </button>
  )
}

function Overview({ counts, onCategory }: { counts: Record<string, number>; onCategory: (category: GlossaryCategory) => void }) {
  const t = useT()
  const { getGlossaryEntry } = useLocalizedGlossary()
  const featured = ['easing', 'spring', 'flip', 'layout-thrashing', 'optimistic-ui', 'stagger'].map((id) => getGlossaryEntry(id)).filter(Boolean) as GlossaryEntry[]
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl bg-card p-5 ring-card">
        <div className="mb-3 flex size-9 items-center justify-center rounded-lg bg-accent-blue/10 text-accent-blue-text">
          <BookOpen className="size-[18px]" aria-hidden />
        </div>
        <h2 className="text-[15px] font-semibold tracking-tight">{t('Every term, one click away')}</h2>
        <p className="mt-1.5 max-w-xl text-sm text-pretty text-muted-foreground">
          {t('Select a term to read its definition, a practical example and a small live demonstration. Terms in pattern documentation show a short definition on hover or focus and link back here.')}
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {CATEGORY_IDS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onCategory(id)}
            className="flex items-center gap-3 rounded-xl bg-card p-4 text-left ring-card transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <span className={cn('size-2 shrink-0 rounded-full', CATEGORY_DOT[id])} aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-semibold">{t(GLOSSARY_CATEGORIES[id])}</span>
              <span className="block text-[12px] text-muted-foreground">{t.n(counts[id] ?? 0, '{count} term', '{count} terms')}</span>
            </span>
            <ChevronRight className="size-4 text-tertiary" aria-hidden />
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-card p-4 ring-card">
        <SectionLabel className="mb-2">{t('Good places to start')}</SectionLabel>
        <div className="flex flex-wrap gap-1.5">
          {featured.map((item) => (
            <Link key={item.id} to={`/glossary/${item.id}`} className="rounded-full px-2.5 py-1 text-[12px] font-medium ring-1 ring-border transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              {item.term}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

function EntryDetail({ entry, onBack }: { entry: GlossaryEntry; onBack: () => void }) {
  const t = useT()
  const { getGlossaryEntry } = useLocalizedGlossary()
  const findPattern = usePatternLookup()
  const paragraphs = entry.detail.split(/\n\s*\n/)
  const related = entry.relatedTerms.map((id) => getGlossaryEntry(id)).filter((item): item is GlossaryEntry => Boolean(item))
  const patterns = entry.relatedPatterns.map((slug) => ({ slug, pattern: findPattern(slug) })).filter((item) => item.pattern)
  const exclude = [entry.id]

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex w-fit items-center gap-1.5 rounded-md py-1 pr-2 text-[12.5px] font-medium text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none lg:hidden"
      >
        <ArrowLeft className="size-3.5" aria-hidden /> {t('All terms')}
      </button>

      <div className="rounded-xl bg-card p-5 ring-card sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="gap-1.5">
            <span className={cn('size-1.5 rounded-full', CATEGORY_DOT[entry.category])} aria-hidden />
            {t(GLOSSARY_CATEGORIES[entry.category])}
          </Badge>
        </div>
        <h2 className="mt-3 text-[26px] leading-tight font-semibold tracking-tight text-balance">{entry.term}</h2>
        {entry.aliases.length ? (
          <p className="mt-1 text-[12.5px] text-muted-foreground">{t('Also written as')} {entry.aliases.map((alias, i) => (
            <React.Fragment key={alias}>{i > 0 ? ', ' : ''}<span className="font-mono text-[11.5px] text-foreground/80">{alias}</span></React.Fragment>
          ))}</p>
        ) : null}
        <p className="mt-4 text-[15.5px] leading-relaxed text-pretty">{linkGlossaryTerms(entry.short, { exclude })}</p>
      </div>

      {entry.demo ? (
        <section aria-label={t('Demonstration')} className="rounded-xl bg-card p-4 ring-card sm:p-5">
          <SectionLabel className="mb-3">{t('Demonstration')}</SectionLabel>
          <TermDemo id={entry.demo} />
        </section>
      ) : null}

      <section className="rounded-xl bg-card p-5 ring-card sm:p-6">
        <SectionLabel className="mb-3">{t('In practice')}</SectionLabel>
        <div className="flex max-w-[68ch] flex-col gap-3 text-[14px] leading-relaxed text-pretty">
          {paragraphs.map((paragraph, i) => (
            <p key={i}>{linkGlossaryTerms(paragraph, { exclude })}</p>
          ))}
        </div>
        <div className="mt-5 rounded-lg border-l-2 border-accent-blue bg-muted/50 py-2.5 pr-3 pl-3.5">
          <SectionLabel className="mb-1">{t('Example')}</SectionLabel>
          <p className="text-[13.5px] leading-relaxed text-pretty">{entry.example}</p>
        </div>
      </section>

      {patterns.length || related.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {patterns.length ? (
            <section className="rounded-xl bg-card p-4 ring-card sm:p-5">
              <SectionLabel className="mb-2.5">{t('Related patterns')}</SectionLabel>
              <ul className="flex flex-wrap gap-1.5">
                {patterns.map(({ slug, pattern }) => (
                  <li key={slug}>
                    <Link to={`/patterns/${slug}`} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium ring-1 ring-border transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                      {pattern?.name}
                      <ArrowUpRight className="size-3 text-tertiary" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {related.length ? (
            <section className="rounded-xl bg-card p-4 ring-card sm:p-5">
              <SectionLabel className="mb-2.5">{t('Related terms')}</SectionLabel>
              <ul className="flex flex-wrap gap-1.5">
                {related.map((item) => (
                  <li key={item.id}>
                    <GlossaryTerm id={item.id} className="inline-flex rounded-full px-2.5 py-1 text-[12px] font-medium no-underline ring-1 ring-border hover:bg-muted">
                      {item.term}
                    </GlossaryTerm>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      ) : null}

      {entry.references.length ? (
        <section className="rounded-xl bg-card p-4 ring-card sm:p-5">
          <SectionLabel className="mb-2.5">{t('References')}</SectionLabel>
          <ul className="flex flex-col">
            {entry.references.map((ref) => (
              <li key={ref.url}>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <Badge variant="secondary" className="shrink-0">{ref.source}</Badge>
                  <span className="min-w-0 flex-1 truncate group-hover:text-accent-blue-text">{ref.title}</span>
                  <ArrowUpRight className="size-3.5 shrink-0 text-tertiary group-hover:text-accent-blue-text" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
