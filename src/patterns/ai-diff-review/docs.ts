import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { AiDiffReviewConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'AI edit review presents generated changes to existing text as an inline diff that the user can accept or reject one by one, instead of silently replacing the text. Removed words and inserted words are marked in the text itself, and the document settles into clean prose once every change has a decision.',
    howItWorks:
      'The assistant returns edits as a list of changes (position, removed text, inserted text). The editor renders the original text with each change as a deletion followed by an insertion. One change is active at a time; accepting it keeps the inserted text, rejecting it keeps the original. Buttons and keyboard shortcuts move between changes and decide them individually or all at once. When no change is pending, the marks fade out and an Undo control restores the original text.',
    trigger: 'The user asks the assistant to improve or rewrite a selection; the result arrives as proposed edits.',
    whyUseful:
      'People stay in control of their own text. A small, precise diff is faster to check than rereading a rewritten paragraph, a wrong suggestion is rejected without losing the good ones, and nothing changes without a decision.',
    userExperience: 'A paragraph lights up with a handful of marked edits. The writer steps through them, keeps most, rejects one, and ends with a clean paragraph and a way to undo.',
    commonlyUsed: ['Writing assistants in documents and email', 'Code review suggestions and refactoring tools', 'Translation and tone adjustment', 'Grammar and style checkers'],
  },
  technical: {
    animationProperties: ['background-color (marks fade out when a change is settled)', 'box-shadow (active change outline)', 'opacity'],
    implementationTechniques: [
      'Represent the result as segments: unchanged text and changes with { removed, inserted }. Compute them with a word-level diff of the original and the new text, or receive them from the model as structured edits.',
      'Render each change as <del> followed by <ins>; style them with a background and a text decoration, and add visually hidden “deleted:” and “inserted:” text so the meaning does not depend on colour.',
      'Keep a decision per change (pending, accepted, rejected). The displayed text is derived from the decisions, so every state is consistent and Undo simply restores the original.',
      'Track one active change. After a decision move to the next pending change; wrap around at the end.',
      'Handle keys on the focusable review region (arrow keys to move, Enter to accept, Delete or Backspace to reject) and mirror them with visible buttons.',
      'When no change is pending, remove the marks, announce the result once, and move focus to a sensible control such as Undo.',
    ],
    suggestedTiming: 'Fade out the marks of a settled change in about 200–300 ms. Keep the “Improving…” state short and show it as soon as the request is sent.',
    suggestedEasing: 'ease-out for the fade of marks.',
    performance: [
      'Diffing a paragraph is cheap; diff long documents in a worker or per paragraph.',
      'Only the changed segments need to re-render when a decision is made.',
    ],
    accessibility: [
      'Never mark changes by colour alone: use strikethrough for removals, underline for insertions and the sr-only “deleted”/“inserted” text.',
      'Announce progress politely and briefly (“Accepted. 4 left.”) and the final result once, through a role="status" region.',
      'Give the review region an accessible name and a keyboard model that is also described in visible text; show a visible focus indicator on it and on the active change.',
      'Every control has a text label or aria-label (“Previous change”, “Next change”); keep targets at least 24 × 24 px.',
      'Decide-all actions should be reversible; offer Undo and keep it focusable after the review.',
    ],
    compatibility: ['<ins> and <del> are standard HTML elements; their default styling (underline and line-through) is a sensible baseline and can be refined with CSS.'],
  },
  bestPractices: {
    whenToUse: ['Edits to text the user owns', 'Changes that can be good in part and wrong in part', 'Any assistant action that rewrites existing content'],
    whenNotToUse: ['Text generated from scratch, where there is nothing to compare', 'Very large rewrites where a diff is unreadable (show side-by-side or a summary instead)'],
    recommendedBehavior: [
      'Show every change before anything is applied; never replace silently.',
      'Offer accept/reject per change and for all changes.',
      'Group a replacement as one change (removed text next to inserted text).',
      'Keep Undo available after the review, not only during it.',
      'Preserve the user’s scroll position and selection while stepping through changes.',
    ],
    commonMistakes: [
      'Replacing the whole paragraph with no indication of what changed',
      'Colour-only diffs that cannot be read by colour-blind users or screen readers',
      'A diff so fine-grained that every word is a separate change',
      'Accept all as the only option',
      'Losing the original text once changes are accepted',
    ],
    mobile: ['Use larger targets for Accept and Reject, keep the toolbar above the keyboard, and allow tapping a change to select it.'],
    reducedMotion: 'Marks disappear instantly when a change is decided and the “Improving…” spinner is replaced by a static icon. The diff itself, the keyboard model and the announcements are unchanged.',
  },
  useCases: [
    { context: 'Document editor', example: '“Improve writing” on a release-note paragraph with seven suggested edits.' },
    { context: 'Code review', example: 'A suggested refactor shown as removed and inserted lines that can be applied individually.' },
    { context: 'Email', example: 'A tone adjustment where the writer keeps some changes and rejects others.' },
  ],
  interpretationNote:
    '“AI edit review” is a descriptive name. The same interaction appears as suggested edits, tracked changes or inline diff review in different products; none of these names is a standard.',
  references: [
    { title: 'Understanding Use of Color (WCAG 2.2)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html', source: 'W3C' },
    { title: 'Understanding Status Messages (WCAG 2.2)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
    { title: 'Developing a keyboard interface', url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/', source: 'WAI-ARIA APG' },
    { title: 'Live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

export function implementation(config: AiDiffReviewConfig): ImplementationExample[] {
  const { thinkTime } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'Segments with one decision per change; the displayed text is derived from the decisions. Keyboard handling lives on the focusable review region.',
      code: `import { useState } from 'react'

type Segment = { text: string } | { id: number; removed: string; inserted: string }
type Decision = 'pending' | 'accepted' | 'rejected'

export function EditReview({ segments, onDone }: { segments: Segment[]; onDone: (text: string) => void }) {
  const changes = segments.filter((s): s is Extract<Segment, { id: number }> => 'id' in s)
  const [decisions, setDecisions] = useState<Decision[]>(changes.map(() => 'pending'))
  const [active, setActive] = useState(0)

  const decide = (ids: number[], decision: Decision) => {
    const next = decisions.map((d, i) => (ids.includes(i) && d === 'pending' ? decision : d))
    setDecisions(next)
    const pending = next.flatMap((d, i) => (d === 'pending' ? [i] : []))
    if (pending.length === 0) {
      onDone(segments.map((s) => ('text' in s ? s.text : next[s.id] === 'accepted' ? s.inserted : s.removed)).join(''))
    } else setActive(pending.find((i) => i > active) ?? pending[0])
  }

  return (
    <div
      role="group"
      aria-label="Suggested edits"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); decide([active], 'accepted') }
        if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); decide([active], 'rejected') }
        // ArrowDown / ArrowUp: move to the next / previous pending change
      }}
    >
      {segments.map((s, i) => {
        if ('text' in s) return <span key={i}>{s.text}</span>
        const pending = decisions[s.id] === 'pending'
        if (!pending) return <span key={i}>{decisions[s.id] === 'accepted' ? s.inserted : s.removed}</span>
        return (
          <span key={i} data-active={active === s.id} className="change">
            {s.removed && <del><span className="sr-only">deleted: </span>{s.removed}</del>}
            {s.inserted && <ins><span className="sr-only">inserted: </span>{s.inserted}</ins>}
          </span>
        )
      })}
    </div>
  )
}

// The assistant request: show "Improving…" for about ${thinkTime} ms (the real latency in production), then render the review.`,
      notes: ['Compute segments from a word-level diff of the original and the new text, or request structured edits from the model.', 'Add a role="status" region and announce “Accepted. N left.” and the final result.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Marks that are readable without colour, with a fade when a change is settled.',
      code: `.change { border-radius: 5px; transition: background-color 300ms ease-out, box-shadow 300ms ease-out; }
.change[data-active='true'] { background: var(--muted); box-shadow: 0 0 0 2px var(--focus); }
.change del { background: color-mix(in oklch, var(--destructive) 12%, transparent); text-decoration: line-through; text-decoration-thickness: 2px; text-decoration-color: var(--destructive); }
.change ins { background: color-mix(in oklch, var(--success) 18%, transparent); text-decoration: underline; text-decoration-thickness: 2px; text-decoration-color: var(--success); text-underline-offset: 3px; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

@media (prefers-reduced-motion: reduce) {
  .change { transition: none; }
}`,
    },
  ]
}

export function prompt(config: AiDiffReviewConfig): string {
  const { thinkTime } = config
  return `Implement an AI edit review flow for a paragraph in React + TypeScript.

Flow
- An "Improve writing" button sends the paragraph to the assistant (simulate about ${thinkTime} ms of latency with an "Improving…" state).
- The reply is a list of changes. Render the original text with each change inline as <del> (removed) followed by <ins> (inserted). Pure insertions and pure deletions are valid changes.
- Never replace the paragraph silently. Nothing is applied until the user decides.
- One change is active at a time (outlined). Provide Previous/Next buttons, "n of m" progress, Accept and Reject for the active change, and Accept all / Reject all.
- Keyboard on the focusable review region: Arrow Up/Down move between changes, Enter accepts, Delete or Backspace rejects. Describe these keys in visible text and reference it with aria-describedby.
- A settled change loses its marks with a 300 ms background fade (instant with prefers-reduced-motion). When no change is pending the text is clean prose, a status line summarises the result and an Undo button restores the original paragraph.

Accessibility
- Removals use strikethrough and insertions use underline, plus visually hidden "deleted:" and "inserted:" text; never colour alone.
- Announce each decision briefly and the final result once through role="status".
- Visible focus on the region, active change and all buttons; targets at least 24 × 24 px.

Baseline to avoid: the assistant silently replaces the whole paragraph with no diff and no undo.`
}
