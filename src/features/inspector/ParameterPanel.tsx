import { useEffect, useRef, useState } from 'react'
import {
  CopyIcon,
  CopyPlusIcon,
  DownloadIcon,
  EllipsisIcon,
  FileJsonIcon,
  PencilIcon,
  RotateCcwIcon,
  SaveIcon,
  SparklesIcon,
  Trash2Icon,
  UploadIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import type { AnyPattern, ConfigValue, ParameterDefinition, PatternConfig } from '@/registry/types'
import { formatValue, isDefaultConfig, precisionOf, sanitizeConfig, validateValue } from '@/engine/configuration/schema'
import { CSS_EASING_OPTIONS } from '@/engine/animation/easing'
import { useLibrary } from '@/stores/library'
import type { SavedPreset } from '@/stores/library'
import { Button } from '@/components/ui/button'
import { Input, Select, Slider, Switch } from '@/components/ui/controls'
import { SegmentedControl } from '@/components/ui/segmented'
import { SectionLabel } from '@/components/ui/misc'
import { Tip } from '@/components/ui/tooltip'
import { HOLD, HoldMenuItem } from '@/components/ui/hold'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/menu'
import { Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription, ConfirmDialog } from '@/components/ui/dialog'
import { copyText, downloadJson, readJsonFile } from '@/lib/clipboard'
import { isRecord } from '@/lib/storage'
import { cn } from '@/lib/utils'
import { formatNumber, useT } from '@/i18n'

/** Which preset (built-in or saved) the current configuration equals, if any. */
export function matchPreset(pattern: AnyPattern, config: PatternConfig, saved: SavedPreset[]): string {
  const equals = (values: Partial<PatternConfig>) => pattern.parameters.every((p) => (values[p.key] ?? pattern.defaults[p.key]) === config[p.key])
  for (const preset of pattern.presets) if (equals(preset.values)) return `builtin:${preset.id}`
  for (const preset of saved) if (equals(preset.values)) return `saved:${preset.id}`
  return 'custom'
}

export function ParameterPanel({
  pattern,
  config,
  onChange,
  getPrompt,
  className,
}: {
  pattern: AnyPattern
  config: PatternConfig
  onChange: (config: PatternConfig) => void
  getPrompt: () => Promise<string>
  className?: string
}) {
  const saved = useLibrary((s) => s.presets[pattern.slug]) ?? EMPTY
  const current = matchPreset(pattern, config, saved)
  const isDefault = isDefaultConfig(pattern.parameters, pattern.defaults, config)
  const groups = groupParameters(pattern.parameters)
  const t = useT()

  const applyPreset = (value: string) => {
    if (value.startsWith('builtin:')) {
      const preset = pattern.presets.find((p) => `builtin:${p.id}` === value)
      if (preset) onChange(sanitizeConfig(pattern.parameters, pattern.defaults, { ...pattern.defaults, ...preset.values }))
    } else if (value.startsWith('saved:')) {
      const preset = saved.find((p) => `saved:${p.id}` === value)
      if (preset) onChange(sanitizeConfig(pattern.parameters, pattern.defaults, { ...pattern.defaults, ...preset.values }))
    }
  }

  if (pattern.parameters.length === 0) {
    return (
      <div className={cn('text-sm text-muted-foreground', className)}>
        {t('This demonstration has no adjustable parameters.')}
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col', className)}>
      <div className="flex items-center justify-between gap-2">
        <SectionLabel>{t('Configuration')}</SectionLabel>
        <Tip label={t('Reset to defaults')}>
          <Button variant="ghost" size="icon-xs" aria-label={t('Reset to defaults')} disabled={isDefault} onClick={() => onChange({ ...pattern.defaults })}>
            <RotateCcwIcon />
          </Button>
        </Tip>
      </div>

      <div className="mt-3">
        <label className="mb-1.5 block text-[12.5px] font-medium" htmlFor={`preset-${pattern.slug}`}>
          {t('Preset')}
        </label>
        <Select
          id={`preset-${pattern.slug}`}
          value={current}
          onValueChange={applyPreset}
          options={[
            ...pattern.presets.map((p) => ({ value: `builtin:${p.id}`, label: p.name })),
            ...saved.map((p) => ({ value: `saved:${p.id}`, label: t('{name} · Saved', { name: p.name }) })),
            ...(current === 'custom' ? [{ value: 'custom', label: t('Custom') }] : []),
          ]}
        />
        {current.startsWith('builtin:') ? (
          <p className="mt-1.5 text-xs text-muted-foreground">{pattern.presets.find((p) => `builtin:${p.id}` === current)?.description}</p>
        ) : null}
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {groups.map(([group, parameters]) => (
          <div key={group || 'default'} className="flex flex-col gap-3.5">
            {group ? <div className="border-t border-separator pt-3 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{group}</div> : null}
            {parameters.map((parameter) => (
              <ParameterControl
                key={parameter.key}
                parameter={parameter}
                value={config[parameter.key]}
                defaultValue={pattern.defaults[parameter.key]}
                onChange={(value) => onChange({ ...config, [parameter.key]: value })}
              />
            ))}
          </div>
        ))}
      </div>

      <PresetActions pattern={pattern} config={config} saved={saved} current={current} onApply={onChange} getPrompt={getPrompt} />
    </div>
  )
}

const EMPTY: SavedPreset[] = []

function groupParameters(parameters: ParameterDefinition[]) {
  const map = new Map<string, ParameterDefinition[]>()
  for (const parameter of parameters) {
    const key = parameter.group ?? ''
    map.set(key, [...(map.get(key) ?? []), parameter])
  }
  return [...map.entries()]
}

function ParameterLabel({ parameter, value, isDefault, onReset, htmlFor }: { parameter: ParameterDefinition; value: React.ReactNode; isDefault: boolean; onReset: () => void; htmlFor?: string }) {
  const t = useT()
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <Tip label={parameter.description ? <span className="max-w-[240px]">{t('{description} Double-click to reset.', { description: parameter.description })}</span> : t('Double-click to reset')} side="left">
        <label htmlFor={htmlFor} className="cursor-default text-[12.5px] font-medium select-none" onDoubleClick={onReset}>
          {parameter.label}
          {!isDefault ? (
            <>
              <span className="ml-1.5 inline-block size-1.5 -translate-y-px rounded-full bg-accent-blue align-middle" aria-hidden />
              <span className="sr-only"> {t('(changed)')}</span>
            </>
          ) : null}
        </label>
      </Tip>
      {value}
    </div>
  )
}

export function ParameterControl({
  parameter,
  value,
  defaultValue,
  onChange,
}: {
  parameter: ParameterDefinition
  value: ConfigValue
  defaultValue: ConfigValue
  onChange: (value: ConfigValue) => void
}) {
  const id = `param-${parameter.key}`
  const isDefault = value === defaultValue
  const reset = () => onChange(defaultValue)
  const t = useT()

  switch (parameter.type) {
    case 'number':
      return <NumberControl parameter={parameter} value={Number(value)} isDefault={isDefault} onReset={reset} onChange={onChange} id={id} />
    case 'boolean':
      return (
        <div className="flex items-center justify-between gap-3">
          <Tip label={parameter.description ?? parameter.label} side="left">
            <label htmlFor={id} className="text-[12.5px] font-medium" onDoubleClick={reset}>
              {parameter.label}
            </label>
          </Tip>
          <Switch id={id} size="sm" checked={Boolean(value)} onCheckedChange={(checked) => onChange(checked)} />
        </div>
      )
    case 'segmented':
    case 'select': {
      const useSegmented = parameter.type === 'segmented' || (parameter.options.length <= 3 && parameter.options.every((o) => o.label.length <= 10))
      return (
        <div>
          <ParameterLabel parameter={parameter} value={null} isDefault={isDefault} onReset={reset} htmlFor={useSegmented ? undefined : id} />
          {useSegmented ? (
            <SegmentedControl
              value={String(value)}
              onValueChange={(next) => onChange(next)}
              options={parameter.options.map((o) => ({ value: o.value, label: o.label }))}
              aria-label={parameter.label}
              size="sm"
              fullWidth
            />
          ) : (
            <Select id={id} value={String(value)} onValueChange={(next) => onChange(next)} options={parameter.options} size="sm" />
          )}
        </div>
      )
    }
    case 'color':
      return (
        <div>
          <ParameterLabel parameter={parameter} value={<span className="font-mono text-xs text-muted-foreground">{String(value)}</span>} isDefault={isDefault} onReset={reset} htmlFor={id} />
          <div className="flex items-center gap-2">
            <input id={id} type="color" value={String(value)} onChange={(event) => onChange(event.target.value)} className="h-7 w-10 cursor-pointer rounded-md border bg-transparent p-0.5" />
            <ColorInput value={String(value)} onChange={onChange} parameter={parameter} />
          </div>
        </div>
      )
    case 'easing': {
      const known = CSS_EASING_OPTIONS.some((o) => o.value === value)
      return (
        <div>
          <ParameterLabel parameter={parameter} value={null} isDefault={isDefault} onReset={reset} htmlFor={id} />
          <Select
            id={id}
            value={known ? String(value) : '__custom'}
            onValueChange={(next) => next !== '__custom' && onChange(next)}
            options={[...CSS_EASING_OPTIONS.map((o) => ({ value: o.value, label: t(o.label) })), ...(known ? [] : [{ value: '__custom', label: t('Custom') }])]}
            size="sm"
          />
          <EasingInput value={String(value)} onChange={(next) => onChange(next)} parameter={parameter} />
        </div>
      )
    }
  }
}

/** The colour as text. It takes effect as soon as it is one, with or without the #; what is typed until then stays. */
function ColorInput({ value, onChange, parameter }: { value: string; onChange: (value: ConfigValue) => void; parameter: ParameterDefinition }) {
  /** What is typed, and the colour that was set before. */
  const [draft, setDraft] = useState<{ text: string; before: string } | null>(null)
  const t = useT()
  const read = (text: string) => validateValue(parameter, `#${text.trim().replace(/^#/, '')}`)
  const valid = draft === null || read(draft.text) !== undefined
  return (
    <Input
      value={draft?.text ?? value}
      onChange={(event) => {
        const text = event.target.value
        setDraft({ text, before: draft?.before ?? value })
        // Three digits can be the beginning of six: they count when the field is left.
        const next = text.trim().replace(/^#/, '').length === 6 ? read(text) : undefined
        if (next !== undefined) onChange(next)
      }}
      onBlur={() => {
        const next = draft === null ? undefined : read(draft.text)
        if (next !== undefined) onChange(next)
        setDraft(null)
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') event.currentTarget.blur()
        if (event.key === 'Escape' && draft !== null) {
          event.stopPropagation()
          // Six digits have been taken over while they were typed.
          if (draft.before !== value) onChange(draft.before)
          setDraft(null)
        }
      }}
      aria-invalid={!valid}
      className="h-7 font-mono text-xs"
      aria-label={t('{label} hex value', { label: parameter.label })}
      autoComplete="off"
      spellCheck={false}
      maxLength={9}
    />
  )
}

/** A number as it stands in its field: the decimal sign of the application language, no grouping. */
const numberText = (value: number, precision: number) => formatNumber(value === 0 ? 0 : value, { minimumFractionDigits: precision, maximumFractionDigits: precision, useGrouping: false })

/**
 * What is typed into the field of a number. A comma is a decimal sign like the point, whichever language the
 * application speaks: the keyboard decides what is typed. In front of exactly three digits either of them can group
 * thousands instead ("1,000"), and it does when the parameter takes such a number.
 */
function readNumber(parameter: Extract<ParameterDefinition, { type: 'number' }>, text: string): number | undefined {
  const grouped = /^\s*[1-9]\d{0,2}(?:[.,]\d{3})+\s*$/.test(text) ? Number(text.replace(/[.,]/g, '')) : Number.NaN
  const next = validateValue(parameter, grouped >= parameter.min && grouped <= parameter.max ? grouped : text.replace(',', '.'))
  return next === undefined ? undefined : Number(next)
}

function EasingInput({ value, onChange, parameter }: { value: string; onChange: (value: string) => void; parameter: ParameterDefinition }) {
  const [draft, setDraft] = useState(value)
  useEffect(() => setDraft(value), [value])
  const valid = validateValue(parameter, draft) !== undefined
  const t = useT()
  return (
    <Input
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => (valid ? onChange(draft) : setDraft(value))}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && valid) onChange(draft)
        if (event.key === 'Escape') setDraft(value)
      }}
      aria-invalid={!valid}
      aria-label={t('{label} (CSS easing function)', { label: parameter.label })}
      className={cn('mt-1.5 h-7 font-mono text-[11.5px]', !valid && 'border-error')}
      spellCheck={false}
    />
  )
}

