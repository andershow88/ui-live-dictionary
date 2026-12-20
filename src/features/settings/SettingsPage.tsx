import { useRef, useState } from 'react'
import { DownloadIcon, HistoryIcon, MonitorIcon, MoonIcon, RotateCcwIcon, SettingsIcon, SunIcon, Trash2Icon, UploadIcon } from 'lucide-react'
import { toast } from 'sonner'
import { getPattern } from '@/registry/patterns'
import { useSettings, SORT_OPTIONS, SPEEDS } from '@/stores/settings'
import type { CanvasBackground, Density, PreviewAutoplay, ReducedMotionPreference, SidebarBehavior, SortKey, ThemePreference, ViewMode } from '@/stores/settings'
import { useLibrary, sanitizeLibrary } from '@/stores/library'
import type { LibraryData } from '@/stores/library'
import { Page, PageHeader } from '@/app/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { ConfirmDialog, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { downloadJson, readJsonFile } from '@/lib/clipboard'
import { changeTheme } from '@/lib/theme-transition'
import { isRecord } from '@/lib/storage'
import { LANGUAGES, changeLanguage, formatNumber, msg, translate, useT, type Language, type Translator } from '@/i18n'
import { AiSettings } from '@/features/assistant/AiSettings'
import { Group, Row, ToggleRow } from './rows'

