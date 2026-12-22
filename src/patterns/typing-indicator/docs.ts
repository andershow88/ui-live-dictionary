import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { TypingIndicatorConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A typing indicator tells people in a conversation that someone else is currently writing a reply. It is usually a short line such as “Maya is typing…” with three animated dots, shown near the end of the thread and replaced by the message when it arrives.',
    howItWorks:
      'While a person types, their client sends a lightweight “typing” event every second or so. Receivers show the indicator when an event arrives and start an inactivity timer; each new event restarts it. When the timer runs out, or when the message arrives, the person is removed from the list. The label is built from the list of people (one name, two names, or “Several people”). The dots animate only while the indicator is active, and its row has a fixed height so showing or hiding it never moves the thread.',
    trigger: 'A remote “typing” event; the arrival of the person’s message; a period without further typing events.',
    whyUseful:
      'It signals that a reply is coming, which reduces uncertainty and double-sending, and makes the conversation feel live. It is a small piece of presence information that costs almost no space.',
    userExperience:
      'A quiet cue appears under the last message, then gives way to the real message without anything jumping.',
    commonlyUsed: ['Chat and messaging apps', 'Support widgets and live chat', 'Collaborative comment threads', 'AI assistants that stream or prepare replies'],
  },
  technical: {
    animationProperties: ['transform: translateY() on the dots', 'opacity (dots and indicator row)', 'transform on messages (FLIP when a message arrives)'],
    implementationTechniques: [
      'A list of people who are typing, ordered by when they started, and a label function (one, two, several)',
      'An inactivity timer per person that is restarted by every typing event',
      'A row with a fixed height that fades in and out, so the thread never reflows',
      'Dots animated with a looping keyframe animation that exists only while someone is typing',
      'FLIP (First, Last, Invert, Play) to slide older messages up when a message arrives, and a short fade for the new message',
      'A separate polite live region that announces typing at most once per burst, not on every change',
    ],
    suggestedTiming: 'Dot cycle about 1–1.4 s with staggered delays; fade 150–200 ms; inactivity timeout 2–5 s after the last typing event; message entrance 200–300 ms.',
    suggestedEasing: 'Ease-in-out for the dot bounce; ease-out for the entrance of the message.',
    performance: [
      'Animate transform and opacity only; three dots are cheap.',
      'Stop the dot animation when nobody is typing instead of leaving it running while invisible.',
      'Throttle outgoing typing events (about once per second) rather than sending one per keystroke.',
    ],
    accessibility: [
      'Do not make the indicator an assertive live region and do not announce every change: typing events are frequent and would interrupt screen reader users repeatedly.',
      'A reasonable compromise is a polite status region that announces typing once when it starts and stays silent until the next burst; the arriving message itself is announced by the message log.',
      'Mark the animated dots as decorative (aria-hidden); the text carries the meaning.',
      'Let users who prefer reduced motion see static text such as “Maya is typing…” instead of bouncing dots.',
      'Make sure the indicator text has sufficient contrast even though it is secondary information.',
      'Consider privacy: some products let people turn typing indicators off.',
    ],
  },
  bestPractices: {
    whenToUse: ['Real-time conversations where replies are expected within seconds', 'Chat threads, support conversations and comment threads with live participants'],
    whenNotToUse: ['Asynchronous channels where replies take hours or days', 'Sensitive contexts where showing that someone is composing a message could cause pressure', 'Large rooms where several people type almost constantly (collapse or omit it)'],
    recommendedBehavior: [
      'Reserve space for the indicator so showing it never shifts the thread.',
      'Collapse multiple typers into one line, and fall back to “Several people are typing” beyond two or three names.',
      'Hide the indicator when the message arrives or after a period without typing events.',
      'Run the dot animation only while the indicator is visible.',
    ],
    commonMistakes: [
      'Letting the indicator row appear and disappear in the layout, which makes the thread jump',
      'Leaving the dots animating forever after the person has stopped',
      'Announcing every typing change to assistive technology',
      'Never timing out when a typing-stopped event is lost',
      'Showing a spinner-like indicator that suggests a system is loading instead of a person writing',
    ],
    mobile: ['Keep the line short enough for narrow screens and place it directly above the composer so it stays visible while the keyboard is open.'],
    reducedMotion: 'Replace the bouncing dots with static text such as “Maya is typing…”, fade the row with a short opacity transition only, and fade the arriving message in without sliding.',
  },
  useCases: [
    { context: 'Team chat', example: '“Maya and Jonas are typing…” under the last message in a channel.' },
    { context: 'Customer support', example: 'An agent’s typing indicator tells the customer a reply is on its way.' },
    { context: 'Comment threads', example: 'A collaborator’s draft reply is signalled before it is posted.' },
  ],
  references: [
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
    { title: 'ARIA: status role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/status_role', source: 'MDN' },
    { title: 'ARIA: log role', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/log_role', source: 'MDN' },
    { title: 'Understanding Success Criterion 4.1.3: Status Messages', url: 'https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html', source: 'W3C' },
    { title: 'Element.animate()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Element/animate', source: 'MDN' },
    { title: 'prefers-reduced-motion', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion', source: 'MDN' },
  ],
}

export function implementation(config: TypingIndicatorConfig): ImplementationExample[] {
  const { timeout, dotCycle, collapseAt } = config
  const ts = `const TIMEOUT = ${timeout}      // ms without a typing event before hiding
const COLLAPSE_AT = ${collapseAt}    // this many people or more: "Several people are typing"

const typers = new Map<string, { name: string; timer: number }>()
const indicator = document.querySelector<HTMLElement>('#typing')!
const text = indicator.querySelector<HTMLElement>('.text')!
const dots = Array.from(indicator.querySelectorAll<HTMLElement>('.dot'))
const status = document.querySelector<HTMLElement>('#typing-status')!   // role="status", visually hidden
let animations: Animation[] = []

function label() {
  const names = [...typers.values()].map((typer) => typer.name)
  if (names.length === 0) return ''
  if (names.length === 1) return \`\${names[0]} is typing\`
  if (names.length >= COLLAPSE_AT) return 'Several people are typing'
  return \`\${names.slice(0, -1).join(', ')} and \${names.at(-1)} are typing\`
}

function render() {
  const active = typers.size > 0
  if (active) text.textContent = label()           // keep the old text while fading out
  indicator.dataset.active = String(active)
  // Dots animate only while someone is typing.
  if (active && animations.length === 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    animations = dots.map((dot, index) =>
      dot.animate(
        [{ transform: 'translateY(0)', opacity: 0.45 }, { transform: 'translateY(-3px)', opacity: 1 }, { transform: 'translateY(0)', opacity: 0.45 }],
        { duration: ${dotCycle}, iterations: Infinity, delay: (index * ${dotCycle}) / 6, easing: 'ease-in-out' },
      ),
    )
  } else if (!active) {
    animations.forEach((animation) => animation.cancel())
    animations = []
  }
}

export function onTyping(id: string, name: string) {
  const wasEmpty = typers.size === 0
  clearTimeout(typers.get(id)?.timer)
  typers.set(id, { name, timer: window.setTimeout(() => stopTyping(id), TIMEOUT) })
  render()
  // One polite announcement per burst, not one per change.
  if (wasEmpty) status.textContent = label()
}

export function stopTyping(id: string) {
  clearTimeout(typers.get(id)?.timer)
  typers.delete(id)
  render()
  if (typers.size === 0) status.textContent = ''
}

// When a message arrives, call stopTyping(senderId) and append the message.`
  const css = `.typing {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 32px;              /* reserved: showing or hiding never moves the thread */
  padding: 0 16px;
  font-size: 12px;
  color: var(--muted-foreground, #666);
  opacity: 0;
  transform: translateY(3px);
  transition: opacity 200ms ease-out, transform 200ms ease-out;
}
.typing[data-active='true'] { opacity: 1; transform: none; }

.typing .dots { display: flex; gap: 3px; padding: 6px 8px; border-radius: 999px; background: var(--muted, #eee); }
.typing .dot  { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }

@media (prefers-reduced-motion: reduce) {
  .typing { transform: none; transition-duration: 150ms; }
  .typing .dots { display: none; }          /* static text only */
  .typing .text::after { content: '…'; }
}

.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }`
  const html = `<ol role="log" aria-label="Design team messages"><!-- messages --></ol>

<div id="typing" class="typing" data-active="false" aria-hidden="true">
  <span class="dots"><span class="dot"></span><span class="dot"></span><span class="dot"></span></span>
  <span class="text"></span>
</div>

<!-- Announced once when typing starts; empty otherwise. -->
<span id="typing-status" role="status" class="sr-only"></span>`
  const react = `import { useEffect, useRef, useState } from 'react'

export function TypingIndicator({ names }: { names: string[] }) {
  const dots = useRef<HTMLSpanElement>(null)
  const active = names.length > 0
  const last = useRef('')
  const label =
    names.length === 0 ? '' :
    names.length === 1 ? \`\${names[0]} is typing\` :
    names.length >= ${collapseAt} ? 'Several people are typing' :
    \`\${names.slice(0, -1).join(', ')} and \${names.at(-1)} are typing\`
  if (label) last.current = label
  const text = label || last.current   // keep the old text while the row fades out
  const [announced, setAnnounced] = useState('')

  // Announce once: only the change from "nobody" to "somebody" (and back) touches the live region, not each new name.
  useEffect(() => {
    setAnnounced(active ? label : '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  useEffect(() => {
    if (!active || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const animations = Array.from(dots.current!.children).map((dot, i) =>
      dot.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-3px)' }, { transform: 'translateY(0)' }],
        { duration: ${dotCycle}, iterations: Infinity, delay: (i * ${dotCycle}) / 6, easing: 'ease-in-out' },
      ),
    )
    return () => animations.forEach((a) => a.cancel())   // no animation while nobody types
  }, [active])

  return (
    <>
      <div className="typing" data-active={active} aria-hidden="true">
        <span ref={dots} className="dots"><i className="dot" /><i className="dot" /><i className="dot" /></span>
        <span className="text">{text}</span>
      </div>
      <span role="status" className="sr-only">{announced}</span>
    </>
  )
}`
  return [
    { id: 'typescript', label: 'TypeScript', language: 'ts', code: ts, explanation: 'Typing state with an inactivity timeout, the label builder, dots that animate only while active, and a single announcement per burst.' },
    { id: 'css', label: 'CSS', language: 'css', code: css, explanation: 'A fixed-height row that fades in and out, with a reduced-motion variant that shows static text.' },
    { id: 'html', label: 'HTML', language: 'html', code: html, explanation: 'The message log, the decorative indicator and the separate polite status region.' },
    { id: 'react', label: 'React + TypeScript', language: 'tsx', code: react, explanation: 'The same behaviour as a component; combine it with the CSS tab.' },
  ]
}

export function prompt(config: TypingIndicatorConfig): string {
  const { timeout, dotCycle, collapseAt } = config
  return `Implement a typing indicator for a chat thread.

Behaviour
- Below the last message, in a row of fixed height (about 32 px, always reserved so the thread never jumps), show three small dots and the text "<Name> is typing" while someone is typing. Two people: "<A> and <B> are typing". ${collapseAt} or more: "Several people are typing".
- Typing events arrive from other people while they type. Each event adds the person (ordered by when they started) and restarts that person's inactivity timer of ${timeout} ms; when it runs out, or when their message arrives, the person is removed. The row fades in and out (opacity and a 3 px translateY, about 200 ms ease-out) and keeps the previous text while fading out.
- The dots bounce (translateY 0 → −3 px → 0, opacity 0.45 → 1, one cycle every ${dotCycle} ms, staggered by a sixth of the cycle) only while the indicator is active; cancel the animation when nobody is typing.
- When a message arrives, the indicator and the typing state for the sender are removed; older messages slide up with a FLIP animation (about 260 ms) and the new message fades and rises in.

Accessibility
- The indicator row is aria-hidden. A separate visually hidden role="status" region announces the label once when typing starts and is cleared when it stops; do not announce each change. The message log (role="log") announces arriving messages.
- With prefers-reduced-motion: reduce, hide the dots, show the static text with an ellipsis ("Maya is typing…"), and use only a 150 ms opacity transition.

Result: a calm, predictable presence cue that never moves content and never keeps animating when nobody is typing.`
}
