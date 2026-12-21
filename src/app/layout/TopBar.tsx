import { Link, useLocation } from 'react-router'
import { ChevronRightIcon } from 'lucide-react'
import { getCategory, groupOfCategory } from '@/registry/categories'
import { usePattern } from '@/registry/localize'
import { LEARNING_PATHS } from '@/features/learn/paths'
import { useLibrary } from '@/stores/library'
import { decodeSegment } from '@/lib/utils'
import { useT } from '@/i18n'
import { ThemeToggle } from './ThemeToggle'

interface Crumb {
  label: string
  to?: string
}

/** Where the current page sits in the hierarchy: section › group › category › page (not the history). */
function useCrumbs(): Crumb[] {
  const t = useT()
  const { pathname } = useLocation()
  const collections = useLibrary((s) => s.collections)
  const [section, id] = pathname.split('/').filter(Boolean).map(decodeSegment)
  const pattern = usePattern(section === 'patterns' ? id : undefined)
  const library: Crumb = { label: t('Library'), to: '/patterns' }
  const tools: Crumb = { label: t('Tools') }
  switch (section) {
    case 'patterns': {
      if (!id) return [library, { label: t('All Patterns') }]
      const category = pattern ? getCategory(pattern.categories[0] ?? '') : undefined
      const group = category ? groupOfCategory(category.id) : undefined
      if (!pattern || !category) return [library, { label: t('Pattern not found') }]
      return [...(group ? [{ label: t(group.label) }] : []), { label: t(category.label), to: `/categories/${category.id}` }, { label: pattern.name }]
    }
    case 'categories': {
      const category = getCategory(id ?? '')
      const group = category ? groupOfCategory(category.id) : undefined
      return category ? [...(group ? [{ label: t(group.label) }] : []), { label: t(category.label) }] : [library, { label: t('Category not found') }]
    }
    case 'favorites':
      return [library, { label: t('Favorites') }]
    case 'recent':
      return [library, { label: t('Recently Viewed') }]
    case 'collections': {
      if (!id) return [library, { label: t('Collections') }]
      const collection = collections.find((c) => c.id === id)
      // A collection's name is the user's own text: shown as written.
      return [library, { label: t('Collections'), to: '/collections' }, { label: collection?.name ?? t('Collection not found') }]
    }
    case 'playground':
      return [tools, { label: t('Motion Lab') }]
    case 'compare':
      return [tools, { label: t('Compare') }]
    case 'contrast':
      return [tools, { label: t('Contrast Checker') }]
    case 'learn': {
      const path = id ? LEARNING_PATHS.find((p) => p.id === id) : undefined
      return path ? [tools, { label: t('Learning Paths'), to: '/learn' }, { label: t(path.title) }] : [tools, { label: t('Learning Paths') }]
    }
    case 'glossary':
      return [tools, { label: t('Glossary') }]
    case 'settings':
      return [{ label: t('Settings') }]
    case 'about':
      return [{ label: t('About') }]
    default:
      return []
  }
}

function Breadcrumbs() {
  const t = useT()
  const crumbs = useCrumbs()
  if (!crumbs.length) return <div className="min-w-0 flex-1" />
  return (
    <nav aria-label={t('Breadcrumb')} className="min-w-0 flex-1">
      <ol className="flex min-w-0 items-center gap-1 text-[13px] text-muted-foreground">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1
          return (
            <li key={`${index}-${crumb.label}`} className={last ? 'flex min-w-0 items-center gap-1' : 'flex shrink-0 items-center gap-1'}>
              {index > 0 ? <ChevronRightIcon aria-hidden className="size-3.5 shrink-0 text-muted-foreground/60" /> : null}
              {last ? (
                <span aria-current="page" className="truncate px-1 font-medium text-foreground">
                  {crumb.label}
                </span>
              ) : crumb.to ? (
                <Link
                  to={crumb.to}
                  className="rounded-[5px] px-1 py-0.5 transition-colors duration-(--duration-hover) outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="px-1">{crumb.label}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/** Desktop toolbar above the page: where you are on the left, the theme toggle in the top-right corner. */
export function TopBar() {
  return (
    <header data-window-bar data-window-drag className="flex h-(--topbar-height) shrink-0 items-center gap-3 border-b border-separator bg-background pr-3 pl-(--page-padding)">
      <Breadcrumbs />
      <ThemeToggle />
    </header>
  )
}