/** macOS-style preferences (spec §27). Every control writes to the persisted settings store. */
export function SettingsPage() {
  const s = useSettings()
  const update = s.update
  const themeControl = useRef<HTMLDivElement>(null)
  const t = useT()
  return (
    <Page>
      <PageHeader title={t('Settings')} icon={<SettingsIcon />} description={t('Preferences are saved on this device automatically.')} />
      <div className="mt-6 space-y-8 pb-10">
        <Group title={t('Appearance')}>
          <Row label={t('Language')} description={t('Language of the whole application. Also available in the sidebar.')}>
            {/* changeLanguage loads the language first, then updates the store. The names are never translated. */}
            <SegmentedControl<Language>
              value={t.language}
              onValueChange={(language) => void changeLanguage(language)}
              aria-label={t('Language')}
              size="sm"
              options={LANGUAGES.map((language) => ({ value: language.id, label: <span lang={language.id}>{language.label}</span> }))}
            />
          </Row>
          <Row label={t('Theme')} description={t('System follows your operating system’s appearance.')}>
            {/* The new theme is revealed from the option that was chosen (Circular Theme Reveal). */}
            <div ref={themeControl} className="contents">
              <SegmentedControl<ThemePreference>
                value={s.theme}
                onValueChange={(theme) => changeTheme(theme, themeControl.current?.querySelector(`[data-value="${theme}"]`))}
                aria-label={t('Theme')}
                size="sm"
                options={[
                  { value: 'light', label: <Labelled icon={<SunIcon />} text={t('Light')} /> },
                  { value: 'dark', label: <Labelled icon={<MoonIcon />} text={t('Dark')} /> },
                  { value: 'system', label: <Labelled icon={<MonitorIcon />} text={t('System')} /> },
                ]}
              />
            </div>
          </Row>
          <Row label={t('Interface density')} description={t('Spacing of rows, cards and previews.')}>
            <SegmentedControl<Density>
              value={s.density}
              onValueChange={(density) => update({ density })}
              aria-label={t('Interface density')}
              size="sm"
              options={[
                { value: 'compact', label: t('Compact') },
                { value: 'comfortable', label: t('Comfortable') },
                { value: 'spacious', label: t('Spacious') },
              ]}
            />
          </Row>
          <Row label={t('Default preview background')} description={t('Canvas behind every demonstration. Each inspector can override it.')}>
            <Select
              value={s.previewBackground}
              onValueChange={(value) => update({ previewBackground: value as CanvasBackground })}
              aria-label={t('Default preview background')}
              triggerClassName="w-[200px]"
              options={[
                { value: 'match', label: t('Match application') },
                { value: 'light', label: t('Light') },
                { value: 'dark', label: t('Dark') },
                { value: 'neutral', label: t('Neutral grey') },
                { value: 'dots', label: t('Dotted grid') },
                { value: 'grid', label: t('Square grid') },
                { value: 'checker', label: t('Checkerboard') },
              ]}
            />
          </Row>
          <Row
            label={t('Sidebar on launch')}
            description={t('“Remember” restores the last state. Toggle anytime with {shortcut}.', { shortcut: `${navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'} B` })}
          >
            <SegmentedControl<SidebarBehavior>
              value={s.sidebarBehavior}
              onValueChange={(sidebarBehavior) => update({ sidebarBehavior })}
              aria-label={t('Sidebar behaviour')}
              size="sm"
              options={[
                { value: 'remember', label: t('Remember') },
                { value: 'expanded', label: t('Expanded') },
                { value: 'collapsed', label: t('Collapsed') },
              ]}
            />
          </Row>
        </Group>

        <Group title={t('Library')}>
          <Row label={t('Default view')}>
            <SegmentedControl<ViewMode>
              value={s.viewMode}
              onValueChange={(viewMode) => update({ viewMode, defaultView: viewMode })}
              aria-label={t('Default view')}
              size="sm"
              options={[
                { value: 'grid', label: t('Grid') },
                { value: 'list', label: t('List') },
              ]}
            />
          </Row>
          <Row label={t('Default sorting')}>
            <Select
              value={s.defaultSort}
              onValueChange={(value) => update({ defaultSort: value as SortKey })}
              options={SORT_OPTIONS.map((option) => ({ value: option.value, label: t(option.label) }))}
              aria-label={t('Default sorting')}
              triggerClassName="w-[200px]"
            />
          </Row>
          <Row label={t('Preview autoplay')} description={t('Library previews never all animate at once. “While visible” loops previews that are on screen.')}>
            <SegmentedControl<PreviewAutoplay>
              value={s.previewAutoplay}
              onValueChange={(previewAutoplay) => update({ previewAutoplay })}
              aria-label={t('Preview autoplay')}
              size="sm"
              options={[
                { value: 'hover', label: t('On hover') },
                { value: 'visible', label: t('While visible') },
                { value: 'off', label: t('Off') },
              ]}
            />
          </Row>
          <ToggleRow label={t('Show difficulty')} checked={s.showDifficulty} onChange={(showDifficulty) => update({ showDifficulty })} />
          <ToggleRow label={t('Show descriptions')} checked={s.showDescriptions} onChange={(showDescriptions) => update({ showDescriptions })} />
          <ToggleRow
            label={t('Remember last opened category')}
            description={t('Opening the library returns to the category you used last.')}
            checked={s.rememberCategory}
            onChange={(rememberCategory) => update({ rememberCategory })}
          />
        </Group>

        <Group title={t('Demonstrations')}>
          <Row label={t('Default playback speed')}>
            <SegmentedControl
              value={String(s.defaultSpeed)}
              onValueChange={(value) => update({ defaultSpeed: Number(value) })}
              aria-label={t('Default playback speed')}
              size="sm"
              options={SPEEDS.map((speed) => ({ value: String(speed), label: `${formatNumber(speed)}×` }))}
            />
          </Row>
          <ToggleRow label={t('Loop demonstrations')} checked={s.loopDemos} onChange={(loopDemos) => update({ loopDemos })} />
          <ToggleRow label={t('Show simulated cursor')} checked={s.showCursor} onChange={(showCursor) => update({ showCursor })} />
          <ToggleRow
            label={t('Show click indicators')}
            description={t('Ripples where the simulated pointer clicks, and keycaps for keyboard input.')}
            checked={s.showClickIndicators}
            onChange={(showClickIndicators) => update({ showClickIndicators })}
          />
          <ToggleRow label={t('Show instructional captions')} checked={s.showCaptions} onChange={(showCaptions) => update({ showCaptions })} />
          <ToggleRow
            label={t('Show “What to Notice” annotations')}
            description={t('Callouts that point at the important detail during a demonstration. Each pattern can override this.')}
            checked={s.showAnnotations}
            onChange={(showAnnotations) => update({ showAnnotations })}
          />
          <Row label={t('Reduced motion')} description={t('Applies to the application interface. Demonstrations still play when you press Play, so you can study them.')}>
            <SegmentedControl<ReducedMotionPreference>
              value={s.reducedMotion}
              onValueChange={(reducedMotion) => update({ reducedMotion })}
              aria-label={t('Reduced motion')}
              size="sm"
              options={[
                { value: 'system', label: t('System') },
                { value: 'reduce', label: t('Reduce') },
                { value: 'allow', label: t('Allow') },
              ]}
            />
          </Row>
        </Group>

        <AiSettings />

        <DataSection />
      </div>
    </Page>
  )
}

function Labelled({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <span className="flex items-center gap-1.5 [&_svg]:size-3.5">
      {icon}
      {text}
    </span>
  )
}

/* ——— Data: JSON export / import with validation and non-destructive merge ——— */

type ExportKind = 'favorites' | 'collections' | 'notes' | 'backup'
const KIND_PREFIX = 'ui-live-dictionary/'

const IMPORT_TITLES: Record<ExportKind, string> = {
  favorites: msg('Import favorites?'),
  collections: msg('Import collections?'),
  notes: msg('Import notes?'),
  backup: msg('Import backup?'),
}

/** What an import brings, counted; worded where it is shown, in the language of that moment. */
interface SummaryItem {
  what: 'favorite' | 'collection' | 'note' | 'preset'
  count: number
}

