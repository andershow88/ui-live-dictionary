import { definePattern } from '@/registry/types'

export type FeatureHotspotConfig = {
  pulses: number
  pulseMs: number
  beaconSize: number
}

export const defaults: FeatureHotspotConfig = {
  pulses: 3,
  pulseMs: 1400,
  beaconSize: 10,
}

export default definePattern<FeatureHotspotConfig>({
  id: 'feature-hotspot',
  slug: 'feature-hotspot',
  number: 89,
  name: 'Feature Hotspot',
  nameStatus: 'common',
  aliases: ['Beacon', 'Pulsing Hotspot', 'Feature Beacon', 'New Feature Dot'],
  shortDescription: 'A pulsing beacon on a new control opens a short explanation, then disappears for good.',
  description:
    'A small beacon sits on the corner of a new toolbar button, pulses a limited number of times and then rests as a steady dot. Activating the beacon or the button opens a compact popover that explains the feature; “Got it” removes the beacon permanently. Only one hotspot is shown at a time.',
  categories: ['onboarding-guidance', 'microinteractions'],
  tags: ['onboarding', 'beacon', 'hotspot', 'pulse', 'new feature', 'popover', 'discovery', 'attention'],
  searchKeywords: [
    'pulsing dot on new feature',
    'new feature beacon',
    'highlight new button',
    'what is new hint',
    'tooltip for new feature with got it',
    'attention pulse finite',
  ],
  classification: {
    types: ['microinteraction', 'component-pattern'],
    triggers: ['click', 'keyboard', 'page-load'],
    motion: ['scale', 'opacity'],
    platforms: ['cross-platform'],
    environments: ['css-js', 'react', 'waapi'],
    performance: 'lightweight',
    performanceNote:
      'The pulse animates transform and opacity of one small element and runs a fixed number of times, after which no animation is left running.',
  },
  interactionLabel: 'Feedback',
  trigger: 'Activating the beacon or the feature button; “Got it” or Escape to close',
  difficulty: 'beginner',
  techniques: ['Finite pulse animation', 'Beacon as an accessibly named button', 'Anchored popover with focus management', 'Seen-flag so the beacon never returns', 'Static ring for reduced motion'],
  cssProperties: ['animation-iteration-count', 'transform', 'opacity', '@keyframes', 'box-shadow'],
  jsApis: ['Element.animate()', 'HTMLElement.focus()', 'localStorage', 'KeyboardEvent'],
  parameters: [
    { key: 'pulses', label: 'Pulse Count', type: 'number', min: 1, max: 6, step: 1, unit: '', urlKey: 'pulses', description: 'How many times the beacon pulses before it rests as a steady dot.' },
    { key: 'pulseMs', label: 'Pulse Duration', type: 'number', min: 800, max: 2400, step: 100, unit: 'ms', urlKey: 'pulse', description: 'Duration of one pulse.' },
    { key: 'beaconSize', label: 'Beacon Size', type: 'number', min: 8, max: 16, step: 1, unit: 'px', urlKey: 'size', description: 'Diameter of the visible dot; the touch target stays 24 px.' },
  ],
  defaults,
  presets: [
    { id: 'subtle', name: 'Subtle', description: 'Two quick pulses, small dot.', values: { pulses: 2, pulseMs: 1100, beaconSize: 8 } },
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'attentive', name: 'Attentive', description: 'More pulses with a larger dot.', values: { pulses: 5, pulseMs: 1600, beaconSize: 12 } },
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
    baselineLabel: 'NEW badge only',
    enhancedLabel: 'Feature hotspot',
    description: 'A badge says something is new; the hotspot also explains it, once, and then gets out of the way.',
  },
  instruction: 'Click the pulsing beacon (or the Smart align button), then press “Got it”.',
  relatedPatterns: [
    { slug: 'product-tour', reason: 'A fuller guided introduction; the hotspot is the lightweight, single-feature alternative.' },
    { slug: 'onboarding-checklist', reason: 'Another onboarding aid; hotspots introduce controls while the checklist tracks setup tasks.' },
    { slug: 'confirmation-pulse', reason: 'Also a short pulse used as a cue, with a finite duration.' },
    { slug: 'hover-feedback', reason: 'Both give feedback on a control; the hotspot explanation opens on activation, never on hover alone.' },
    { slug: 'popover', reason: 'The general pattern behind the panel the beacon opens: content anchored to its trigger.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
