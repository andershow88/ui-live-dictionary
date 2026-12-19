import { Link, useLocation } from 'react-router'
import { ChevronRightIcon } from 'lucide-react'
import { getPattern } from '@/registry/patterns'
import { getCategory, groupOfCategory } from '@/registry/categories'
import { LEARNING_PATHS } from '@/features/learn/paths'
import { useLibrary } from '@/stores/library'
import { decodeSegment } from '@/lib/utils'
import { ThemeToggle } from './ThemeToggle'

interface Crumb {
  label: string
  to?: string
}

const LIBRARY: Crumb = { label: 'Library', to: '/patterns' }
const TOOLS: Crumb = { label: 'Tools' }

/** Where the current page sits in the hierarchy: section › group › category › page (not the history). */
function useCrumbs(): Crumb[] {
  const { pathname } = useLocation()
  const collections = useLibrary((s) => s.collections)
  const [section, id] = pathname.split('/').filter(Boolean).map(decodeSegment)
  switch (section) {
    case 'patterns': {
      if (!id) return [LIBRARY, { label: 'All Patterns' }]
      const pattern = getPattern(id)
      const category = pattern ? getCategory(pattern.categories[0] ?? '') : undefined
      const group = category ? groupOfCategory(category.id) : undefined
      if (!pattern || !category) return [LIBRARY, { label: 'Pattern not found' }]
      return [...(group ? [{ label: group.label }] : []), { label: category.label, to: `/categories/${category.id}` }, { label: pattern.name }]
    }
    case 'categories': {
      const category = getCategory(id ?? '')
      const group = category ? groupOfCategory(category.id) : undefined
      return category ? [...(group ? [{ label: group.label }] : []), { label: category.label }] : [LIBRARY, { label: 'Category not found' }]
    }
    case 'favorites':
      return [LIBRARY, { label: 'Favorites' }]
    case 'recent':
      return [LIBRARY, { label: 'Recently Viewed' }]
    case 'collections': {
      if (!id) return [LIBRARY, { label: 'Collections' }]
      const collection = collections.find((c) => c.id === id)
      return [LIBRARY, { label: 'Collections', to: '/collections' }, { label: collection?.name ?? 'Collection not found' }]
    }
    case 'playground':
      return [TOOLS, { label: 'Motion Lab' }]
    case 'compare':
      return [TOOLS, { label: 'Compare' }]
    case 'contrast':
      return [TOOLS, { label: 'Contrast Checker' }]
    case 'learn': {
      const path = id ? LEARNING_PATHS.find((p) => p.id === id) : undefined
      return path ? [TOOLS, { label: 'Learning Paths', to: '/learn' }, { label: path.title }] : [TOOLS, { label: 'Learning Paths' }]
    }
    case 'glossary':
      return [TOOLS, { label: 'Glossary' }]
    case 'settings':
      return [{ label: 'Settings' }]
    case 'about':
      return [{ label: 'About' }]
    default:
      return []
  }
}

function Breadcrumbs() {
  const crumbs = useCrumbs()
  if (!crumbs.length) return <div className="min-w-0 flex-1" />
  return (
    <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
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
    <header className="flex h-(--topbar-height) shrink-0 items-center gap-3 border-b border-separator bg-background pr-3 pl-(--page-padding)">
      <Breadcrumbs />
      <ThemeToggle />
    </header>
  )
}
