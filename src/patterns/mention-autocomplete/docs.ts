import type { DocsModule, ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { MentionAutocompleteConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Mention autocomplete turns “@” plus a few letters in a text composer into a list of matching people. Choosing one inserts a single, atomic mention token that can notify that person, and that the editor treats as one unit when moving the caret or deleting.',
    howItWorks:
      'On every change the composer looks backwards from the caret for an “@” that starts a word. The text after it is the query; teammates whose name has a word starting with each query word are listed under the line being typed. ArrowUp and ArrowDown move the highlight, Enter or Tab inserts the mention, Escape closes the list. Inserted mentions are stored as ranges (start, end, id) alongside the text. Backspace next to a range deletes the whole range, arrow keys skip over it, and edits are mapped to the ranges so they stay aligned. The demo draws the token as a tinted rounded background behind a real textarea; posted comments render the same ranges as pills.',
    trigger: 'Typing “@” at the start of a word, then letters, arrow keys and Enter or Tab.',
    whyUseful:
      'Typing a name is faster than leaving the keyboard to find a person, and a structured token (an id, not just text) lets the product notify the right user even when names are ambiguous.',
    userExperience:
      'The list appears at the cursor, narrows as you type, and the chosen name settles into the sentence as one tinted unit. Backspace removes it in a single step.',
    commonlyUsed: ['Comments and review threads', 'Chat and messaging composers', 'Issue trackers and project tools', 'Document collaboration'],
  },
  technical: {
    animationProperties: ['opacity for the list fade-in'],
    implementationTechniques: [
      'Detecting the trigger by scanning back from the caret for an “@” that starts a word',
      'Word-prefix matching with highlighted matches (every query word must start a word in the name)',
      'Mentions stored as {id, start, end} ranges and re-mapped on every edit by diffing the old and new text',
      'Atomic behaviour: Backspace, Delete and arrow keys treat a range as one character; a caret inside a range snaps to its edge',
      'A mirror element with identical typography behind a transparent textarea to draw the token background',
      'Anchoring the list to the line of the “@” by measuring an invisible marker in the mirror',
      'aria-activedescendant for the highlighted option, plus a polite live region for the result count',
    ],
    suggestedTiming: 'Show the list as soon as “@” is typed; update it on every keystroke without a delay. A fade of 120–180 ms is enough.',
    suggestedEasing: 'ease-out for the fade; no easing on filtering.',
    performance: [
      'Filter a local list synchronously; for remote searches debounce by about 150–250 ms and show the last result while loading.',
      'Measure the caret position once per change, not on every pointer event.',
      'Keep mention ranges in a small array and map them with a prefix/suffix diff instead of re-parsing the text.',
    ],
    accessibility: [
      'The popup is a role="listbox" with role="option" rows; keep DOM focus in the field and expose the highlighted option with aria-activedescendant.',
      'On a single-line input use role="combobox" with aria-expanded; aria-expanded is not valid on a multi-line textarea, so announce suggestions through a polite live region instead.',
      'Announce the result count (“2 teammates found”), the inserted mention and a removed mention.',
      'Escape closes the list without deleting what was typed; do not trap Tab outside the open list.',
      'Do not rely on colour alone to show a mention: keep the “@” and the full name in the text.',
    ],
    compatibility: [
      'A transparent textarea over a mirror keeps native typing, IME input, spell check and undo for ordinary text. Replacing characters programmatically (as for atomic Backspace) bypasses the browser’s undo stack, so a production editor often uses a rich text framework for mention nodes.',
    ],
  },
  bestPractices: {
    whenToUse: ['People need to be notified or linked from free text', 'Names are easier to type than to select from a menu', 'Several people can have similar names and an id must be stored'],
    whenNotToUse: ['Plain notes where nobody is notified', 'Very large directories with no search backend', 'Fields where “@” is a normal character, such as email address inputs'],
    recommendedBehavior: [
      'Open only when “@” starts a word so email addresses do not trigger the list',
      'Show role or team next to each name to disambiguate',
      'Match word prefixes and highlight the match',
      'Close on Escape and on a space that leaves no match',
      'Treat the inserted name as one unit for deletion and caret movement',
    ],
    commonMistakes: [
      'Inserting plain text that later becomes ambiguous, with no id stored',
      'Letting the caret sit inside a token so it can be edited into a broken name',
      'Opening the list for every “@” inside a word',
      'Closing the list on blur caused by clicking an option',
      'Losing ranges when text before them is edited',
    ],
    mobile: ['Keep the list above the on-screen keyboard and make rows at least 44 px tall.', 'Offer an @ button next to the composer, since the @ key may be hidden on some keyboards.'],
    reducedMotion: 'The list appears without a fade. The mention token, the list and the result count are conveyed by shape, text and a live region, so nothing depends on motion.',
  },
  useCases: [
    { context: 'Collaboration tools', example: 'Mentioning a reviewer in a design comment thread.' },
    { context: 'Issue trackers', example: 'Assigning attention to a teammate from a ticket comment.' },
    { context: 'Team chat', example: 'Pulling someone into a conversation with @ and a few letters.' },
  ],
  references: [
    { title: 'Listbox pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/listbox/', source: 'WAI-ARIA APG' },
    { title: 'Combobox pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/combobox/', source: 'WAI-ARIA APG' },
    { title: 'aria-activedescendant', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-activedescendant', source: 'MDN' },
    { title: 'ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions', source: 'MDN' },
  ],
}

function implementation(config: MentionAutocompleteConfig): ImplementationExample[] {
  const { maxResults, trailingSpace, highlightMatches } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'The core logic: trigger detection, matching, atomic mention ranges and keyboard handling. Render the list under the line of the "@" and the ranges as tokens.',
      code: `import { useState } from 'react'

type Person = { id: string; name: string; role: string }
type Mention = { id: string; start: number; end: number }

const MAX_RESULTS = ${maxResults}
const TRAILING_SPACE = ${trailingSpace}
const HIGHLIGHT_MATCHES = ${highlightMatches}     // wrap the matched prefix of each word in <mark>

/** "@" that starts a word, and the text after it up to the caret. */
export function findTrigger(text: string, caret: number, mentions: Mention[]) {
  for (let i = caret - 1; i >= 0 && caret - i <= 24; i--) {
    if (text[i] === '\\n') return null
    if (text[i] === '@') {
      if (i > 0 && !/\\s/.test(text[i - 1])) return null                 // e-mail addresses do not trigger
      if (mentions.some((m) => i >= m.start && i < m.end)) return null  // already inside a mention
      return { at: i, query: text.slice(i + 1, caret) }
    }
  }
  return null
}

export function match(people: Person[], query: string) {
  const tokens = query.toLowerCase().split(/\\s+/).filter(Boolean)
  return people
    .filter((p) => tokens.every((t) => p.name.toLowerCase().split(/\\s+/).some((w) => w.startsWith(t))))
    .slice(0, MAX_RESULTS)
}

/** Keep mention ranges aligned with an edit; an edit inside a mention drops it. */
export function applyEdit(mentions: Mention[], before: string, after: string): Mention[] {
  let a = 0
  while (a < before.length && a < after.length && before[a] === after[a]) a++
  let z = 0
  while (z < before.length - a && z < after.length - a && before.at(-1 - z) === after.at(-1 - z)) z++
  const removedEnd = before.length - z
  const delta = after.length - before.length
  return mentions
    .filter((m) => m.end <= a || m.start >= removedEnd)
    .map((m) => (m.start >= removedEnd ? { ...m, start: m.start + delta, end: m.end + delta } : m))
}

export function useMentions(people: Person[]) {
  const [text, setText] = useState('')
  const [mentions, setMentions] = useState<Mention[]>([])

  function insert(person: Person, at: number, caret: number) {
    const label = '@' + person.name + (TRAILING_SPACE ? ' ' : '')
    const next = text.slice(0, at) + label + text.slice(caret)
    const shift = label.length - (caret - at)
    setMentions([
      ...mentions.map((m) => (m.start >= caret ? { ...m, start: m.start + shift, end: m.end + shift } : m)),
      { id: person.id, start: at, end: at + 1 + person.name.length },
    ])
    setText(next)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return   // an input method that is composing owns Enter, Tab and Backspace
    const caret = e.currentTarget.selectionStart
    const token = mentions.find((m) => caret > m.start && caret <= m.end)
    if (e.key === 'Backspace' && token && caret === e.currentTarget.selectionEnd) {
      e.preventDefault()                                   // remove the whole token at once
      const next = text.slice(0, token.start) + text.slice(token.end)
      setMentions(applyEdit(mentions, text, next))
      setText(next)
    }
  }
  return { text, setText, mentions, setMentions, insert, onKeyDown }
}`,
      notes: ['If you trim the text before saving it, move the ranges by the number of characters cut off at the start: they are offsets into the untrimmed text.', 'Use a role="listbox" popup with aria-activedescendant on the field, and a polite live region for “2 people found”.', 'Send the mention ids to the server with the text; never parse names back out of the string.'],
    },
  ]
}

