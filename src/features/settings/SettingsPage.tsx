import { useRef, useState } from 'react'
import { DownloadIcon, HistoryIcon, MonitorIcon, MoonIcon, RotateCcwIcon, SettingsIcon, SunIcon, Trash2Icon, UploadIcon } from 'lucide-react'
import { toast } from 'sonner'
import { useSettings, SORT_OPTIONS, SPEEDS } from '@/stores/settings'
import type { CanvasBackground, Density, PreviewAutoplay, ReducedMotionPreference, SidebarBehavior, SortKey, ThemePreference, ViewMode } from '@/stores/settings'
import { removeCorruptCopies } from '@/lib/storage'
import { useLibrary } from '@/stores/library'
import { Page, PageHeader } from '@/app/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { ConfirmDialog, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { HoldButton } from '@/components/ui/hold'
import { downloadJson } from '@/lib/clipboard'
import { desktopApp } from '@/lib/desktop-app'
import { changeTheme } from '@/lib/theme-transition'
import { LANGUAGES, changeLanguage, formatNumber, msg, translate, useT, type Language, type Translator } from '@/i18n'
import { AiSettings } from '@/features/assistant/AiSettings'
import { Group, Row, ToggleRow } from './rows'
import { KIND_PREFIX, applyImport, collectBackup, importRefusal, prepareImport, readBackupFile, type ExportKind, type PendingImport, type SummaryItem } from './backup'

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
          <ToggleRow
            label={t('Loop demonstrations')}
            description={t('A finished demonstration starts again by itself, in the inspector and in Quick Look. Comparisons play once.')}
            checked={s.loopDemos}
            onChange={(loopDemos) => update({ loopDemos })}
          />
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

const IMPORT_TITLES: Record<ExportKind, string> = {
  favorites: msg('Import favorites?'),
  collections: msg('Import collections?'),
  notes: msg('Import notes?'),
  backup: msg('Import backup?'),
}

function summaryLine(t: Translator, { what, count }: SummaryItem) {
  if (what === 'favorite') return t.n(count, '{count} favorite', '{count} favorites')
  if (what === 'collection') return t.n(count, '{count} collection', '{count} collections')
  if (what === 'note') return t.n(count, '{count} note', '{count} notes')
  if (what === 'settings') return t('Application settings')
  if (what === 'preferences') return t('Assistant preferences')
  if (what === 'conversation') return t.n(count, '{count} assistant conversation', '{count} assistant conversations')
  if (what === 'image') return t.n(count, '{count} image in the conversations', '{count} images in the conversations')
  return t.n(count, '{count} saved preset', '{count} saved presets')
}

/** What the confirmation says will happen: only what the file contains. */
function importDescription(t: Translator, pending: PendingImport | null) {
  if (!pending?.settings && !pending?.preferences && !pending?.conversations.length) {
    return t('Imported data is merged with what you already have — nothing existing is overwritten or deleted.')
  }
  return [
    t('Library data is merged with what you already have — nothing there is overwritten or deleted.'),
    pending.settings || pending.preferences ? t('Settings and assistant preferences in the file replace those on this device.') : '',
    pending.conversations.length ? t('Conversations are added; when a conversation exists on both sides, the newer one is kept.') : '',
  ]
    .filter(Boolean)
    .join(' ')
}

/**
 * A conversation of a file is shown as the file has it, and the assistant continues it with the instructions the
 * file holds for it: the application cannot tell them from its own (an older conversation rightly has older
 * ones). So a file with conversations is one to import only from oneself.
 */
function importCaution(t: Translator, pending: PendingImport | null) {
  return pending?.conversations.length ? t('The assistant continues a conversation with the instructions the file holds for it. Import only a backup you exported yourself.') : null
}

/**
 * A notice about the person's own data stays until they close it. It can appear while they are busy elsewhere (the
 * desktop application asks where a file goes at that very moment), and it says something they must not miss.
 */
const lasting = (t: Translator) => ({ duration: Infinity, action: { label: t('Close'), onClick: () => undefined } })

