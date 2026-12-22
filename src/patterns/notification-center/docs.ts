import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { NotificationCenterConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A notification center is a persistent inbox for system and social events, usually opened from a bell button that carries an unread badge. Unlike a toast, it keeps messages until the user has seen and dealt with them.',
    howItWorks:
      'The bell shows the number of unread items (capped, for example “9+”). Opening it reveals a panel with notifications grouped by time (Today, Earlier). Unread items carry a dot; clicking an item marks it as read and the badge count drops. “Mark all as read” clears everything, tabs filter the list (All, Mentions), and a notification that arrives while the panel is open is inserted at the top with a short highlight and announced politely to assistive technology.',
    trigger: 'Opening the bell, or an event arriving from the server (push, polling, a live connection).',
    whyUseful:
      'Transient toasts disappear and anything the user missed is lost. A notification center turns events into a durable queue the user can process on their own schedule, and the badge tells them whether it is worth looking.',
    userExperience: 'A calm, glanceable count on the bell; a list that keeps its order and state; no pressure to react at the moment something arrives.',
    commonlyUsed: ['Collaboration and project tools', 'Social and community products', 'Developer platforms (builds, reviews, mentions)', 'Admin consoles with system alerts'],
  },
  technical: {
    animationProperties: ['transform (badge pop, insertion offset)', 'opacity', 'background-color (highlight fade)', 'transform via FLIP for list reflow'],
    implementationTechniques: [
      'State: a list of notifications with an unread flag, a group derived from the timestamp, and a derived unread count.',
      'Badge: cap the displayed number (min(count, max) with a “+”) and put the same value in the button’s accessible name, for example “Notifications, 9+ unread”: the visible badge text must be contained in the name (WCAG label in name). Hide the badge element itself from assistive technology to avoid double announcements.',
      'Mark as read on click/activation (and optionally when the item has been in view for a moment); offer an explicit “Mark all as read”.',
      'Insert incoming items at the top of their group. Animate the reflow with FLIP and highlight the new row with a background that fades out.',
      'Announce arrivals in a polite live region (role="status" or aria-live="polite") with a short sentence; do not move focus.',
      'In production use a non-modal popover or dialog (the Popover API or a library) anchored to the bell; this demo keeps the panel inside its canvas.',
    ],
    suggestedTiming: 'Badge pop 250–350 ms; insertion 300 ms; highlight fade 1.5–2.5 s so that it is noticed but not distracting.',
    suggestedEasing: 'ease-out for entrances; ease-out for the highlight fade.',
    performance: [
      'Only the changed rows animate; the highlight and the reflow use transforms and a background-color transition on one element.',
      'For long histories virtualise the list or paginate older items.',
    ],
    accessibility: [
      'The bell is a button with aria-expanded and aria-controls and an accessible name that contains the (capped) unread count shown in the badge.',
      'Unread is not conveyed by the dot alone: include visually hidden text such as “Unread”, and consider bold weight as an additional cue.',
      'Tabs follow the WAI-ARIA tabs pattern (arrow keys switch tabs, selected tab has aria-selected="true").',
      'Escape closes the panel and returns focus to the bell in a real implementation.',
      'New arrivals are announced politely and never steal focus.',
    ],
    compatibility: ['The Popover API is the platform route for a real panel; feature-detect it and fall back to a positioned element where it is unavailable.'],
  },
  bestPractices: {
    whenToUse: ['Events the user may want to review later', 'Products with several event sources (mentions, comments, system messages)', 'When missing a message has a real cost'],
    whenNotToUse: ['Pure confirmations of the user’s own action (use a toast or inline feedback)', 'Events that are urgent and blocking (use an alert or dialog)', 'Very low-value noise that would flood the list'],
    recommendedBehavior: [
      'Group by time and keep a stable order, newest first.',
      'Make the unread state obvious but quiet, and make read/unread reversible where it matters.',
      'Keep the badge honest: it should clear when the user has really dealt with the items.',
      'Let users filter and mark everything as read in one action.',
    ],
    commonMistakes: [
      'A badge that never clears or counts things the user cannot find in the list',
      'Marking everything as read just because the panel opened, so the user loses track',
      'Announcing every arrival assertively, interrupting screen-reader users',
      'Using colour alone to separate read from unread',
    ],
    mobile: ['On small screens present the center as a full page or sheet with larger rows; keep the badge on the tab bar or header icon.'],
    reducedMotion: 'The badge pop and the insertion slide are replaced by a short opacity change, and the arriving row is still highlighted with a background colour that fades; the text “Just now”, the unread dot and the live-region announcement carry the information.',
  },
  useCases: [
    { context: 'Team workspace', example: 'Mentions and comments collect in one inbox with an unread count on the bell.' },
    { context: 'Code hosting and CI', example: 'Review requests and build results arrive as persistent notifications.' },
    { context: 'Admin dashboard', example: 'System alerts such as storage limits stay visible until acknowledged.' },
  ],
  references: [
    { title: 'Apple Human Interface Guidelines: Notifications', url: 'https://developer.apple.com/design/human-interface-guidelines/notifications', source: 'Apple HIG' },
    { title: 'Material Design 3: Badges', url: 'https://m3.material.io/components/badges/overview', source: 'Material Design' },
    { title: 'Live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'Tabs pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/', source: 'WAI-ARIA APG' },
    { title: 'Popover API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API', source: 'MDN' },
  ],
}

