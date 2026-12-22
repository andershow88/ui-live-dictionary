import type { Language } from '@/i18n/language'
import { getCategory } from '@/registry/categories'
import { getPattern } from '@/registry/patterns'
import type { Proposal } from './types'

/**
 * The file that is saved when the user confirms a proposal (pattern-requests/<slug>.md): the description and
 * a prompt for Claude Code that builds the pattern in this repository. Written from a fixed template in the
 * application language, so what is saved never depends on how a model phrased it that day.
 */
const TEXTS = {
  en: {
    category: 'Category',
    name: 'Name',
    established: 'established term',
    descriptive: 'descriptive name (there is no established term)',
    aliases: 'Also known as',
    closest: 'Closest existing patterns',
    none: 'none',
    difference: 'How it differs',
    what: 'What it is',
    behaviour: 'Behaviour',
    useCases: 'Use cases',
    prompt: 'Prompt for Claude Code',
    usage: 'Paste this prompt into Claude Code in the repository of UI Live Dictionary.',
  },
  de: {
    category: 'Kategorie',
    name: 'Name',
    established: 'etablierter Begriff',
    descriptive: 'beschreibender Name (es gibt keinen etablierten Begriff)',
    aliases: 'Auch bekannt als',
    closest: 'Ähnlichste vorhandene Patterns',
    none: 'keine',
    difference: 'Worin es sich unterscheidet',
    what: 'Was es ist',
    behaviour: 'Verhalten',
    useCases: 'Anwendungsfälle',
    prompt: 'Prompt für Claude Code',
    usage: 'Füge diesen Prompt in Claude Code im Repository von UI Live Dictionary ein.',
  },
} as const

const bullets = (items: readonly string[]) => items.map((item) => `- ${item}`).join('\n')

function closestList(proposal: Proposal, similar: readonly string[]): string[] {
  return [...new Set([...proposal.closest, ...similar])].filter((slug) => getPattern(slug))
}

/**
 * The name as an argument in double quotes. The model chose it, perhaps after it had read a web page, and whoever
 * pastes the prompt lets the command run: nothing stays that a shell would act on, and nothing at its beginning that
 * the script would take for an option.
 */
