import { useRef } from 'react'
import { ChevronDownIcon, Maximize2Icon, Minimize2Icon, PauseIcon, PlayIcon, RepeatIcon, RotateCcwIcon } from 'lucide-react'
import type { DemoController, ControllerSnapshot } from '@/engine/playback/controller'
import { SPEEDS } from '@/stores/settings'
import { Button } from '@/components/ui/button'
import { Tip } from '@/components/ui/tooltip'
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/menu'
import { cn } from '@/lib/utils'
import { formatNumber, formatPercent, translate, useT } from '@/i18n'

export function formatTime(ms: number) {
  const seconds = Math.max(0, ms) / 1000
  const value = seconds < 10 ? formatNumber(seconds, { minimumFractionDigits: 1, maximumFractionDigits: 1, useGrouping: false }) : formatNumber(Math.round(seconds), { useGrouping: false })
  return translate('{seconds}s', { seconds: value })
}

export function primaryLabel(snapshot: ControllerSnapshot) {
  if (snapshot.status === 'paused') return translate('Resume')
  if (snapshot.status === 'playing' || snapshot.stepPlaying) return translate('Pause')
  if (snapshot.status === 'finished') return translate('Replay')
  return translate('Play Demo')
}

/**
 * Playback controls under the canvas (spec §7C): Replay · Play/Pause/Resume · progress with chapter
 * markers (scrubbable only for timeline-based demos) · Loop · Speed · Fullscreen.
 */
