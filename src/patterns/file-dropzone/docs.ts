import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { FileDropzoneConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A file drop zone is an upload area that accepts files dragged in from the desktop, and offers a visible “Browse files” button as the alternative. It reacts while the file is still being dragged, validates what it receives, and reports per-file progress, success and errors.',
    howItWorks:
      'The zone listens for dragenter, dragover, dragleave and drop. dragover must call preventDefault() or the browser will not allow a drop. While a file is over the zone it switches to an accept or reject style; the types of dragged items are readable during the drag, while names and sizes only become available on drop. On drop (or when the label-associated <input type="file"> changes) the code reads only name, type and size, validates them, and starts an upload for every valid file. Each row shows progress with Cancel, a success check, or an error with Retry.',
    trigger: 'Dragging files over the zone, or activating the “Browse files” button.',
    whyUseful:
      'Dropping is the fastest way to add many files. Immediate feedback while hovering, clear rejection reasons and a recoverable error state turn a fragile step into a predictable one.',
    userExperience:
      'The zone tints blue when the dragged file is welcome and red when it is not, and says why. After the drop every file has its own row that moves from progress to a check mark or to a message with a Retry button.',
    commonlyUsed: ['Attaching files to messages and tickets', 'Uploading assets to a media library', 'Importing CSV or spreadsheet data', 'Avatar and cover-image pickers'],
  },
  technical: {
    animationProperties: ['background-color and border-color on the zone', 'width of the progress fill', 'transform on the dragged item (demo only)'],
    implementationTechniques: [
      'HTML Drag and Drop events (dragenter, dragover, dragleave, drop) on the zone element',
      'event.preventDefault() in dragover so dropping is allowed',
      'A dragenter/dragleave counter (or a relatedTarget check) because both events also fire for child elements',
      'dataTransfer.items for the item types during the drag, dataTransfer.files on drop',
      'A visually hidden <input type="file" multiple accept="…"> with an associated <label> as the keyboard-accessible alternative',
      'Client-side validation of type and size before an upload starts, with the rule repeated on the server',
      'A polite live region for results, role="progressbar" with aria-valuenow per upload',
    ],
    suggestedTiming: 'State changes on the zone should be immediate (under 100 ms); keep colour transitions to about 150 ms. Show progress as soon as an upload begins.',
    suggestedEasing: 'Linear for progress fills; ease-out for short colour or transform transitions.',
    performance: [
      'Update progress at most once per frame and avoid re-rendering the whole list for one row.',
      'Reading File.name, File.type and File.size is cheap; do not read file contents unless you need them (use Blob.slice() or streams for large files).',
      'Upload with fetch or XMLHttpRequest and an AbortController so Cancel really stops the request.',
    ],
    accessibility: [
      'Dragging is never the only way: the Browse button (a real file input behind a label) must work from the keyboard and give a visible focus indicator.',
      'Do not communicate accept or reject by colour alone: change the heading text and icon too.',
      'Announce results (“Brand Guidelines.pdf uploaded”, “setup-helper.exe rejected: EXE files aren’t supported”) in a polite live region.',
      'Give each progress bar an accessible name that includes the file name, and every Cancel/Retry button a text label.',
      'Validate on the server as well: the accept attribute and client checks are conveniences, not security.',
    ],
    compatibility: [
      'HTML drag and drop and the File API are broadly available in desktop browsers; touch devices usually offer the file picker instead of dragging files in.',
      'Dragging files out of the operating system onto a page that does not handle drop makes the browser open the file; handle it deliberately or keep the zone large and obvious.',
    ],
  },
  bestPractices: {
    whenToUse: ['Users add several files at a time', 'Files come from the desktop or another window', 'An upload can fail or be slow enough to need visible progress'],
    whenNotToUse: ['A single small attachment on a mobile-first form, where a plain file input is enough', 'Flows where the file cannot be validated or previewed before sending'],
    recommendedBehavior: [
      'State the accepted types and the size limit inside the zone before the user drags anything',
      'Change the zone while a file is over it, and explain a rejection immediately',
      'Keep rejected files visible with a reason instead of silently ignoring them',
      'Offer Retry for transient failures and Cancel for running uploads',
      'Keep the “Browse files” button visible at all times',
    ],
    commonMistakes: [
      'Forgetting preventDefault() in dragover, so drop never fires',
      'Flickering highlights caused by dragleave firing when the pointer enters a child element',
      'Showing only a spinner, with no per-file progress or error recovery',
      'Making the zone mouse-only and hiding the browse alternative',
      'Trusting the client-side type and size checks',
    ],
    mobile: ['Most mobile browsers cannot drag files in from other apps, so the Browse button has to carry the experience.', 'Make the whole zone and its button comfortable touch targets.'],
    reducedMotion: 'The dragged card in the demo no longer tilts or glides back, and the zone changes colour instantly. Accept and reject are also communicated by text and icon, and progress is a plain bar, so nothing depends on motion.',
  },
  useCases: [
    { context: 'Project management', example: 'Attaching specs and screenshots to a task.' },
    { context: 'Cloud storage', example: 'Dropping folders and documents into a shared drive.' },
    { context: 'Data tools', example: 'Importing a CSV with immediate format and size validation.' },
  ],
  references: [
    { title: 'HTML Drag and Drop API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API', source: 'MDN' },
    { title: 'File API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/File_API', source: 'MDN' },
    { title: '<input type="file">', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/file', source: 'MDN' },
    { title: 'Understanding Dragging Movements (WCAG 2.2)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html', source: 'W3C' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
  ],
}

function implementation(config: FileDropzoneConfig): ImplementationExample[] {
  const { maxSizeMb, speed, simulateError } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A drop zone with validation, a keyboard-accessible Browse button and per-file status. Replace the simulated upload with a real request.',
      code: `import { useId, useRef, useState } from 'react'

const MAX_SIZE_MB = ${maxSizeMb}
const ACCEPT = ['application/pdf', 'image/png', 'image/jpeg']

type Upload = { id: number; name: string; status: 'uploading' | 'done' | 'error' | 'canceled' | 'rejected'; progress: number; reason?: string }

function validate(file: File): string | null {
  if (!ACCEPT.includes(file.type)) return 'This file type isn’t supported'
  if (file.size > MAX_SIZE_MB * 1024 * 1024) return \`Larger than \${MAX_SIZE_MB} MB\`
  return null
}

export function FileDropzone({ onUpload }: { onUpload: (file: File, onProgress: (p: number) => void, signal: AbortSignal) => Promise<void> }) {
  const inputId = useId()
  const [over, setOver] = useState<'accept' | 'reject' | null>(null)
  const [uploads, setUploads] = useState<Upload[]>([])
  const depth = useRef(0)            // dragenter/dragleave also fire for children
  const nextId = useRef(1)
  const controllers = useRef(new Map<number, AbortController>())
  const files = useRef(new Map<number, File>())   // kept so that Retry can send the same file again

  async function start(file: File, retryId?: number) {
    const id = retryId ?? nextId.current++
    const reason = validate(file)
    if (reason) return setUploads((u) => [...u, { id, name: file.name, status: 'rejected', progress: 0, reason }])
    const controller = new AbortController()
    controllers.current.set(id, controller)
    files.current.set(id, file)
    setUploads((u) => (retryId === undefined ? [...u, { id, name: file.name, status: 'uploading', progress: 0 }] : u.map((x) => (x.id === id ? { ...x, status: 'uploading', progress: 0 } : x))))
    try {
      await onUpload(file, (progress) => setUploads((u) => u.map((x) => (x.id === id ? { ...x, progress } : x))), controller.signal)
      setUploads((u) => u.map((x) => (x.id === id ? { ...x, status: 'done', progress: 100 } : x)))
    } catch {
      const status = controller.signal.aborted ? 'canceled' : 'error'
      setUploads((u) => u.map((x) => (x.id === id ? { ...x, status } : x)))
    } finally {
      controllers.current.delete(id)
    }
  }

  const hasFiles = (e: React.DragEvent) => e.dataTransfer.types.includes('Files')

  return (
    <div
      role="group"
      aria-label="Upload files"
      onDragEnter={(e) => {
        if (!hasFiles(e)) return
        e.preventDefault()
        depth.current++
        // Item types are readable during the drag; names and sizes are not.
        const items = [...e.dataTransfer.items].filter((i) => i.kind === 'file')
        setOver(items.length && items.every((i) => i.type && !ACCEPT.includes(i.type)) ? 'reject' : 'accept')
      }}
      onDragOver={(e) => { if (hasFiles(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy' } }}
      onDragLeave={() => { if (--depth.current <= 0) { depth.current = 0; setOver(null) } }}
      onDrop={(e) => {
        e.preventDefault()
        depth.current = 0
        setOver(null)
        ;[...e.dataTransfer.files].forEach(start)
      }}
      data-over={over ?? undefined}
      className="dropzone"
    >
      <p>{over === 'accept' ? 'Release to upload' : over === 'reject' ? 'Can’t upload this file' : 'Drop files to upload'}</p>
      <input id={inputId} type="file" multiple accept=".pdf,.png,.jpg,.jpeg" className="sr-only peer"
             onChange={(e) => { [...(e.target.files ?? [])].forEach(start); e.target.value = '' }} />
      <label htmlFor={inputId} className="button peer-focus-visible:ring-2">Browse files</label>

      <ul aria-label="Uploads">
        {uploads.map((u) => (
          <li key={u.id}>
            {u.name}
            {u.status === 'uploading' && (
              <>
                <div role="progressbar" aria-label={\`Uploading \${u.name}\`} aria-valuenow={Math.round(u.progress)} aria-valuemin={0} aria-valuemax={100} />
                <button type="button" onClick={() => controllers.current.get(u.id)?.abort()}>Cancel</button>
              </>
            )}
            {u.status === 'error' && <button type="button" onClick={() => { const file = files.current.get(u.id); if (file) void start(file, u.id) }}>Retry</button>}
            {u.status === 'canceled' && <span>Canceled</span>}
            {u.status === 'rejected' && <span>{u.reason}</span>}
          </li>
        ))}
      </ul>
      <div role="status" aria-live="polite" className="sr-only">{/* announce completed, failed and rejected files */}</div>
    </div>
  )
}`,
      notes: [
        `The demo simulates uploads locally at about ${speed} MB/s${simulateError ? ' and makes one file fail once so that Retry can be shown' : ''}. Nothing is sent anywhere.`,
        'Always validate type, size and content on the server as well.',
      ],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'The zone states are driven by a data attribute so they can be styled without extra classes.',
      code: `.dropzone {
  display: grid;
  place-items: center;
  gap: 8px;
  min-height: 150px;
  padding: 16px;
  border: 2px dashed var(--border);
  border-radius: 12px;
  background: color-mix(in oklab, var(--muted) 50%, transparent);
  transition: background-color 150ms ease-out, border-color 150ms ease-out;
}
.dropzone[data-over='accept'] {
  border-color: var(--accent-blue);
  background: color-mix(in oklab, var(--accent-blue) 10%, transparent);
}
.dropzone[data-over='reject'] {
  border-color: var(--destructive);
  background: color-mix(in oklab, var(--destructive) 10%, transparent);
}
@media (prefers-reduced-motion: reduce) {
  .dropzone { transition: none; }
}`,
    },
  ]
}

