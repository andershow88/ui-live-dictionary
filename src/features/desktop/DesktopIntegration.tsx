import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { FindBar, findNext, findPrevious, openFind } from '@/features/find'
import { useResolvedTheme } from '@/hooks/use-appearance'
import type { DesktopApp, DesktopCommand } from '@/lib/desktop-app'
import { modalOpen } from '@/lib/shortcuts'
import { useSettings } from '@/stores/settings'
import { useUi } from '@/stores/ui'

/** A page of the application, as a command of the menu bar or a link names it: never another address. */
export function isRoute(path: unknown): path is string {
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')
}

/**
 * What the desktop application (macOS) adds to the window, mounted by the shell only there:
 *
 *   - the menu bar follows the language of the application, and what the system draws for the window (the
 *     colour behind the page, context menus, the dialogs for files) is light or dark like its theme;
 *   - the commands of the menu bar arrive here: a page to show, find on this page, the keyboard shortcuts;
 *   - while the window fills the screen the page is laid out as in a browser (the window buttons are hidden).
 *
 * A browser brings its own find; the desktop application has this one.
 */
export function DesktopIntegration({ app }: { app: DesktopApp }) {
  const language = useSettings((s) => s.language)
  const theme = useResolvedTheme()
  const navigate = useNavigate()

  useEffect(() => {
    app.setAppearance({ language, theme })
  }, [app, language, theme])

  useEffect(() => {
    const root = document.documentElement
    const stop = app.onFullScreen((fullScreen) => root.toggleAttribute('data-window-fullscreen', fullScreen))
    return () => {
      stop()
      root.removeAttribute('data-window-fullscreen')
    }
  }, [app])

  useEffect(() => {
    /** Closes what the shell has open over the page, so that the page asked for is what is seen. */
    const closeLayers = () => {
      const ui = useUi.getState()
      ui.setPaletteOpen(false)
      ui.openQuickLook(null)
      ui.setShortcutsOpen(false)
      ui.setMobileNavOpen(false)
    }
    return app.onCommand((command: DesktopCommand) => {
      switch (command.type) {
        case 'navigate':
          if (!isRoute(command.path)) return
          closeLayers()
          void navigate(command.path)
          return
        case 'shortcuts':
          closeLayers()
          useUi.getState().setShortcutsOpen(true)
          return
        // The find bar is part of the page; under a dialog or an open menu it could not be reached.
        case 'find':
          if (!modalOpen()) openFind()
          return
        case 'find-next':
          if (!modalOpen()) findNext()
          return
        case 'find-previous':
          if (!modalOpen()) findPrevious()
          return
      }
    })
  }, [app, navigate])

  return <FindBar />
}
