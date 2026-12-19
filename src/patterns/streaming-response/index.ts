import { definePattern } from '@/registry/types'

export type StreamingResponseConfig = {
  chunkInterval: number
  chunkWords: number
  caret: boolean
  followStream: boolean
}

export const defaults: StreamingResponseConfig = {
  chunkInterval: 90,
  chunkWords: 2,
  caret: true,
  followStream: true,
}

export default definePattern<StreamingResponseConfig>({
  id: 'streaming-response',
  slug: 'streaming-response',
  number: 79,
  name: 'Streaming Response',
  nameStatus: 'common',
  aliases: ['Streaming Text Response', 'Token Streaming', 'Streaming Chat Answer', 'Typewriter Chat Response', 'Stop Generating'],
  shortDescription: 'A generated answer is written chunk by chunk, with a caret, auto-scroll that yields to the reader, and Stop.',
  description:
    'Instead of waiting for a complete answer, the interface appends text as it arrives and shows a caret only while the stream is open. Auto-scroll follows the end but pauses when the reader scrolls up, and the reader can stop generation and keep the partial answer. Completion is announced once to assistive technology rather than per chunk.',
  categories: ['ai-interfaces', 'loading-states'],
  tags: ['streaming', 'chat', 'ai', 'caret', 'auto-scroll', 'stop-generating', 'markdown', 'chunks'],
  searchKeywords: [
    'chatgpt typing effect',
    'text appears word by word',
    'stream ai answer',
    'stop generating button',
    'auto scroll chat while streaming',
    'jump to latest message',
    'typewriter ai response',
    'server sent events chat',
  ],
  classification: {
    types: ['interaction-pattern', 'loading-pattern'],
    triggers: ['data-update', 'click'],
    motion: ['opacity'],
    platforms: ['cross-platform'],
    environments: ['react', 'browser-apis'],
    performance: 'moderate',
    performanceNote:
      'Text is appended many times per second. Batch renders (one per animation frame or every 50–100 ms), keep earlier blocks memoised and scroll once per batch to keep long answers smooth.',
  },
  interactionLabel: 'Data Update',
  trigger: 'Chunks of a generated answer arrive over time',
  difficulty: 'intermediate',
  techniques: ['Incremental append', 'Progressive markdown rendering', 'Scroll anchoring to the end', 'Abortable request', 'Separate polite live region'],
  cssProperties: ['overflow-y', 'overscroll-behavior', 'white-space: pre-wrap', 'opacity'],
  jsApis: ['ReadableStream', 'TextDecoder', 'AbortController', 'EventSource', 'aria-busy', 'aria-live'],
  parameters: [
    { key: 'chunkInterval', label: 'Chunk Interval', type: 'number', min: 30, max: 250, step: 10, unit: 'ms', urlKey: 'interval', description: 'Time between two chunks of text.' },
    { key: 'chunkWords', label: 'Words per Chunk', type: 'number', min: 1, max: 6, step: 1, unit: 'items', urlKey: 'words', description: 'How many words arrive with each chunk.' },
    { key: 'caret', label: 'Caret', type: 'boolean', urlKey: 'caret', description: 'Shows a caret at the insertion point while the stream is open.' },
    { key: 'followStream', label: 'Follow Stream', type: 'boolean', urlKey: 'follow', description: 'Scrolls to the end while the reader is at the end; pauses when they scroll up.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'fast', name: 'Fast', description: 'Short intervals, larger chunks.', values: { chunkInterval: 50, chunkWords: 3, caret: true, followStream: true } },
    { id: 'word-by-word', name: 'Word by Word', description: 'One word at a time, like a slow model.', values: { chunkInterval: 140, chunkWords: 1, caret: true, followStream: true } },
    { id: 'bursty', name: 'Bursty', description: 'Large chunks with pauses between them.', values: { chunkInterval: 220, chunkWords: 5, caret: false, followStream: true } },
  ],
  supports: {
    playback: true,
    manual: true,
    comparison: true,
    stepThrough: true,
    seek: false,
    responsivePreview: false,
    reducedMotionAlternative: true,
  },
  comparison: {
    baselineLabel: 'Spinner, then everything',
    enhancedLabel: 'Streaming',
    description: 'The baseline shows a spinner until the whole answer exists and then drops it in at once. Streaming lets people read, scroll and stop while the answer is still being written.',
  },
  instruction: 'Press Regenerate to stream the answer. Scroll up while it streams, or press Stop generating.',
  relatedPatterns: [
    { slug: 'skeleton-to-content', reason: 'Another way to bridge waiting time, with placeholders instead of partial content.' },
    { slug: 'text-scramble', reason: 'A text-reveal effect; streaming reveals real content as it is produced rather than as decoration.' },
    { slug: 'button-to-progress', reason: 'Both show that work is in progress; streaming shows the result itself, not a progress indicator.' },
    { slug: 'reasoning-disclosure', reason: 'The status row that precedes and explains the wait before an answer starts to stream.' },
    { slug: 'doherty-threshold', reason: 'Streaming keeps response time under the threshold at which people feel they are waiting.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
