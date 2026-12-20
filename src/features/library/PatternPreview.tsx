import { memo, useEffect, useRef, useState } from 'react'
import { PlayIcon, RotateCcwIcon } from 'lucide-react'
import type { AnyPattern } from '@/registry/types'
import { DemoStage, useController, useControllerSnapshot, canvasClasses } from '@/components/preview/DemoStage'
import { useSettings } from '@/stores/settings'
import { useReducedMotion } from '@/hooks/use-appearance'
import { previewTransitionName } from '@/lib/view-transition'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'

/**
 * A card-sized live preview (spec §6, §24): the real demo component, mounted only when the card
 * approaches the viewport, idle (but informative) until hovered or played, reset when the pointer
 * leaves or the card scrolls away. Only one thumbnail plays per pointer, so the library never
 * animates everything at once. Memoised: the highlighted words around it change with every letter of a
 * search, the demonstration does not.
 */
export const PatternPreview = memo(function PatternPreview({
  pattern,
  hovered,
  className,
  showPlayButton = true,
  transitionName = true,
}: {
  pattern: AnyPattern
  hovered: boolean
  className?: string
  showPlayButton?: boolean
  transitionName?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  const controller = useController({ mode: 'thumbnail' })
  const snapshot = useControllerSnapshot(controller)
  const autoplay = useSettings((s) => s.previewAutoplay)
  const background = useSettings((s) => s.previewBackground)
  const reducedMotion = useReducedMotion()
  const t = useT()

  useEffect(() => {
    const element = ref.current
    if (!element || typeof IntersectionObserver === 'undefined') {
      setNear(true)
      setVisible(true)
      return
    }
    const nearObserver = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '300px 0px' })
    const visibleObserver = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 })
    nearObserver.observe(element)
    visibleObserver.observe(element)
    return () => {
      nearObserver.disconnect()
      visibleObserver.disconnect()
    }
  }, [])

  // Autoplay policy (Settings → Preview autoplay). Reduced motion disables autoplay entirely.
  const wantsPlay = !reducedMotion && ((autoplay === 'hover' && hovered) || (autoplay === 'visible' && visible))
  useEffect(() => {
    if (!snapshot.ready) return
    if (wantsPlay) {
      controller.setLoop(true)
      if (controller.getSnapshot().status !== 'playing') controller.play()
    } else {
      controller.setLoop(false)
      if (controller.getSnapshot().status !== 'idle') controller.reset()
    }
  }, [wantsPlay, snapshot.ready, controller])

  // Never keep animating off-screen (spec §24).
  useEffect(() => {
    if (!visible && controller.getSnapshot().status === 'playing') controller.reset()
  }, [visible, controller])

  const playing = snapshot.status === 'playing'

  return (
    <div ref={ref} className={cn('relative overflow-hidden', className)}>
      {near ? (
        <DemoStage
          pattern={pattern}
          controller={controller}
          config={pattern.defaults}
          size="card"
          background={background}
          className="size-full"
          viewTransitionName={transitionName ? previewTransitionName(pattern.slug) : undefined}
        />
      ) : (
        <div className={cn('size-full', canvasClasses(background))} />
      )}
      {showPlayButton ? (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
            controller.setLoop(false)
            controller.replay()
          }}
          className={cn(
            'absolute right-2.5 bottom-2.5 z-20 flex size-7 items-center justify-center rounded-full border bg-card/90 text-foreground shadow-sm backdrop-blur-sm',
            'transition-[opacity,transform] duration-(--duration-small) ease-(--ease-out) hover:scale-105 active:scale-95',
            hovered || playing ? 'opacity-100' : 'opacity-0 group-focus-within:opacity-100',
          )}
          title={playing ? t('Replay') : t('Play')}
        >
          {playing ? <RotateCcwIcon className="size-3.5" /> : <PlayIcon className="size-3.5 translate-x-px fill-current" />}
        </button>
      ) : null}
    </div>
  )
})