export function PlaybackBar({
  controller,
  snapshot,
  onSpeedChange,
  onFullscreen,
  fullscreen,
  className,
  compact = false,
}: {
  controller: DemoController
  snapshot: ControllerSnapshot
  onSpeedChange?: (speed: number) => void
  onFullscreen?: () => void
  fullscreen?: boolean
  className?: string
  compact?: boolean
}) {
  const isPlaying = snapshot.status === 'playing' || (snapshot.stepPlaying && snapshot.status !== 'paused')
  const elapsed = snapshot.progress * snapshot.totalDuration
  const t = useT()
  return (
    <div className={cn('@container', className)} role="group" aria-label={t('Playback controls')}>
      <div className="flex items-center gap-1.5 @sm:gap-2">
      <Tip label={t('Replay')} shortcut="R">
        <Button variant="ghost" size="icon-sm" aria-label={t('Replay')} onClick={() => controller.replay()}>
          <RotateCcwIcon />
        </Button>
      </Tip>
      <Tip label={primaryLabel(snapshot)} shortcut={t.c('key', 'Space')}>
        <Button
          variant="default"
          size="sm"
          className={cn('justify-center gap-1.5 rounded-full px-2.5 @sm:min-w-[112px] @sm:px-3.5', compact && '@sm:min-w-0')}
          onClick={() => controller.togglePlay()}
          aria-label={primaryLabel(snapshot)}
          data-testid="primary-play"
        >
          {isPlaying ? <PauseIcon className="fill-current" /> : snapshot.status === 'finished' ? <RotateCcwIcon /> : <PlayIcon className="translate-x-px fill-current" />}
          {!compact ? <span className="hidden @sm:inline">{primaryLabel(snapshot)}</span> : null}
        </Button>
      </Tip>

      <ProgressTrack controller={controller} snapshot={snapshot} />

      <span className="hidden w-[78px] shrink-0 text-right text-xs text-muted-foreground tabular-nums @lg:inline" aria-hidden>
        {snapshot.totalDuration ? `${formatTime(elapsed)} / ${formatTime(snapshot.totalDuration)}` : ''}
      </span>

      <Tip label={snapshot.loop ? t('Loop on') : t('Loop off')}>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t('Loop')}
          aria-pressed={snapshot.loop}
          onClick={() => controller.setLoop(!snapshot.loop)}
          className={cn(snapshot.loop && 'bg-(--chip-on) text-foreground')}
        >
          <RepeatIcon />
        </Button>
      </Tip>

      <DropdownMenu>
        <Tip label={t('Playback speed')}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="w-[56px] gap-0.5 px-1.5 tabular-nums @sm:w-[64px] @sm:px-2" aria-label={t('Playback speed {speed}×', { speed: formatNumber(snapshot.speed) })}>
              {formatNumber(snapshot.speed)}×
              <ChevronDownIcon className="size-3 opacity-60" />
            </Button>
          </DropdownMenuTrigger>
        </Tip>
        <DropdownMenuContent align="end" className="w-36">
          <DropdownMenuLabel>{t('Speed')}</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={String(snapshot.speed)}
            onValueChange={(value) => {
              const speed = Number(value)
              if (onSpeedChange) onSpeedChange(speed)
              else controller.setSpeed(speed)
            }}
          >
            {SPEEDS.map((speed) => (
              <DropdownMenuRadioItem key={speed} value={String(speed)} className="tabular-nums">
                {formatNumber(speed)}×{speed === 1 ? <span className="ml-auto pr-1 text-xs text-muted-foreground">{t('Normal')}</span> : null}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {onFullscreen ? (
        <Tip label={fullscreen ? t('Exit fullscreen') : t('Fullscreen preview')} shortcut="⇧ F">
          <Button variant="ghost" size="icon-sm" aria-label={fullscreen ? t('Exit fullscreen') : t('Fullscreen preview')} onClick={onFullscreen}>
            {fullscreen ? <Minimize2Icon /> : <Maximize2Icon />}
          </Button>
        </Tip>
      ) : null}
      </div>
    </div>
  )
}

function ProgressTrack({ controller, snapshot }: { controller: DemoController; snapshot: ControllerSnapshot }) {
  const trackRef = useRef<HTMLDivElement>(null)
  const seekable = snapshot.seekable
  const t = useT()
  const seekFromEvent = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect) return
    controller.seek((clientX - rect.left) / rect.width)
  }
  return (
    <div className="group/track relative min-w-[60px] flex-1 py-2">
      <div
        ref={trackRef}
        role={seekable ? 'slider' : 'progressbar'}
        aria-label={seekable ? t('Scrub demonstration') : t('Demonstration progress')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(snapshot.progress * 100)}
        aria-valuetext={formatPercent(Math.round(snapshot.progress * 100) / 100)}
        tabIndex={seekable ? 0 : -1}
        className={cn('relative h-1.5 rounded-full bg-muted outline-hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4', seekable && 'cursor-pointer')}
        onPointerDown={(event) => {
          if (!seekable) return
          event.currentTarget.setPointerCapture(event.pointerId)
          seekFromEvent(event.clientX)
        }}
        onPointerMove={(event) => {
          if (seekable && event.currentTarget.hasPointerCapture(event.pointerId)) seekFromEvent(event.clientX)
        }}
        onKeyDown={(event) => {
          if (!seekable) return
          if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
            event.preventDefault()
            event.stopPropagation()
            controller.seek(snapshot.progress + (event.key === 'ArrowRight' ? 0.05 : -0.05))
          }
        }}
      >
        <div className="absolute inset-y-0 left-0 rounded-full bg-foreground/75" style={{ width: `${snapshot.progress * 100}%` }} />
        {snapshot.markers.map((marker) => (
          <Tip key={`${marker.label}-${marker.at}`} label={marker.label}>
            <span
              className={cn('absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background', marker.at <= snapshot.progress ? 'bg-foreground' : 'bg-muted-foreground/50')}
              style={{ left: `${marker.at * 100}%` }}
              aria-hidden
            />
          </Tip>
        ))}
        {seekable ? (
          <span
            className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border bg-background shadow-sm opacity-0 transition-opacity group-hover/track:opacity-100"
            style={{ left: `${snapshot.progress * 100}%` }}
            aria-hidden
          />
        ) : null}
      </div>
    </div>
  )
}
