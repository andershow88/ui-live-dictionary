import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from './app/App'
import { loadLanguage } from './i18n'
import { useSettings } from './stores/settings'

// The texts of the saved language are loaded before the first paint, so the application never flashes English.
// If they cannot be loaded the application starts in English instead of not starting at all.
void loadLanguage(useSettings.getState().language)
  .catch((error: unknown) => {
    console.warn('[i18n] The saved language could not be loaded; starting in English.', error)
    useSettings.getState().update({ language: 'en' })
  })
  .finally(() => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <App />
      </StrictMode>,
    )
  })
