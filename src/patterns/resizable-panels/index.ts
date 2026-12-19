import { definePattern } from '@/registry/types'

export type ResizablePanelsConfig = {
  collapseBelow: number
  keyStep: number
  duration: number
  showSizes: boolean
}

export const defaults: ResizablePanelsConfig = {
  collapseBelow: 90,
  keyStep: 16,
  duration: 200,
  showSizes: true,
}

export default definePattern<ResizablePanelsConfig>({
  id: 'resizable-panels',
  slug: 'resizable-panels',
  number: 69,
  name: 'Resizable Panels',
  nameStatus: 'common',
  aliases: ['Split Pane', 'Window Splitter', 'Resizable Split View', 'Draggable Divider'],
  shortDescription: 'Panes separated by draggable, keyboard-operable splitters with limits and snap-to-collapse.',
  description:
    'A workspace is divided into panes by separators the user can drag or operate with the arrow keys. Sizes are limited by minimum and maximum values, a pane dragged below a threshold snaps shut, Enter collapses and restores it and a double-click resets it. Separators follow the WAI-ARIA window splitter pattern.',
  categories: ['layout-components', 'gestures-dragging'],
  tags: ['split pane', 'resizable', 'splitter', 'divider', 'panel', 'ide', 'drag', 'collapse', 'separator'],
  searchKeywords: ['drag to resize sidebar', 'draggable divider between panels', 'resize panes with mouse', 'collapse sidebar by dragging', 'vscode style layout', 'split view with handle'],
  classification: {
    types: ['interaction-pattern', 'component-pattern', 'gesture'],
    triggers: ['drag', 'keyboard', 'double-click'],
    motion: ['layout-animation'],
    platforms: ['desktop', 'pointer', 'keyboard'],
    environments: ['css-js', 'react', 'browser-apis'],
    performance: 'moderate',
    performanceNote: 'Changing a pane’s width triggers layout for that pane and its neighbours on every pointer move. It is cheap with light pane content; heavy content such as maps or canvases should resize more sparingly.',
  },
  interactionLabel: 'Gesture',
  trigger: 'Dragging a separator, arrow keys on a focused separator, Enter, or double-click',
  difficulty: 'advanced',
  techniques: ['Pointer capture', 'Min/max clamping', 'Snap-to-collapse', 'Window splitter semantics', 'Collapse and restore memory', 'ResizeObserver'],
  cssProperties: ['width', 'flex', 'cursor', 'touch-action', 'min-width'],
  jsApis: ['Pointer Events', 'setPointerCapture()', 'ResizeObserver', 'KeyboardEvent', 'aria-valuenow'],
  parameters: [
    { key: 'collapseBelow', label: 'Collapse Threshold', type: 'number', min: 0, max: 140, step: 5, unit: 'px', urlKey: 'collapse', description: 'A pane dragged narrower than this snaps to collapsed; 0 disables collapsing by dragging.' },
    { key: 'keyStep', label: 'Keyboard Step', type: 'number', min: 8, max: 48, step: 4, unit: 'px', urlKey: 'step', description: 'How far an arrow key moves the focused separator.' },
    { key: 'duration', label: 'Collapse Duration', type: 'number', min: 0, max: 400, step: 10, unit: 'ms', urlKey: 'dur', description: 'Length of the width animation for collapse, restore and reset.' },
    { key: 'showSizes', label: 'Size Badge', type: 'boolean', urlKey: 'badge', description: 'Shows a badge with the pane size while a separator is held or focused.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', values: { ...defaults } },
    { id: 'snappy', name: 'Snappy', description: 'Instant collapse and a larger keyboard step.', values: { duration: 0, keyStep: 32 } },
    { id: 'no-collapse', name: 'No collapse', description: 'Panes stop at their minimum size.', values: { collapseBelow: 0 } },
    { id: 'eager', name: 'Eager collapse', description: 'Panes close as soon as they get small.', values: { collapseBelow: 130, duration: 240 } },
  ],
  supports: { playback: true, manual: true, comparison: true, stepThrough: false, seek: false, responsivePreview: false, reducedMotionAlternative: true },
  comparison: {
    baselineLabel: 'Fixed columns',
    enhancedLabel: 'Resizable panels',
    description: 'Fixed columns cannot be adapted to the task; resizable panels let people give the editor, the file list or the preview the space they need.',
  },
  instruction: 'Drag a separator, or focus it and use the arrow keys. Press Enter to collapse or restore, double-click to reset.',
  relatedPatterns: [
    { slug: 'drag-lift', reason: 'Another pointer-capture drag gesture with feedback on the thing being moved.' },
    { slug: 'rubber-band-overscroll', reason: 'Also deals with limits during a drag, there as resistance beyond the edge.' },
    { slug: 'master-detail', reason: 'The list and detail panes of a master–detail layout are often separated by a splitter.' },
    { slug: 'container-query-card', reason: 'Resizing a panel changes container widths that components can respond to.' },
    { slug: 'sliding-indicator', reason: 'Another pattern where a highlighted element follows state in a calm, direct way.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
