import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, XIcon } from 'lucide-react'
import { getPattern } from '@/registry/patterns'
import { getCategory } from '@/registry/categories'
import type { AnyPattern } from '@/registry/types'
import { DemoStage, useController, useControllerSnapshot } from '@/components/preview/DemoStage'
import { useSettings } from '@/stores/settings'
import { useUi } from '@/stores/ui'
import { FavoriteButton, DifficultyMeter } from '@/features/library/PatternCard'
import { PlaybackBar } from '@/features/inspector/PlaybackBar'
import { NameStatusBadge } from '@/features/inspector/NameStatusBadge'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/misc'
import { Tip } from '@/components/ui/tooltip'
import { withViewTransition } from '@/lib/view-transition'
import { useFocusReturn } from '@/lib/focus-return'

/**
 * macOS-style Quick Look (spec §29D): a larger live demo for the selected library card without
 * leaving the library. Q toggles it, ←/→ move between patterns, Space plays/pauses, Enter opens
 * the full inspector, Esc closes.
 */
export function QuickLook() {
  const slug = useUi((s) => s.quickLook)
  const openQuickLook = useUi((s) => s.openQuickLook)
  const pattern = slug ? getPattern(slug) : undefined
  const focusReturn = useFocusReturn()
  return (
    <DialogPrimitive.Root open={!!pattern} onOpenChange={(open) => !open && openQuickLook(null)}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/25 backdrop-blur-[1px] data-open:animate-in data-open:fade-in-0 data-open:duration-150 data-closed:animate-out data-closed:fade-out-0 data-closed:duration-100 dark:bg-black/50" />
        <DialogPrimitive.Content
          aria-describedby="quicklook-description"
          onOpenAutoFocus={focusReturn.onOpenAutoFocus}
          onCloseAutoFocus={focusReturn.onCloseAutoFocus}
          className="fixed top-1/2 left-1/2 z-50 flex max-h-[92svh] w-[calc(100vw-24px)] max-w-[920px] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border bg-popover shadow-dialog outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[0.96] data-open:duration-200 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-[0.97] data-closed:duration-100"
        >
          {pattern ? <QuickLookBody key={pattern.slug} pattern={pattern} /> : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

function QuickLookBody({ pattern }: { pattern: AnyPattern }) {
  const navigate = useNavigate()
  const openQuickLook = useUi((s) => s.openQuickLook)
  const select = useUi((s) => s.select)
  const visibleSlugs = useUi((s) => s.visibleSlugs)
  const defaultSpeed = useSettings((s) => s.defaultSpeed)
  const controller = useController({ mode: 'automatic', speed: defaultSpeed })
  const snapshot = useControllerSnapshot(controller)
  const index = visibleSlugs.indexOf(pattern.slug)
  const previous = index > 0 ? visibleSlugs[index - 1] : undefined
  const next = index >= 0 && index < visibleSlugs.length - 1 ? visibleSlugs[index + 1] : undefined
  const category = getCategory(pattern.categories[0])

  const move = (slug?: string) => {
    if (!slug) return
    select(slug)
    openQuickLook(slug)
    document.querySelector(`[data-pattern-card="${slug}"]`)?.scrollIntoView({ block: 'nearest' })
  }
  const openInspector = () => {
    openQuickLook(null)
    withViewTransition(() => navigate(`/patterns/${pattern.slug}`))
  }

  // Start playing as soon as the demo is ready — Quick Look is an explicit request to preview.
  useEffect(() => {
    if (snapshot.ready && snapshot.status === 'idle' && snapshot.progress === 0 && document.documentElement.dataset.reducedMotion !== 'true') controller.play()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshot.ready])

  return (
    <div
      className="flex min-h-0 flex-col"
      onKeyDown={(event) => {
        if (!event.nativeEvent.isTrusted) return
        const target = event.target as HTMLElement
        if (target.closest('[data-demo-root], input, textarea')) return
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          move(previous)
        } else if (event.key === 'ArrowRight') {
          event.preventDefault()
          move(next)
        } else if (event.key === ' ' && !target.closest('button, a')) {
          event.preventDefault()
          controller.togglePlay()
        } else if (event.key === 'Enter' && !target.closest('button, a')) {
          event.preventDefault()
          openInspector()
        } else if (event.key.toLowerCase() === 'q' && !event.metaKey && !event.ctrlKey) {
          event.preventDefault()
          openQuickLook(null)
        }
      }}
    >
      <div className="flex items-center gap-3 border-b px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <DialogPrimitive.Title className="truncate text-[16px] font-semibold tracking-[-0.01em]">{pattern.name}</DialogPrimitive.Title>
            <NameStatusBadge pattern={pattern} />
          </div>
          <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
            {category ? (
              <span className="flex items-center gap-1">
                <category.icon className="size-3" /> {category.label}
              </span>
            ) : null}
            <span>·</span>
            <span>{pattern.interactionLabel}</span>
            <span>·</span>
            <DifficultyMeter difficulty={pattern.difficulty} />
          </div>
        </div>
        <FavoriteButton slug={pattern.slug} name={pattern.name} size="md" />
        <CopyButton text={pattern.name} label="Copy Name" variant="ghost" size="sm" />
        <Button size="sm" onClick={openInspector}>
          Open Inspector <ArrowRightIcon />
        </Button>
        <DialogPrimitive.Close asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Close Quick Look">
            <XIcon />
          </Button>
        </DialogPrimitive.Close>
      </div>
      <div className="relative h-[clamp(260px,52svh,500px)] shrink-0">
        <DemoStage pattern={pattern} controller={controller} config={pattern.defaults} size="stage" className="size-full" label={`${pattern.name} preview`} onTakeOver={pattern.supports.manual ? () => controller.setMode('manual') : undefined} />
        <Tip label={previous ? `Previous: ${getPattern(previous)?.name}` : 'First pattern'} shortcut="←">
          <button
            type="button"
            aria-label="Previous pattern"
            disabled={!previous}
            onClick={() => move(previous)}
            className="absolute top-1/2 left-3 z-30 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border bg-card/90 shadow-sm backdrop-blur-md transition-opacity disabled:opacity-0"
          >
            <ChevronLeftIcon className="size-4" />
          </button>
        </Tip>
        <Tip label={next ? `Next: ${getPattern(next)?.name}` : 'Last pattern'} shortcut="→">
          <button
            type="button"
            aria-label="Next pattern"
            disabled={!next}
            onClick={() => move(next)}
            className="absolute top-1/2 right-3 z-30 flex size-8 -translate-y-1/2 items-center justify-center rounded-full border bg-card/90 shadow-sm backdrop-blur-md transition-opacity disabled:opacity-0"
          >
            <ChevronRightIcon className="size-4" />
          </button>
        </Tip>
      </div>
      <div className="border-t px-4 py-3">
        <PlaybackBar controller={controller} snapshot={snapshot} />
        <p id="quicklook-description" className="mt-3 text-[13.5px] leading-relaxed text-pretty text-foreground/90">
          {pattern.description}
        </p>
        <p className="mt-2 text-[11.5px] text-muted-foreground">
          <kbd className="kbd">←</kbd> <kbd className="kbd">→</kbd> previous / next · <kbd className="kbd">Space</kbd> play / pause · <kbd className="kbd">↵</kbd> open inspector · <kbd className="kbd">Q</kbd> or <kbd className="kbd">esc</kbd> close
        </p>
      </div>
    </div>
  )
}
