import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { STORAGE_PREFIX, asBoolean, asEnum, asNumber, followOtherWindows, isRecord, safeStorage } from '@/lib/storage'
import { LANGUAGE_IDS, activateLanguage, detectLanguage, type Language } from '@/i18n/language'
import { loadLanguage, msg } from '@/i18n/core'

export type ThemePreference = 'light' | 'dark' | 'system'
export type Density = 'compact' | 'comfortable' | 'spacious'
export type CanvasBackground = 'match' | 'light' | 'dark' | 'neutral' | 'dots' | 'grid' | 'checker'
export type SidebarBehavior = 'remember' | 'expanded' | 'collapsed'
export type ViewMode = 'grid' | 'list'
export type PreviewAutoplay = 'hover' | 'visible' | 'off'
export type ReducedMotionPreference = 'system' | 'reduce' | 'allow'
export type SortKey =
  | 'default'
  | 'name-asc'
  | 'name-desc'
  | 'recently-viewed'
  | 'recently-added'
  | 'most-viewed'
  | 'difficulty'
  | 'category'
  | 'favorites-first'
  | 'recently-updated'

/** Labels are English source texts, translated where shown: `t(option.label)`. */
export const SORT_OPTIONS: ReadonlyArray<{ value: SortKey; label: string }> = [
  { value: 'default', label: msg('Dictionary Order') },
  { value: 'name-asc', label: msg('Name A–Z') },
  { value: 'name-desc', label: msg('Name Z–A') },
  { value: 'recently-viewed', label: msg('Recently Viewed') },
  { value: 'recently-added', label: msg('Recently Added') },
  { value: 'recently-updated', label: msg('Recently Updated') },
  { value: 'most-viewed', label: msg('Most Viewed') },
  { value: 'difficulty', label: msg('Difficulty') },
  { value: 'category', label: msg('Category') },
  { value: 'favorites-first', label: msg('Favorites First') },
]

export const SPEEDS = [0.25, 0.5, 0.75, 1, 1.5, 2] as const

export interface SettingsState {
  /** Language of the whole application. Change it with `changeLanguage` (it loads the language first). */
  language: Language
  theme: ThemePreference
  density: Density
  previewBackground: CanvasBackground
  sidebarBehavior: SidebarBehavior
  sidebarCollapsed: boolean
  defaultView: ViewMode
  viewMode: ViewMode
  defaultSort: SortKey
  previewAutoplay: PreviewAutoplay
  showDifficulty: boolean
  showDescriptions: boolean
  rememberCategory: boolean
  defaultSpeed: number
  loopDemos: boolean
  showCursor: boolean
  showClickIndicators: boolean
  showCaptions: boolean
  showAnnotations: boolean
  reducedMotion: ReducedMotionPreference
  inspectorPanelWidth: number
  /** Sidebar sections and category groups the user expanded (true) or collapsed (false); missing = default. */
  sidebarOpen: Record<string, boolean>
}

export const DEFAULT_SETTINGS: SettingsState = {
  language: detectLanguage(),
  theme: 'system',
  density: 'comfortable',
  previewBackground: 'dots',
  sidebarBehavior: 'remember',
  sidebarCollapsed: false,
  defaultView: 'grid',
  viewMode: 'grid',
  defaultSort: 'default',
  previewAutoplay: 'hover',
  showDifficulty: true,
  showDescriptions: true,
  rememberCategory: true,
  defaultSpeed: 1,
  loopDemos: false,
  showCursor: true,
  showClickIndicators: true,
  showCaptions: true,
  showAnnotations: true,
  reducedMotion: 'system',
  inspectorPanelWidth: 300,
  sidebarOpen: {},
}

/**
 * The language somebody chose, here or in another window, although its texts could not be loaded. The language that is
 * shown stands in for it (English, when it was the start: main.tsx); what is stored stays the choice.
 */
let chosenLanguage: Language | null = null

interface SettingsActions {
  update: (patch: Partial<SettingsState>) => void
  reset: () => void
}

/** Only short lowercase ids with boolean values survive (at most 40 entries). */
function asOpenState(value: unknown): Record<string, boolean> {
  const result: Record<string, boolean> = {}
  if (!isRecord(value)) return result
  for (const [key, open] of Object.entries(value).slice(0, 40)) {
    if (/^[a-z][a-z-]{0,39}$/.test(key) && typeof open === 'boolean') result[key] = open
  }
  return result
}

