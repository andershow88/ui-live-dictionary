import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { Dialog as DialogPrimitive } from 'radix-ui'
import type { LucideIcon } from 'lucide-react'
import {
  BookAIcon,
  ClipboardCopyIcon,
  Columns2Icon,
  ContrastIcon,
  CornerDownLeftIcon,
  FlaskConicalIcon,
  FolderIcon,
  GraduationCapIcon,
  HandIcon,
  HistoryIcon,
  InfoIcon,
  KeyboardIcon,
  LayoutGridIcon,
  ListIcon,
  MaximizeIcon,
  MonitorIcon,
  MoonIcon,
  PanelLeftIcon,
  PlayIcon,
  RotateCcwIcon,
  SearchIcon,
  SettingsIcon,
  ShuffleIcon,
  SparklesIcon,
  StarIcon,
  SunIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { PATTERNS, getPattern, visibleCategories } from '@/registry/patterns'
import { getCategory } from '@/registry/categories'
import { useGlossary } from '@/content/glossary/lazy'
import { useLibrary } from '@/stores/library'
import { useSettings, type ThemePreference } from '@/stores/settings'
import { changeTheme } from '@/lib/theme-transition'
import { useUi } from '@/stores/ui'
import { indexDocument, searchIndex, searchPatterns, FIELD_LABELS } from '@/features/search/search'
import { Highlight } from '@/features/search/Highlight'
import { copyText } from '@/lib/clipboard'
import { withViewTransition } from '@/lib/view-transition'
import { cn, MOD } from '@/lib/utils'
import { useFocusReturn } from '@/lib/focus-return'

interface PaletteItem {
  id: string
  group: string
  label: string
  hint?: string
  icon: LucideIcon
  shortcut?: string
  keywords?: string[]
  run: () => void
}

/**
 * Raycast-style command palette (spec §13): patterns, categories, glossary terms and commands in
 * one keyboard-first list. Implements the WAI-ARIA combobox + listbox pattern.
 */
export function CommandPalette() {
  const open = useUi((s) => s.paletteOpen)
  const setOpen = useUi((s) => s.setPaletteOpen)
  const focusReturn = useFocusReturn({
    onOpenAutoFocus: (event) => {
      event.preventDefault()
      ;(event.currentTarget as HTMLElement).querySelector('input')?.focus()
    },
  })
  return (
    <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/20 data-open:animate-in data-open:fade-in-0 data-open:duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:duration-100 dark:bg-black/45" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed top-[min(14vh,120px)] left-1/2 z-50 w-[calc(100vw-24px)] max-w-[640px] -translate-x-1/2 overflow-hidden rounded-2xl border bg-popover text-popover-foreground shadow-dialog outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[0.98] data-open:duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-[0.98] data-closed:duration-100"
          onOpenAutoFocus={focusReturn.onOpenAutoFocus}
          onCloseAutoFocus={focusReturn.onCloseAutoFocus}
        >
          <DialogPrimitive.Title className="sr-only">Command palette</DialogPrimitive.Title>
          {open ? <PaletteBody onClose={() => setOpen(false)} /> : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

/**
 * Theme commands run once the palette has faded out (100 ms), so the old rendering captured for the circular
 * reveal does not include the closing palette. The circle starts at the theme toggle.
 */
function themeAfterClose(theme: ThemePreference) {
  window.setTimeout(() => changeTheme(theme, document.querySelector('[data-theme-toggle]')), 140)
}

function PaletteBody({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)
  const recent = useLibrary((s) => s.recent)
  const favorites = useLibrary((s) => s.favorites)
  const collections = useLibrary((s) => s.collections)
  const toggleFavorite = useLibrary((s) => s.toggleFavorite)
  const theme = useSettings((s) => s.theme)
  const update = useSettings((s) => s.update)
  const inspector = useUi((s) => s.inspector)
  const setShortcutsOpen = useUi((s) => s.setShortcutsOpen)

  const go = (to: string) => {
    onClose()
    navigate(to)
  }
  const openPattern = (slug: string) => {
    onClose()
    withViewTransition(() => navigate(`/patterns/${slug}`))
  }

  const commands = useMemo<PaletteItem[]>(() => {
    const list: PaletteItem[] = []
    const current = inspector ? getPattern(inspector.slug) : undefined
    if (inspector && current) {
      const group = current.name
      list.push(
        { id: 'cmd-play', group, label: 'Play Demonstration', icon: PlayIcon, shortcut: 'Space', keywords: ['start', 'run', 'demo'], run: () => (onClose(), inspector.setMode('automatic'), inspector.controller.replay()) },
        { id: 'cmd-reset', group, label: 'Reset Demonstration', icon: RotateCcwIcon, shortcut: '⇧ R', keywords: ['restart', 'clear'], run: () => (onClose(), inspector.controller.reset()) },
        { id: 'cmd-manual', group, label: 'Try It Manually', icon: HandIcon, keywords: ['manual', 'interact', 'control'], run: () => (onClose(), inspector.setMode('manual')) },
        {
          id: 'cmd-copy-name',
          group,
          label: 'Copy Technical Name',
          hint: current.name,
          icon: ClipboardCopyIcon,
          keywords: ['name', 'term'],
          run: async () => {
            onClose()
            if (await copyText(current.name)) toast.success(`Copied “${current.name}”`)
          },
        },
        {
          id: 'cmd-copy-prompt',
          group,
          label: 'Copy AI Implementation Prompt',
          icon: SparklesIcon,
          keywords: ['prompt', 'claude', 'ai', 'llm', 'copy'],
          run: async () => {
            onClose()
            if (await copyText(await inspector.getPrompt())) toast.success('AI prompt copied', { description: 'It reflects the current configuration.' })
          },
        },
        {
          id: 'cmd-favorite',
          group,
          label: favorites[current.slug] !== undefined ? 'Remove from Favorites' : 'Add to Favorites',
          icon: StarIcon,
          shortcut: 'F',
          keywords: ['star', 'favorite'],
          run: () => {
            onClose()
            toggleFavorite(current.slug)
          },
        },
        { id: 'cmd-fullscreen', group, label: 'Fullscreen Preview', icon: MaximizeIcon, shortcut: '⇧ F', run: () => (onClose(), inspector.toggleFullscreen()) },
        { id: 'cmd-compare', group, label: 'Compare with Another Pattern', icon: Columns2Icon, run: () => go(`/compare?a=${current.slug}`) },
      )
    }
    list.push(
      { id: 'nav-all', group: 'Navigation', label: 'All Patterns', icon: LayoutGridIcon, run: () => go('/patterns') },
      { id: 'nav-favorites', group: 'Navigation', label: 'Favorites', icon: StarIcon, hint: `${Object.keys(favorites).length}`, run: () => go('/favorites') },
      { id: 'nav-recent', group: 'Navigation', label: 'Recently Viewed', icon: HistoryIcon, keywords: ['history'], run: () => go('/recent') },
      { id: 'nav-collections', group: 'Navigation', label: 'Collections', icon: FolderIcon, run: () => go('/collections') },
      ...collections.map((c) => ({ id: `col-${c.id}`, group: 'Collections', label: c.name, hint: `${c.slugs.length} patterns`, icon: FolderIcon, run: () => go(`/collections/${c.id}`) })),
      ...visibleCategories().map((category) => ({
        id: `cat-${category.id}`,
        group: 'Categories',
        label: category.label,
        hint: 'Category',
        icon: category.icon,
        keywords: ['category'],
        run: () => go(`/categories/${category.id}`),
      })),
      { id: 'nav-lab', group: 'Tools', label: 'Motion Lab', icon: FlaskConicalIcon, keywords: ['playground', 'easing', 'spring', 'bezier', 'stagger', 'duration'], run: () => go('/playground') },
      { id: 'nav-compare', group: 'Tools', label: 'Compare Patterns', icon: Columns2Icon, run: () => go('/compare') },
      { id: 'nav-learn', group: 'Tools', label: 'Learning Paths', icon: GraduationCapIcon, keywords: ['learn', 'course'], run: () => go('/learn') },
      { id: 'nav-glossary', group: 'Tools', label: 'Glossary', icon: BookAIcon, keywords: ['terms', 'definitions', 'dictionary'], run: () => go('/glossary') },
      { id: 'nav-contrast', group: 'Tools', label: 'Contrast Checker', icon: ContrastIcon, keywords: ['wcag', 'color', 'colour', 'accessibility', 'ratio'], run: () => go('/contrast') },
      {
        id: 'act-surprise',
        group: 'Tools',
        label: 'Surprise Me',
        hint: 'Open a random pattern',
        icon: ShuffleIcon,
        keywords: ['random'],
        run: () => {
          const recentSlugs = new Set(recent.slice(0, 5).map((r) => r.slug))
          const pool = PATTERNS.filter((p) => !recentSlugs.has(p.slug))
          const pick = pool[Math.floor(Math.random() * pool.length)] ?? PATTERNS[0]
          openPattern(pick.slug)
        },
      },
      { id: 'pref-light', group: 'Preferences', label: 'Switch to Light Theme', icon: SunIcon, keywords: ['theme', 'appearance', 'mode'], run: () => (onClose(), themeAfterClose('light')) },
      { id: 'pref-dark', group: 'Preferences', label: 'Switch to Dark Theme', icon: MoonIcon, keywords: ['theme', 'appearance', 'mode', 'night'], run: () => (onClose(), themeAfterClose('dark')) },
      { id: 'pref-system', group: 'Preferences', label: 'Use System Theme', icon: MonitorIcon, hint: theme === 'system' ? 'Current' : undefined, keywords: ['theme', 'appearance', 'auto'], run: () => (onClose(), themeAfterClose('system')) },
      { id: 'pref-grid', group: 'Preferences', label: 'Grid Layout', icon: LayoutGridIcon, shortcut: 'G', keywords: ['layout', 'view', 'cards'], run: () => (onClose(), update({ viewMode: 'grid' })) },
      { id: 'pref-list', group: 'Preferences', label: 'List Layout', icon: ListIcon, shortcut: 'L', keywords: ['layout', 'view', 'table'], run: () => (onClose(), update({ viewMode: 'list' })) },
      { id: 'pref-sidebar', group: 'Preferences', label: 'Toggle Sidebar', icon: PanelLeftIcon, shortcut: `${MOD} B`, run: () => (onClose(), update({ sidebarCollapsed: !useSettings.getState().sidebarCollapsed })) },
      { id: 'nav-settings', group: 'Preferences', label: 'Open Settings', icon: SettingsIcon, keywords: ['preferences', 'options'], run: () => go('/settings') },
      { id: 'nav-shortcuts', group: 'Help', label: 'Keyboard Shortcuts', icon: KeyboardIcon, shortcut: '?', keywords: ['keys', 'help'], run: () => (onClose(), setShortcutsOpen(true)) },
      { id: 'nav-about', group: 'Help', label: 'About UI Live Dictionary', icon: InfoIcon, run: () => go('/about') },
    )
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inspector, favorites, collections, recent, theme])

  const commandIndex = useMemo(() => commands.map((c) => indexDocument(c, c.id, [['name', c.label], ['keyword', c.keywords ?? []], ['category', c.group]])), [commands])
  // Glossary terms load with the palette's first opening (they are not part of the initial bundle).
  const glossary = useGlossary()
  const glossaryIndex = useMemo(
    () => (glossary?.GLOSSARY ?? []).map((entry) => indexDocument(entry, entry.id, [['name', entry.term], ['alias', entry.aliases], ['description', entry.short]])),
    [glossary],
  )

  const sections = useMemo(() => {
    const q = query.trim()
    const result: Array<{ title: string; items: PaletteItem[] }> = []
    if (!q) {
      const current = inspector ? commands.filter((c) => c.id.startsWith('cmd-')) : []
      if (current.length) result.push({ title: current[0].group, items: current })
      const recentItems = recent
        .slice(0, 5)
        .map((r) => getPattern(r.slug))
        .filter((p): p is NonNullable<typeof p> => !!p && p.slug !== inspector?.slug)
        .map((p) => patternItem(p.slug, p.name, getCategory(p.categories[0])?.label ?? '', 'Recently Viewed'))
      if (recentItems.length) result.push({ title: 'Recently Viewed', items: recentItems })
      for (const group of ['Navigation', 'Tools', 'Preferences']) {
        result.push({ title: group, items: commands.filter((c) => c.group === group) })
      }
      return result
    }
    const patterns = searchPatterns(PATTERNS, q, { limit: 8 })
    if (patterns.length)
      result.push({
        title: 'Patterns',
        items: patterns.map((m) =>
          patternItem(
            m.item.slug,
            m.item.name,
            m.matchedField !== 'name' && m.matchedText && m.matchedText !== m.item.name ? `${FIELD_LABELS[m.matchedField]}: ${m.matchedText}` : (getCategory(m.item.categories[0])?.label ?? ''),
            'Patterns',
          ),
        ),
      })
    const commandResults = searchIndex(commandIndex, q, { limit: 8, minScore: 3 })
    if (commandResults.length) {
      const section = { title: 'Commands', items: commandResults.map((m) => m.item) }
      // “dark theme”, “settings”: a command that matches better than any pattern comes first.
      if (!patterns.length || commandResults[0].score > patterns[0].score) result.unshift(section)
      else result.push(section)
    }
    const terms = searchIndex(glossaryIndex, q, { limit: 4, minScore: 4 })
    if (terms.length)
      result.push({
        title: 'Glossary',
        items: terms.map((m) => ({ id: `term-${m.id}`, group: 'Glossary', label: m.item.term, hint: m.item.short, icon: BookAIcon, run: () => go(`/glossary/${m.id}`) })),
      })
    return result

    function patternItem(slug: string, name: string, hint: string, group: string): PaletteItem {
      return { id: `pattern-${slug}`, group, label: name, hint, icon: SearchIcon, run: () => openPattern(slug) }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, commands, commandIndex, glossaryIndex, recent, inspector])

  const flat = sections.flatMap((s) => s.items)
  useEffect(() => setActive(0), [query])
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowDown' || (event.key === 'n' && event.ctrlKey)) {
      event.preventDefault()
      setActive((index) => (flat.length ? (index + 1) % flat.length : 0))
    } else if (event.key === 'ArrowUp' || (event.key === 'p' && event.ctrlKey)) {
      event.preventDefault()
      setActive((index) => (flat.length ? (index - 1 + flat.length) % flat.length : 0))
    } else if (event.key === 'Home' && event.ctrlKey) {
      setActive(0)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      flat[active]?.run()
    }
  }

  let index = -1
  return (
    <div onKeyDown={onKeyDown}>
      <div className="flex items-center gap-2.5 border-b px-4">
        <SearchIcon className="size-4 shrink-0 text-muted-foreground" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search patterns, terms and commands…"
          className="h-12 flex-1 bg-transparent text-[15px] outline-none placeholder:text-tertiary"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={flat[active] ? `palette-${flat[active].id}` : undefined}
          aria-autocomplete="list"
          aria-label="Search patterns, terms and commands"
          spellCheck={false}
          autoComplete="off"
        />
        <kbd className="kbd">esc</kbd>
      </div>
      <div ref={listRef} id="palette-list" role="listbox" aria-label="Results" className="max-h-[min(56vh,440px)] overflow-y-auto overscroll-contain p-1.5">
        {flat.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-muted-foreground">
            No results for “{query}”. Try an alias, a CSS property or a description like “numbers rolling”.
          </div>
        ) : (
          sections.map((section) =>
            section.items.length ? (
              <div key={section.title} role="group" aria-label={section.title} className="mb-1">
                <div className="px-2.5 pt-2 pb-1 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{section.title}</div>
                {section.items.map((item) => {
                  index++
                  const itemIndex = index
                  const isActive = itemIndex === active
                  return (
                    <div
                      key={item.id}
                      id={`palette-${item.id}`}
                      role="option"
                      aria-selected={isActive}
                      data-index={itemIndex}
                      onPointerMove={() => !isActive && setActive(itemIndex)}
                      onClick={() => item.run()}
                      className={cn('flex h-10 cursor-default items-center gap-3 rounded-lg px-2.5 text-[13.5px]', isActive && 'bg-muted')}
                    >
                      <item.icon className={cn('size-4 shrink-0', isActive ? 'text-foreground' : 'text-muted-foreground')} strokeWidth={1.8} />
                      <span className="min-w-0 truncate">
                        <Highlight text={item.label} query={query} />
                      </span>
                      {item.hint ? <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">{item.hint}</span> : <span className="flex-1" />}
                      {item.shortcut ? <kbd className="kbd shrink-0">{item.shortcut}</kbd> : null}
                      {isActive ? <CornerDownLeftIcon className="size-3.5 shrink-0 text-muted-foreground" /> : null}
                    </div>
                  )
                })}
              </div>
            ) : null,
          )
        )}
      </div>
      <div className="flex items-center gap-4 border-t px-4 py-2 text-[11.5px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <kbd className="kbd">↑</kbd>
          <kbd className="kbd">↓</kbd> Navigate
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className="kbd">↵</kbd> Open
        </span>
        <span className="ml-auto flex items-center gap-1.5">
          <kbd className="kbd">{MOD}</kbd>
          <kbd className="kbd">K</kbd> Toggle
        </span>
      </div>
    </div>
  )
}
