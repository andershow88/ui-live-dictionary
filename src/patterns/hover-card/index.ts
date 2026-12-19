import { definePattern } from '@/registry/types'

export type HoverCardConfig = {
  openDelay: number
  closeDelay: number
  bridge: boolean
}

export const defaults: HoverCardConfig = { openDelay: 400, closeDelay: 250, bridge: true }

export default definePattern<HoverCardConfig>({
  id: 'hover-card',
  slug: 'hover-card',
  number: 56,
  name: 'Hover Card',
  nameStatus: 'common',
  aliases: ['Profile Preview Card', 'User Hover Card', 'Hover Preview Card', 'Mention Preview'],
  shortDescription: 'A rich preview that opens when you rest on a link or avatar, with delays that let the pointer reach it.',
  description:
    'A hover card previews the content behind a link, such as a user profile behind an @mention. It opens after an open delay, stays open while the pointer travels into it thanks to a close delay and a hover bridge, opens on keyboard focus too, and dismisses with Escape. It only adds detail: everything needed to understand the page is visible without it.',
  categories: ['overlays-popovers', 'hover-pointer'],
  tags: ['hover card', 'preview', 'profile', 'mention', 'delay', 'hover bridge', 'link preview'],
  searchKeywords: [
    'profile card when hovering a username',
    'preview a link on hover',
    'card that appears when hovering a mention',
    'hover popup that stays open when moving the mouse into it',
    'user preview on avatar hover',
    'link preview with delay',
  ],
  classification: {
    types: ['component-pattern', 'interaction-pattern'],
    triggers: ['hover', 'focus', 'keyboard'],
    motion: ['opacity', 'translation'],
    platforms: ['desktop', 'pointer', 'keyboard'],
    environments: ['react', 'css-js'],
    performance: 'lightweight',
    performanceNote: 'A single card element is reused for every trigger and positioned with a transform; timers exist only while a pointer is on a trigger or the card.',
  },
  interactionLabel: 'Pointer Interaction',
  trigger: 'Pointer resting on a link or avatar (after the open delay), or keyboard focus on the link',
  difficulty: 'intermediate',
  techniques: ['Open and close delays', 'Hover bridge', 'Hoverable content', 'Focus-triggered preview', 'Escape to dismiss', 'Single shared card'],
  cssProperties: ['transform', 'opacity', 'visibility', 'pointer-events', 'padding'],
  jsApis: ['Pointer Events', 'focus / blur events', 'getBoundingClientRect()', 'KeyboardEvent.key'],
  parameters: [
    { key: 'openDelay', label: 'Open Delay', type: 'number', min: 0, max: 1000, step: 50, unit: 'ms', urlKey: 'open', description: 'How long the pointer must rest on a trigger before the card opens.' },
    { key: 'closeDelay', label: 'Close Delay', type: 'number', min: 0, max: 800, step: 50, unit: 'ms', urlKey: 'close', description: 'Grace period after the pointer leaves, so it can travel into the card.' },
    { key: 'bridge', label: 'Hover Bridge', type: 'boolean', urlKey: 'bridge', description: 'A transparent area between trigger and card that counts as part of the card.' },
  ],
  defaults,
  presets: [
    { id: 'standard', name: 'Standard', values: { ...defaults } },
    { id: 'quick', name: 'Quick', description: 'Opens sooner, closes sooner.', values: { openDelay: 200, closeDelay: 150 } },
    { id: 'deliberate', name: 'Deliberate', description: 'Needs a longer rest; very forgiving on the way in.', values: { openDelay: 700, closeDelay: 400 } },
    { id: 'no-bridge', name: 'Delay Only', description: 'Close delay but no bridge: the gap is a dead zone.', values: { bridge: false, closeDelay: 120 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'No delays',
    enhancedLabel: 'Delays + bridge',
    description: 'The baseline opens instantly on enter and closes instantly on leave with a gap before the card, so the card flickers as the pointer crosses names and closes before it can be reached.',
  },
  instruction: 'Rest the pointer on an @mention, move into the card and press Follow; or Tab to a name.',
  relatedPatterns: [
    { slug: 'tooltip', reason: 'The lightweight sibling: text only, with the same open-delay and skip-delay logic.' },
    { slug: 'popover', reason: 'Click-triggered, interactive and anchored; use it when the content must not depend on hover.' },
    { slug: 'avatar-stack', reason: 'Avatars are a typical hover-card trigger.' },
    { slug: 'hover-feedback', reason: 'Simple hover response on the trigger itself; the card is the heavier follow-up.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
