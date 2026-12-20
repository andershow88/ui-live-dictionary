import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ArrowRightIcon, StarIcon } from 'lucide-react'
import { getCategory } from '@/registry/categories'
import { DIFFICULTIES } from '@/registry/taxonomy'
import type { Difficulty } from '@/registry/taxonomy'
import { useLibrary } from '@/stores/library'
import { useSettings } from '@/stores/settings'
import { useUi } from '@/stores/ui'
import { Highlight } from '@/features/search/Highlight'
import { FIELD_LABELS } from '@/features/search/search'
import type { LibraryResult } from './results'
import { PatternPreview } from './PatternPreview'
import { withViewTransition } from '@/lib/view-transition'
import { cn } from '@/lib/utils'
import { Tip } from '@/components/ui/tooltip'
import { useT } from '@/i18n'

export function useOpenPattern() {
  const navigate = useNavigate()
  return (slug: string, search = '') => withViewTransition(() => navigate(`/patterns/${slug}${search}`))
}

export function DifficultyMeter({ difficulty, className }: { difficulty: Difficulty; className?: string }) {
  const level = { beginner: 1, intermediate: 2, advanced: 3, expert: 4 }[difficulty]
  const t = useT()
  const label = t(DIFFICULTIES[difficulty])
  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs text-muted-foreground', className)} title={t('Difficulty: {level}', { level: label })}>
      <span className="flex items-end gap-[2px]" aria-hidden>
        {[1, 2, 3, 4].map((bar) => (
          <span key={bar} className={cn('w-[3px] rounded-full', bar <= level ? 'bg-foreground/55' : 'bg-foreground/12')} style={{ height: 4 + bar * 2 }} />
        ))}
      </span>
      {label}
    </span>
  )
}

export function FavoriteButton({ slug, name, className, size = 'sm' }: { slug: string; name: string; className?: string; size?: 'sm' | 'md' }) {
  const isFavorite = useLibrary((s) => s.favorites[slug] !== undefined)
  const toggleFavorite = useLibrary((s) => s.toggleFavorite)
  const t = useT()
  return (
    <Tip label={isFavorite ? t('Remove from Favorites') : t('Add to Favorites')} shortcut="F">
      <button
        type="button"
        aria-pressed={isFavorite}
        aria-label={isFavorite ? t('Remove {name} from favorites', { name }) : t('Add {name} to favorites', { name })}
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          toggleFavorite(slug)
        }}
        className={cn(
          'relative z-20 flex items-center justify-center rounded-full transition-[color,background-color,transform] duration-(--duration-hover) ease-(--ease-out) active:scale-90',
          size === 'sm' ? 'size-7' : 'size-8',
          isFavorite ? 'text-[#e8a400]' : 'text-muted-foreground hover:text-foreground',
          className,
        )}
      >
        <StarIcon className={cn('size-4 transition-transform duration-(--duration-small) ease-(--ease-spring)', isFavorite && 'scale-110 fill-current')} strokeWidth={1.9} />
      </button>
    </Tip>
  )
}

function MatchHint({ result }: { result: LibraryResult }) {
  const t = useT()
  if (!result.matchedField || !['alias', 'originalName', 'keyword', 'css', 'api', 'technique'].includes(result.matchedField)) return null
  if (result.matchedText.toLowerCase() === result.pattern.name.toLowerCase()) return null
  return (
    <div className="mt-1.5 truncate text-[11.5px] text-muted-foreground">
      <span className="text-tertiary">{t(FIELD_LABELS[result.matchedField])}:</span> <span className="font-medium text-foreground/80">{result.matchedText}</span>
    </div>
  )
}

