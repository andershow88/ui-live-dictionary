import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { SkeletonConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A skeleton-to-content transition replaces grey placeholder shapes with real content once data has loaded. The placeholders mirror the final layout, so the handoff is a crossfade in place and the page does not shift.',
    howItWorks:
      'Each block of the interface reserves the space of its real content from the first render. While loading, a placeholder with the same dimensions is drawn over that space. When the data arrives, the content fades in and the placeholder fades out, optionally with a small delay per block (stagger) and a slight blur that resolves to sharp.',
    trigger: 'Data arriving after the initial page load or after a refresh.',
    whyUseful:
      'A skeleton communicates structure in advance and keeps the interface stable. Compared with a spinner followed by abruptly inserted content it avoids layout shift and gives the eye a continuous, predictable transition.',
    userExperience: 'The page looks assembled from the start. Information fills in from top to bottom without anything moving.',
    commonlyUsed: ['Feeds, profile pages and dashboards', 'Cards and lists that load asynchronously', 'Tables and detail panels', 'Route transitions in single-page applications'],
  },
  technical: {
    animationProperties: ['opacity', 'filter: blur()', 'background-position (shimmer)', 'transition-delay (stagger)'],
    implementationTechniques: [
      'Render the real content and the placeholder in the same box (content invisible, placeholder absolutely positioned), so both always have the same geometry.',
      'Alternatively reserve space with fixed heights, aspect-ratio or min-height and swap content in place.',
      'Shimmer: a light gradient whose background-position is animated across the placeholder.',
      'Stagger: transition-delay = block index × stagger interval, kept small so the whole handoff stays quick.',
      'Mark the loading region with aria-busy="true" and update it when the content is available.',
    ],
    suggestedTiming: 'Crossfade 200–500 ms; stagger 30–80 ms per block; keep the total handoff under about 600 ms. Shimmer cycle 1–2 s.',
    suggestedEasing: 'ease-out for the content fade-in. Shimmer is linear.',
    performance: [
      'Reserved space prevents layout shift, which is the main performance benefit of this pattern.',
      'Animate opacity and filter only; avoid animating size.',
      'Many shimmer elements can become costly: animate one overlay with transform rather than hundreds of gradients on large lists.',
      'Do not show a skeleton for loads that finish within a very short time; it flashes. Delay it slightly or skip it.',
    ],
    accessibility: [
      'Placeholders are decorative: hide them from assistive technology (aria-hidden="true") and mark the loading region with aria-busy.',
      'Announce completion where appropriate with a polite live region; do not announce every placeholder.',
      'Respect prefers-reduced-motion: stop the shimmer and shorten or remove the blur and stagger.',
      'Keep sufficient contrast between placeholders and the background so that the structure is perceivable.',
    ],
  },
  bestPractices: {
    whenToUse: ['Content with a predictable structure (cards, lists, profiles, tables)', 'Loads that take roughly 300 ms to a few seconds', 'Regions where layout shift would be disruptive'],
    whenNotToUse: ['Very fast loads, where a skeleton would only flash', 'Content whose structure is unpredictable', 'Actions with a measurable progress, where a progress indicator is more informative'],
    recommendedBehavior: [
      'Match placeholder size, spacing and shape to the real content.',
      'Keep the same containers (cards, borders) visible and replace only the content inside.',
      'Reveal in reading order with a short stagger.',
      'Keep the skeleton visible for a minimum time so that it does not flash.',
    ],
    commonMistakes: [
      'Placeholders that differ from the final layout, causing a shift anyway',
      'A spinner in a tiny box that is replaced by a large layout',
      'Long staggers that delay information that is already available',
      'Shimmering every element on a long page',
    ],
    mobile: ['Use the same placeholders at every breakpoint as the content; derive them from the same layout components so they cannot diverge.'],
    reducedMotion: 'Show static placeholders (no shimmer) and swap to content with a short opacity change without blur or stagger.',
  },
  useCases: [
    { context: 'Dashboards', example: 'Metric cards and a recent-files list loading from an API.' },
    { context: 'Social and news feeds', example: 'Post placeholders turning into posts as the first page arrives.' },
    { context: 'Profile and settings pages', example: 'Avatar, name and details filling in without moving the layout.' },
  ],
  interpretationNote:
    '“Skeleton handoff” is not an established term. Skeleton screens and loading skeletons are common names for the placeholders; “handoff” describes the moment they give way to real content. This entry focuses on that transition and on avoiding layout shift.',
  references: [
    { title: 'Cumulative Layout Shift (CLS)', url: 'https://web.dev/articles/cls', source: 'web.dev' },
    { title: 'aria-busy', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-busy', source: 'MDN' },
    { title: 'aspect-ratio', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
    { title: 'Suspense', url: 'https://react.dev/reference/react/Suspense', source: 'React' },
  ],
}

export function implementation(config: SkeletonConfig): ImplementationExample[] {
  const { duration, stagger, shimmer, blurIn } = config
  return [
    {
      id: 'css',
      label: 'HTML + CSS',
      language: 'css',
      explanation: 'Content and placeholder share one box. Toggling [data-loaded] on the container crossfades them; --i sets the stagger.',
      code: `/* <div class="block" style="--i: 0">
     <div class="content">…real content…</div>
     <div class="skeleton" aria-hidden="true"><span class="bar"></span></div>
   </div>
   Toggle [data-loaded] on the parent when data arrives. */

.block { position: relative; }
.skeleton { position: absolute; inset: 0; pointer-events: none; }

.content {
  opacity: 0;${blurIn ? '\n  filter: blur(4px);' : ''}
  transition: opacity ${duration}ms ease-out${blurIn ? `, filter ${duration}ms ease-out` : ''};
  transition-delay: calc(var(--i) * ${stagger}ms);
}
.skeleton {
  transition: opacity ${duration}ms ease-out;
  transition-delay: calc(var(--i) * ${stagger}ms);
}
[data-loaded] .content { opacity: 1;${blurIn ? ' filter: none;' : ''} }
[data-loaded] .skeleton { opacity: 0; }

.bar {
  display: block;
  height: 12px;
  border-radius: 6px;
  background-color: var(--muted);${shimmer ? `
  background-image: linear-gradient(100deg, transparent 30%, rgb(255 255 255 / 0.5) 50%, transparent 70%);
  background-size: 250% 100%;
  background-repeat: no-repeat;
  animation: shimmer 1.5s linear infinite;` : ''}
}${shimmer ? `
@keyframes shimmer { from { background-position: 100% 0; } to { background-position: 0 0; } }` : ''}

@media (prefers-reduced-motion: reduce) {
  .bar { animation: none; }
  .content, .skeleton { transition-duration: 1ms; transition-delay: 0s; filter: none; }
}`,
      notes: ['Because .content stays in normal flow, the box has its final size from the first frame and cannot shift.'],
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A reusable Reveal block. Pass the real content and a skeleton with the same structure; index sets the stagger.',
      code: `import type { ReactNode } from 'react'

const DURATION = ${duration}   // ms
const STAGGER = ${stagger}   // ms

export function Reveal({ loaded, index = 0, skeleton, children }: { loaded: boolean; index?: number; skeleton: ReactNode; children: ReactNode }) {
  const transition = (property: string) => \`\${property} \${DURATION}ms ease-out \${index * STAGGER}ms\`
  return (
    <div className="relative">
      <div style={{ opacity: loaded ? 1 : 0,${blurIn ? " filter: loaded ? 'none' : 'blur(4px)'," : ''} transition: [transition('opacity')${blurIn ? ", transition('filter')" : ''}].join(', ') }}>
        {children}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ opacity: loaded ? 0 : 1, transition: transition('opacity') }}>
        {skeleton}
      </div>
    </div>
  )
}

export function Profile({ user }: { user?: { name: string; role: string } }) {
  const loaded = !!user
  return (
    <section aria-busy={!loaded}>
      <Reveal loaded={loaded} index={0} skeleton={<div className="h-5 w-40 rounded-md bg-muted" />}>
        <h2 className="h-5 text-[15px] leading-5 font-semibold">{user?.name ?? '\\u00a0'}</h2>
      </Reveal>
      <Reveal loaded={loaded} index={1} skeleton={<div className="h-4 w-24 rounded-md bg-muted" />}>
        <p className="h-4 text-xs leading-4 text-muted-foreground">{user?.role ?? '\\u00a0'}</p>
      </Reveal>
    </section>
  )
}`,
      notes: ['Give the content wrapper a fixed height (or min-height) equal to the skeleton so the box is stable before the data exists.'],
    },
  ]
}

export function prompt(config: SkeletonConfig): string {
  const { loadTime, duration, stagger, shimmer, blurIn } = config
  return `Implement a skeleton-to-content transition (skeleton handoff) for a "Project overview" panel containing a header (avatar, name, subtitle), three metric cards (Monthly Usage, Active Sessions, API Requests) and a list of three files.

Loading state
- Show placeholders from the first render. Each placeholder must have exactly the size and position of the content it stands for (same line heights, same container borders), so that the page does not shift when data arrives. Use the same layout components for both.
- ${shimmer ? 'Animate a light shimmer gradient across the placeholders (about 1.5 s per cycle, linear, looping only while loading).' : 'Keep the placeholders static (no shimmer).'}
- Mark the region with aria-busy="true" and hide the placeholders from assistive technology.

Handoff
- When the data arrives (simulated here after ${loadTime} ms), crossfade each block: content opacity 0 → 1${blurIn ? ' with a 4px blur resolving to sharp' : ''} and placeholder opacity 1 → 0 over ${duration} ms with ease-out.
- ${stagger > 0 ? `Stagger the blocks in reading order, ${stagger} ms apart (header, metrics, rows).` : 'Run all blocks at the same time (no stagger).'}
- Cumulative layout shift must be zero: the container must not change size before or after the handoff.

Do not use a centred spinner in a small box that is later replaced by a larger layout.

Accessibility and performance
- With prefers-reduced-motion: reduce, stop the shimmer and use a short opacity change without blur or stagger.
- Animate only opacity (and filter); avoid animating size. Do not show the skeleton for loads that finish almost immediately.

Final result: the interface looks assembled from the start and fills in smoothly, with no jump.`
}
