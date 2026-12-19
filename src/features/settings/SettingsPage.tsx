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
import { Select, Switch } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { ConfirmDialog, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { downloadJson, readJsonFile } from '@/lib/clipboard'
import { changeTheme } from '@/lib/theme-transition'
import { isRecord } from '@/lib/storage'
import { plural } from '@/lib/utils'

/** macOS-style preferences (spec §27). Every control writes to the persisted settings store. */
export function SettingsPage() {
  const s = useSettings()
  const update = s.update
  const themeControl = useRef<HTMLDivElement>(null)
  return (
    <Page>
      <PageHeader title="Settings" icon={<SettingsIcon />} description="Preferences are saved on this device automatically." />
      <div className="mt-6 space-y-8 pb-10">
        <Group title="Appearance">
          <Row label="Theme" description="System follows your operating system’s appearance.">
            {/* The new theme is revealed from the option that was chosen (Circular Theme Reveal). */}
            <div ref={themeControl} className="contents">
              <SegmentedControl<ThemePreference>
                value={s.theme}
                onValueChange={(theme) => changeTheme(theme, themeControl.current?.querySelector(`[data-value="${theme}"]`))}
                aria-label="Theme"
                size="sm"
                options={[
                  { value: 'light', label: <Labelled icon={<SunIcon />} text="Light" /> },
                  { value: 'dark', label: <Labelled icon={<MoonIcon />} text="Dark" /> },
                  { value: 'system', label: <Labelled icon={<MonitorIcon />} text="System" /> },
                ]}
              />
            </div>
          </Row>
          <Row label="Interface density" description="Spacing of rows, cards and previews.">
            <SegmentedControl<Density>
              value={s.density}
              onValueChange={(density) => update({ density })}
              aria-label="Interface density"
              size="sm"
              options={[
                { value: 'compact', label: 'Compact' },
                { value: 'comfortable', label: 'Comfortable' },
                { value: 'spacious', label: 'Spacious' },
              ]}
            />
          </Row>
          <Row label="Default preview background" description="Canvas behind every demonstration. Each inspector can override it.">
            <Select
              value={s.previewBackground}
              onValueChange={(value) => update({ previewBackground: value as CanvasBackground })}
              aria-label="Default preview background"
              triggerClassName="w-[200px]"
              options={[
                { value: 'match', label: 'Match application' },
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
                { value: 'neutral', label: 'Neutral grey' },
                { value: 'dots', label: 'Dotted grid' },
                { value: 'grid', label: 'Square grid' },
                { value: 'checker', label: 'Checkerboard' },
              ]}
            />
          </Row>
          <Row label="Sidebar on launch" description={`“Remember” restores the last state. Toggle anytime with ${navigator.platform.includes('Mac') ? '⌘' : 'Ctrl'} B.`}>
            <SegmentedControl<SidebarBehavior>
              value={s.sidebarBehavior}
              onValueChange={(sidebarBehavior) => update({ sidebarBehavior })}
              aria-label="Sidebar behaviour"
              size="sm"
              options={[
                { value: 'remember', label: 'Remember' },
                { value: 'expanded', label: 'Expanded' },
                { value: 'collapsed', label: 'Collapsed' },
              ]}
            />
          </Row>
        </Group>

        <Group title="Library">
          <Row label="Default view">
            <SegmentedControl<ViewMode>
              value={s.viewMode}
              onValueChange={(viewMode) => update({ viewMode, defaultView: viewMode })}
              aria-label="Default view"
              size="sm"
              options={[
                { value: 'grid', label: 'Grid' },
                { value: 'list', label: 'List' },
              ]}
            />
          </Row>
          <Row label="Default sorting">
            <Select value={s.defaultSort} onValueChange={(value) => update({ defaultSort: value as SortKey })} options={SORT_OPTIONS} aria-label="Default sorting" triggerClassName="w-[200px]" />
          </Row>
          <Row label="Preview autoplay" description="Library previews never all animate at once. “While visible” loops previews that are on screen.">
            <SegmentedControl<PreviewAutoplay>
              value={s.previewAutoplay}
              onValueChange={(previewAutoplay) => update({ previewAutoplay })}
              aria-label="Preview autoplay"
              size="sm"
              options={[
                { value: 'hover', label: 'On hover' },
                { value: 'visible', label: 'While visible' },
                { value: 'off', label: 'Off' },
              ]}
            />
          </Row>
          <ToggleRow label="Show difficulty" checked={s.showDifficulty} onChange={(showDifficulty) => update({ showDifficulty })} />
          <ToggleRow label="Show descriptions" checked={s.showDescriptions} onChange={(showDescriptions) => update({ showDescriptions })} />
          <ToggleRow label="Remember last opened category" description="Opening the library returns to the category you used last." checked={s.rememberCategory} onChange={(rememberCategory) => update({ rememberCategory })} />
        </Group>

        <Group title="Demonstrations">
          <Row label="Default playback speed">
            <SegmentedControl
              value={String(s.defaultSpeed)}
              onValueChange={(value) => update({ defaultSpeed: Number(value) })}
              aria-label="Default playback speed"
              size="sm"
              options={SPEEDS.map((speed) => ({ value: String(speed), label: `${speed}×` }))}
            />
          </Row>
          <ToggleRow label="Loop demonstrations" checked={s.loopDemos} onChange={(loopDemos) => update({ loopDemos })} />
          <ToggleRow label="Show simulated cursor" checked={s.showCursor} onChange={(showCursor) => update({ showCursor })} />
          <ToggleRow label="Show click indicators" description="Ripples where the simulated pointer clicks, and keycaps for keyboard input." checked={s.showClickIndicators} onChange={(showClickIndicators) => update({ showClickIndicators })} />
          <ToggleRow label="Show instructional captions" checked={s.showCaptions} onChange={(showCaptions) => update({ showCaptions })} />
          <ToggleRow label="Show “What to Notice” annotations" description="Callouts that point at the important detail during a demonstration. Each pattern can override this." checked={s.showAnnotations} onChange={(showAnnotations) => update({ showAnnotations })} />
          <Row label="Reduced motion" description="Applies to the application interface. Demonstrations still play when you press Play, so you can study them.">
            <SegmentedControl<ReducedMotionPreference>
              value={s.reducedMotion}
              onValueChange={(reducedMotion) => update({ reducedMotion })}
              aria-label="Reduced motion"
              size="sm"
              options={[
                { value: 'system', label: 'System' },
                { value: 'reduce', label: 'Reduce' },
                { value: 'allow', label: 'Allow' },
              ]}
            />
          </Row>
        </Group>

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

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="mb-2 px-1 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{title}</h2>
      <div className="divide-y divide-separator overflow-hidden rounded-xl bg-card ring-card">{children}</div>
    </section>
  )
}

function Row({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
      <div className="min-w-0 flex-1 basis-[220px]">
        <div className="text-[13.5px] font-medium">{label}</div>
        {description ? <div className="mt-0.5 text-xs text-muted-foreground">{description}</div> : null}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function ToggleRow({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (value: boolean) => void }) {
  const id = `setting-${label.toLowerCase().replace(/[^a-z]+/g, '-')}`
  return (
    <div className="flex items-center justify-between gap-6 px-4 py-3">
      <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
        <div className="text-[13.5px] font-medium">{label}</div>
        {description ? <div className="mt-0.5 text-xs text-muted-foreground">{description}</div> : null}
      </label>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

/* ——— Data: JSON export / import with validation and non-destructive merge ——— */

type ExportKind = 'favorites' | 'collections' | 'notes' | 'backup'
const KIND_PREFIX = 'ui-live-dictionary/'

interface PendingImport {
  data: Partial<LibraryData>
  summary: string[]
  skipped: number
}

function knownSlug(slug: string) {
  return !!getPattern(slug)
}

function prepareImport(raw: unknown, expected: ExportKind): PendingImport {
  if (!isRecord(raw)) throw new Error('The file is not a UI Live Dictionary export.')
  const kind = typeof raw.kind === 'string' ? raw.kind.replace(KIND_PREFIX, '') : null
  if (kind !== expected && kind !== 'backup') {
    throw new Error(kind ? `This file contains “${kind}”, not “${expected}”.` : 'The file does not identify its contents (missing “kind”).')
  }
  const clean = sanitizeLibrary(raw.data ?? raw)
  let skipped = 0
  const data: Partial<LibraryData> = {}
  const summary: string[] = []
  if (expected === 'favorites' || expected === 'backup') {
    const favorites: Record<string, number> = {}
    for (const [slug, at] of Object.entries(clean.favorites)) {
      if (knownSlug(slug)) favorites[slug] = at
      else skipped++
    }
    data.favorites = favorites
    summary.push(plural(Object.keys(favorites).length, 'favorite'))
  }
  if (expected === 'collections' || expected === 'backup') {
    data.collections = clean.collections.map((c) => {
      const slugs = c.slugs.filter(knownSlug)
      skipped += c.slugs.length - slugs.length
      return { ...c, slugs }
    })
    summary.push(plural(data.collections.length, 'collection'))
  }
  if (expected === 'notes' || expected === 'backup') {
    const notes: LibraryData['notes'] = {}
    for (const [slug, note] of Object.entries(clean.notes)) (knownSlug(slug) ? (notes[slug] = note) : skipped++)
    data.notes = notes
    summary.push(plural(Object.keys(notes).length, 'note'))
  }
  if (expected === 'backup') {
    data.presets = Object.fromEntries(Object.entries(clean.presets).filter(([slug]) => knownSlug(slug)))
    data.statuses = Object.fromEntries(Object.entries(clean.statuses).filter(([slug]) => knownSlug(slug)))
    summary.push(plural(Object.values(data.presets).reduce((n, list) => n + list.length, 0), 'saved preset'))
  }
  if (summary.every((line) => line.startsWith('0 '))) throw new Error('The file is valid but contains no data to import.')
  return { data, summary, skipped }
}

function DataSection() {
  const library = useLibrary()
  const resetSettings = useSettings((s) => s.reset)
  const fileRef = useRef<HTMLInputElement>(null)
  const [importKind, setImportKind] = useState<ExportKind>('favorites')
  const [pending, setPending] = useState<PendingImport | null>(null)
  const [confirm, setConfirm] = useState<'preferences' | 'recent' | 'everything' | null>(null)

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
    toast.success('Export downloaded')
  }

  const startImport = (kind: ExportKind) => {
    setImportKind(kind)
    fileRef.current?.click()
  }

  return (
    <Group title="Data">
      <DataRow label="Favorites" count={plural(Object.keys(library.favorites).length, 'favorite')} onExport={() => exportData('favorites')} onImport={() => startImport('favorites')} />
      <DataRow label="Collections" count={plural(library.collections.length, 'collection')} onExport={() => exportData('collections')} onImport={() => startImport('collections')} />
      <DataRow label="Personal notes" count={plural(Object.values(library.notes).filter((n) => n.text.trim()).length, 'note')} onExport={() => exportData('notes')} onImport={() => startImport('notes')} />
      <DataRow label="Complete backup" count="Favorites, collections, notes, statuses, presets" onExport={() => exportData('backup')} onImport={() => startImport('backup')} />
      <Row label="Recently viewed" description={plural(library.recent.length, 'entry', 'entries')}>
        <Button variant="outline" size="sm" disabled={!library.recent.length} onClick={() => setConfirm('recent')}>
          <HistoryIcon /> Clear
        </Button>
      </Row>
      <Row label="Reset application preferences" description="Restores every setting on this page. Favorites, collections and notes are kept.">
        <Button variant="outline" size="sm" onClick={() => setConfirm('preferences')}>
          <RotateCcwIcon /> Reset
        </Button>
      </Row>
      <Row label="Delete all personal data" description="Removes favorites, collections, notes, presets and history from this device.">
        <Button variant="destructive" size="sm" onClick={() => setConfirm('everything')}>
          <Trash2Icon /> Delete…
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
            toast.error('Import failed', { description: error instanceof Error ? error.message : 'The file could not be read.' })
          }
        }}
      />

      <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Import {importKind === 'backup' ? 'backup' : importKind}?</DialogTitle>
            <DialogDescription>Imported data is merged with what you already have — nothing existing is overwritten or deleted.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ul className="space-y-1 text-[13px]">
              {pending?.summary.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
            {pending?.skipped ? <p className="mt-3 text-xs text-muted-foreground">{plural(pending.skipped, 'entry', 'entries')} for unknown patterns will be skipped.</p> : null}
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPending(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!pending) return
                library.mergeImport(pending.data)
                toast.success('Import complete', { description: pending.summary.join(', ') })
                setPending(null)
              }}
            >
              Import
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={confirm === 'preferences' ? 'Reset all preferences?' : confirm === 'recent' ? 'Clear recently viewed?' : 'Delete all personal data?'}
        description={
          confirm === 'preferences'
            ? 'Theme, density, library and demonstration settings return to their defaults.'
            : confirm === 'recent'
              ? 'The history list is cleared. Favorites, collections and notes are not affected.'
              : 'Favorites, collections, notes, presets, statuses and history are permanently removed from this device. Export a backup first if you may need them.'
        }
        confirmLabel={confirm === 'preferences' ? 'Reset' : confirm === 'recent' ? 'Clear' : 'Delete everything'}
        onConfirm={() => {
          if (confirm === 'preferences') {
            resetSettings()
            toast.success('Preferences reset')
          } else if (confirm === 'recent') {
            library.clearRecent()
            toast.success('Recently viewed cleared')
          } else {
            library.resetAll()
            toast.success('Personal data deleted')
          }
        }}
      />
    </Group>
  )
}

function DataRow({ label, count, onExport, onImport }: { label: string; count: string; onExport: () => void; onImport: () => void }) {
  return (
    <Row label={label} description={count}>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onExport} aria-label={`Export ${label.toLowerCase()}`}>
          <DownloadIcon /> Export
        </Button>
        <Button variant="outline" size="sm" onClick={onImport} aria-label={`Import ${label.toLowerCase()}`}>
          <UploadIcon /> Import
        </Button>
      </div>
    </Row>
  )
}