function NumberControl({
  parameter,
  value,
  isDefault,
  onReset,
  onChange,
  id,
}: {
  parameter: Extract<ParameterDefinition, { type: 'number' }>
  value: number
  isDefault: boolean
  onReset: () => void
  onChange: (value: number) => void
  id: string
}) {
  const precision = precisionOf(parameter)
  const t = useT()
  const shown = numberText(value, precision)
  const [draft, setDraft] = useState(shown)
  const editing = useRef(false)
  useEffect(() => {
    if (!editing.current) setDraft(shown)
  }, [shown])
  const commit = () => {
    editing.current = false
    const next = readNumber(parameter, draft)
    if (next === undefined) setDraft(shown)
    else {
      onChange(next)
      setDraft(numberText(next, precision))
    }
  }
  const unit = parameter.unit && parameter.unit !== 'items' ? (parameter.unit === 'deg' ? '°' : parameter.unit) : ''
  return (
    <div>
      <ParameterLabel
        parameter={parameter}
        isDefault={isDefault}
        onReset={onReset}
        htmlFor={id}
        value={
          <span className="flex items-center gap-1">
            <input
              id={id}
              inputMode="decimal"
              value={draft}
              onFocus={() => (editing.current = true)}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commit}
              onKeyDown={(event) => {
                if (event.key === 'Enter') (event.target as HTMLInputElement).blur()
                if (event.key === 'Escape') {
                  editing.current = false
                  setDraft(shown)
                }
                if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
                  event.preventDefault()
                  const delta = (event.key === 'ArrowUp' ? 1 : -1) * parameter.step * (event.shiftKey ? 10 : 1)
                  // From the number in the field, which may have been typed just now; the field shows the new one.
                  const next = validateValue(parameter, (readNumber(parameter, draft) ?? value) + delta)
                  if (next === undefined) return
                  onChange(Number(next))
                  setDraft(numberText(Number(next), precision))
                }
              }}
              className="h-6 w-[58px] rounded-md border border-transparent bg-muted/60 px-1.5 text-right text-xs tabular-nums outline-none hover:border-border focus:border-focus focus:bg-background focus:shadow-[0_0_0_3px_color-mix(in_oklch,var(--focus)_22%,transparent)]"
              aria-label={t('{label} value', { label: parameter.label })}
            />
            {unit ? <span className="w-5 text-xs text-muted-foreground">{unit}</span> : null}
          </span>
        }
      />
      <Slider
        value={[value]}
        min={parameter.min}
        max={parameter.max}
        step={parameter.step}
        onValueChange={([next]) => {
          const valid = validateValue(parameter, next)
          if (valid !== undefined) onChange(Number(valid))
        }}
        onDoubleClick={onReset}
        aria-label={parameter.label}
        aria-valuetext={formatValue(parameter, value)}
      />
    </div>
  )
}

