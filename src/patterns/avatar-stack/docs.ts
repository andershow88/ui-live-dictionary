import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { AvatarStackConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'An avatar stack (also called an avatar group or facepile) shows several people as overlapping avatars, followed by a “+N” chip for the rest. The expansion variant spreads the avatars apart on hover, click or keyboard focus so that each person becomes an individually labelled, reachable target.',
    howItWorks:
      'All avatars are absolutely positioned in a container of fixed size. In the collapsed state avatar i is translated by i × (diameter − overlap); in the expanded state by i × (diameter + gap). A short transition with a small per-item delay (stagger) creates the fan-out. A ring in the surface colour separates overlapping avatars. The focused or hovered avatar lifts slightly and shows a tooltip with the person’s name.',
    trigger: 'Pointer hover over the stack, keyboard focus on any avatar, or a click, depending on the configuration.',
    whyUseful:
      'The collapsed form saves space and still conveys “several people”. Expanding on demand gives access to individuals without permanently spending space or opening another view.',
    userExperience: 'The group looks compact and tidy; when the user reaches for it, the avatars part like a hand of cards and names become available.',
    commonlyUsed: ['Project and document headers showing collaborators', 'Cards in boards and lists (assignees)', 'Meeting and call participants', 'Comment and thread participants'],
  },
  technical: {
    animationProperties: ['transform: translateX() translateY() scale()', 'transition-delay (stagger)', 'z-index for stacking order'],
    implementationTechniques: [
      'Fixed-size container so the expanded stack does not reflow neighbouring content',
      'Absolute positioning with transform offsets per index (or negative margins for a static stack)',
      'A ring (box-shadow) in the background colour to separate overlapping avatars',
      'Stacking order: earlier avatars above later ones when collapsed; the active avatar on top',
      'Tooltip anchored to the avatar, shown on hover and focus (and not only hover)',
      'Roving keyboard navigation with ArrowLeft, ArrowRight, Home and End',
    ],
    suggestedTiming: '200–400 ms per avatar with 15–40 ms stagger; the whole fan-out should stay under about 500 ms.',
    suggestedEasing: 'A gentle overshoot such as cubic-bezier(0.34, 1.35, 0.64, 1) or a spring; ease-out when overshoot is not wanted.',
    performance: [
      'Only transform changes, so the motion stays on the compositor.',
      'Avoid animating margin or width of the avatars; that triggers layout for every frame.',
      'Keep the number of avatars small (about 3–7) and summarise the rest in a chip.',
    ],
    accessibility: [
      'Every avatar must be reachable from the keyboard and have an accessible name (the person’s name and role), not only a tooltip.',
      'Hover must not be the only trigger: expand on focus as well, or on activation.',
      'Give the overflow chip an accessible name that lists or counts the hidden people, and provide a way to see all of them (a menu or dialog).',
      'Show tooltips on focus too and dismiss them with Escape; do not put essential actions only in the tooltip.',
      'Ensure sufficient contrast of initials on their tinted backgrounds, and do not rely on colour to identify people.',
      'With prefers-reduced-motion: reduce, expand without stagger or overshoot.',
    ],
  },
  bestPractices: {
    whenToUse: ['Showing a small group of collaborators or assignees in limited space', 'When individual people sometimes matter (profile, mention, filter)', 'Headers and cards where the full list would be too wide'],
    whenNotToUse: ['Large groups where the list should be searchable or paginated (use a dialog or menu)', 'Touch-only contexts if the stack can only be explored by hover'],
    recommendedBehavior: [
      'Keep the container size fixed during expansion.',
      'Let the user reach every person with the keyboard and expose names.',
      'Use a “+N” chip for overflow, and make the chip open the full list.',
      'Use initials or a placeholder when no photo exists.',
    ],
    commonMistakes: [
      'Tooltips that appear only on hover',
      'Expanding the container so the surrounding layout jumps',
      'Overlap so large that initials are unreadable',
      'Not giving the overflow chip any action',
    ],
    mobile: ['There is no hover on touch screens: tap the stack to expand it or to open the full list in a sheet. Keep each expanded avatar at least 24 CSS pixels (preferably 44) in size.'],
    reducedMotion: 'Expand immediately (or with a very short transition), without overshoot or stagger, and keep the tooltips and focus behaviour unchanged.',
  },
  useCases: [
    { context: 'Project management', example: 'Assignees on a card or collaborators in a project header.' },
    { context: 'Document editors', example: 'People currently viewing a document.' },
    { context: 'Messaging', example: 'Participants in a channel or thread.' },
  ],
  interpretationNote:
    '“Avatar fan-out” is a descriptive name. The established terms for the static component are avatar group, avatar stack or facepile; this entry covers the variant that expands on interaction.',
  references: [
    { title: 'Tooltip Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/', source: 'WAI-ARIA APG' },
    { title: 'Developing a Keyboard Interface (roving tabindex)', url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/', source: 'WAI-ARIA APG' },
    { title: 'Understanding Success Criterion 1.4.13: Content on Hover or Focus', url: 'https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html', source: 'WCAG' },
    { title: 'Understanding Success Criterion 2.5.8: Target Size (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html', source: 'WCAG' },
    { title: 'transition-delay', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/transition-delay', source: 'MDN' },
  ],
}

export function implementation(config: AvatarStackConfig): ImplementationExample[] {
  const { trigger, overlap, gap, duration, stagger, maxVisible } = config
  const diameter = 44
  const expandOn = trigger === 'hover' ? '.stack:hover .avatar,\n.stack:focus-within .avatar' : '.stack[aria-expanded="true"] .avatar'
  return [
    {
      id: 'css',
      label: 'HTML + CSS',
      language: 'css',
      explanation: `CSS-only fan-out for ${maxVisible} avatars plus an overflow chip. Each item sets its index in --i. ${trigger === 'hover' ? 'The stack expands on :hover and :focus-within.' : 'Toggle aria-expanded on .stack from a click handler.'}`,
      code: `/* <div class="stack" role="group" aria-label="Project members">
     <button class="avatar" style="--i: 0" aria-label="Mara Brandt, Design lead">MB</button>
     …
     <button class="avatar chip" style="--i: ${maxVisible}" aria-label="3 more members">+3</button>
   </div> */

.stack {
  --size: ${diameter}px;
  --overlap: ${overlap}px;
  --gap: ${gap}px;
  position: relative;
  height: var(--size);
  width: calc(${maxVisible} * (var(--size) + var(--gap)) + var(--size)); /* fixed: expanded width */
}

.avatar {
  position: absolute;
  inset: 0 auto 0 0;
  width: var(--size);
  height: var(--size);
  border-radius: 50%;
  border: 0;
  box-shadow: 0 0 0 2px var(--card);          /* ring separates overlapping avatars */
  z-index: calc(10 - var(--i));
  translate: calc(var(--i) * (var(--size) - var(--overlap))) 0;
  transition: translate ${duration}ms cubic-bezier(0.34, 1.35, 0.64, 1);
  transition-delay: calc(var(--i) * ${stagger}ms);
}

${expandOn} {
  translate: calc(var(--i) * (var(--size) + var(--gap))) 0;
}

.avatar:hover,
.avatar:focus-visible {
  z-index: 20;
  transform: translateY(-3px) scale(1.08);
}

@media (prefers-reduced-motion: reduce) {
  .avatar { transition-duration: 1ms; transition-delay: 0s; }
}`,
      notes: ['Tooltips can be built with a ::after pseudo-element reading data-name, but a real tooltip element is easier to make accessible.'],
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A component with the same geometry, keyboard navigation and an accessible overflow chip.',
      code: `import { useRef, useState } from 'react'

type Person = { name: string; role: string; initials: string }

const SIZE = ${diameter}
const OVERLAP = ${overlap}
const GAP = ${gap}
const DURATION = ${duration}
const STAGGER = ${stagger}
const MAX_VISIBLE = ${maxVisible}

export function AvatarStack({ people }: { people: Person[] }) {
  const [expanded, setExpanded] = useState(false)
  const [active, setActive] = useState<number | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const shown = people.slice(0, MAX_VISIBLE)
  const hidden = people.slice(MAX_VISIBLE)
  const count = shown.length + (hidden.length ? 1 : 0)
  const x = (i: number) => i * (expanded ? SIZE + GAP : SIZE - OVERLAP)
  const move = (i: number) => ref.current?.querySelectorAll('button')[Math.max(0, Math.min(count - 1, i))]?.focus()

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Project members"
      className="relative"
      style={{ width: (count - 1) * (SIZE + GAP) + SIZE, height: SIZE }}
${trigger === 'hover' ? `      onPointerEnter={() => setExpanded(true)}
      onPointerLeave={() => { setExpanded(false); setActive(null) }}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setExpanded(false); setActive(null) } }}` : `      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setExpanded(false); setActive(null) } }}`}
      onKeyDown={(e) => {
        const i = active ?? 0
        if (e.key === 'ArrowRight') move(i + 1)
        if (e.key === 'ArrowLeft') move(i - 1)
        if (e.key === 'Escape') setExpanded(false)
      }}
    >
      {[...shown, ...(hidden.length ? [null] : [])].map((person, i) => (
        <button
          key={person?.name ?? 'more'}
          type="button"
          aria-label={person ? \`\${person.name}, \${person.role}\` : \`\${hidden.length} more members: \${hidden.map((p) => p.name).join(', ')}\`}
          onPointerEnter={() => setActive(i)}
          onFocus={() => setActive(i)}
          onClick={() => ${trigger === 'click' ? 'expanded ? openProfile(person) : setExpanded(true)' : 'openProfile(person)'}}
          className="absolute top-0 left-0 grid place-items-center rounded-full bg-muted text-sm font-semibold"
          style={{
            width: SIZE,
            height: SIZE,
            zIndex: active === i ? 20 : count - i,
            boxShadow: '0 0 0 2px var(--card)',
            transform: \`translateX(\${x(i)}px) translateY(\${active === i && expanded ? -3 : 0}px)\`,
            transition: \`transform \${DURATION}ms cubic-bezier(0.34, 1.35, 0.64, 1) \${(expanded ? i : count - 1 - i) * STAGGER}ms\`,
          }}
        >
          {person ? person.initials : \`+\${hidden.length}\`}
        </button>
      ))}
      {expanded && active !== null && (
        <div role="tooltip" className="pointer-events-none absolute -translate-x-1/2 rounded-lg bg-primary px-2.5 py-1.5 text-xs text-primary-foreground" style={{ left: x(active) + SIZE / 2, bottom: SIZE + 12 }}>
          {shown[active]?.name ?? \`\${hidden.length} more\`}
        </div>
      )}
    </div>
  )
}

declare function openProfile(person: Person | null): void`,
      notes: ['Replace openProfile with your own action. Add a prefers-reduced-motion check to set DURATION and STAGGER to 0.'],
    },
  ]
}

