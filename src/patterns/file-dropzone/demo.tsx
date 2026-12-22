import { useId, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, PointerEvent as ReactPointerEvent } from 'react'
import { CheckCircle2Icon, FileIcon, FileTextIcon, ImageIcon, RotateCcwIcon, UploadCloudIcon, XCircleIcon, XIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { capturePointer, releasePointer, screenScale, useDemoFrame, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import { formatNumber, formatPercent } from '@/i18n'
import type { FileDropzoneConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

/** Only these three values of a File are ever read: name, type and size. */
export type FileSpec = { name: string; type: string; size: number }

const ACCEPT_EXTENSIONS = ['.pdf', '.png', '.jpg', '.jpeg']
const ACCEPT_TYPES = ['application/pdf', 'image/png', 'image/jpeg']
const MB = 1024 * 1024

export function formatSize(bytes: number): string {
  const digits = bytes >= 10 * MB ? 0 : 1
  if (bytes >= MB) return `${formatNumber(bytes / MB, { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false })} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

export function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.')
  return dot > 0 ? name.slice(dot).toLowerCase() : ''
}

/** Returns a human-readable rejection reason, or null when the file is acceptable. */
export function validateFile(file: FileSpec, maxSizeMb: number): string | null {
  const extension = extensionOf(file.name)
  const typeOk = file.type ? ACCEPT_TYPES.includes(file.type) : ACCEPT_EXTENSIONS.includes(extension)
  if (!typeOk) return extension ? t('{type} files aren’t supported', { type: extension.slice(1).toUpperCase() }) : t('This file type isn’t supported')
  if (file.size > maxSizeMb * MB) return t('{size} is over the {limit} MB limit', { size: formatSize(file.size), limit: maxSizeMb })
  return null
}

type Status = 'uploading' | 'done' | 'error' | 'canceled' | 'rejected'
type Item = { id: number; spec: FileSpec; status: Status; progress: number; attempt: number; reason?: string; failAt?: number }

const TRAY: Array<FileSpec & { id: string; failFirst?: boolean }> = [
  { id: 'q4', name: 'Q4 Report.pdf', type: 'application/pdf', size: 2.4 * MB },
  { id: 'brand', name: 'Brand Guidelines.pdf', type: 'application/pdf', size: 8.2 * MB, failFirst: true },
  { id: 'setup', name: 'setup-helper.exe', type: 'application/x-msdownload', size: 48.1 * MB },
  { id: 'demo', name: 'Product Demo.pdf', type: 'application/pdf', size: 61 * MB },
]

const FAIL_AT = 62

function iconFor(spec: FileSpec): LucideIcon {
  if (spec.type.startsWith('image/')) return ImageIcon
  if (spec.type === 'application/pdf') return FileTextIcon
  return FileIcon
}

type Drag = { id: string; originX: number; originY: number; dx: number; dy: number; scale: number; rejectReason: string | null }

export default function FileDropzoneDemo({ config, variant, size }: DemoProps<FileDropzoneConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const zoneRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)
  const [items, setItems] = useState<Item[]>([])
  const [over, setOver] = useState<'accept' | 'reject' | null>(null)
  const [overHint, setOverHint] = useState('')
  const [drag, setDrag] = useState<Drag | null>(null)
  const [returning, setReturning] = useState<string | null>(null)
  const [announce, setAnnounce] = useState('')
  const dragRef = useRef<Drag | null>(null)
  const dragCounter = useRef(0)
  const itemsRef = useRef<Item[]>([])

  const active = items.some((item) => item.status === 'uploading')
  const tray = compact ? TRAY.slice(0, 3) : TRAY
  const visibleItems = compact ? items.slice(-2) : items.slice(-5)

  const update = (fn: (current: Item[]) => Item[]) => {
    const next = fn(itemsRef.current)
    itemsRef.current = next
    setItems(next)
  }

  // Simulated upload: progress advances with the demo clock; nothing leaves the browser.
  useDemoFrame((dt) => {
    const events: string[] = []
    update((current) =>
      current.map((item) => {
        if (item.status !== 'uploading') return item
        const duration = Math.max(1100, (item.spec.size / MB / config.speed) * 1000)
        const progress = Math.min(100, item.progress + (dt / duration) * 100)
        if (item.failAt !== undefined && progress >= item.failAt) {
          events.push(t('{name} failed at {percent} percent', { name: item.spec.name, percent: item.failAt }))
          return { ...item, progress: item.failAt, status: 'error' as const }
        }
        if (progress >= 100) {
          events.push(t('{name} uploaded', { name: item.spec.name }))
          return { ...item, progress: 100, status: 'done' as const }
        }
        return { ...item, progress }
      }),
    )
    if (events.length) setAnnounce(events.join('. '))
  }, active)

  const addFiles = (specs: Array<FileSpec & { failFirst?: boolean }>) => {
    const added: Item[] = specs.map((spec) => {
      const reason = validateFile(spec, config.maxSizeMb)
      const id = nextId.current++
      if (reason) return { id, spec, status: 'rejected', progress: 0, attempt: 1, reason }
      return { id, spec, status: 'uploading', progress: 0, attempt: 1, failAt: config.simulateError && spec.failFirst ? FAIL_AT : undefined }
    })
    update((current) => [...current, ...added])
    const rejected = added.filter((item) => item.status === 'rejected')
    const accepted = added.length - rejected.length
    setAnnounce(
      [accepted ? t.n(accepted, '{count} file uploading', '{count} files uploading') : '', ...rejected.map((item) => t('{name} rejected: {reason}', { name: item.spec.name, reason: item.reason ?? '' }))].filter(Boolean).join('. '),
    )
  }

  const retry = (id: number) => {
    update((current) => current.map((item) => (item.id === id ? { ...item, status: 'uploading', progress: 0, attempt: item.attempt + 1, failAt: undefined } : item)))
    setAnnounce(t('Retrying upload'))
  }
  const cancel = (id: number) => {
    update((current) => current.map((item) => (item.id === id ? { ...item, status: 'canceled' } : item)))
    setAnnounce(t('Upload canceled'))
  }
  const remove = (id: number) => update((current) => current.filter((item) => item.id !== id))

  /* ——— Pointer drag of the tray cards (automatic demo and manual mode) ——— */
  const insideZone = (x: number, y: number) => {
    const rect = zoneRef.current?.getBoundingClientRect()
    return !!rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom
  }

  const onCardDown = (event: ReactPointerEvent<HTMLElement>, id: string) => {
    if (event.button !== 0 || dragRef.current) return
    capturePointer(event)
    const spec = TRAY.find((file) => file.id === id)!
    // The tray is never transformed itself, so it gives the stage's scale (screen pixels per layout pixel).
    const scale = screenScale(event.currentTarget.parentElement)
    const next: Drag = { id, originX: event.clientX, originY: event.clientY, dx: 0, dy: 0, scale, rejectReason: validateFile(spec, config.maxSizeMb) }
    dragRef.current = next
    setReturning(null)
    setDrag(next)
  }

  const onCardMove = (event: ReactPointerEvent<HTMLElement>) => {
    const current = dragRef.current
    if (!current) return
    // The card follows the pointer: the screen distance becomes a translate in layout pixels.
    const next = { ...current, dx: (event.clientX - current.originX) / current.scale, dy: (event.clientY - current.originY) / current.scale }
    dragRef.current = next
    setDrag(next)
    if (enhanced) {
      const inside = insideZone(event.clientX, event.clientY)
      setOver(inside ? (next.rejectReason ? 'reject' : 'accept') : null)
      setOverHint(next.rejectReason ?? '')
    }
  }

  const onCardUp = (event: ReactPointerEvent<HTMLElement>, cancelled: boolean) => {
    const current = dragRef.current
    if (!current) return
    releasePointer(event)
    dragRef.current = null
    setDrag(null)
    setOver(null)
    setReturning(current.id)
    if (!cancelled && enhanced && insideZone(event.clientX, event.clientY)) addFiles([TRAY.find((file) => file.id === current.id)!])
  }

  /* ——— Real file drops (manual mode): HTML Drag and Drop events on the zone ——— */
  const onDragEnter = (event: DragEvent<HTMLDivElement>) => {
    if (!event.dataTransfer?.types.includes('Files')) return
    event.preventDefault()
    dragCounter.current += 1
    const items = Array.from(event.dataTransfer.items ?? []).filter((item) => item.kind === 'file')
    // Types are readable during the drag; names and sizes only after the drop.
    const allWrong = items.length > 0 && items.every((item) => item.type !== '' && !ACCEPT_TYPES.includes(item.type))
    setOver(allWrong ? 'reject' : 'accept')
    setOverHint(allWrong ? t('Only PDF, PNG and JPG files are accepted') : '')
  }
  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (!event.dataTransfer?.types.includes('Files')) return
    event.preventDefault() // required, otherwise the drop event never fires
    event.dataTransfer.dropEffect = over === 'reject' ? 'none' : 'copy'
  }
  const onDragLeave = () => {
    dragCounter.current = Math.max(0, dragCounter.current - 1)
    if (dragCounter.current === 0) setOver(null)
  }
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragCounter.current = 0
    setOver(null)
    const files = Array.from(event.dataTransfer?.files ?? [])
    if (files.length) addFiles(files.map((file) => ({ name: file.name, type: file.type, size: file.size })))
  }
  const onBrowse = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    if (files.length) addFiles(files.map((file) => ({ name: file.name, type: file.type, size: file.size })))
    event.target.value = ''
  }

  const zoneTone =
    over === 'accept' ? 'border-accent-blue bg-accent-blue/10' : over === 'reject' ? 'border-error bg-error/10' : 'border-border bg-muted/50'

  const trayPanel = (
    <div data-demo="tray" className={cn('shrink-0', compact ? 'flex w-[118px] flex-col gap-1.5' : 'grid grid-cols-2 gap-2 @max-[519px]/demo:[@container_demo_(max-height:440px)]:grid-cols-4 @min-[520px]/demo:flex @min-[520px]/demo:w-[210px] @min-[520px]/demo:flex-col')}>
      <div className={cn('px-0.5 text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase', !compact && 'col-span-2 @max-[519px]/demo:[@container_demo_(max-height:440px)]:col-span-4')}>{t('Downloads')}</div>
      {tray.map((spec) => {
        const Icon = iconFor(spec)
        const dragging = drag?.id === spec.id
        const homing = returning === spec.id
        return (
          <div
            key={spec.id}
            data-demo={`file-${spec.id}`}
            data-dragging={dragging}
            onPointerDown={(event) => onCardDown(event, spec.id)}
            onPointerMove={onCardMove}
            onPointerUp={(event) => onCardUp(event, false)}
            onPointerCancel={(event) => onCardUp(event, true)}
            className={cn(
              'relative flex touch-none items-center gap-2 rounded-lg border bg-card select-none',
              compact ? 'h-9 px-2' : 'h-[46px] px-2.5 [@container_demo_(max-height:440px)]:h-9 @max-[519px]/demo:[@container_demo_(max-height:440px)]:px-2 @min-[520px]/demo:h-[52px] @min-[520px]/demo:px-3 @min-[520px]/demo:[@container_demo_(max-height:440px)]:h-10',
              dragging ? 'z-30 cursor-grabbing border-accent-blue/60 shadow-md' : 'cursor-grab border-border shadow-xs',
            )}
            style={{
              transform: dragging ? `translate3d(${drag.dx}px, ${drag.dy}px, 0) scale(1.03) rotate(${reduced ? 0 : 1.5}deg)` : undefined,
              transition: homing && !reduced ? 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)' : undefined,
            }}
          >
            <span className={cn('flex shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground', compact ? 'size-5' : 'size-8 @max-[519px]/demo:[@container_demo_(max-height:440px)]:hidden [@container_demo_(max-height:440px)]:size-6')}>
              <Icon className={compact ? 'size-3' : 'size-4'} aria-hidden />
            </span>
            <span className="min-w-0">
              <span className={cn('block truncate font-medium text-foreground', compact ? 'text-[11px]' : 'text-[12.5px]')}>{spec.name}</span>
              {!compact ? <span className="block text-[11.5px] text-muted-foreground [@container_demo_(max-height:440px)]:hidden">{formatSize(spec.size)}</span> : null}
            </span>
          </div>
        )
      })}
    </div>
  )

  const list = visibleItems.length > 0 ? (
    <ul data-demo="list" aria-label={t('Uploads')} className={cn('flex flex-col', compact ? 'gap-1' : 'gap-1.5 @max-[519px]/demo:[&>li:nth-last-child(n+4)]:hidden [@container_demo_(max-height:440px)]:[&>li:nth-last-child(n+4)]:hidden')}>
      {visibleItems.map((item) => {
        const Icon = iconFor(item.spec)
        const bad = item.status === 'error' || item.status === 'rejected'
        return (
          <li
            key={item.id}
            data-demo={`row-${item.spec.name.split('.')[0].toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
            data-status={item.status}
            className={cn('flex items-center gap-2 rounded-lg border bg-card', compact ? 'min-h-7 px-2 py-1' : 'min-h-11 px-3 py-1.5 [@container_demo_(max-height:440px)]:min-h-9 [@container_demo_(max-height:440px)]:py-1', bad ? 'border-error/40' : 'border-border')}
          >
            {item.status === 'done' ? (
              <CheckCircle2Icon className={cn('shrink-0 text-success', compact ? 'size-3.5' : 'size-4')} aria-hidden />
            ) : bad ? (
              <XCircleIcon className={cn('shrink-0 text-error', compact ? 'size-3.5' : 'size-4')} aria-hidden />
            ) : (
              <Icon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4')} aria-hidden />
            )}
            <div className="min-w-0 flex-1">
              <div className={cn('truncate font-medium text-foreground', compact ? 'text-[11px] leading-tight' : 'text-[12.5px]')}>{item.spec.name}</div>
              {item.status === 'uploading' ? (
                <div className="mt-1 flex items-center gap-2">
                  <div
                    role="progressbar"
                    aria-label={t('Uploading {name}', { name: item.spec.name })}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(item.progress)}
                    className="h-1 flex-1 overflow-hidden rounded-full bg-muted"
                  >
                    <div className="h-full rounded-full bg-accent-blue" style={{ width: `${item.progress}%` }} />
                  </div>
                  <span className="w-8 text-right text-[11px] text-muted-foreground tabular-nums">{formatPercent(Math.round(item.progress) / 100)}</span>
                </div>
              ) : (
                <div className={cn('truncate', compact ? 'text-[10.5px] leading-tight' : 'text-[11.5px]', bad ? 'font-medium text-error-text' : 'text-muted-foreground')}>
                  {item.status === 'done' && t('Uploaded · {size}', { size: formatSize(item.spec.size) })}
                  {item.status === 'rejected' && item.reason}
                  {item.status === 'error' && t('Upload interrupted at {percent}', { percent: formatPercent(Math.round(item.progress) / 100) })}
                  {item.status === 'canceled' && t('Canceled')}
                </div>
              )}
            </div>
            {item.status === 'uploading' ? (
              <RowButton onClick={() => cancel(item.id)} data-demo="cancel" compact={compact}>
                {t('Cancel')}
              </RowButton>
            ) : null}
            {item.status === 'error' || item.status === 'canceled' ? (
              <RowButton onClick={() => retry(item.id)} data-demo="retry" compact={compact} icon={<RotateCcwIcon className="size-3" aria-hidden />}>
                {t('Retry')}
              </RowButton>
            ) : null}
            {item.status === 'rejected' ? (
              <button
                type="button"
                aria-label={t('Remove {name}', { name: item.spec.name })}
                onClick={() => remove(item.id)}
                className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus"
              >
                <XIcon className="size-3.5" aria-hidden />
              </button>
            ) : null}
          </li>
        )
      })}
    </ul>
  ) : null

  const enhancedZone = (
    <div
      ref={zoneRef}
      data-demo="zone"
      data-state={over ?? 'idle'}
      role="group"
      aria-labelledby={`${uid}-title`}
      aria-describedby={`${uid}-hint`}
      onDragEnter={onDragEnter}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        'flex flex-col items-center justify-center rounded-xl border-2 border-dashed text-center transition-colors duration-150',
        zoneTone,
        compact ? 'h-[92px] gap-0.5 px-2' : 'h-[132px] gap-1 px-4 [@container_demo_(max-height:440px)]:h-[92px] @min-[520px]/demo:h-[150px] @min-[520px]/demo:gap-1.5 @min-[520px]/demo:[@container_demo_(max-height:440px)]:h-[96px]',
      )}
    >
      <span
        className={cn(
          'flex items-center justify-center rounded-full transition-colors duration-150',
          compact ? 'size-5' : 'size-10 [@container_demo_(max-height:440px)]:hidden',
          over === 'accept' ? 'bg-accent-blue/20 text-accent-blue-text' : over === 'reject' ? 'bg-error/15 text-error' : 'bg-card text-muted-foreground shadow-xs',
        )}
      >
        {over === 'reject' ? <XCircleIcon className={compact ? 'size-3.5' : 'size-5'} aria-hidden /> : <UploadCloudIcon className={compact ? 'size-3' : 'size-5'} aria-hidden />}
      </span>
      <div id={`${uid}-title`} className={cn('font-semibold text-foreground', compact ? 'text-[11.5px]' : 'text-[13.5px]')}>
        {over === 'accept' ? t('Release to upload') : over === 'reject' ? t('Can’t upload this file') : t('Drop files to upload')}
      </div>
      <div
        id={`${uid}-hint`}
        data-demo="hint"
        className={cn(compact ? 'text-[10.5px] leading-tight' : 'text-[12px]', over === 'reject' ? 'font-medium text-error-text' : 'text-muted-foreground')}
      >
        {over === 'reject' && overHint ? overHint : compact ? t('PDF, PNG, JPG · {max} MB max', { max: config.maxSizeMb }) : t('PDF, PNG or JPG · up to {max} MB', { max: config.maxSizeMb })}
      </div>
      <div className="relative mt-0.5">
        <input id={`${uid}-file`} type="file" multiple accept={ACCEPT_EXTENSIONS.join(',')} onChange={onBrowse} className="peer sr-only" />
        <label
          htmlFor={`${uid}-file`}
          data-demo="browse"
          className={cn(
            'inline-flex cursor-pointer items-center rounded-lg border border-border bg-card font-medium text-foreground shadow-xs peer-focus-visible:ring-2 peer-focus-visible:ring-focus',
            compact ? 'h-6 px-2 text-[11px]' : 'h-8 px-3 text-[12.5px]',
          )}
        >
          {t('Browse files')}
        </label>
      </div>
    </div>
  )

  const baselineZone = (
    <div data-demo="zone" className={cn('rounded-lg border border-border bg-card', compact ? 'p-2' : 'p-4')}>
      <label htmlFor={`${uid}-plain`} className={cn('mb-1.5 block font-medium text-foreground', compact ? 'text-[11px]' : 'text-[12.5px]')}>
        {t('Attachment')}
      </label>
      <input id={`${uid}-plain`} data-demo="browse" type="file" className={cn('w-full text-foreground', compact ? 'text-[10.5px]' : 'text-[12.5px]')} />
      {!compact ? <p className="mt-2 text-[11.5px] text-muted-foreground">{t('Dropping a file here gives no feedback: no preview of what will happen, no validation, no progress.')}</p> : null}
    </div>
  )

  return (
    <div data-demo="window" className="relative size-full overflow-hidden bg-card">
      <div className={cn('flex size-full', compact ? 'gap-3 p-3' : 'flex-col gap-4 p-4 pt-10 [@container_demo_(max-height:440px)]:gap-3 [@container_demo_(max-height:440px)]:pt-8 @min-[520px]/demo:flex-row @min-[520px]/demo:gap-6 @min-[520px]/demo:p-6')}>
        {trayPanel}
        <div className={cn('flex min-w-0 flex-1 flex-col', compact ? 'gap-1.5' : 'gap-3')}>
          {!compact ? <div className="px-0.5 text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase [@container_demo_(max-height:440px)]:hidden">{t('Upload to Project Assets')}</div> : <div className="h-[14px] px-0.5 text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">{t('Upload')}</div>}
          {enhanced ? enhancedZone : baselineZone}
          {enhanced ? list : null}
          {!compact && enhanced ? (
            <p className="mt-auto hidden px-0.5 text-[11px] text-tertiary @min-[520px]/demo:block">{t('Simulated upload: only file names, types and sizes are read. Nothing leaves your browser.')}</p>
          ) : null}
        </div>
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {announce}
      </div>
    </div>
  )
}