export function PatternCard({ result, query }: { result: LibraryResult; query: string }) {
  const { pattern } = result
  const [hovered, setHovered] = useState(false)
  const showDifficulty = useSettings((s) => s.showDifficulty)
  const showDescriptions = useSettings((s) => s.showDescriptions)
  const selected = useUi((s) => s.selected === pattern.slug)
  const select = useUi((s) => s.select)
  const open = useOpenPattern()
  const category = getCategory(pattern.categories[0])

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-xl bg-card ring-card shadow-xs',
        'transition-[box-shadow,transform] duration-(--duration-small) ease-(--ease-out) hover:shadow-md',
        selected && 'outline-2 outline-offset-2 outline-(--focus)',
      )}
      onPointerEnter={(event) => event.pointerType !== 'touch' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      data-pattern-card={pattern.slug}
    >
      <PatternPreview pattern={pattern} hovered={hovered} className="h-(--card-preview-height) border-b border-separator" />
      <FavoriteButton slug={pattern.slug} name={pattern.name} className={cn('absolute top-2 right-2 bg-card/80 backdrop-blur-sm', 'opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 [&[aria-pressed=true]]:opacity-100')} />

      <div className="flex flex-1 flex-col px-3.5 pt-3 pb-3">
        <h3 className="text-[14px] leading-snug font-semibold tracking-[-0.01em]">
          <Link
            to={`/patterns/${pattern.slug}`}
            className="outline-none after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-(--focus)"
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
              event.preventDefault()
              select(pattern.slug)
              open(pattern.slug)
            }}
            onFocus={() => select(pattern.slug)}
            aria-keyshortcuts="Q"
            aria-describedby={`desc-${pattern.slug}`}
          >
            <Highlight text={pattern.name} query={query} />
          </Link>
        </h3>
        {showDescriptions ? (
          <p id={`desc-${pattern.slug}`} className="mt-1 line-clamp-2 text-[13px] leading-[1.45] text-muted-foreground">
            <Highlight text={pattern.shortDescription} query={query} />
          </p>
        ) : (
          <span id={`desc-${pattern.slug}`} className="sr-only">{pattern.shortDescription}</span>
        )}
        {query ? <MatchHint result={result} /> : null}
        <div className="mt-auto flex items-center gap-2 pt-3 text-xs text-muted-foreground">
          {category ? <category.icon className="size-3.5 shrink-0" strokeWidth={1.8} aria-hidden /> : null}
          <span className="truncate">{pattern.interactionLabel}</span>
          <span className="flex-1" />
          {showDifficulty ? <DifficultyMeter difficulty={pattern.difficulty} /> : null}
        </div>
      </div>
    </article>
  )
}

export function PatternRow({ result, query }: { result: LibraryResult; query: string }) {
  const { pattern } = result
  const [hovered, setHovered] = useState(false)
  const showDifficulty = useSettings((s) => s.showDifficulty)
  const selected = useUi((s) => s.selected === pattern.slug)
  const select = useUi((s) => s.select)
  const open = useOpenPattern()
  const t = useT()

  return (
    <div
      role="row"
      className={cn(
        'group relative grid min-h-[72px] grid-cols-[112px_minmax(0,1fr)_auto] items-center gap-4 px-3 py-2 transition-colors duration-(--duration-hover) hover:bg-muted/50 md:grid-cols-[112px_minmax(0,1fr)_170px_150px_110px_auto]',
        selected && 'bg-muted/60',
      )}
      onPointerEnter={(event) => event.pointerType !== 'touch' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      data-pattern-card={pattern.slug}
    >
      <div role="cell">
        <PatternPreview pattern={pattern} hovered={hovered} showPlayButton={false} className="h-[64px] w-[112px] rounded-lg ring-1 ring-canvas-border" />
      </div>
      <div role="cell" className="min-w-0">
        <Link
          to={`/patterns/${pattern.slug}`}
          className="text-[13.5px] font-semibold outline-none after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-(--focus)"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
            event.preventDefault()
            select(pattern.slug)
            open(pattern.slug)
          }}
          onFocus={() => select(pattern.slug)}
          aria-keyshortcuts="Q"
        >
          <Highlight text={pattern.name} query={query} />
        </Link>
        <p className="mt-0.5 truncate text-[12.5px] text-muted-foreground">
          <Highlight text={pattern.shortDescription} query={query} />
        </p>
        {query ? <MatchHint result={result} /> : null}
      </div>
      <div role="cell" className="hidden truncate text-[12.5px] text-muted-foreground md:block">
        {pattern.categories
          .map((id) => getCategory(id)?.label)
          .filter((label) => label !== undefined)
          .slice(0, 2)
          .map((label) => t(label))
          .join(', ')}
      </div>
      <div role="cell" className="hidden truncate text-[12.5px] text-muted-foreground md:block">
        {pattern.interactionLabel}
      </div>
      <div role="cell" className="hidden md:block">
        {showDifficulty ? <DifficultyMeter difficulty={pattern.difficulty} /> : null}
      </div>
      <div role="cell" className="relative z-20 flex items-center gap-0.5">
        <FavoriteButton slug={pattern.slug} name={pattern.name} />
        <span className={cn('flex size-7 items-center justify-center text-muted-foreground transition-opacity', hovered ? 'opacity-100' : 'opacity-0')} aria-hidden>
          <ArrowRightIcon className="size-4" />
        </span>
      </div>
    </div>
  )
}
