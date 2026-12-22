import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { StreamingResponseConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A streaming response shows a generated answer while it is still being produced: the text arrives in small chunks and is appended to what is already on screen. A caret marks the insertion point, and the reader can stop the generation at any moment.',
    howItWorks:
      'The client reads the response body incrementally (for example with the Streams API or server-sent events) and appends each decoded chunk to the message. Markdown structure is rendered from the text received so far. While the stream is open the message is marked busy and the view follows the end of the text; when the reader scrolls up, following pauses and a “Jump to latest” control appears. When the stream ends, actions such as Copy and Regenerate appear and completion is announced once.',
    trigger: 'The user sends a message or asks for a regeneration; chunks then arrive from the server over time.',
    whyUseful:
      'The first words are readable long before the complete answer exists, so the wait feels shorter and the user can judge early whether the answer is useful, stop it, or start reading. Compared with a long spinner followed by a wall of text, the interface also explains what is happening.',
    userExperience: 'The answer is written in front of the reader. Nothing above the insertion point moves, and the reader stays in control: scrolling, stopping and copying all work while text arrives.',
    commonlyUsed: ['Chat assistants', 'Code and writing assistants', 'Search answers and summaries', 'Log and build output viewers'],
  },
  technical: {
    animationProperties: ['opacity (caret blink, only while streaming)', 'scrollTop (follow the stream)'],
    implementationTechniques: [
      'Read the body with response.body.getReader() and a TextDecoder using { stream: true }, or consume a server-sent events stream with EventSource; append decoded text to state.',
      'Batch updates: render at most once per animation frame (or every 50–100 ms) instead of once per network chunk.',
      'Render markdown from the accumulated text. Open constructs (an unclosed list item or code fence) should render as their final shape so the layout does not jump when the closing text arrives.',
      'Follow the stream only while the reader is at the end of the scroll container (distance to the end below a small threshold). Stop following as soon as they scroll up and offer a “Jump to latest” control.',
      'Abort with an AbortController so the network request ends when the reader presses Stop; keep the partial text and mark it as stopped.',
      'Show the caret only while the stream is open, and remove it on completion, stop or error.',
    ],
    suggestedTiming: 'Chunks every 30–120 ms feel continuous. Show the caret from the first request, not from the first chunk. Reveal actions immediately when the stream ends.',
    suggestedEasing: 'None for the text itself. A short ease-out (150–200 ms) is enough for the Jump pill.',
    performance: [
      'Appending text re-renders one message; keep earlier blocks memoised so long answers do not slow down.',
      'Scroll to the end once per rendered batch, not once per character.',
      'Avoid animating each character; per-chunk fades add many nodes and rarely improve readability.',
    ],
    accessibility: [
      'Mark the growing message with aria-busy="true" while it streams and do not put aria-live on the message itself: a live region would announce every chunk.',
      'Announce the result once with a separate polite live region (role="status") when the answer is complete or stopped.',
      'Keep the scroll container keyboard-focusable and give the Stop and Jump controls visible focus styles and accessible names.',
      'Never rely on the caret or colour alone to show that generation is still running; also show text such as “Writing…” or a Stop button.',
    ],
    compatibility: [
      'Streams API (response.body, ReadableStream) and EventSource are available in current evergreen browsers; feature-detect response.body and fall back to reading the whole response.',
    ],
  },
  bestPractices: {
    whenToUse: ['Generated answers that take several seconds', 'Any long response where early content is useful', 'Output that is produced incrementally, such as logs'],
    whenNotToUse: ['Short answers that arrive almost instantly', 'Content that is only meaningful as a whole (for example a structured form the user must review in full)'],
    recommendedBehavior: [
      'Let the reader stop generation and keep the partial answer.',
      'Pause auto-scroll when the reader scrolls up and offer a way back to the end.',
      'Reserve layout for structure that is still open so earlier content never shifts.',
      'Show Copy and Regenerate only when the answer is complete or stopped.',
    ],
    commonMistakes: [
      'Announcing every chunk to screen readers',
      'Forcing the view to the end while the reader is scrolling back',
      'Leaving the caret blinking after the answer ended or failed',
      'Re-rendering the whole message from the top for every chunk, which causes flicker',
      'Discarding the partial answer when generation is stopped',
    ],
    mobile: ['Keep the Stop control reachable near the thumb and make sure the on-screen keyboard does not cover the latest text.'],
    reducedMotion: 'The caret stays solid instead of blinking and nothing else moves: text is simply appended, and the view jumps to the end instead of scrolling smoothly. Streaming itself is content, not decoration, so it continues.',
  },
  useCases: [
    { context: 'Chat assistants', example: 'An answer with a paragraph, a list and a short code block written out chunk by chunk.' },
    { context: 'Documentation search', example: 'A summarised answer that starts appearing while the search is still working.' },
    { context: 'Developer tools', example: 'Streaming build or deployment logs that follow the end until the reader scrolls up.' },
  ],
  references: [
    { title: 'Streams API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Streams_API', source: 'MDN' },
    { title: 'Using server-sent events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events', source: 'MDN' },
    { title: 'aria-live', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-live', source: 'MDN' },
    { title: 'aria-busy', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-busy', source: 'MDN' },
    { title: 'AbortController', url: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController', source: 'MDN' },
  ],
}

export function implementation(config: StreamingResponseConfig): ImplementationExample[] {
  const { chunkInterval, chunkWords, caret, followStream } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A message that reads a streamed response, appends chunks in batches, follows the end only while the reader is there, and can be stopped.',
      code: `import { useEffect, useRef, useState } from 'react'

const FLUSH_MS = ${chunkInterval}   // render at most once per interval
const THRESHOLD = 32      // px from the end that still counts as "at the end"

export function StreamingMessage({ url, prompt }: { url: string; prompt: string }) {
  const [text, setText] = useState('')
  const [phase, setPhase] = useState<'streaming' | 'done' | 'stopped' | 'failed'>('streaming')
  const [away, setAway] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const scroller = useRef<HTMLDivElement>(null)
  const pinned = useRef(true)
  const abort = useRef<AbortController | null>(null)

  useEffect(() => {
    // A new controller for every run: the cleanup of the previous run (or of Strict Mode's extra mount) aborted its own.
    const controller = new AbortController()
    abort.current = controller
    let buffer = ''
    let timer = 0
    const flush = () => { setText((t) => t + buffer); buffer = '' }
    setText('')
    setPhase('streaming')
    setAnnouncement('')
    ;(async () => {
      try {
        const response = await fetch(url, { method: 'POST', body: JSON.stringify({ prompt }), signal: controller.signal })
        if (!response.ok || !response.body) throw new Error(\`HTTP \${response.status}\`)
        const reader = response.body.getReader()
        const decoder = new TextDecoder()
        timer = window.setInterval(flush, FLUSH_MS)
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })
        }
        flush()
        setPhase('done')
        setAnnouncement('Answer complete.')
      } catch (error) {
        if (abort.current !== controller) return // a newer run (or the unmount) took over: nobody to tell
        flush()
        if ((error as Error).name === 'AbortError') { setPhase('stopped'); setAnnouncement('Generation stopped.') }
        else { setPhase('failed'); setAnnouncement('Something went wrong. The answer may be incomplete.') }
      } finally {
        window.clearInterval(timer)
      }
    })()
    return () => { controller.abort(); abort.current = null }
  }, [url, prompt])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
${followStream ? '    if (pinned.current) el.scrollTop = el.scrollHeight\n' : ''}    // New text can push the end out of view without a scroll event.
    setAway(el.scrollHeight - el.scrollTop - el.clientHeight >= THRESHOLD)
  }, [text])

  const onScroll = () => {
    const el = scroller.current!
    pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < THRESHOLD
    setAway(!pinned.current)
  }

  const streaming = phase === 'streaming'
  return (
    <div className="relative">
      <div ref={scroller} onScroll={onScroll} tabIndex={0} role="region" aria-label="Conversation" className="max-h-96 overflow-y-auto">
        <div aria-busy={streaming}>
          {/* render markdown from \`text\` here */}
          <p className="whitespace-pre-wrap">{text}${caret ? "{streaming && <span aria-hidden className=\"caret\" />}" : ''}</p>
        </div>
      </div>
      {away && (
        <button type="button" onClick={() => { pinned.current = true; scroller.current!.scrollTop = scroller.current!.scrollHeight }}>Jump to latest</button>
      )}
      {streaming && <button type="button" onClick={() => abort.current?.abort()}>Stop generating</button>}
      {!streaming && <button type="button">Copy</button>}
      <div role="status" className="sr-only">{announcement}</div>
    </div>
  )
}`,
      notes: ['The live region is separate from the message so that only the final status is announced.', `The demo reveals ${chunkWords} words per ${chunkInterval} ms tick to imitate network chunks.`],
    },
    {
      id: 'css',
      label: 'CSS (caret)',
      language: 'css',
      explanation: 'The caret is an inline element rendered only while streaming; its blink stops when the element is removed.',
      code: `.caret {
  display: inline-block;
  width: 2px;
  height: 1.05em;
  margin-left: 1px;
  background: var(--accent);
  vertical-align: text-bottom;
  animation: blink 1.1s ease-in-out infinite;
}
@keyframes blink { 50% { opacity: 0.25; } }

@media (prefers-reduced-motion: reduce) {
  .caret { animation: none; }
}`,
    },
  ]
}

