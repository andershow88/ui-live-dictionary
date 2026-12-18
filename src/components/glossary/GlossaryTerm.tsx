import * as React from 'react'
import { Link } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { GLOSSARY, GLOSSARY_INDEX, getGlossaryEntry } from '@/content/glossary/entries'
import { GLOSSARY_CATEGORIES } from '@/content/glossary/types'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

/**
 * Inline glossary term: dotted underline, keyboard focusable, with a hover/focus popover showing the
 * short definition and a link to the glossary entry. The trigger itself is a link, so Enter opens the entry.
 */
export function GlossaryTerm({ id, children, className }: { id: string; children?: React.ReactNode; className?: string }) {
  const entry = getGlossaryEntry(id)
  if (!entry) return <>{children}</>
  const to = `/glossary/${entry.id}`
  return (
    <TooltipProvider delayDuration={220} skipDelayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            to={to}
            data-glossary-term={entry.id}
            className={cn(
              'rounded-[3px] underline decoration-muted-foreground/60 decoration-dotted decoration-1 underline-offset-[3px] transition-[text-decoration-color,background-color] duration-(--duration-hover) hover:decoration-accent-blue hover:decoration-solid focus-visible:bg-accent-blue/10 focus-visible:decoration-accent-blue focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring',
              className,
            )}
          >
            {children ?? entry.term}
          </Link>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          sideOffset={8}
          className="block w-[290px] max-w-[min(290px,calc(100vw-24px))] rounded-xl bg-popover p-3 text-popover-foreground ring-1 ring-border"
        >
          <span className="block text-[10px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{GLOSSARY_CATEGORIES[entry.category]}</span>
          <span className="mt-1 block text-[13px] font-semibold tracking-tight">{entry.term}</span>
          <span className="mt-1 block text-[12px] leading-snug text-muted-foreground">{entry.short}</span>
          <Link to={to} tabIndex={-1} className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-accent-blue-text hover:underline">
            Open in glossary <ArrowRight className="size-3" aria-hidden />
          </Link>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}

/* ———————————————————— Auto-linking ———————————————————— */

/** Common words that are real glossary terms but too ambiguous to link automatically. */
const AMBIGUOUS = new Set([
  'animation', 'layout', 'depth', 'scale', 'feedback', 'delay', 'duration', 'transition', 'timeline', 'translation',
  'rotation', 'mask', 'clip', 'ease', 'alpha', 'paint', 'painting', 'skeleton', 'sequence', 'perspective', 'rotate',
  'translate', 'scaling', 'morph', 'ik', 'compositor', 'z-axis', 'blur',
])
/** Short or common-looking keys that are only linked when written exactly like this. */
const CASE_SENSITIVE = new Set(['FLIP', 'CLS', 'FPS', 'WAAPI', 'rAF'])
const MIN_LENGTH = 3

interface LinkTable {
  regex: RegExp
  caseSensitive: Map<string, string>
}

let table: LinkTable | null = null

function buildTable(): LinkTable {
  const keys = new Set<string>()
  const caseSensitive = new Map<string, string>()
  for (const entry of GLOSSARY) {
    for (const raw of [entry.term, ...entry.aliases]) {
      if (CASE_SENSITIVE.has(raw)) caseSensitive.set(raw.toLowerCase(), raw)
      const key = raw.toLowerCase()
      if (key.length < MIN_LENGTH || AMBIGUOUS.has(key)) continue
      keys.add(key)
    }
  }
  const sorted = [...keys].sort((a, b) => b.length - a.length)
  const pattern = sorted.map((key) => key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')).join('|')
  return { regex: new RegExp(`(?<![\\w@-])(?:${pattern})(?![\\w-])`, 'gi'), caseSensitive }
}

/**
 * Wraps the first occurrence of every known glossary term (or alias) in a paragraph with a GlossaryTerm.
 * Whole words only, longest match first, case-insensitive; ambiguous everyday words are skipped.
 * `exclude` lists glossary ids that must not be linked (for example the entry being displayed).
 */
export function linkGlossaryTerms(text: string, options: { exclude?: readonly string[] } = {}): React.ReactNode[] {
  table ??= buildTable()
  const { regex, caseSensitive } = table
  const seen = new Set<string>(options.exclude ?? [])
  const nodes: React.ReactNode[] = []
  let cursor = 0
  regex.lastIndex = 0
  for (const match of text.matchAll(regex)) {
    const matched = match[0]
    const key = matched.toLowerCase().replace(/\s+/g, ' ')
    const required = caseSensitive.get(key)
    if (required && matched !== required) continue
    const id = GLOSSARY_INDEX.get(key)
    if (!id || seen.has(id)) continue
    seen.add(id)
    const start = match.index ?? 0
    if (start > cursor) nodes.push(text.slice(cursor, start))
    nodes.push(
      <GlossaryTerm key={`${id}-${start}`} id={id}>
        {matched}
      </GlossaryTerm>,
    )
    cursor = start + matched.length
  }
  if (cursor < text.length) nodes.push(text.slice(cursor))
  return nodes.length ? nodes : [text]
}
