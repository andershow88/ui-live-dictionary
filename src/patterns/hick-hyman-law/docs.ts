import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { HickConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'The Hick–Hyman law describes how choice reaction time grows with the number of alternatives. It is often summarised as “more options take longer to decide”, but the relationship is logarithmic, not linear: each doubling of the number of equally likely choices adds a roughly constant increment of time.',
    howItWorks:
      'For n equally probable alternatives, RT = a + b × log₂(n + 1). RT is the reaction time, a the part that does not depend on the number of choices (perception, motor execution), and b the time cost per bit of decision information. Hick (1952) formulated the relation; Hyman (1953) showed that RT also grows linearly with the information content H of the stimulus set, which generalises the law to unequal probabilities (H = Σ pᵢ log₂(1/pᵢ)). In this experiment you are asked to find a named command among 2, 4, 8 or 16, shown flat, grouped, behind a search field, or hidden behind progressive disclosure. Each run records your mean time over correct trials and your accuracy, and runs at different n are plotted against log₂(n + 1) so a line can be fitted.',
    trigger: 'Reading a command name and selecting the matching command from a set of alternatives.',
    whyUseful:
      'It makes the cost of long, flat option lists tangible and shows that organisation (grouping, search, progressive disclosure) changes that cost. It also shows where the law stops being a good description.',
    userExperience:
      'With two choices you answer almost at once. With sixteen unfamiliar items you start scanning. Grouped headings, a search field or a two-step hierarchy can make the same sixteen commands feel easier — until you have learned the positions, when even the flat list becomes fast.',
    commonlyUsed: ['Navigation and menu design', 'Settings pages', 'Command palettes', 'Toolbars and context menus', 'Form fields with many options'],
  },
  technical: {
    animationProperties: ['None — the experiment measures decisions; the only visual change is state feedback.'],
    implementationTechniques: [
      'Cue-then-select trial loop with a short inter-trial interval; the clock starts when the cue is shown (performance.now())',
      'Equally likely targets drawn uniformly at random, never the same twice in a row',
      'Layouts: flat list, grouped columns with headings, filter-as-you-type search, progressive disclosure (open a category first)',
      'Optional reshuffling per trial to prevent learning positions',
      'Mean RT over correct trials, accuracy per run, linear fit of mean RT against log₂(n + 1)',
    ],
    suggestedTiming: 'Not applicable: a and b depend on the task, the person, practice and the response modality. Do not hard-code them.',
    suggestedEasing: 'Not applicable.',
    performance: [
      'A few dozen DOM nodes per trial; no continuous animation loop while idle.',
      'Scheduling of the inter-trial pause and feedback uses the demo clock so pause and speed controls apply.',
    ],
    accessibility: [
      'Choices are real buttons (or a search input with results) reachable by keyboard; the search layout supports typing and Enter.',
      'Do not rely on colour alone for correct/incorrect feedback: the cue bar also states the result in text.',
      'In real products, group headings and a visible search field also help screen-reader and keyboard users navigate long lists.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Reasoning about long menus, settings lists or command sets',
      'Choosing between a flat list, grouping, search and hierarchy',
      'Prioritising the most frequent options (unequal probabilities)',
    ],
    whenNotToUse: [
      'As a rule that fewer choices are always better — grouping, familiarity and search change the cost, and splitting a list into many levels adds steps of its own',
      'For tasks dominated by visual search or reading rather than by choosing between known alternatives',
      'To justify hiding essential options behind extra clicks',
    ],
    recommendedBehavior: [
      'Group related options under clear headings and keep category labels unambiguous',
      'Offer search or filtering when the list is long and users know what they want',
      'Surface frequent options first; reveal rare ones progressively',
      'Keep positions stable so that users can learn them',
    ],
    commonMistakes: [
      'Cutting options so aggressively that tasks need more steps overall',
      'Using category names that do not tell people where an item lives',
      'Ignoring practice: experts choose from a familiar list far faster than newcomers',
      'Reading a log-linear fit from a few trials as a precise law for your interface',
    ],
    mobile: ['On small screens a long list scrolls; grouping with sticky headings and a search field keep the effective number of visible choices small.'],
    reducedMotion: 'The only motion is the 100 ms colour fade on choice buttons and the turning of the group chevron. With reduced motion, choices change colour instantly and the chevron switches between its closed and open orientation without turning. Correct, wrong and target states keep their colours and rings, so feedback never depends on motion, and trials, timing and results are unchanged.',
  },
  useCases: [
    { context: 'Application menus', example: 'File, Edit and View groups instead of one alphabetical list of thirty items.' },
    { context: 'Command palettes', example: 'Typing narrows a long list to the few matching commands.' },
    { context: 'Settings', example: 'Categories first, individual settings after opening a category (progressive disclosure).' },
  ],
  interpretationNote:
    '“Hicks Law” (the supplied name) is a popular spelling of “Hick’s law”; the more complete scientific name is the Hick–Hyman law, after W. E. Hick (1952) and Ray Hyman (1953). The classical law concerns choice reaction time for equally probable, well-learned stimulus–response pairs. This experiment is a practical variant — finding a named command — so your time includes reading, visual search and pointing as well as deciding, and it is influenced by familiarity and practice. The “+1” in log₂(n + 1) is commonly explained as accounting for the uncertainty about whether to respond at all. A personal in-browser experiment is illustrative, not a validated measurement, and the simulated pointer’s delays are scripted with a log₂(n + 1) term, so the trend in simulated runs is built in and is not evidence.',
  references: [
    { title: 'Hick, W. E. (1952). On the rate of gain of information. Quarterly Journal of Experimental Psychology, 4(1), 11–26.', url: 'https://doi.org/10.1080/17470215208416600', source: 'Research' },
    { title: 'Hick’s law', url: 'https://en.wikipedia.org/wiki/Hick%27s_law', source: 'Wikipedia' },
    { title: 'Hick’s Law — Laws of UX', url: 'https://lawsofux.com/hicks-law/', source: 'Laws of UX' },
    { title: 'Progressive Disclosure — Nielsen Norman Group', url: 'https://www.nngroup.com/articles/progressive-disclosure/', source: 'NN/g' },
    { title: 'Performance: now()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now', source: 'MDN' },
  ],
}

