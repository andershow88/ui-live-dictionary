import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import { CHARSETS } from './scramble'
import type { TextScrambleConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'The text scramble effect (also called text decode or decrypt text) shows a message as random characters that settle one by one into the final, readable text.',
    howItWorks:
      'The animation is a pure function of time. For each character, a settle time is computed from its position in the reveal order (left to right, right to left, centre outward or a seeded random order). Before that time, the character shows a glyph chosen by a seeded hash of its index and the current frame number; from then on it shows its real letter. Because the glyphs come from a seeded generator rather than Math.random(), the same input always produces the same frames, which makes the effect repeatable, testable and scrubbable.',
    trigger: 'A message appears, changes or scrolls into view.',
    whyUseful:
      'The effect gives a short moment of arrival to important text and suggests processing, decoding or a technical tone. A brief scramble draws the eye to the place where content has changed.',
    userExperience:
      'The text flickers into place like decrypted output. The first characters become readable while later ones are still changing.',
    commonlyUsed: ['Hero headings and landing pages', 'Status messages in developer tools', 'Game and sci-fi interfaces', 'Section titles revealed on scroll'],
  },
  technical: {
    animationProperties: ['Text content (per-character spans)', 'color (unresolved versus resolved characters)'],
    implementationTechniques: [
      'A deterministic hash (for example a few integer multiplications) of seed, character index and frame number picks the glyph — no Math.random().',
      'A settle time per character: rank × stagger + duration.',
      'Spaces are never scrambled, so word shapes and line breaks stay stable.',
      'Monospace glyphs (or fixed-width cells) keep the layout from shifting while the glyphs change.',
      'Rendering as a function of elapsed time makes the effect seekable and independent of the frame rate.',
    ],
    suggestedTiming: '400–900 ms of scrambling per character with a stagger of 20–60 ms. The total time grows with the length of the text, so keep scrambled text short (a few words).',
    suggestedEasing: 'Linear in time; the perceived pacing comes from the stagger and the glyph change interval (30–70 ms).',
    performance: [
      'Update only the text of the affected elements; avoid re-rendering large trees per frame.',
      'Limit the effect to short strings; long paragraphs make the animation long and hard to read.',
      'Stop the animation loop as soon as the last character has settled.',
    ],
    accessibility: [
      'Put the real text in aria-label (with role="img") or a visually hidden element and mark the scrambled glyphs aria-hidden, so screen readers never announce random characters.',
      'Rapidly changing characters can be difficult for people with cognitive or visual disabilities; keep the effect short and optional.',
      'Respect prefers-reduced-motion: render the final text immediately.',
      'Do not scramble content users must read or act on quickly, such as error messages or form labels.',
    ],
  },
  bestPractices: {
    whenToUse: ['Short headings, labels or status messages', 'Moments of arrival that benefit from emphasis', 'Products with a technical or playful tone'],
    whenNotToUse: ['Body text, long messages or critical information', 'Content that updates frequently', 'Interfaces for audiences that are sensitive to flicker or distraction'],
    recommendedBehavior: ['Use a seeded random generator', 'Keep the total duration under about two seconds', 'Reveal in a natural reading direction unless the effect is the point', 'Provide the final text to assistive technology from the start'],
    commonMistakes: ['Using a proportional font, so the text changes width while scrambling', 'Scrambling spaces, which makes lines reflow', 'Calling Math.random() every frame, making the effect untestable', 'Leaving the scrambled glyphs in the accessibility tree'],
    mobile: ['Keep the text short so the whole message resolves quickly; long strings take noticeably longer because the stagger accumulates.'],
    reducedMotion: 'Show the final text immediately. This demonstration renders the decoded text without the scramble when reduced motion is requested.',
  },
  useCases: [
    { context: 'Developer dashboard', example: 'A deployment status line decodes when a build completes.' },
    { context: 'Marketing site', example: 'The hero headline resolves when the page loads.' },
    { context: 'Security product', example: 'A recovery key or message appears as decrypted output.' },
  ],
  interpretationNote:
    '“Text decode” describes the effect from the viewer’s side. Developers usually call it a scramble, shuffle or decrypt effect; no standard name exists. This entry uses “Text Scramble Effect” because that is the most common library and tutorial term.',
  references: [
    { title: 'aria-label', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
    { title: 'WCAG 2.2: Pause, Stop, Hide', url: 'https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html', source: 'W3C' },
    { title: 'Math.imul()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Math/imul', source: 'MDN' },
  ],
}