export function implementation(config: NotificationCenterConfig): ImplementationExample[] {
  const { badgeMax, highlight, animateBadge } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'Bell with a capped badge and an accurate accessible name, a grouped list, mark-as-read and a polite announcement for new arrivals.',
      code: `import { useEffect, useState } from 'react'

type Note = { id: number; who: string; text: string; unread: boolean; group: 'today' | 'earlier' }

const BADGE_MAX = ${badgeMax}
const HIGHLIGHT_MS = ${highlight}

const BellIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
)

export function NotificationBell({ initial }: { initial: Note[] }) {
  const [notes, setNotes] = useState(initial)
  const [open, setOpen] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const [freshId, setFreshId] = useState<number | null>(null)
  const unread = notes.filter((n) => n.unread).length

  // The highlight is an attribute that goes away again once its animation has run.
  useEffect(() => {
    if (freshId === null) return
    const id = setTimeout(() => setFreshId(null), HIGHLIGHT_MS + 100)
    return () => clearTimeout(id)
  }, [freshId])

  function receive(note: Note) {
    setNotes((current) => [note, ...current])
    setFreshId(note.id)
    setAnnouncement(\`New notification: \${note.who} \${note.text}\`)
  }

  return (
    <div style={{ position: 'relative' }}>
      <button aria-label={\`Notifications, \${unread > BADGE_MAX ? \`\${BADGE_MAX}+\` : unread} unread\`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <BellIcon />
        {unread > 0 && <span key={unread} aria-hidden className="badge"${animateBadge ? ' data-changed' : ''}>{unread > BADGE_MAX ? \`\${BADGE_MAX}+\` : unread}</span>}
      </button>

      {open && (
        <section aria-label="Notifications" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
          <button onClick={() => setNotes((all) => all.map((n) => ({ ...n, unread: false })))} disabled={unread === 0}>Mark all as read</button>
          {(['today', 'earlier'] as const).map((group) => (
            <div key={group} role="group" aria-label={group === 'today' ? 'Today' : 'Earlier'}>
              <h3>{group === 'today' ? 'Today' : 'Earlier'}</h3>
              {notes.filter((n) => n.group === group).map((n) => (
                <button key={n.id} className="note" data-new={n.id === freshId ? '' : undefined} onClick={() => setNotes((all) => all.map((x) => (x.id === n.id ? { ...x, unread: false } : x)))}>
                  <strong>{n.who}</strong> {n.text}
                  {n.unread && <span className="sr-only">Unread</span>}
                </button>
              ))}
            </div>
          ))}
        </section>
      )}
      <div role="status" aria-live="polite" className="sr-only">{announcement}</div>
    </div>
  )
}`,
      notes: ['The badge is aria-hidden because the button’s name already contains the count.', 'The live region must exist before the first announcement is written.'],
    },
    {
      id: 'css',
      label: 'CSS (badge and highlight)',
      language: 'css',
      explanation: 'The two animations used by the pattern: the badge pop (retrigger with Element.animate or by toggling a class) and the highlight that fades on a newly inserted row.',
      code: `.badge { transform-origin: center; }
${animateBadge ? `.badge[data-changed] { animation: badge-pop 320ms cubic-bezier(0.22, 1, 0.36, 1); }
@keyframes badge-pop {
  from { transform: scale(0.6); }
  60%  { transform: scale(1.18); }
  to   { transform: scale(1); }
}
` : '/* Badge pop disabled: the number changes without animation. */\n'}
.note[data-new] { animation: note-in ${highlight}ms ease-out; }
@keyframes note-in {
  0%   { opacity: 0; transform: translateY(-10px); background-color: color-mix(in oklab, var(--accent-blue) 20%, transparent); }
  22%  { opacity: 1; transform: none; background-color: color-mix(in oklab, var(--accent-blue) 20%, transparent); }
  55%  { background-color: color-mix(in oklab, var(--accent-blue) 20%, transparent); }
  100% { background-color: transparent; }
}

@media (prefers-reduced-motion: reduce) {
  .badge[data-changed] { animation: none; }
  .note[data-new] { animation-name: note-highlight; }
  @keyframes note-highlight {
    0%, 80% { background-color: color-mix(in oklab, var(--accent-blue) 20%, transparent); }
    100% { background-color: transparent; }
  }
}`,
    },
  ]
}

export function prompt(config: NotificationCenterConfig): string {
  const { badgeMax, highlight, animateBadge } = config
  return `Implement a notification center: a bell button in an application header with an unread badge and a panel of grouped notifications.

Bell and badge
- The badge shows the unread count and caps at "${badgeMax}+". ${animateBadge ? 'When the count changes the badge pops (scale 0.6 → 1.18 → 1 over about 320 ms).' : 'The count changes without animation.'} It disappears at zero.
- The bell is a button with aria-expanded and aria-controls, and its accessible name includes the same capped count as the badge, for example "Notifications, 9+ unread". The badge element itself is aria-hidden.

Panel
- Header "Notifications" with a "Mark all as read" button (disabled when nothing is unread), and All / Mentions tabs that follow the WAI-ARIA tabs pattern.
- Notifications are grouped under "Today" and "Earlier", newest first. Each item has an icon, the actor in bold, the message, a relative time, and for unread items a blue dot with visually hidden text "Unread". Activating an item marks it as read.
- A notification arriving while the panel is open is inserted at the top of Today. Existing rows move with a FLIP animation, the new row slides in and has a blue background that fades out over ${highlight} ms. Announce it in a polite live region ("New notification: …"); never move focus.
- Escape closes the panel.

Contrast with toasts: transient toasts alone lose missed messages; the center keeps them.

Accessibility and performance
- Unread must not be indicated by colour alone. Targets are at least 24 × 24 px with visible focus.
- With prefers-reduced-motion: reduce, replace the pop and slide with a short opacity change and keep the fading highlight.
- Animate transform, opacity and background-color only.

Final result: a calm, durable inbox with an honest badge.`
}
