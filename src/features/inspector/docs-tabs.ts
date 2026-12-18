/** Documentation tab ids and labels. Kept apart from DocsTabs.tsx so the inspector can read them
 *  (URL `?tab=` validation, placeholder) without loading the documentation chunk. */
export type DocsTab = 'overview' | 'playground' | 'implementation' | 'best-practices' | 'related' | 'use' | 'notes'

export const DOCS_TABS: Array<{ value: DocsTab; label: string }> = [
  { value: 'overview', label: 'Overview' },
  { value: 'playground', label: 'Playground' },
  { value: 'implementation', label: 'Implementation' },
  { value: 'best-practices', label: 'Best Practices' },
  { value: 'related', label: 'Related' },
  { value: 'use', label: 'Use This Pattern' },
  { value: 'notes', label: 'Notes' },
]
