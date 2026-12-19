import { definePattern } from '@/registry/types'

export type FileDropzoneConfig = {
  maxSizeMb: number
  speed: number
  simulateError: boolean
}

export const defaults: FileDropzoneConfig = {
  maxSizeMb: 25,
  speed: 5,
  simulateError: true,
}

export default definePattern<FileDropzoneConfig>({
  id: 'file-dropzone',
  slug: 'file-dropzone',
  number: 46,
  name: 'File Drop Zone',
  nameStatus: 'common',
  aliases: ['Drag and Drop File Upload', 'File Upload Dropzone', 'Drop Files Here', 'Drag and Drop Uploader'],
  shortDescription: 'An upload area that reacts to dragged files, validates them and shows progress, errors and Retry.',
  description:
    'Files dragged over the zone switch it to an accept or reject style with a reason before anything is dropped. After the drop every file gets its own row with progress and Cancel, then a success check or an error with Retry. A Browse files button backed by a real file input keeps the flow usable from the keyboard.',
  categories: ['forms-input', 'gestures-dragging', 'feedback-status'],
  tags: ['upload', 'drag and drop', 'file input', 'validation', 'progress', 'dropzone', 'retry', 'drag over', 'attachments'],
  searchKeywords: [
    'drag and drop file upload',
    'drop files here to upload',
    'upload area with progress',
    'file upload with validation',
    'drag files onto page',
    'upload zone accept reject',
    'browse files button',
    'attach files drag and drop',
  ],
  classification: {
    types: ['component-pattern', 'gesture', 'feedback-pattern'],
    triggers: ['drag', 'selection', 'state-change'],
    motion: ['color-transition', 'translation'],
    platforms: ['desktop', 'pointer', 'keyboard'],
    environments: ['react', 'browser-apis', 'css-js'],
    performance: 'lightweight',
    performanceNote:
      'Drag events fire frequently, but the zone only toggles a state attribute. Reading name, type and size of a File is cheap; reading contents is not, so large files should be streamed or sliced.',
  },
  interactionLabel: 'Gesture',
  trigger: 'Dragging a file over the zone, or activating Browse files',
  difficulty: 'intermediate',
  techniques: ['HTML Drag and Drop events', 'dragenter/dragleave counter', 'Client-side validation', 'Visually hidden file input with a label', 'Per-file upload state machine'],
  cssProperties: ['border-style', 'background-color', 'transition', 'width'],
  jsApis: ['DragEvent.dataTransfer', 'DataTransferItemList', 'File API', 'input type="file"', 'AbortController'],
  parameters: [
    { key: 'maxSizeMb', label: 'Size limit', type: 'number', min: 5, max: 100, step: 5, unit: '' , urlKey: 'max', description: 'Largest file in megabytes the zone accepts.' },
    { key: 'speed', label: 'Simulated speed', type: 'number', min: 2, max: 20, step: 1, unit: '', urlKey: 'speed', description: 'How fast the local upload simulation runs, in megabytes per second.' },
    { key: 'simulateError', label: 'Simulate an error', type: 'boolean', urlKey: 'error', description: 'Makes “Brand Guidelines.pdf” fail once so the Retry state appears.' },
  ],
  defaults,
  presets: [
    { id: 'balanced', name: 'Balanced', description: '25 MB limit, one simulated error.', values: { ...defaults } },
    { id: 'strict', name: 'Strict', description: 'A small limit rejects more files.', values: { maxSizeMb: 5, speed: 5, simulateError: true } },
    { id: 'generous', name: 'Generous', description: 'A high limit and a fast, error-free upload.', values: { maxSizeMb: 100, speed: 15, simulateError: false } },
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
    baselineLabel: 'Bare file input',
    enhancedLabel: 'Drop zone',
    description: 'A bare “Choose file” input gives no feedback while dragging, no validation and no progress; the drop zone does all three.',
  },
  instruction: 'Drag a file card onto the zone, drop a real file from your desktop, or use Browse files.',
  relatedPatterns: [
    { slug: 'drag-lift', reason: 'The same pointer-drag technique with capture, applied to reordering.' },
    { slug: 'button-to-progress', reason: 'Progress and completion states for a long-running action.' },
    { slug: 'toast-stack', reason: 'Often used to report upload results outside the list.' },
    { slug: 'list-item-removal', reason: 'Rejected or canceled rows are removed from the list in the same way.' },
  ],
  addedAt: '2026-12-18',
  updatedAt: '2026-12-18',
  demo: () => import('./demo'),
  docs: () => import('./docs'),
})
