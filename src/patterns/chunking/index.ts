import { definePattern } from '@/registry/types'

export type ChunkingConfig = {
  format: string
  separator: string
  content: string
}

export const defaults: ChunkingConfig = {
  format: 'licence',
  separator: 'dash',
  content: 'chunks',
}

export default definePattern<ChunkingConfig>({
  id: 'chunking',
  slug: 'chunking',
  number: 105,
  name: 'Chunking',
  nameStatus: 'scientific',
  aliases: ['Chunking Information', 'Content Chunking', 'Input Grouping'],
  shortDescription: 'Break information into meaningful groups: grouped strings, formatted inputs and headed, bulleted content.',
  description:
    'Chunking breaks individual pieces of information down and groups them into a meaningful whole. This experiment shows long strings unbroken and grouped, an input that formats into groups as you type while keeping the caret in place and copies without separators, and the same content as one block and as headed chunks. It illustrates the principle; it does not measure it.',
  categories: ['ux-principles', 'forms-input'],
  tags: ['chunking', 'miller', 'grouping', 'input formatting', 'license key', 'phone number', 'readability', 'scanning', 'ux law'],
  searchKeywords: [
    'format input as you type',
    'group digits in groups of four',
    'keep caret position when formatting input',
    'split long numbers into groups',
    'wall of text versus headings',
    'copy without spaces',
  ],
  classification: {
    types: ['ux-principle', 'component-pattern'],
    triggers: ['input', 'click', 'selection'],
    motion: [],
    platforms: ['cross-platform', 'desktop', 'mobile', 'keyboard'],
    environments: ['react', 'browser-apis'],
    performance: 'lightweight',
    performanceNote: 'A string is reformatted per keystroke and the caret is restored once; nothing animates.',
  },
  interactionLabel: 'Interactive Experiment',
  trigger: 'Type into the field, copy the value and switch the content between one block and chunks',
  difficulty: 'beginner',
  techniques: ['Input masking', 'Caret preservation', 'Unformatted copy', 'Headings and lists'],
  cssProperties: ['font-variant-numeric', 'letter-spacing', 'font-family'],
  jsApis: ['setSelectionRange()', 'ClipboardEvent.clipboardData', 'InputEvent.inputType', 'Clipboard API'],
  parameters: [
    {
      key: 'format',
      label: 'Example String',
      type: 'select',
      options: [
        { value: 'licence', label: 'Licence key' },
        { value: 'phone', label: 'Phone number' },
        { value: 'reference', label: 'Account reference' },
      ],
      urlKey: 'format',
      description: 'Which illustrative value is shown and formatted.',
    },
    {
      key: 'separator',
      label: 'Separator',
      type: 'segmented',
      options: [
        { value: 'dash', label: 'Dash' },
        { value: 'space', label: 'Space' },
      ],
      urlKey: 'sep',
      description: 'The character displayed between groups.',
    },
    {
      key: 'content',
      label: 'Content View',
      type: 'segmented',
      options: [
        { value: 'chunks', label: 'Chunked' },
        { value: 'wall', label: 'One block' },
      ],
      urlKey: 'content',
      description: 'Whether the content example starts as headed chunks or as a single paragraph.',
    },
  ],
  defaults,
  presets: [
    { id: 'licence', name: 'Licence key', values: { ...defaults } },
    { id: 'phone', name: 'Phone number', values: { format: 'phone', separator: 'space' } },
    { id: 'reference', name: 'Account reference', values: { format: 'reference', separator: 'space' } },
    { id: 'wall', name: 'Wall of text first', values: { content: 'wall' } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: false,
    seek: false,
    responsivePreview: true,
    reducedMotionAlternative: false,
  },
  comparison: {
    baselineLabel: 'Unbroken',
    enhancedLabel: 'Chunked',
    description: 'The baseline shows unbroken strings, an input that does not format and one block of text; the other side groups them.',
  },
  instruction: 'Type or paste into the field, select part of it and copy, then switch the content between one block and chunks.',
  relatedPatterns: [
    { slug: 'law-of-proximity', reason: 'Batch companion: grouping by spacing is how chunks become visible.' },
    { slug: 'hick-hyman-law', reason: 'Grouping options is also a way to make choices easier to take in.' },
    { slug: 'von-restorff-effect', reason: 'Batch companion: another principle presented as an illustration.' },
    { slug: 'text-scramble', reason: 'Another pattern that works on characters of a string as they appear.' },
    { slug: 'multi-step-form', reason: 'The same idea applied to a long form: a few related fields per step instead of one long page.' },
    { slug: 'otp-input', reason: 'A one-time code split into two groups of boxes, easier to read and to type.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