export function prompt(config: AvatarStackConfig): string {
  const { trigger, overlap, gap, duration, stagger, maxVisible } = config
  return `Implement an expanding avatar stack (avatar group / facepile) for a project header.

Collapsed state
- Show ${maxVisible} circular avatars with initials on softly tinted backgrounds (no external images), each overlapping the previous one by ${overlap}px, followed by a "+N" overflow chip for the remaining people. Separate overlapping avatars with a 2px ring in the surface colour. Earlier avatars sit above later ones.
- The container has a fixed width equal to the expanded width, so expanding never shifts neighbouring content.

Expansion
- ${trigger === 'hover' ? 'The stack expands while the pointer is over it or any avatar has keyboard focus.' : 'A click on the stack expands it; Escape or a click outside collapses it. Clicking an avatar while expanded selects that person.'}
- Each avatar translates horizontally to its own slot, leaving a ${gap}px gap. Duration ${duration} ms, easing cubic-bezier(0.34, 1.35, 0.64, 1) (slight overshoot), stagger ${stagger} ms per avatar (reverse order when collapsing).
- The hovered or focused avatar lifts 3px, scales to 1.08 and shows a tooltip above it with the person's name and role. The overflow chip's tooltip lists the hidden people.
- Animate transform only.

Accessibility
- role="group" with an accessible name; every avatar is a button with the person's name and role as its accessible name. The overflow chip's name lists the hidden people and it opens the full list.
- Arrow keys, Home and End move focus between avatars. Tooltips appear on focus as well as hover and Escape dismisses them.
- With prefers-reduced-motion: reduce, expand without stagger or overshoot.

Final result: a compact stack that reads as a group at rest and becomes a row of individually reachable, labelled people on interaction.`
}