function prompt(config: FileDropzoneConfig): string {
  return `Build a file drop zone for uploads in React and TypeScript.

Accept PDF, PNG and JPG files up to ${config.maxSizeMb} MB. Show this rule inside the zone before the user drags anything.

Drag and drop: handle dragenter, dragover, dragleave and drop on the zone element. Call preventDefault() in dragenter and dragover (otherwise drop never fires) and ignore drags that do not contain files. Use a counter so dragleave events from child elements do not flicker the state. While a file is over the zone, switch to an accept state (blue tint, “Release to upload”) or a reject state (red tint, an icon change and the reason) — the types of dragged items are readable during the drag, names and sizes only on drop. On drop read only name, type and size from each File.

Alternative path: always show a “Browse files” button implemented as a <label> for a visually hidden <input type="file" multiple accept=".pdf,.png,.jpg,.jpeg"> with a visible focus ring, so the whole flow works from the keyboard and on touch devices.

After files arrive, validate each one. Rejected files stay in the list with a short reason and a remove button. Valid files start an upload (simulated at about ${config.speed} MB/s in the demo; use fetch or XMLHttpRequest with an AbortController in production). Each row shows a progress bar (role="progressbar" with aria-valuenow and a name containing the file name), a Cancel button while uploading, a success check when done, and ${config.simulateError ? 'an error message plus a Retry button if the upload is interrupted (the demo makes one file fail once)' : 'an error message plus a Retry button if the upload fails'}.

Accessibility: announce results in a polite live region, never rely on colour alone, give every button a text label, and keep targets at least 24 by 24 px. Respect prefers-reduced-motion by removing movement and keeping instant colour changes. Validate type and size on the server too.

Design: a dashed rounded zone, calm neutral colours from the design tokens, compact rows with file icon, name, size and status.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<FileDropzoneConfig>)