function implementation(config: TextScrambleConfig): ImplementationExample[] {
  const { charset, duration, stagger, cycle, direction, seed } = config
  const rankCode =
    direction === 'left-to-right'
      ? 'indices.forEach((index, rank) => ranks.set(index, rank))'
      : direction === 'right-to-left'
        ? 'indices.forEach((index, rank) => ranks.set(index, indices.length - 1 - rank))'
        : direction === 'center-out'
          ? `const mid = (indices.length - 1) / 2
  indices.map((_, p) => p).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b)
    .forEach((p, rank) => ranks.set(indices[p], rank))`
          : `indices.map((_, p) => p).sort((a, b) => hash(SEED, a, 1) - hash(SEED, b, 1))
    .forEach((p, rank) => ranks.set(indices[p], rank))`
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts',
      explanation: 'Framework-free. The text is a pure function of elapsed time; the DOM only shows the result.',
      code: `const CHARSET = ${JSON.stringify(CHARSETS[charset])}
const DURATION = ${duration} // ms each character scrambles
const STAGGER = ${stagger}   // ms between characters
const CYCLE = ${cycle}       // ms between glyph changes
const SEED = ${seed}

/** Deterministic 32-bit hash — same inputs, same glyph. */
function hash(a: number, b: number, c: number) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35) ^ Math.imul(c + 0x165667b1, 0x27d4eb2f)
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d)
  h ^= h >>> 12; h = Math.imul(h, 0x297a2d39)
  return (h ^ (h >>> 15)) >>> 0
}

function ranksFor(text: string) {
  const chars = [...text]
  const indices = chars.map((_, i) => i).filter((i) => chars[i] !== ' ')
  const ranks = new Map<number, number>()
  ${rankCode}
  return ranks
}

/** The characters to show time ms after the start: a pure function of its inputs. */
export function frame(text: string, time: number) {
  const ranks = ranksFor(text)
  const step = Math.floor(time / CYCLE)
  return [...text].map((char, i) => {
    if (char === ' ' || time >= (ranks.get(i) ?? 0) * STAGGER + DURATION) return { char, resolved: true }
    return { char: CHARSET[hash(SEED, i, step) % CHARSET.length], resolved: false }
  })
}

export const totalTime = (text: string) => DURATION + Math.max(0, ranksFor(text).size - 1) * STAGGER

export function scramble(element: HTMLElement, text: string) {
  element.setAttribute('role', 'img')
  element.setAttribute('aria-label', text) // the real text for assistive technology
  const cells = [...text].map((char) => {
    const span = document.createElement('span')
    span.setAttribute('aria-hidden', 'true')
    span.textContent = char
    return span
  })
  element.replaceChildren(...cells)

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}

  const total = totalTime(text)
  const start = performance.now()
  let id = 0

  const render = (now: number) => {
    const t = Math.min(now - start, total)
    frame(text, t === total ? Infinity : t).forEach((c, i) => { cells[i].textContent = c.char })
    if (t < total) id = requestAnimationFrame(render)
  }
  id = requestAnimationFrame(render)
  return () => cancelAnimationFrame(id)
}`,
      notes: ['Call scramble(heading, heading.textContent) when the heading appears; keep the returned function for cleanup.'],
    },
    {
      id: 'react',
      label: 'React hook',
      language: 'tsx',
      explanation: 'A hook that returns the elapsed time for the current text; render it with the frame() function of the TypeScript version.',
      code: `import { useEffect, useState } from 'react'
import { frame, totalTime } from './scramble' // the pure functions of the TypeScript version, with the same seed (${seed})

export function useScramble(text: string, run: boolean) {
  // The time belongs to the text it was measured for: a new text starts at 0 in the same render, with no frame of the old time.
  const [state, setState] = useState({ text, time: run ? 0 : Infinity })
  const time = state.text === text ? state.time : run ? 0 : Infinity

  useEffect(() => {
    if (!run || matchMedia('(prefers-reduced-motion: reduce)').matches) { setState({ text, time: Infinity }); return }
    const start = performance.now()
    const total = totalTime(text)
    let id = 0
    const tick = (now: number) => {
      const elapsed = now - start
      setState({ text, time: elapsed < total ? elapsed : Infinity })
      if (elapsed < total) id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [text, run])

  return time
}

export function ScrambledText({ text }: { text: string }) {
  const time = useScramble(text, true)
  const chars = frame(text, time)
  return (
    <span role="img" aria-label={text} className="scramble">
      {chars.map((c, i) => (
        <span key={i} aria-hidden className={c.resolved ? undefined : 'unresolved'}>{c.char}</span>
      ))}
    </span>
  )
}`,
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css',
      explanation: 'Fixed-width glyphs keep the layout stable while characters change.',
      code: `.scramble {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  white-space: pre-wrap;   /* spaces are preserved, lines never reflow */
  letter-spacing: -0.01em;
}

.scramble [aria-hidden='true'] {
  transition: color 150ms ease-out;
}

.scramble .unresolved { color: #2a78d6; }`,
    },
  ]
}

function prompt(config: TextScrambleConfig) {
  const order = {
    'left-to-right': 'from left to right',
    'right-to-left': 'from right to left',
    'center-out': 'from the centre outward',
    random: 'in a seeded random order',
  }[config.direction]
  return `Implement a text scramble (text decode) effect for short status messages and headings.

Behaviour: when a message appears or changes, every non-space character first shows random glyphs from the character set ${JSON.stringify(CHARSETS[config.charset])} and then settles on its real letter. Each character scrambles for ${config.duration} ms; the characters settle ${order} with ${config.stagger} ms between consecutive characters. Unresolved characters pick a new glyph every ${config.cycle} ms and are tinted with the accent colour; resolved characters use the normal text colour. Spaces are never scrambled.

Technique:
- Render the text as a pure function of elapsed time. Glyphs come from a deterministic integer hash of (seed ${config.seed}, character index, frame number) — never Math.random() — so every playback produces identical frames.
- Use a monospace font (or fixed-width cells) so the layout does not shift while glyphs change.
- Drive the animation with requestAnimationFrame (or an equivalent clock) and stop it after the last character has settled.

Accessibility:
- Provide the real text with role="img" and aria-label (or a visually hidden element) and mark every scrambled glyph aria-hidden.
- With prefers-reduced-motion: reduce, show the final text immediately.
- Do not use the effect for critical messages or long paragraphs.

The result should feel precise and technical, resolve quickly, and match the visual style of the application.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<TextScrambleConfig>)
