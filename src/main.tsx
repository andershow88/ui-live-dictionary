import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './app/App'
import { loadLanguage } from './i18n'
import { desktopApp } from './lib/desktop-app'
import { standInEnglish, useSettings } from './stores/settings'

// In the desktop application the window has no title bar of its own: the page makes room for the window buttons
// before it is first drawn (src/index.css, Desktop application).
if (desktopApp) document.documentElement.dataset.desktop = desktopApp.platform

// The texts of the saved language are loaded before the first paint, so the application never flashes English.
// If they cannot be loaded the application starts in English instead of not starting at all, for this session only.
void loadLanguage(useSettings.getState().language)
  .catch((error: unknown) => {
    console.warn('[i18n] The saved language could not be loaded; starting in English.', error)
    standInEnglish()
  })
  .finally(() => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