function summaryLine(t: Translator, { what, count }: SummaryItem) {
  if (what === 'favorite') return t.n(count, '{count} favorite', '{count} favorites')
  if (what === 'collection') return t.n(count, '{count} collection', '{count} collections')
  if (what === 'note') return t.n(count, '{count} note', '{count} notes')
  return t.n(count, '{count} saved preset', '{count} saved presets')
}

interface PendingImport {
  data: Partial<LibraryData>
  summary: SummaryItem[]
  skipped: number
}

function knownSlug(slug: string) {
  return !!getPattern(slug)
}

function prepareImport(raw: unknown, expected: ExportKind): PendingImport {
  if (!isRecord(raw)) throw new Error(translate('The file is not a UI Live Dictionary export.'))
  const kind = typeof raw.kind === 'string' ? raw.kind.replace(KIND_PREFIX, '') : null
  if (kind !== expected && kind !== 'backup') {
    throw new Error(kind ? translate('This file contains “{kind}”, not “{expected}”.', { kind, expected }) : translate('The file does not identify its contents (missing “kind”).'))
  }
  const clean = sanitizeLibrary(raw.data ?? raw)
  let skipped = 0
  const data: Partial<LibraryData> = {}
  const summary: SummaryItem[] = []
  if (expected === 'favorites' || expected === 'backup') {
    const favorites: Record<string, number> = {}
    for (const [slug, at] of Object.entries(clean.favorites)) {
      if (knownSlug(slug)) favorites[slug] = at
      else skipped++
    }
    data.favorites = favorites
    summary.push({ what: 'favorite', count: Object.keys(favorites).length })
  }
  if (expected === 'collections' || expected === 'backup') {
    data.collections = clean.collections.map((c) => {
      const slugs = c.slugs.filter(knownSlug)
      skipped += c.slugs.length - slugs.length
      return { ...c, slugs }
    })
    summary.push({ what: 'collection', count: data.collections.length })
  }
  if (expected === 'notes' || expected === 'backup') {
    const notes: LibraryData['notes'] = {}
    for (const [slug, note] of Object.entries(clean.notes)) (knownSlug(slug) ? (notes[slug] = note) : skipped++)
    data.notes = notes
    summary.push({ what: 'note', count: Object.keys(notes).length })
  }
  if (expected === 'backup') {
    data.presets = Object.fromEntries(Object.entries(clean.presets).filter(([slug]) => knownSlug(slug)))
    data.statuses = Object.fromEntries(Object.entries(clean.statuses).filter(([slug]) => knownSlug(slug)))
    summary.push({ what: 'preset', count: Object.values(data.presets).reduce((n, list) => n + list.length, 0) })
  }
  if (summary.every((item) => item.count === 0)) throw new Error(translate('The file is valid but contains no data to import.'))
  return { data, summary, skipped }
}