function DataSection() {
  const library = useLibrary()
  const resetSettings = useSettings((s) => s.reset)
  const fileRef = useRef<HTMLInputElement>(null)
  const [importKind, setImportKind] = useState<ExportKind>('favorites')
  const [pending, setPending] = useState<PendingImport | null>(null)
  const [confirm, setConfirm] = useState<'preferences' | 'recent' | 'everything' | null>(null)
  const t = useT()
  // Both deletes run from two places: held on their button, or confirmed in the dialog a click opens.
  const clearRecent = () => {
    library.clearRecent()
    toast.success(t('Recently viewed cleared'))
  }
  const deleteEverything = () => {
    library.resetAll()
    removeCorruptCopies()
    toast.success(t('Personal data deleted'))
  }

  const exportData = async (kind: ExportKind) => {
    const base = { kind: `${KIND_PREFIX}${kind}`, version: 1, exportedAt: new Date().toISOString() }
    const date = new Date().toISOString().slice(0, 10)
    if (kind === 'favorites') downloadJson(`ui-live-dictionary-favorites-${date}.json`, { ...base, favorites: library.favorites })
    if (kind === 'collections') downloadJson(`ui-live-dictionary-collections-${date}.json`, { ...base, collections: library.collections })
    if (kind === 'notes') downloadJson(`ui-live-dictionary-notes-${date}.json`, { ...base, notes: library.notes })
    if (kind === 'backup') {
      try {
        const { backup, incomplete } = await collectBackup()
        const bytes = downloadJson(`ui-live-dictionary-backup-${date}.json`, backup)
        // A backup that is short says so: nobody should rely on it for what it does not hold.
        if (incomplete) toast.warning(t('The backup is incomplete'), { description: t('The conversations stored on this device could not be read: the backup holds only those of this session.'), ...lasting(t) })
        // And so does one this application would not read again: the export asks the import while the data is still here.
        const refusal = importRefusal(backup, bytes)
        if (refusal) {
          const description = refusal.tooLarge ? `${refusal.message} ${t('Delete conversations you no longer need and export again.')}` : refusal.message
          toast.warning(t('This backup cannot be imported as it is'), { description, ...lasting(t) })
        }
      } catch (error) {
        console.warn('[backup] The backup could not be created.', error)
        toast.error(t('Export failed'), { description: t('The backup could not be created.') })
        return
      }
    }
    // The desktop application asks where the file goes; whether it was saved is the person's decision there.
    if (!desktopApp) toast.success(t('Export downloaded'))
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
        onExport={() => void exportData('favorites')}
        onImport={() => startImport('favorites')}
      />
      <DataRow
        label={t('Collections')}
        count={summaryLine(t, { what: 'collection', count: library.collections.length })}
        exportLabel={t('Export collections')}
        importLabel={t('Import collections')}
        onExport={() => void exportData('collections')}
        onImport={() => startImport('collections')}
      />
      <DataRow
        label={t('Personal notes')}
        count={summaryLine(t, { what: 'note', count: Object.values(library.notes).filter((n) => n.text.trim()).length })}
        exportLabel={t('Export personal notes')}
        importLabel={t('Import personal notes')}
        onExport={() => void exportData('notes')}
        onImport={() => startImport('notes')}
      />
      <DataRow
        label={t('Complete backup')}
        count={t('Library (favorites, collections, notes, statuses, presets, filters), settings, assistant preferences and conversations')}
        exportLabel={t('Export complete backup')}
        importLabel={t('Import complete backup')}
        onExport={() => void exportData('backup')}
        onImport={() => startImport('backup')}
      />
      <Row label={t('Recently viewed')} description={t.n(library.recent.length, '{count} entry', '{count} entries')}>
        <HoldButton variant="outline" size="sm" disabled={!library.recent.length} hint={t('Hold to clear at once. A click asks first.')} onAsk={() => setConfirm('recent')} onConfirm={clearRecent}>
          <HistoryIcon /> {t('Clear')}
        </HoldButton>
      </Row>
      <Row label={t('Reset application preferences')} description={t('Restores every setting on this page except those of the AI assistant. Favorites, collections and notes are kept.')}>
        <Button variant="outline" size="sm" onClick={() => setConfirm('preferences')}>
          <RotateCcwIcon /> {t('Reset')}
        </Button>
      </Row>
      <Row label={t('Delete all personal data')} description={t('Removes favorites, collections, notes, presets and history from this device. Conversations with the assistant have their own button under AI assistant.')}>
        <HoldButton variant="destructive" size="sm" onAsk={() => setConfirm('everything')} onConfirm={deleteEverything}>
          <Trash2Icon /> {t('Delete…')}
        </HoldButton>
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
            setPending(prepareImport(await readBackupFile(file), importKind))
          } catch (error) {
            toast.error(t('Import failed'), { description: error instanceof Error ? error.message : t('The file could not be read.') })
          }
        }}
      />

      <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t(IMPORT_TITLES[importKind])}</DialogTitle>
            <DialogDescription>{importDescription(t, pending)}</DialogDescription>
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
            {importCaution(t, pending) ? (
              <p className="mt-3 text-xs text-muted-foreground" data-import-caution>
                {importCaution(t, pending)}
              </p>
            ) : null}
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setPending(null)}>
              {t('Cancel')}
            </Button>
            <Button
              onClick={async () => {
                if (!pending) return
                setPending(null)
                try {
                  const result = await applyImport(pending)
                  // In the language that is active after the import: the settings may have changed it.
                  const lines = pending.summary.filter((item) => item.what !== 'image').map((item) => summaryLine(translate, item))
                  if (pending.conversations.length) {
                    lines.push(
                      translate.n(result.added, '{count} conversation added', '{count} conversations added'),
                      translate.n(result.kept, '{count} conversation kept (the one on this device is newer or as new)', '{count} conversations kept (the ones on this device are newer or as new)'),
                    )
                  }
                  toast.success(translate('Import complete'), { description: lines.join(', ') })
                  if (result.notesTooLong) {
                    toast.warning(translate.n(result.notesTooLong, '{count} note was not added', '{count} notes were not added'), {
                      description: translate('With the note that is there already the text would be too long. The one that is there was kept.'),
                      ...lasting(translate),
                    })
                  }
                  if (!result.stored) toast.warning(translate('The conversations are not stored'), { description: translate('This device could not store them: they are available until this window is closed.'), ...lasting(translate) })
                } catch (error) {
                  console.warn('[backup] The import failed.', error)
                  toast.error(translate('Import failed'), { description: translate('Some of the data could not be saved.') })
                }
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
              : t('Favorites, collections, notes, presets, statuses and history are permanently removed from this device. Conversations with the assistant stay. Export a backup first if you may need the data.')
        }
        confirmLabel={confirm === 'preferences' ? t('Reset') : confirm === 'recent' ? t('Clear') : t('Delete everything')}
        onConfirm={() => {
          if (confirm === 'preferences') {
            resetSettings()
            // In the language that is active after the reset.
            toast.success(translate('Preferences reset'))
          } else if (confirm === 'recent') clearRecent()
          else deleteEverything()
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
