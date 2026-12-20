import { msg } from '@/i18n'

/** Documentation tab ids and labels. Kept apart from DocsTabs.tsx so the inspector can read them
 *  (URL `?tab=` validation, placeholder) without loading the documentation chunk. */
export type DocsTab = 'overview' | 'playground' | 'implementation' | 'best-practices' | 'related' | 'use' | 'notes'

export const DOCS_TABS: Array<{ value: DocsTab; label: string }> = [
  { value: 'overview', label: msg('Overview') },
  { value: 'playground', label: msg('Playground') },
  { value: 'implementation', label: msg('Implementation') },
  { value: 'best-practices', label: msg('Best Practices') },
  { value: 'related', label: msg('Related') },
  { value: 'use', label: msg('Use This Pattern') },
  { value: 'notes', label: msg('Notes') },
]
