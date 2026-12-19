import { Suspense, useEffect, useLayoutEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { MenuIcon, SearchIcon } from 'lucide-react'
import { Toaster } from 'sonner'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { ThemeToggle } from './ThemeToggle'
import { CommandPalette } from '@/features/command-palette/CommandPalette'
import { QuickLook } from '@/features/quick-look/QuickLook'
import { ShortcutsDialog } from '@/features/shortcuts/ShortcutsDialog'
import { useSettings } from '@/stores/settings'
import { useUi } from '@/stores/ui'
import { useResolvedTheme, useReducedMotion } from '@/hooks/use-appearance'
import { useMediaQuery } from '@/hooks/use-media'
import { useShortcuts } from '@/lib/shortcuts'
import { Button } from '@/components/ui/button'
import { RouteFallback } from './RouteFallback'
import { cn } from '@/lib/utils'
import { applyThemeToDocument } from '@/lib/theme-transition'

/** Keeps <html> in sync with theme, density and motion preferences (spec §19, §25, §27). */
function AppearanceSync() {
  const theme = useResolvedTheme()
  const density = useSettings((s) => s.density)
  const reducedMotion = useReducedMotion()
  useLayoutEffect(() => {
    const root = document.documentElement
    applyThemeToDocument(theme)
    root.dataset.density = density
    root.dataset.reducedMotion = String(reducedMotion)
  }, [theme, density, reducedMotion])
  return null
}

export function AppShell() {
  const collapsed = useSettings((s) => s.sidebarCollapsed)
  const behavior = useSettings((s) => s.sidebarBehavior)
  const update = useSettings((s) => s.update)
  const theme = useResolvedTheme()
  const mobileNavOpen = useUi((s) => s.mobileNavOpen)
  const setMobileNavOpen = useUi((s) => s.setMobileNavOpen)
  const setPaletteOpen = useUi((s) => s.setPaletteOpen)
  const setShortcutsOpen = useUi((s) => s.setShortcutsOpen)
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const location = useLocation()
  const navigate = useNavigate()

  // Sidebar behaviour preference applies on start-up (spec §27).
  useEffect(() => {
    if (behavior === 'expanded') update({ sidebarCollapsed: false })
    if (behavior === 'collapsed') update({ sidebarCollapsed: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Once the first screen is idle, fetch the documentation chunk (pattern docs UI + glossary) so the
  // inspector's documentation appears without a loading state. Not part of the initial bundle.
  useEffect(() => {
    const prefetch = () => void import('@/features/inspector/DocsTabs')
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(prefetch, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(prefetch, 2000)
    return () => window.clearTimeout(id)
  }, [])

  // Close the mobile drawer on navigation.
  useEffect(() => {
    setMobileNavOpen(false)
  }, [location.pathname, setMobileNavOpen])

  useShortcuts({
    'mod+k': () => setPaletteOpen(!useUi.getState().paletteOpen),
    'mod+b': () => update({ sidebarCollapsed: !useSettings.getState().sidebarCollapsed }),
    '?': () => setShortcutsOpen(true),
    'shift+?': () => setShortcutsOpen(true),
    ',': () => navigate('/settings'),
  })

  return (
    <div className="flex h-svh w-full overflow-hidden bg-background text-foreground">
      <AppearanceSync />
      <a
        href="#main"
        className="sr-only z-[80] rounded-md bg-foreground px-3 py-2 text-sm text-background focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>

      {isDesktop ? (
        <aside
          aria-label="Sidebar"
          className={cn(
            'relative z-20 hidden shrink-0 border-r bg-sidebar text-sidebar-foreground md:block',
            'transition-[width] duration-(--duration-panel) ease-(--ease-out)',
            collapsed ? 'w-(--sidebar-collapsed)' : 'w-(--sidebar-width)',
          )}
        >
          <Sidebar collapsed={collapsed} />
        </aside>
      ) : (
        <DialogPrimitive.Root open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[2px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0" />
            <DialogPrimitive.Content
              aria-describedby={undefined}
              className="fixed inset-y-0 left-0 z-50 w-[min(300px,86vw)] border-r bg-sidebar shadow-dialog outline-none data-open:animate-in data-open:slide-in-from-left data-closed:animate-out data-closed:slide-out-to-left"
            >
              <DialogPrimitive.Title className="sr-only">Navigation</DialogPrimitive.Title>
              <Sidebar collapsed={false} onNavigate={() => setMobileNavOpen(false)} />
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {!isDesktop ? (
          <header className="sticky top-0 z-30 flex h-(--topbar-height) shrink-0 items-center gap-2 border-b bg-background/90 px-3 backdrop-blur-md">
            <Button variant="ghost" size="icon-sm" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}>
              <MenuIcon />
            </Button>
            <span className="flex-1 truncate text-[15px] font-semibold tracking-tight">UI Live Dictionary</span>
            <Button variant="ghost" size="icon-sm" aria-label="Search" onClick={() => setPaletteOpen(true)}>
              <SearchIcon />
            </Button>
            <ThemeToggle />
          </header>
        ) : (
          <TopBar />
        )}
        <main id="main" tabIndex={-1} className="relative min-h-0 flex-1 overflow-y-auto outline-none" data-scroll-root>
          <Suspense fallback={<RouteFallback />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <CommandPalette />
      <QuickLook />
      <ShortcutsDialog />
      <Toaster
        theme={theme}
        position="bottom-right"
        gap={8}
        visibleToasts={4}
        toastOptions={{
          duration: 3200,
          classNames: {
            toast: '!rounded-xl !border-border !bg-popover !text-popover-foreground !shadow-popover !text-[13px] !font-sans',
            description: '!text-muted-foreground',
            actionButton: '!bg-foreground !text-background !rounded-md',
          },
        }}
      />
    </div>
  )
}