function RowButton({ children, icon, compact, ...rest }: React.ComponentProps<'button'> & { icon?: React.ReactNode; compact: boolean }) {
  return (
    <button
      type="button"
      {...rest}
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-card font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus',
        compact ? 'h-6 px-1.5 text-[10.5px]' : 'h-6 px-2 text-[11.5px]',
      )}
    >
      {icon}
      {children}
    </button>
  )
}

const ZONE = '[data-demo="zone"]'
const file = (id: string) => `[data-demo="file-${id}"]`
const zoneTarget = { selector: ZONE, anchor: [0.5, 0.5] as [number, number] }

export const script: ScriptFactory<FileDropzoneConfig> = (b, { size, variant, config }) => {
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.5, 0.9] }),
      ...b.dragFromTo(file('q4'), zoneTarget, { duration: 750, holdAfter: 300 }),
      b.wait(900),
      ...b.dragFromTo(file('setup'), zoneTarget, { duration: 750, holdAfter: 400 }),
      b.wait(900),
      b.hidePointer(),
    ]
  }
  if (variant === 'baseline') {
    // The same drags as the enhanced side: here they show what is missing.
    return [
      b.mark('No feedback'),
      b.caption('Dragging a file over a bare file input shows nothing'),
      b.pointer('mouse', { at: [0.5, 0.9] }),
      b.moveTo(file('q4'), { duration: 750 }),
      ...b.press(),
      b.wait(200),
      b.drag(zoneTarget, { duration: 850 }),
      b.notice('No tint, no preview and no validation while the file is over it', { target: ZONE, placement: 'top', hold: 1500 }),
      b.wait(900),
      b.release({ click: false }),
      b.wait(700),
      b.mark('No warning'),
      b.caption('An unsupported file gets no warning before it is dropped'),
      ...b.dragFromTo(file('setup'), zoneTarget, { duration: 800, holdAfter: 1000 }),
      b.wait(800),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  const canFail = config.simulateError && 8.2 <= config.maxSizeMb
  return [
    b.mark('Accept'),
    b.caption('Drag a file from the tray over the drop zone'),
    b.pointer('mouse', { at: [0.5, 0.9] }),
    b.moveTo(file('q4'), { duration: 750 }),
    ...b.press(),
    b.wait(200),
    b.drag(zoneTarget, { duration: 850 }),
    b.notice('The zone tints blue while a valid file is over it', { target: ZONE, placement: 'top', hold: 1500 }),
    b.wait(1300),
    b.release({ click: false }),
    b.notice('Each upload gets its own progress and a Cancel button', { target: '[data-demo="list"]', placement: 'left', hold: 1700 }),
    b.wait(700),
    b.mark('Reject'),
    b.caption('An unsupported file is rejected while still dragging'),
    ...b.dragFromTo(file('setup'), zoneTarget, { duration: 800, holdAfter: 1000 }),
    b.notice('The zone turns red and explains why — before the drop', { target: ZONE, placement: 'top', hold: 1600 }),
    b.wait(300),
    ...(canFail
      ? [
          b.mark('Retry'),
          b.caption('A failed upload offers Retry'),
          ...b.dragFromTo(file('brand'), zoneTarget, { duration: 800, holdAfter: 200 }),
          b.waitFor((root) => !!root.querySelector('[data-status="error"]'), { timeout: 3500 }),
          b.wait(300),
          b.notice('The error names what happened and keeps the file in the list', { target: '[data-status="error"]', placement: 'left', hold: 1700 }),
          ...b.click('[data-demo="retry"]', { moveDuration: 700 }),
          b.waitFor((root) => !root.querySelector('[data-status="uploading"]'), { timeout: 3500 }),
          b.wait(700),
        ]
      : [
          b.mark('Progress'),
          b.caption('Each accepted file uploads on its own'),
          // The 8.2 MB file is over a small limit and would be rejected: the small one uploads instead.
          ...b.dragFromTo(file(config.maxSizeMb >= 8.2 ? 'brand' : 'q4'), zoneTarget, { duration: 800, holdAfter: 200 }),
          b.waitFor((root) => !root.querySelector('[data-status="uploading"]'), { timeout: 4500 }),
          b.wait(700),
        ]),
    b.hidePointer(),
    b.caption(null),
  ]
}