export function sanitizeSettings(raw: unknown): SettingsState {
  const s = isRecord(raw) ? raw : {}
  const d = DEFAULT_SETTINGS
  const speed = asNumber(s.defaultSpeed, d.defaultSpeed)
  return {
    language: asEnum(s.language, LANGUAGE_IDS, d.language),
    theme: asEnum(s.theme, ['light', 'dark', 'system'], d.theme),
    density: asEnum(s.density, ['compact', 'comfortable', 'spacious'], d.density),
    previewBackground: asEnum(s.previewBackground, ['match', 'light', 'dark', 'neutral', 'dots', 'grid', 'checker'], d.previewBackground),
    sidebarBehavior: asEnum(s.sidebarBehavior, ['remember', 'expanded', 'collapsed'], d.sidebarBehavior),
    sidebarCollapsed: asBoolean(s.sidebarCollapsed, d.sidebarCollapsed),
    defaultView: asEnum(s.defaultView, ['grid', 'list'], d.defaultView),
    viewMode: asEnum(s.viewMode, ['grid', 'list'], d.viewMode),
    defaultSort: asEnum(s.defaultSort, SORT_OPTIONS.map((o) => o.value), d.defaultSort),
    previewAutoplay: asEnum(s.previewAutoplay, ['hover', 'visible', 'off'], d.previewAutoplay),
    showDifficulty: asBoolean(s.showDifficulty, d.showDifficulty),
    showDescriptions: asBoolean(s.showDescriptions, d.showDescriptions),
    rememberCategory: asBoolean(s.rememberCategory, d.rememberCategory),
    defaultSpeed: (SPEEDS as readonly number[]).includes(speed) ? speed : d.defaultSpeed,
    loopDemos: asBoolean(s.loopDemos, d.loopDemos),
    showCursor: asBoolean(s.showCursor, d.showCursor),
    showClickIndicators: asBoolean(s.showClickIndicators, d.showClickIndicators),
    showCaptions: asBoolean(s.showCaptions, d.showCaptions),
    showAnnotations: asBoolean(s.showAnnotations, d.showAnnotations),
    reducedMotion: asEnum(s.reducedMotion, ['system', 'reduce', 'allow'], d.reducedMotion),
    inspectorPanelWidth: Math.min(420, Math.max(260, asNumber(s.inspectorPanelWidth, d.inspectorPanelWidth))),
    sidebarOpen: asOpenState(s.sidebarOpen),
  }
}

export const SETTINGS_KEY = `${STORAGE_PREFIX}settings`

export const useSettings = create<SettingsState & SettingsActions>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      update: (patch) => {
        if (patch.language !== undefined) chosenLanguage = null
        set(patch)
      },
      // The language is not a preference to reset: switching it means loading its texts first (changeLanguage).
      reset: () => set((state) => ({ ...DEFAULT_SETTINGS, language: state.language })),
    }),
    {
      name: SETTINGS_KEY,
      version: 1,
      storage: safeStorage((state) => sanitizeSettings(state)),
      partialize: (state) => {
        const { update: _update, reset: _reset, ...rest } = state
        return { ...rest, language: chosenLanguage ?? rest.language } as SettingsState & SettingsActions
      },
      migrate: (persisted) => sanitizeSettings(persisted) as SettingsState & SettingsActions,
      // What is stored is taken over, but for a language that cannot be shown.
      merge: (persisted, current) => ({ ...current, ...(persisted as Partial<SettingsState> | undefined), ...(chosenLanguage === null ? {} : { language: current.language }) }),
    },
  ),
)

// Texts outside React (and `<html lang>`) follow the store. Until the language's texts are loaded (see
// main.tsx) the translator answers in English.
activateLanguage(useSettings.getState().language)
useSettings.subscribe((state, previous) => {
  if (state.language !== previous.language) activateLanguage(state.language)
})

/** Shows the application in English for this session: the texts of the chosen language could not be loaded. */
export function standInEnglish() {
  chosenLanguage = useSettings.getState().language
  useSettings.setState({ language: 'en' })
}

// The texts of a language chosen in another window are loaded before this one switches to it. When they cannot be, the
// other settings are taken over all the same.
followOtherWindows(useSettings, async (stored) => {
  const { language } = sanitizeSettings((JSON.parse(stored) as { state?: unknown }).state)
  chosenLanguage = await loadLanguage(language).then(
    () => null,
    () => language,
  )
})
