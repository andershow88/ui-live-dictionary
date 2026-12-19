import { definePattern } from '@/registry/types'

export type LiveCursorsConfig = {
  updateInterval: number
  interpolate: boolean
  smoothing: number
}

export const defaults: LiveCursorsConfig = {
  updateInterval: 110,
  interpolate: true,
  smoothing: 90,
}

export default definePattern<LiveCursorsConfig>({
  id: 'live-cursors',
  slug: 'live-cursors',
  number: 84,
  name: 'Live Cursors',
  nameStatus: 'common',
  aliases: ['Multiplayer Cursors', 'Presence Cursors', 'Collaborative Cursors'],
  shortDescription: 'Other people’s labelled cursors glide across a shared canvas and fade out when they go idle.',
  description:
    'On a shared whiteboard, each collaborator’s pointer arrives as a handful of position messages per second, normalised to the canvas. The receiver interpolates between messages so the cursor glides instead of jumping, labels it with a name and colour, shows presence avatars, outlines the note a collaborator has selected and fades cursors that stop sending updates.',
  categories: ['collaboration', 'hover-pointer'],
  tags: ['collaboration', 'presence', 'cursor', 'realtime', 'interpolation', 'multiplayer', 'whiteboard', 'avatars'],
  searchKeywords: [
    'see other users cursors',
    'multiplayer cursors on canvas',
    'figma style collaborator cursors',
    'show who is online and where',
    'smooth remote cursor movement',
    'collaborator name label cursor',
    'real time presence cursors',
  ],
  classification: {
    types: ['interaction-pattern', 'visual-effect'],
    triggers: ['pointer-movement', 'data-update'],
    motion: ['translation', 'spring', 'opacity'],
    platforms: ['desktop', 'pointer'],
    environments: ['css-js', 'react', 'browser-apis'],
    performance: 'moderate',
    performanceNote:
      'Cursors move with transform and are written straight to the DOM; the frame loop runs only while a cursor is still settling. Cost grows with the number of collaborators and the message rate, so throttle sending.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Position updates from other people arriving over a realtime channel',
  difficulty: 'expert',
  techniques: ['Normalised coordinates', 'Throttled presence updates', 'Spring interpolation between samples', 'Idle fade', 'Selection outlines in the person’s colour'],
  cssProperties: ['transform', 'opacity', 'outline', 'pointer-events', 'color-mix()'],
  jsApis: ['Pointer Events', 'ResizeObserver', 'getBoundingClientRect()', 'requestAnimationFrame()'],
  parameters: [
    { key: 'updateInterval', label: 'Update Interval', type: 'number', min: 40, max: 400, step: 10, unit: 'ms', urlKey: 'interval', group: 'Network', description: 'How often position messages arrive; a longer interval makes raw cursors jump more.' },
    { key: 'interpolate', label: 'Interpolation', type: 'boolean', urlKey: 'interpolate', group: 'Smoothing', description: 'Glide between messages instead of jumping to each new position.' },
    { key: 'smoothing', label: 'Smoothing', type: 'number', min: 30, max: 300, step: 10, unit: 'ms', urlKey: 'smoothing', group: 'Smoothing', description: 'Time constant of the interpolation; higher values are smoother but lag further behind.' },
  ],
  defaults,
  presets: [
    { id: 'fast', name: 'Fast network', description: 'Frequent updates, little smoothing needed.', values: { updateInterval: 50, smoothing: 50, interpolate: true } },
    { id: 'typical', name: 'Typical', values: { ...defaults } },
    { id: 'slow', name: 'Poor connection', description: 'Sparse updates bridged by stronger smoothing.', values: { updateInterval: 260, smoothing: 200, interpolate: true } },
    { id: 'raw', name: 'Raw samples', description: 'No interpolation: the cursor jumps with every message.', values: { updateInterval: 150, interpolate: false } },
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
    baselineLabel: 'Raw positions',
    enhancedLabel: 'Interpolated',
    description: 'Without interpolation, remote cursors jump at the rate messages arrive; with it they glide.',
  },
  instruction: 'Move your pointer over the board to start a session and watch the collaborators’ cursors.',
  relatedPatterns: [
    { slug: 'custom-cursor', reason: 'Also replaces the pointer with a spring-driven follower; here the pointers belong to other people.' },
    { slug: 'avatar-stack', reason: 'The presence avatars at the top are an avatar group.' },
    { slug: 'typing-indicator', reason: 'Another lightweight presence signal in collaborative products.' },
    { slug: 'pointer-spotlight', reason: 'Also maps pointer position to a visual response on a surface.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