const commandText = (proposal: Proposal) =>
  proposal.name
    .replace(/[^\p{L}\p{N} .,'&()/+-]/gu, ' ')
    .replace(/ +/g, ' ')
    .replace(/^[-\s]+/, '')
    .trim() || proposal.slug

/** The prompt that builds the pattern. It restates the project's own rules, because it is pasted into a fresh session. */
export function buildPrompt(proposal: Proposal, similar: readonly string[], language: Language): string {
  const closest = closestList(proposal, similar)
  const closestText = closest.map((slug) => `${getPattern(slug)!.name} (src/patterns/${slug})`).join(', ')
  if (language === 'de') {
    return [
      `Füge UI Live Dictionary ein neues Pattern hinzu: „${proposal.name}“ (Slug \`${proposal.slug}\`).`,
      '',
      'Bevor du Code schreibst:',
      '1. Lies CLAUDE.md, docs/PATTERN_AUTHORING.md und docs/I18N.md.',
      `2. Prüfe, dass die Bibliothek dieses Pattern noch nicht enthält: Durchsuche src/patterns nach dem Namen, den weiteren Namen und dem unten beschriebenen Verhalten. Gibt es das Pattern schon, dann brich ab und sag es mir, statt ein Duplikat anzulegen.${closest.length ? ` Zum Vergleich, die ähnlichsten vorhandenen Patterns: ${closestText}.` : ''}`,
      '',
      'Was gebaut werden soll:',
      proposal.description,
      '',
      'Verhalten, das die Demo zeigen muss:',
      bullets(proposal.behaviour),
      '',
      'Typische Anwendungsfälle:',
      bullets(proposal.useCases),
      '',
      `Kategorie: ${proposal.category}`,
      ...(proposal.aliases.length ? [`Weitere Namen: ${proposal.aliases.join(', ')}`] : []),
      proposal.nameStatus === 'established'
        ? 'Name: ein etablierter Begriff. Prüfe das, bevor du den Namensstatus setzt.'
        : 'Name: Es gibt keinen etablierten Begriff, der Name ist beschreibend. Halte das im Namensstatus fest und stelle ihn nirgends als offiziellen Begriff dar.',
      ...(closest.length ? [`Abgrenzung zu den vorhandenen Patterns: ${proposal.difference}`] : []),
      '',
      'So baust du es:',
      `- Lege das Pattern mit \`npm run pattern:create -- "${commandText(proposal)}"\` an und folge docs/PATTERN_AUTHORING.md für index.ts, demo.tsx und docs.ts sowie für die deutschen Dateien (index.de.ts, docs.de.ts, demo.de.ts).`,
      '- Die Demo muss echt und abspielbar sein: automatische Demonstration über die Engine, manueller Modus, eine Alternative für reduzierte Bewegung. Kein setTimeout, setInterval oder requestAnimationFrame in der Demo, sondern die Hooks der Engine.',
      '- Dokumentation: Erfinde keine Standards, Statistiken, Browser-Unterstützung oder Quellen. Nenne nur URLs, die du geöffnet und geprüft hast.',
      `- Wenn das Pattern fertig ist, lösche pattern-requests/${proposal.slug}.md.`,
      '',
      'Fertig ist es, wenn `npm run typecheck`, `npm run lint`, `npm test` und `npm run test:e2e` ohne Fehler durchlaufen und das Pattern als Karte in der Bibliothek und im Inspektor auf Deutsch und Englisch richtig dargestellt wird.',
    ].join('\n')
  }
  return [
    `Add a new pattern to UI Live Dictionary: "${proposal.name}" (slug \`${proposal.slug}\`).`,
    '',
    'Before you write code:',
    '1. Read CLAUDE.md, docs/PATTERN_AUTHORING.md and docs/I18N.md.',
    `2. Check that the library does not have this pattern yet: search src/patterns for the name, the other names and the behaviour described below. If it exists, stop and tell me instead of creating a duplicate.${closest.length ? ` For comparison, the closest existing patterns: ${closestText}.` : ''}`,
    '',
    'What to build:',
    proposal.description,
    '',
    'Behaviour the demonstration has to show:',
    bullets(proposal.behaviour),
    '',
    'Typical use cases:',
    bullets(proposal.useCases),
    '',
    `Category: ${proposal.category}`,
    ...(proposal.aliases.length ? [`Other names: ${proposal.aliases.join(', ')}`] : []),
    proposal.nameStatus === 'established'
      ? 'Name: an established term. Verify that before you set the name status.'
      : 'Name: there is no established term, the name is descriptive. Record that in the name status and do not present it as an official term anywhere.',
    ...(closest.length ? [`How it differs from the existing patterns: ${proposal.difference}`] : []),
    '',
    'How to build it:',
    `- Create the pattern with \`npm run pattern:create -- "${commandText(proposal)}"\` and follow docs/PATTERN_AUTHORING.md for index.ts, demo.tsx and docs.ts, and for the German files (index.de.ts, docs.de.ts, demo.de.ts).`,
    '- The demonstration has to be real and playable: an automatic demonstration through the engine, manual mode, an alternative for reduced motion. No setTimeout, setInterval or requestAnimationFrame in the demo; use the engine hooks.',
    '- Documentation: do not invent standards, statistics, browser support or references. Cite only URLs you opened and checked.',
    `- When the pattern exists, delete pattern-requests/${proposal.slug}.md.`,
    '',
    'It is done when `npm run typecheck`, `npm run lint`, `npm test` and `npm run test:e2e` pass and the pattern shows correctly as a card in the library and in the inspector, in English and in German.',
  ].join('\n')
}

/** The Markdown body of the request file. */
export function buildRequestMarkdown(proposal: Proposal, similar: readonly string[], language: Language): string {
  const text = TEXTS[language]
  const closest = closestList(proposal, similar)
  const category = getCategory(proposal.category)?.label ?? proposal.category
  return [
    `# ${proposal.name}`,
    '',
    proposal.summary,
    '',
    `- ${text.category}: ${category} (\`${proposal.category}\`)`,
    `- ${text.name}: ${proposal.nameStatus === 'established' ? text.established : text.descriptive}`,
    ...(proposal.aliases.length ? [`- ${text.aliases}: ${proposal.aliases.join(', ')}`] : []),
    `- ${text.closest}: ${closest.length ? closest.map((slug) => `${getPattern(slug)!.name} (\`${slug}\`)`).join(', ') : text.none}`,
    ...(closest.length ? [`- ${text.difference}: ${proposal.difference}`] : []),
    '',
    `## ${text.what}`,
    '',
    proposal.description,
    '',
    `## ${text.behaviour}`,
    '',
    bullets(proposal.behaviour),
    '',
    `## ${text.useCases}`,
    '',
    bullets(proposal.useCases),
    '',
    `## ${text.prompt}`,
    '',
    text.usage,
    '',
    '````text',
    buildPrompt(proposal, similar, language),
    '````',
  ].join('\n')
}

/** The prompt inside a saved request file. */
export function promptOf(markdown: string): string {
  return /````text\n([\s\S]*?)\n````/.exec(markdown)?.[1] ?? markdown
}