function implementation(config: HickConfig) {
  const n = Number(config.choices)
  const layout = config.layout
  const listMarkup: Record<string, string> = {
    flat: `<ul role="list" className="grid grid-cols-4 gap-2">
      {[...commands].sort((a, b) => a.label.localeCompare(b.label)).map((c) => (
        <li key={c.id}><button onClick={() => onSelect(c.id)}>{c.label}</button></li>
      ))}
    </ul>`,
    grouped: `{groups.map((group) => (
      <section key={group} aria-labelledby={\`h-\${group}\`}>
        <h3 id={\`h-\${group}\`}>{group}</h3>
        <ul role="list">
          {commands.filter((c) => c.group === group).map((c) => (
            <li key={c.id}><button onClick={() => onSelect(c.id)}>{c.label}</button></li>
          ))}
        </ul>
      </section>
    ))}`,
    searchable: `<input value={query} onChange={(e) => setQuery(e.target.value)}
      onKeyDown={(e) => e.key === 'Enter' && matches[0] && onSelect(matches[0].id)}
      placeholder="Search ${n} commands…" aria-label="Search commands" />
    <ul role="list">
      {matches.map((c) => <li key={c.id}><button onClick={() => onSelect(c.id)}>{c.label}</button></li>)}
    </ul>`,
    progressive: `<div role="group" aria-label="Categories">
      {groups.map((g) => (
        <button key={g} aria-expanded={open === g} onClick={() => setOpen(open === g ? null : g)}>{g}</button>
      ))}
    </div>
    {open && (
      <ul role="list">
        {commands.filter((c) => c.group === open).map((c) => (
          <li key={c.id}><button onClick={() => onSelect(c.id)}>{c.label}</button></li>
        ))}
      </ul>
    )}`,
  }
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts' as const,
      explanation: 'The model, the generalisation to unequal probabilities, and a least-squares fit for your own measurements.',
      code: `/** Equally likely alternatives: RT = a + b × log2(n + 1). */
export const hickRT = (n: number, a: number, b: number) => a + b * Math.log2(n + 1)

/** Hyman's generalisation: RT = a + b × H, with H the information of the choice set in bits. */
export const entropy = (probabilities: number[]) =>
  probabilities.reduce((sum, p) => (p > 0 ? sum + p * Math.log2(1 / p) : sum), 0)

// Example for the current configuration: n = ${n}
console.log('log2(n + 1) =', Math.log2(${n} + 1).toFixed(2), 'bits')

/** Fit a and b from your own runs: [{ n: 2, meanMs: 640 }, ...] */
export function fitHick(runs: Array<{ n: number; meanMs: number }>) {
  const xs = runs.map((r) => Math.log2(r.n + 1))
  const mx = xs.reduce((s, x) => s + x, 0) / xs.length
  const my = runs.reduce((s, r) => s + r.meanMs, 0) / runs.length
  const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0)
  if (runs.length < 2 || sxx === 0) return null
  const b = xs.reduce((s, x, i) => s + (x - mx) * (runs[i].meanMs - my), 0) / sxx
  return { a: my - b * mx, b }
}`,
      notes: ['Use the mean of correct trials only and report accuracy alongside it.', 'Practice changes both a and b; randomise or reshuffle if you want to measure search rather than memory.'],
    },
    {
      id: 'tsx',
      label: 'React + TypeScript',
      language: 'tsx' as const,
      explanation: `The "${layout}" organisation for ${n} commands as an accessible component.`,
      code: `import { useState } from 'react'

type Command = { id: string; label: string; group: string }

export function CommandList({ commands, onSelect }: { commands: Command[]; onSelect: (id: string) => void }) {
  const groups = Array.from(new Set(commands.map((c) => c.group)))
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const matches = query.trim()
    ? commands.filter((c) => c.label.toLowerCase().includes(query.trim().toLowerCase()))
    : []

  return (
    <div>
      ${listMarkup[layout] ?? listMarkup.flat}
    </div>
  )
}`,
      notes: ['Unused state (query/open) can be removed for layouts that do not need it.', 'Keep category labels unambiguous; a grouped or progressive layout only helps if people can predict where an item lives.'],
    },
  ]
}