export function prompt(config: StreamingResponseConfig): string {
  const { chunkInterval, chunkWords, caret, followStream } = config
  return `Implement a streaming chat response in React + TypeScript.

Behaviour
- The assistant message grows as chunks arrive (roughly ${chunkWords} words every ${chunkInterval} ms in the demo; in production read response.body with a TextDecoder and batch renders to at most one per ${chunkInterval} ms).
- Render markdown structure progressively (paragraph, bulleted list, short code block) by appending to the existing DOM; content above the insertion point must never move.
- ${caret ? 'Show a caret at the insertion point only while the stream is open; remove it on completion, stop or error.' : 'Do not show a caret; indicate activity with a "Writing…" label instead.'}
- ${followStream ? 'Auto-scroll to the end while the reader is within about 32 px of it. As soon as they scroll up, pause following and show a "Jump to latest" pill that scrolls back and resumes following.' : 'Do not auto-scroll; show a "Jump to latest" pill whenever the reader is not at the end.'}
- A "Stop generating" button aborts the request (AbortController) and keeps the partial answer, marked as "Stopped".
- After completion or stop, show Copy and Regenerate.

Accessibility
- The message container has aria-busy="true" while streaming. Do not use aria-live on the message. Use a separate role="status" region and announce once: "Answer complete." or "Generation stopped."
- The scroll area is keyboard focusable; every control has a visible focus style and a name.
- With prefers-reduced-motion: reduce, keep the caret solid and jump to the end without smooth scrolling.

Baseline to avoid: a long spinner followed by the complete answer at once, with no way to stop.`
}