function DataSection() {
  const library = useLibrary()
  const resetSettings = useSettings((s) => s.reset)
  const fileRef = useRef<HTMLInputElement>(null)
  const [importKind, setImportKind] = useState<ExportKind>('favorites')
  const [pending, setPending] = useState<PendingImport | null>(null)
  const [confirm, setConfirm] = useState<'preferences' | 'recent' | 'everything' | null>(null)
  const t = useT()

  const exportData = (kind: ExportKind) => {
    const base = { kind: `${KIND_PREFIX}${kind}`, version: 1, exportedAt: new Date().toISOString() }
    const date = new Date().toISOString().slice(0, 10)
    if (kind === 'favorites') downloadJson(`ui-live-dictionary-favorites-${date}.json`, { ...base, favorites: library.favorites })
    if (kind === 'collections') downloadJson(`ui-live-dictionary-collections-${date}.json`, { ...base, collections: library.collections })
    if (kind === 'notes') downloadJson(`ui-live-dictionary-notes-${date}.json`, { ...base, notes: library.notes })
    if (kind === 'backup') {
      const { favorites, collections, notes, statuses, learning, presets, savedFilters } = library
      downloadJson(`ui-live-dictionary-backup-${date}.json`, { ...base, data: { favorites, collections, notes, statuses, learning, presets, savedFilters } })
    }
    toast.success(t('Export downloaded'))
  }

  const startImport = (kind: ExportKind) => {
    setImportKind(kind)
    fileRef.current?.click()
  }

  return (
    <Group title={t('Data')}>
      <DataRow
        label={t('Favorites')}
        count={summaryLine(t, { what: 'favorite', count: Object.keys(library.favorites).length })}
        exportLabel={t('Export favorites')}
        importLabel={t('Import favorites')}
        onExport={() => exportData('favorites')}
        onImport={() => startImport('favorites')}
      />
      <DataRow
        label={t('Collections')}
        count={summaryLine(t, { what: 'collection', count: library.collections.length })}
        exportLabel={t('Export collections')}
        importLabel={t('Import collections')}
        onExport={() => exportData('collections')}
        onImport={() => startImport('collections')}
      />
      <DataRow
        label={t('Personal notes')}
        count={summaryLine(t, { what: 'note', count: Object.values(library.notes).filter((n) => n.text.trim()).length })}
        exportLabel={t('Export personal notes')}
        importLabel={t('Import personal notes')}
        onExport={() => exportData('notes')}
        onImport={() => startImport('notes')}
      />
      <DataRow
        label={t('Complete backup')}
        count={t('Favorites, collections, notes, statuses, presets')}
        exportLabel={t('Export complete backup')}
        importLabel={t('Import complete backup')}
        onExport={() => exportData('backup')}
        onImport={() => startImport('backup')}
      />
      <Row label={t('Recently viewed')} description={t.n(library.recent.length, '{count} entry', '{count} entries')}>
        <Button variant="outline" size="sm" disabled={!library.recent.length} onClick={() => setConfirm('recent')}>
          <HistoryIcon /> {t('Clear')}
        </Button>
      </Row>
      <Row label={t('Reset application preferences')} description={t('Restores every setting on this page. Favorites, collections and notes are kept.')}>
        <Button variant="outline" size="sm" onClick={() => setConfirm('preferences')}>
          <RotateCcwIcon /> {t('Reset')}
        </Button>
      </Row>
      <Row label={t('Delete all personal data')} description={t('Removes favorites, collections, notes, presets and history from this device.')}>
        <Button variant="destructive" size="sm" onClick={() => setConfirm('everything')}>
          <Trash2Icon /> {t('Delete…')}
        </Button>
      </Row>

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-hidden
        onChange={async (event) => {
          const file = event.target.files?.[0]
          event.target.value = ''
          if (!file) return
          try {
            setPending(prepareImport(await readJsonFile(file), importKind))
          } catch (error) {
            toast.error(t('Import failed'), { description: error instanceof Error ? error.message : t('The file could not be read.') })
          }
        }}
      />

      <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t(IMPORT_TITLES[importKind])}</DialogTitle>
            <DialogDescription>{t('Imported data is merged with what you already have — nothing existing is overwritten or deleted.')}</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ul className="space-y-1 text-[13px]">
              {pending?.summary.map((item) => (
                <li key={item.what}>• {summaryLine(t, item)}</li>
              ))}
            </ul>
            {pending?.skipped ? (
              <p className="mt-3 text-xs text-muted-foreground">
                {t.n(pending.skipped, '{count} entry for unknown patterns will be skipped.', '{count} entries for unknown patterns will be skipped.')}
              </p>
            ) : null}
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPending(null)}>
              {t('Cancel')}
            </Button>
            <Button
              onClick={() => {
                if (!pending) return
                library.mergeImport(pending.data)
                toast.success(t('Import complete'), { description: pending.summary.map((item) => summaryLine(t, item)).join(', ') })
                setPending(null)
              }}
            >
              {t('Import')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={confirm === 'preferences' ? t('Reset all preferences?') : confirm === 'recent' ? t('Clear recently viewed?') : t('Delete all personal data?')}
        description={
          confirm === 'preferences'
            ? t('Theme, density, library and demonstration settings return to their defaults.')
            : confirm === 'recent'
              ? t('The history list is cleared. Favorites, collections and notes are not affected.')
              : t('Favorites, collections, notes, presets, statuses and history are permanently removed from this device. Export a backup first if you may need them.')
        }
        confirmLabel={confirm === 'preferences' ? t('Reset') : confirm === 'recent' ? t('Clear') : t('Delete everything')}
        onConfirm={() => {
          if (confirm === 'preferences') {
            resetSettings()
            // In the language that is active after the reset.
            toast.success(translate('Preferences reset'))
          } else if (confirm === 'recent') {
            library.clearRecent()
            toast.success(t('Recently viewed cleared'))
          } else {
            library.resetAll()
            toast.success(t('Personal data deleted'))
          }
        }}
      />
    </Group>
  )
}

function DataRow({
  label,
  count,
  exportLabel,
  importLabel,
  onExport,
  onImport,
}: {
  label: string
  count: string
  exportLabel: string
  importLabel: string
  onExport: () => void
  onImport: () => void
}) {
  const t = useT()
  return (
    <Row label={label} description={count}>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onExport} aria-label={exportLabel}>
          <DownloadIcon /> {t('Export')}
        </Button>
        <Button variant="outline" size="sm" onClick={onImport} aria-label={importLabel}>
          <UploadIcon /> {t('Import')}
        </Button>
      </div>
    </Row>
  )
}