function prompt(config: HickConfig) {
  const sweep = config.protocol === 'sweep'
  const layoutText: Record<string, string> = {
    flat: 'a tidy flat list, sorted alphabetically',
    grouped: 'grouped columns with clear headings (File, Organise, Tools)',
    searchable: 'a search input that filters the commands as you type (Enter selects the first result)',
    progressive: 'progressive disclosure: category buttons first, the commands of a category only after opening it',
  }
  return `Build an interactive Hick–Hyman law experiment in React and TypeScript.

Task: a prompt names a command ("Find: Export as PDF"). The participant selects it from ${sweep ? 'n = 2, 4, 8 and 16 commands, run one after another' : `${config.choices} commands`}, presented as ${layoutText[config.layout] ?? layoutText.flat}. Every command is equally likely to be the target and the same target never appears twice in a row. A run has ${config.trials} trials. ${config.shuffle ? 'Reshuffle the positions on every trial.' : 'Keep the positions stable so practice effects can occur.'}

Flow: Start button, a short "Get ready…" pause scheduled with a pausable clock, then the cue. Start timing with performance.now() when the cue is shown and stop at the selection. Show feedback (correct with the time, or the right answer after an error) and continue. At the end show mean RT over correct trials and accuracy.

Analysis: show the model RT = a + b × log₂(n + 1), the value log₂(n + 1) for the current n, a results table (n, layout, mean RT, accuracy) and an SVG scatter plot of mean RT against log₂(n + 1) with a least-squares line once at least two different n exist.

Also provide a comparison between a cluttered, unordered, dense wall of all commands (reshuffled each trial) and the organised layout.

Scientific honesty: explain the limits (familiarity and practice, search versus decision time, unequal probabilities, pointing time is included here); explicitly state that fewer choices are not always better; state that a personal in-browser experiment is illustrative, not a validated measurement; cite Hick (1952), Quarterly Journal of Experimental Psychology 4(1), and Hyman (1953), Journal of Experimental Psychology 45(3); invent no statistics. Label any automatic demonstration with a simulated pointer as "Simulated trials — run it yourself in Manual mode".

Accessibility: real buttons and a labelled search input, keyboard operable, results stated in text and not by colour alone, design tokens for colour.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<HickConfig>)