function prompt(config: MentionAutocompleteConfig): string {
  return `Build a comment composer with @mention autocomplete in React and TypeScript.

The composer is a textarea. When the user types "@" at the start of a word, show a listbox of matching teammates directly under the line being typed (anchor it by measuring an invisible marker in a mirror element that has the same typography as the textarea). Teammates are fictional and each row shows an initials avatar, the name and the role. Matching is by word prefix: every word of the query must start a word of the name. ${config.highlightMatches ? 'Highlight the matched prefix in each name.' : 'Do not highlight the matched characters.'} Show at most ${config.maxResults} suggestions, with a "No teammates match" state when there are none.

Keyboard: ArrowDown and ArrowUp move the highlight (wrapping), Enter or Tab inserts the mention, Escape closes the list and keeps the typed text. A space that leaves no match closes the list. Keep DOM focus in the textarea and expose the highlighted option with aria-activedescendant (aria-expanded is not valid on a textarea, so announce suggestions through a polite live region: "2 teammates found", "Marcus Oyelaran mentioned").

Mentions are atomic tokens: store them as {id, start, end} ranges next to the text${config.trailingSpace ? ' and insert a trailing space after the name' : ''}. Backspace next to a token removes the whole token, ArrowLeft and ArrowRight jump over it, a caret placed inside one snaps to its edge, and edits to the text shift or drop ranges correctly. Render the token as a tinted rounded background in the composer and as a pill (@Name) in posted comments.

Visuals: a calm card composer with a thin border and visible focus ring, a popover with rounded corners and a soft shadow, 44 px rows, and a Comment button. Use design tokens, keep contrast at 4.5:1 or better, and fade the list in over 150 ms (no animation with prefers-reduced-motion).`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<MentionAutocompleteConfig>)
