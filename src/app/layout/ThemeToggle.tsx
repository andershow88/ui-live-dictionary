import { useState } from 'react'
import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tip } from '@/components/ui/tooltip'
import { useSettings, type ThemePreference } from '@/stores/settings'
import { cycleTheme, nextThemePreference, THEME_CYCLE, THEME_LABELS } from '@/lib/theme-transition'
import { cn } from '@/lib/utils'

const ICONS = { light: SunIcon, dark: MoonIcon, system: MonitorIcon } as const

/**
 * The three icons sit on a wheel: the current one upright, the next one waiting at −90°, the previous
 * one leaving at +90°. Every change therefore turns the same way (see "Theme toggle" in index.css).
 */
function poseOf(icon: ThemePreference, current: ThemePreference) {
  if (icon === current) return 'current'
  return icon === nextThemePreference(current) ? 'next' : 'previous'
}

/**
 * One button for the theme. The icon shows the current preference — sun (Light), moon (Dark), monitor
 * (System) — and every press moves on to the next one. A change of the effective theme is revealed as a
 * circle that grows from the button (Circular Theme Reveal, src/lib/theme-transition.ts).
 */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useSettings((s) => s.theme)
  const [announcement, setAnnouncement] = useState('')
  const next = nextThemePreference(theme)
  return (
    <>
      <Tip label={`Theme: ${THEME_LABELS[theme]} · Switch to ${THEME_LABELS[next]}`}>
        <Button
          variant="ghost"
          size="icon-sm"
          data-theme-toggle=""
          data-testid="theme-toggle"
          aria-label={`Theme: ${THEME_LABELS[theme]}. Switch to ${THEME_LABELS[next]}`}
          className={cn('grid place-items-center', className)}
          onClick={(event) => {
            const chosen = cycleTheme(event.currentTarget)
            setAnnouncement(`${THEME_LABELS[chosen]} theme`)
          }}
        >
          {THEME_CYCLE.map((value) => {
            const Icon = ICONS[value]
            return <Icon key={value} aria-hidden data-theme-icon={value} data-pose={poseOf(value, theme)} className="col-start-1 row-start-1 size-4" />
          })}
        </Button>
      </Tip>
      <span role="status" className="sr-only">
        {announcement}
      </span>
    </>
  )
}
