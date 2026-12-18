import { create } from 'zustand'
import type { DemoController } from '@/engine/playback/controller'

/** The inspector currently on screen — lets the command palette act on its demonstration. */
export interface InspectorHandle {
  slug: string
  controller: DemoController
  getPrompt: () => Promise<string>
  setMode: (mode: 'automatic' | 'manual' | 'step' | 'compare') => void
  toggleFullscreen: () => void
}

/**
 * Ephemeral (non-persisted) UI state shared across routes: overlays, the library selection and
 * enough library context to return to exactly where the user left off (spec §29B).
 */
interface UiState {
  paletteOpen: boolean
  shortcutsOpen: boolean
  mobileNavOpen: boolean
  quickLook: string | null
  /** Slug of the selected library card (for Quick Look, arrow keys and Space). */
  selected: string | null
  /** Ordered slugs currently visible in the library — used for Quick Look and inspector prev/next. */
  visibleSlugs: string[]
  /** Last library location (path + query) for "← All Patterns". */
  lastLibrary: string
  /** Scroll offsets per library location. */
  scroll: Record<string, number>
  inspector: InspectorHandle | null
  setInspector: (handle: InspectorHandle | null) => void
  setPaletteOpen: (open: boolean) => void
  setShortcutsOpen: (open: boolean) => void
  setMobileNavOpen: (open: boolean) => void
  openQuickLook: (slug: string | null) => void
  select: (slug: string | null) => void
  setVisibleSlugs: (slugs: string[]) => void
  setLastLibrary: (location: string) => void
  saveScroll: (key: string, value: number) => void
}

export const useUi = create<UiState>()((set) => ({
  paletteOpen: false,
  shortcutsOpen: false,
  mobileNavOpen: false,
  quickLook: null,
  selected: null,
  visibleSlugs: [],
  lastLibrary: '/patterns',
  scroll: {},
  inspector: null,
  setInspector: (inspector) => set({ inspector }),
  setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
  setShortcutsOpen: (shortcutsOpen) => set({ shortcutsOpen }),
  setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
  openQuickLook: (quickLook) => set({ quickLook }),
  select: (selected) => set({ selected }),
  setVisibleSlugs: (visibleSlugs) => set((state) => (sameList(state.visibleSlugs, visibleSlugs) ? state : { visibleSlugs })),
  setLastLibrary: (lastLibrary) => set({ lastLibrary }),
  saveScroll: (key, value) => set((state) => ({ scroll: { ...state.scroll, [key]: value } })),
}))

function sameList(a: string[], b: string[]) {
  return a.length === b.length && a.every((value, index) => value === b[index])
}
