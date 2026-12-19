import { definePattern } from '@/registry/types'

export type InlineCitationsConfig = {
  hideDelay: number
  highlightSentence: boolean
}

export const defaults: InlineCitationsConfig = {
  hideDelay: 180,
  highlightSentence: true,
}

export default definePattern<InlineCitationsConfig>({
  id: 'inline-citations',
  slug: 'inline-citations',
  number: 82,
  name: 'Inline Citations',
  nameStatus: 'common',
  aliases: ['Source Citations', 'Numbered Citations', 'Source Chips', 'Citation Chips', 'Footnote Citations'],
  shortDescription: 'Numbered chips tie each claim in an answer to a source, with a preview and a jump to the sources list.',
  description:
    'Each claim of a generated answer carries a numbered chip. Hovering or focusing it highlights the supported sentence and previews the source; activating it scrolls the sources panel to the matching entry and focuses it. Chips have accessible names that include the source.',
  categories: ['ai-interfaces', 'data-display'],
  tags: ['citations', 'sources', 'references', 'ai', 'footnotes', 'preview', 'chips', 'trust'],
  searchKeywords: [
    'numbered source links in ai answer',
    'which source supports this claim',
    'citation chip hover preview',
    'footnote style references in chat',
    'jump to source from answer',
    'perplexity style citations',
  ],
  classification: {
    types: ['interaction-pattern', 'component-pattern'],
    triggers: ['hover', 'focus', 'click'],
    motion: ['opacity', 'color-transition'],
    platforms: ['desktop', 'cross-platform'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'A handful of buttons and one overlay; the preview position is measured only when it opens.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Hovering, focusing or activating a citation chip',
  difficulty: 'intermediate',
  techniques: ['Segment model with source ids', 'Hoverable preview with hide delay', 'Scrolling a panel to an entry', 'Programmatic focus without scrolling', 'Accessible names for icon-sized buttons'],
  cssProperties: ['background-color', 'box-decoration-break', 'overflow-y', 'min-width / height (target size)'],
  jsApis: ['Element.scrollTo()', 'HTMLElement.focus({ preventScroll })', 'aria-describedby', 'aria-label'],
  parameters: [
    { key: 'hideDelay', label: 'Preview Hide Delay', type: 'number', min: 0, max: 600, step: 20, unit: 'ms', urlKey: 'hide', description: 'How long the preview stays open after the pointer leaves, so it can be reached.' },
    { key: 'highlightSentence', label: 'Highlight Sentence', type: 'boolean', urlKey: 'highlight', description: 'Highlights the sentence supported by the active source.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'forgiving', name: 'Forgiving', description: 'The preview stays longer after the pointer leaves.', values: { hideDelay: 400, highlightSentence: true } },
    { id: 'minimal', name: 'Minimal', description: 'No sentence highlight, quick dismissal.', values: { hideDelay: 80, highlightSentence: false } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Links at the end',
    enhancedLabel: 'Inline citations',
    description: 'In the baseline the sources are a list at the end, so no claim can be traced to a source. Inline citations map every claim to its source.',
  },
  instruction: 'Hover or focus a numbered chip to see its source; click it to jump to the entry in the sources panel.',
  relatedPatterns: [
    { slug: 'streaming-response', reason: 'Citations usually accompany a streamed answer and appear as claims are completed.' },
    { slug: 'dropdown-menu', reason: 'Another floating surface anchored to a trigger; the citation preview is non-interactive and hoverable.' },
    { slug: 'hover-feedback', reason: 'Hover highlights are paired with focus equivalents so the information is not pointer-only.' },
    { slug: 'ai-diff-review', reason: 'Both help people verify generated content instead of trusting it blindly.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