/* ——— Saved presets (spec §29G): save, rename, duplicate, delete, restore, export, import, copy JSON, copy AI prompt ——— */

function PresetActions({
  pattern,
  config,
  saved,
  current,
  onApply,
  getPrompt,
}: {
  pattern: AnyPattern
  config: PatternConfig
  saved: SavedPreset[]
  current: string
  onApply: (config: PatternConfig) => void
  getPrompt: () => Promise<string>
}) {
  const savePreset = useLibrary((s) => s.savePreset)
  const renamePreset = useLibrary((s) => s.renamePreset)
  const duplicatePreset = useLibrary((s) => s.duplicatePreset)
  const deletePreset = useLibrary((s) => s.deletePreset)
  const importPresets = useLibrary((s) => s.importPresets)
  const [dialog, setDialog] = useState<{ kind: 'save' } | { kind: 'rename'; preset: SavedPreset } | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<SavedPreset | null>(null)
  // Held on the entry of the menu, or confirmed in the dialog a click opens. It can be taken back right after.
  const removePreset = (preset: SavedPreset) => {
    deletePreset(pattern.slug, preset.id)
    toast(t('Deleted “{name}”', { name: preset.name }), { action: { label: t('Undo'), onClick: () => importPresets(pattern.slug, [preset]) } })
  }
  const [name, setName] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const active = current.startsWith('saved:') ? saved.find((p) => `saved:${p.id}` === current) : undefined
  const t = useT()

  const exportData = (presets: SavedPreset[]) => ({ kind: 'ui-live-dictionary/presets', version: 1, pattern: pattern.slug, presets: presets.map(({ name: n, values }) => ({ name: n, values })) })

  return (
    <div className="mt-5 border-t border-separator pt-4">
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => {
            setName(active ? t('{name} copy', { name: active.name }) : '')
            setDialog({ kind: 'save' })
          }}
        >
          <SaveIcon /> {t('Save Preset')}
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon-sm" aria-label={t('Preset actions')}>
              <EllipsisIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            {active ? (
              <>
                <DropdownMenuLabel>{active.name}</DropdownMenuLabel>
                <DropdownMenuItem onSelect={() => (setName(active.name), setDialog({ kind: 'rename', preset: active }))}>
                  <PencilIcon /> {t('Rename…')}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    const copy = duplicatePreset(pattern.slug, active.id)
                    if (copy) toast.success(t('Duplicated as “{name}”', { name: copy.name }))
                  }}
                >
                  <CopyPlusIcon /> {t('Duplicate')}
                </DropdownMenuItem>
                <HoldMenuItem duration={HOLD.undoable} onAsk={() => setConfirmDelete(active)} onConfirm={() => removePreset(active)}>
                  <Trash2Icon /> {t('Delete…')}
                </HoldMenuItem>
                <DropdownMenuSeparator />
              </>
            ) : null}
            <DropdownMenuItem
              onSelect={async () => {
                const json = JSON.stringify({ pattern: pattern.slug, values: config }, null, 2)
                if (await copyText(json)) toast.success(t('Configuration JSON copied'))
              }}
            >
              <FileJsonIcon /> {t('Copy Configuration JSON')}
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={async () => {
                if (await copyText(await getPrompt())) toast.success(t('AI prompt copied'), { description: t('It reflects the current configuration.') })
              }}
            >
              <SparklesIcon /> {t('Copy AI Prompt for This Configuration')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled={!saved.length} onSelect={() => downloadJson(`${pattern.slug}-presets.json`, exportData(saved))}>
              <DownloadIcon /> {t('Export Saved Presets…')}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => fileRef.current?.click()}>
              <UploadIcon /> {t('Import Presets…')}
            </DropdownMenuItem>
            {saved.length ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>{t('Saved presets')}</DropdownMenuLabel>
                {saved.map((preset) => (
                  <DropdownMenuItem key={preset.id} onSelect={() => onApply(sanitizeConfig(pattern.parameters, pattern.defaults, { ...pattern.defaults, ...preset.values }))}>
                    <CopyIcon className="opacity-0" /> {preset.name}
                  </DropdownMenuItem>
                ))}
              </>
            ) : null}
          </DropdownMenuContent>
        </DropdownMenu>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (!file) return
            try {
              const data = await readJsonFile(file)
              const list = isRecord(data) && Array.isArray(data.presets) ? data.presets : Array.isArray(data) ? data : null
              if (!list) throw new Error(t('The file does not contain a list of presets.'))
              if (isRecord(data) && typeof data.pattern === 'string' && data.pattern !== pattern.slug) {
                throw new Error(t('These presets belong to “{other}”, not “{current}”.', { other: data.pattern, current: pattern.slug }))
              }
              const presets: SavedPreset[] = list
                .filter(isRecord)
                .filter((entry) => typeof entry.name === 'string' && isRecord(entry.values))
                .map((entry) => ({
                  id: '',
                  name: String(entry.name).slice(0, 80),
                  values: sanitizeConfig(pattern.parameters, pattern.defaults, entry.values),
                  createdAt: Date.now(),
                  updatedAt: Date.now(),
                }))
              if (!presets.length) throw new Error(t('No valid presets were found in the file.'))
              const count = importPresets(pattern.slug, presets)
              toast.success(t.n(count, 'Imported {count} preset', 'Imported {count} presets'))
            } catch (error) {
              toast.error(t('Import failed'), { description: error instanceof Error ? error.message : t('The file could not be read.') })
            }
          }}
        />
      </div>

      <Dialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{dialog?.kind === 'rename' ? t('Rename preset') : t('Save preset')}</DialogTitle>
            {dialog?.kind === 'save' ? <DialogDescription>{t('Saves the current configuration of {name} on this device.', { name: pattern.name })}</DialogDescription> : null}
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault()
              const trimmed = name.trim()
              if (!trimmed || !dialog) return
              if (dialog.kind === 'save') {
                savePreset(pattern.slug, trimmed, config)
                toast.success(t('Saved preset “{name}”', { name: trimmed }))
              } else {
                renamePreset(pattern.slug, dialog.preset.id, trimmed)
              }
              setDialog(null)
            }}
          >
            <DialogBody>
              <Input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder={t('e.g. MyUsage — Usage Counter')} aria-label={t('Preset name')} maxLength={80} />
            </DialogBody>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setDialog(null)}>
                {t('Cancel')}
              </Button>
              <Button type="submit" disabled={!name.trim()}>
                {dialog?.kind === 'rename' ? t('Rename') : t('Save')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={confirmDelete !== null}
        onOpenChange={(open) => !open && setConfirmDelete(null)}
        title={t('Delete “{name}”?', { name: confirmDelete?.name ?? '' })}
        description={t('The saved preset is removed from this device. You can undo this right after.')}
        confirmLabel={t('Delete preset')}
        onConfirm={() => confirmDelete && removePreset(confirmDelete)}
      />
    </div>
  )
}
