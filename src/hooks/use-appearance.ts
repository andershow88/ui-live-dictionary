import { useSettings } from '@/stores/settings'
import { usePrefersDark, usePrefersReducedMotion } from './use-media'

/** The effective application theme after resolving "system". */
export function useResolvedTheme(): 'light' | 'dark' {
  const theme = useSettings((s) => s.theme)
  const prefersDark = usePrefersDark()
  return theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme
}

/** True when the application shell should minimise motion (spec §25, §27). */
export function useReducedMotion(): boolean {
  const preference = useSettings((s) => s.reducedMotion)
  const prefersReduced = usePrefersReducedMotion()
  return preference === 'reduce' || (preference === 'system' && prefersReduced)
}
