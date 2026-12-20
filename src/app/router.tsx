import { lazy } from 'react'
import { createBrowserRouter, Navigate, useRouteError, isRouteErrorResponse, Link } from 'react-router'
import { AlertTriangleIcon, CompassIcon } from 'lucide-react'
import { AppShell } from './layout/AppShell'
import { LibraryRoute } from '@/features/library/LibraryPage'
import { InspectorRoute } from '@/features/inspector/InspectorPage'
import { Harness } from './dev/Harness'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/misc'
import { useSettings } from '@/stores/settings'
import { useLibrary } from '@/stores/library'
import { getCategory } from '@/registry/categories'
import { useT } from '@/i18n'

/* Secondary pages are code-split; the library and inspector are part of the main bundle so the
   card → inspector View Transition never waits for a network request. */
const MotionLabPage = lazy(() => import('@/features/motion-lab/MotionLabPage').then((m) => ({ default: m.MotionLabPage })))
const GlossaryPage = lazy(() => import('@/features/glossary/GlossaryPage').then((m) => ({ default: m.GlossaryPage })))
const ComparePage = lazy(() => import('@/features/compare/ComparePage').then((m) => ({ default: m.ComparePage })))
const CollectionsPage = lazy(() => import('@/features/collections/CollectionsPage').then((m) => ({ default: m.CollectionsPage })))
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const AboutPage = lazy(() => import('@/features/about/AboutPage').then((m) => ({ default: m.AboutPage })))
const LearnPage = lazy(() => import('@/features/learn/LearnPage').then((m) => ({ default: m.LearnPage })))
const ContrastPage = lazy(() => import('@/features/contrast/ContrastPage').then((m) => ({ default: m.ContrastPage })))
const AssistantPage = lazy(() => import('@/features/assistant/AssistantPage').then((m) => ({ default: m.AssistantPage })))
const StatisticsPage = lazy(() => import('@/features/assistant/statistics/StatisticsPage').then((m) => ({ default: m.StatisticsPage })))

function NotFound() {
  const t = useT()
  return (
    <div className="mx-auto max-w-[1100px] px-(--page-padding) py-10">
      <EmptyState icon={<CompassIcon />} title={t('Page not found')} description={t('The address does not match any page in UI Live Dictionary.')}>
        <Button asChild variant="outline" size="sm">
          <Link to="/patterns">{t('Go to the library')}</Link>
        </Button>
      </EmptyState>
    </div>
  )
}

function RouteError() {
  const t = useT()
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : t('Unknown error')
  return (
    <div className="mx-auto max-w-[1100px] px-(--page-padding) py-10">
      <EmptyState icon={<AlertTriangleIcon />} title={t('Something went wrong')} description={t('This page failed to render. Your saved data is not affected.')}>
        <Button variant="outline" size="sm" onClick={() => window.location.reload()}>
          {t('Reload')}
        </Button>
        <Button asChild variant="ghost" size="sm">
          <Link to="/patterns">{t('Go to the library')}</Link>
        </Button>
      </EmptyState>
      <details className="mx-auto max-w-md text-xs text-muted-foreground">
        <summary className="cursor-pointer">{t('Technical details')}</summary>
        <pre className="mt-2 overflow-auto rounded-lg bg-muted p-3 whitespace-pre-wrap">{message}</pre>
      </details>
    </div>
  )
}

export const router = createBrowserRouter([
  // Development-only harness for verifying a single demonstration in isolation.
  ...(import.meta.env.DEV ? [{ path: '/__harness/:slug?', element: <HarnessRoute /> }] : []),
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      {
        errorElement: <RouteError />,
        children: [
          { index: true, element: <HomeRedirect /> },
          { path: 'patterns', element: <LibraryRoute kind="all" /> },
          { path: 'patterns/:slug', element: <InspectorRoute /> },
          { path: 'categories/:categoryId', element: <LibraryRoute kind="category" /> },
          { path: 'favorites', element: <LibraryRoute kind="favorites" /> },
          { path: 'recent', element: <LibraryRoute kind="recent" /> },
          { path: 'collections', element: <CollectionsPage /> },
          { path: 'collections/:collectionId', element: <LibraryRoute kind="collection" /> },
          { path: 'playground', element: <MotionLabPage /> },
          { path: 'compare', element: <ComparePage /> },
          { path: 'learn', element: <LearnPage /> },
          { path: 'learn/:pathId', element: <LearnPage /> },
          { path: 'contrast', element: <ContrastPage /> },
          { path: 'assistant', element: <AssistantPage /> },
          // Before the conversations: "statistics" is a page of its own, not the id of a conversation.
          { path: 'assistant/statistics', element: <StatisticsPage /> },
          { path: 'assistant/:conversationId', element: <AssistantPage /> },
          { path: 'glossary', element: <GlossaryPage /> },
          { path: 'glossary/:termId', element: <GlossaryPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'about', element: <AboutPage /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
])

/** "/" opens the library — or the last category when “Remember last opened category” is on. */
function HomeRedirect() {
  const remember = useSettings((s) => s.rememberCategory)
  const lastCategory = useLibrary((s) => s.lastCategory)
  const target = remember && lastCategory && getCategory(lastCategory) ? `/categories/${lastCategory}` : '/patterns'
  return <Navigate to={target} replace />
}

function HarnessRoute() {
  const slug = window.location.pathname.split('/')[2] ?? ''
  return <Harness slug={slug} />
}
