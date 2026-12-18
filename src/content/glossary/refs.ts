import type { Reference } from '@/registry/types'

/** Helpers for authoritative references. Only URLs that are known to exist are used. */
export const mdn = (title: string, path: string): Reference => ({
  title,
  url: `https://developer.mozilla.org/en-US/docs/${path}`,
  source: 'MDN',
})
export const webdev = (title: string, slug: string): Reference => ({ title, url: `https://web.dev/articles/${slug}`, source: 'web.dev' })
export const motionDev = (title: string, slug: string): Reference => ({ title, url: `https://motion.dev/docs/${slug}`, source: 'Motion' })
export const hig = (title: string, slug: string): Reference => ({
  title,
  url: `https://developer.apple.com/design/human-interface-guidelines/${slug}`,
  source: 'Apple HIG',
})
export const m3 = (title: string, path: string): Reference => ({ title, url: `https://m3.material.io/${path}`, source: 'Material Design 3' })
export const wcag = (title: string, slug: string): Reference => ({
  title,
  url: `https://www.w3.org/WAI/WCAG22/Understanding/${slug}.html`,
  source: 'WCAG 2.2',
})
export const apg = (title: string, slug: string): Reference => ({
  title,
  url: `https://www.w3.org/WAI/ARIA/apg/patterns/${slug}/`,
  source: 'WAI-ARIA APG',
})
export const reactDev = (title: string, path: string): Reference => ({ title, url: `https://react.dev/${path}`, source: 'React' })
