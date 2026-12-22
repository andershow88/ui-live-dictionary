import { Fragment, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { FocusEvent, KeyboardEvent, PointerEvent as ReactPointerEvent } from 'react'
import { FileSpreadsheetIcon, FileTextIcon, ImageIcon, SearchIcon, VideoIcon, XIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { focusWithin, showsFocus, useDemoApi, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { ExpandableSearchConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type FileEntry = { name: string; kind: string; edited: string; icon: LucideIcon }

const FILES: FileEntry[] = [
  { name: 'Design System.fig', kind: 'Figma', edited: 'Edited 2 days ago', icon: ImageIcon },
  { name: 'Monthly Report.pdf', kind: 'PDF', edited: 'Edited yesterday', icon: FileTextIcon },
  { name: 'Product Roadmap.md', kind: 'Markdown', edited: 'Edited today', icon: FileTextIcon },
  { name: 'Brand Guidelines.pdf', kind: 'PDF', edited: 'Edited last week', icon: FileTextIcon },
  { name: 'Onboarding Flow.mp4', kind: 'Video', edited: 'Edited 3 days ago', icon: VideoIcon },
  { name: 'Q4 Report.xlsx', kind: 'Spreadsheet', edited: 'Edited 5 days ago', icon: FileSpreadsheetIcon },
  { name: 'Roadmap Q1 2027.pdf', kind: 'PDF', edited: 'Edited 4 days ago', icon: FileTextIcon },
  { name: 'Customer Interviews.docx', kind: 'Document', edited: 'Edited 2 weeks ago', icon: FileTextIcon },
  { name: 'API Reference.md', kind: 'Markdown', edited: 'Edited last month', icon: FileTextIcon },
  { name: 'Meeting Notes.md', kind: 'Markdown', edited: 'Edited yesterday', icon: FileTextIcon },
  { name: 'Pricing Page Mockup.fig', kind: 'Figma', edited: 'Edited 6 days ago', icon: ImageIcon },
  { name: 'Release Checklist.md', kind: 'Markdown', edited: 'Edited 3 weeks ago', icon: FileTextIcon },
  { name: 'User Research Report.pdf', kind: 'PDF', edited: 'Edited 2 weeks ago', icon: FileTextIcon },
  { name: 'Icon Library.svg', kind: 'Vector', edited: 'Edited last month', icon: ImageIcon },
]
const RECENT = ['Product Roadmap.md', 'Monthly Report.pdf', 'Design System.fig']

/** Splits a query into lower-case, non-empty tokens. */
export function tokenize(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter(Boolean)
}

/** Files whose name contains every token. Names that start with the first token rank first. */
export function searchFiles(files: FileEntry[], query: string, limit: number): FileEntry[] {
  const tokens = tokenize(query)
  if (tokens.length === 0) return []
  return files
    .map((file) => ({ file, lower: file.name.toLowerCase() }))
    .filter(({ lower }) => tokens.every((token) => lower.includes(token)))
    .sort((a, b) => {
      const ra = a.lower.startsWith(tokens[0]) ? 0 : 1
      const rb = b.lower.startsWith(tokens[0]) ? 0 : 1
      return ra - rb || a.lower.indexOf(tokens[0]) - b.lower.indexOf(tokens[0]) || a.file.name.localeCompare(b.file.name)
    })
    .slice(0, limit)
    .map(({ file }) => file)
}

/** Merged [start, end) ranges of `name` matched by any token. */
export function highlightRanges(name: string, tokens: string[]): Array<[number, number]> {
  const lower = name.toLowerCase()
  const ranges: Array<[number, number]> = []
  for (const token of tokens) {
    let from = 0
    for (;;) {
      const index = lower.indexOf(token, from)
      if (index === -1) break
      ranges.push([index, index + token.length])
      from = index + token.length
    }
  }
  ranges.sort((a, b) => a[0] - b[0])
  const merged: Array<[number, number]> = []
  for (const range of ranges) {
    const last = merged[merged.length - 1]
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1])
    else merged.push([range[0], range[1]])
  }
  return merged
}

function Highlighted({ name, tokens, enabled }: { name: string; tokens: string[]; enabled: boolean }) {
  if (!enabled || tokens.length === 0) return <>{name}</>
  const ranges = highlightRanges(name, tokens)
  const parts: React.ReactNode[] = []
  let cursor = 0
  ranges.forEach(([start, end], index) => {
    if (start > cursor) parts.push(<Fragment key={`t${index}`}>{name.slice(cursor, start)}</Fragment>)
    parts.push(
      <mark key={`m${index}`} data-demo="match" className="rounded-[3px] bg-accent-blue/20 px-px text-foreground">
        {name.slice(start, end)}
      </mark>,
    )
    cursor = end
  })
  if (cursor < name.length) parts.push(<Fragment key="rest">{name.slice(cursor)}</Fragment>)
  return <>{parts}</>
}

export default function ExpandableSearchDemo({ config, variant, size }: DemoProps<ExpandableSearchConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const animated = variant === 'enhanced'
  const reducedMotion = useReducedMotionAlternative()
  const rootRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const [expanded, setExpanded] = useState(false)
  const [focused, setFocused] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(-1)
  const [opened, setOpened] = useState<string | null>(null)
  const [keyboard, setKeyboard] = useState(false)
  const [hover, setHover] = useState<string | null>(null)

  const tokens = useMemo(() => tokenize(query), [query])
  const limit = compact ? Math.min(config.maxResults, 3) : config.maxResults
  const results = useMemo(() => {
    if (tokens.length > 0) return searchFiles(FILES, query, limit)
    return RECENT.map((name) => FILES.find((file) => file.name === name)!).slice(0, compact ? 3 : 3)
  }, [query, tokens.length, limit, compact])
  const showingRecent = tokens.length === 0
  const panelOpen = expanded && focused

  const duration = reducedMotion || !animated ? 0 : config.duration
  const fieldWidth = compact ? Math.min(config.expandedWidth, 172) : config.expandedWidth
  const triggerSize = compact ? 30 : 36

  // Move focus into the field after it expands.
  useLayoutEffect(() => {
    if (expanded) inputRef.current?.focus({ preventScroll: true })
  }, [expanded])

  const expand = () => {
    setExpanded(true)
    setOpened(null)
  }

  const collapse = (returnFocus: boolean) => {
    setExpanded(false)
    setQuery('')
    setActive(-1)
    setFocused(false)
    if (returnFocus) triggerRef.current?.focus({ preventScroll: true })
    else focusWithin(fieldRef.current)?.blur()
  }

  const choose = (file: FileEntry) => {
    setOpened(file.name)
    collapse(true)
  }

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    setKeyboard(true)
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (results.length === 0) return
      const delta = event.key === 'ArrowDown' ? 1 : -1
      setActive((current) => (current === -1 ? (delta === 1 ? 0 : results.length - 1) : (current + delta + results.length) % results.length))
    } else if (event.key === 'Enter') {
      const file = results[active >= 0 ? active : 0]
      if (file && (active >= 0 || !showingRecent)) {
        event.preventDefault()
        choose(file)
      }
    } else if (event.key === 'Escape') {
      event.preventDefault()
      if (query) {
        setQuery('')
        setActive(-1)
      } else collapse(true)
    }
  }

  const onFieldBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (fieldRef.current?.contains(event.relatedTarget as Node | null)) return
    setFocused(false)
    setActive(-1)
    if (config.collapseOnBlur && expanded && query === '') collapse(false)
  }

  // A simulated outside click does not move native focus, so blur explicitly (a real click blurs anyway).
  const onRootPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    setKeyboard(false)
    if (!expanded) return
    if (fieldRef.current?.contains(event.target as Node)) return
    focusWithin(fieldRef.current)?.blur()
  }

  // Card previews are inert (no hit-testing, no focus), so their script drives the same state through this API.
  useDemoApi({
    expand: () => {
      expand()
      setFocused(true)
    },
    setQuery: (value: string) => {
      setQuery(value)
      setActive(-1)
    },
    clear: () => {
      setQuery('')
      setActive(-1)
    },
    collapse: () => collapse(false),
  })

  const keepFocus = (event: React.MouseEvent) => event.preventDefault()
  const transition = `width ${duration}ms ${config.easing}, background-color ${Math.round(duration * 0.6)}ms linear, box-shadow ${Math.round(duration * 0.6)}ms linear`
  const activeOption = active >= 0 && results[active] ? `${uid}-option-${active}` : undefined

  return (
    <div ref={rootRef} data-demo="window" className="relative size-full overflow-hidden bg-card" onPointerDown={onRootPointerDown}>
      <div className="flex size-full flex-col">
        <div className={cn('flex shrink-0 items-center justify-between border-b border-separator', compact ? 'h-[46px] px-3' : 'h-[64px] px-6')}>
          <div className="min-w-0">
            <div className={cn('font-semibold tracking-tight', compact ? 'text-[13px]' : 'text-[16px]')}>{t('Documents')}</div>
            {!compact ? <div className="text-[12px] text-muted-foreground">{t('{count} files · Updated today', { count: FILES.length })}</div> : null}
          </div>

          <div className="flex items-center gap-2">
            {/* Fixed-size slot: the field grows leftward from it without moving anything else. */}
            <div className="relative" style={{ width: triggerSize, height: triggerSize }}>
              <div
                ref={fieldRef}
                data-demo="field"
                data-state={expanded ? 'expanded' : 'collapsed'}
                onBlur={onFieldBlur}
                onFocus={() => setFocused(true)}
                className={cn(
                  'absolute top-0 right-0 flex items-center overflow-hidden rounded-full',
                  expanded ? 'bg-muted shadow-[inset_0_0_0_1px_var(--border)]' : 'bg-transparent',
                  expanded && focused && 'shadow-[inset_0_0_0_1.5px_var(--focus)]',
                )}
                style={{ width: expanded ? fieldWidth : triggerSize, height: triggerSize, transition }}
              >
                <input
                  ref={inputRef}
                  data-demo="input"
                  type="text"
                  role="combobox"
                  aria-label={t('Search files')}
                  aria-expanded={panelOpen}
                  aria-controls={`${uid}-results`}
                  aria-autocomplete="list"
                  aria-activedescendant={panelOpen ? activeOption : undefined}
                  aria-hidden={!expanded}
                  tabIndex={expanded ? 0 : -1}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder={t('Search files')}
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    setActive(-1)
                  }}
                  onKeyDown={onInputKeyDown}
                  className={cn(
                    'min-w-0 bg-transparent text-foreground outline-none placeholder:text-tertiary',
                    expanded ? 'flex-1 pl-3.5' : 'w-0 flex-none p-0',
                    compact ? 'text-[12.5px]' : 'text-[13.5px]',
                    expanded ? 'opacity-100' : 'pointer-events-none opacity-0',
                  )}
                  style={{ transition: `opacity ${Math.round(duration * 0.5)}ms linear ${expanded ? Math.round(duration * 0.35) : 0}ms` }}
                />
                {expanded && query ? (
                  <button
                    type="button"
                    data-demo="clear"
                    aria-label={t('Clear search')}
                    onMouseDown={keepFocus}
                    onPointerEnter={() => setHover('clear')}
                    onPointerLeave={() => setHover(null)}
                    onClick={() => {
                      setQuery('')
                      setActive(-1)
                      inputRef.current?.focus({ preventScroll: true })
                    }}
                    className={cn(
                      'flex shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none transition-colors duration-100 focus-visible:ring-2 focus-visible:ring-focus',
                      compact ? 'size-5' : 'size-6',
                      hover === 'clear' && 'bg-foreground/10 text-foreground',
                    )}
                  >
                    <XIcon className="size-3" aria-hidden />
                  </button>
                ) : null}
                <button
                  ref={triggerRef}
                  type="button"
                  data-demo="trigger"
                  aria-label={expanded ? t('Search') : t('Open search')}
                  aria-expanded={expanded}
                  onMouseDown={expanded ? keepFocus : undefined}
                  onPointerEnter={() => setHover('trigger')}
                  onPointerLeave={() => setHover(null)}
                  onClick={() => (expanded ? inputRef.current?.focus({ preventScroll: true }) : expand())}
                  onFocus={(event) => {
                    if (showsFocus(event.currentTarget)) setKeyboard(true)
                  }}
                  className={cn(
                    'flex shrink-0 items-center justify-center rounded-full outline-none transition-colors duration-150',
                    expanded ? 'text-muted-foreground' : 'text-foreground',
                    !expanded && hover === 'trigger' && 'bg-muted',
                    keyboard && 'focus-visible:ring-2 focus-visible:ring-focus',
                  )}
                  style={{ width: triggerSize, height: triggerSize }}
                >
                  <SearchIcon className={compact ? 'size-3.5' : 'size-4'} aria-hidden />
                </button>
              </div>

              {panelOpen ? (
                <div
                  data-demo="results"
                  className={cn('absolute right-0 z-20 overflow-hidden rounded-xl bg-popover p-1 shadow-popover ring-1 ring-border', animated && 'animate-fade-in')}
                  style={{ top: triggerSize + 6, width: fieldWidth + (compact ? 24 : 40), animationDelay: `${Math.round(duration * 0.55)}ms` }}
                >
                  <div className="flex items-center justify-between px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase" aria-live="polite">
                    <span>{showingRecent ? t('Recent') : results.length === 0 ? t('No results') : t.n(results.length, '{count} result', '{count} results')}</span>
                  </div>
                  <ul id={`${uid}-results`} role="listbox" aria-label={t('Search results')}>
                    {results.map((file, index) => {
                      const Icon = file.icon
                      const isActive = index === active
                      return (
                        <li
                          key={file.name}
                          id={`${uid}-option-${index}`}
                          role="option"
                          aria-selected={isActive}
                          data-demo={`result-${index}`}
                          onMouseDown={keepFocus}
                          onPointerMove={() => setActive(index)}
                          onClick={() => choose(file)}
                          className={cn('flex cursor-default items-center gap-2.5 rounded-lg px-2.5 select-none', compact ? 'h-8' : 'h-10', isActive && 'bg-muted')}
                        >
                          <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                          <span className="min-w-0 flex-1">
                            <span className={cn('block truncate', compact ? 'text-[12px]' : 'text-[13px]')}>
                              <Highlighted name={file.name} tokens={tokens} enabled={config.highlightMatches} />
                            </span>
                            {!compact ? <span className="block truncate text-[11.5px] text-muted-foreground">{t(file.kind)} · {t(file.edited)}</span> : null}
                          </span>
                        </li>
                      )
                    })}
                    {results.length === 0 ? (
                      <li className="px-2.5 py-3 text-[12.5px] text-muted-foreground" role="presentation">
                        {t('Nothing matches “{query}”. Try a shorter word.', { query })}
                      </li>
                    ) : null}
                  </ul>
                </div>
              ) : null}
            </div>
            <span aria-hidden className={cn('flex shrink-0 items-center justify-center rounded-full bg-accent-blue/15 font-semibold text-accent-blue-text', compact ? 'size-6 text-[10px]' : 'size-8 text-[11px]')}>
              {'MK'}
            </span>
          </div>
        </div>

        <ul className={cn('min-h-0 flex-1 overflow-hidden', compact ? 'px-2 py-1' : 'px-4 py-2')}>
          {FILES.slice(0, compact ? 4 : 7).map((file) => {
            const Icon = file.icon
            const isOpened = opened === file.name
            return (
              <li
                key={file.name}
                data-demo={isOpened ? 'opened-row' : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-lg transition-colors duration-300',
                  compact ? 'h-7 px-2 text-[12px]' : 'h-10 px-3 text-[13px]',
                  isOpened && 'bg-accent-blue/10 shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--accent-blue)_35%,transparent)]',
                )}
              >
                <Icon className={cn('shrink-0 text-muted-foreground', compact ? 'size-3.5' : 'size-4')} aria-hidden />
                <span className="min-w-0 flex-1 truncate font-medium">{file.name}</span>
                {isOpened ? <span className="text-[11.5px] font-medium text-accent-blue-text">{t('Opened')}</span> : <span className="text-[12px] text-tertiary">{compact ? '' : t(file.edited)}</span>}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

const TRIGGER = '[data-demo="trigger"]'
const INPUT = '[data-demo="input"]'
const CLEAR = '[data-demo="clear"]'

export const script: ScriptFactory<ExpandableSearchConfig> = (b, { config, variant, size }) => {
  const plain = variant === 'baseline'
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.6, 0.7] }),
      b.moveTo(TRIGGER, { duration: 650 }),
      b.call(({ api }) => (api.expand as () => void)(), { duration: 600 }),
      ...'rep'.split('').map((_, index) => b.call(({ api }) => (api.setQuery as (value: string) => void)('rep'.slice(0, index + 1)), { duration: 130 })),
      b.wait(900),
      b.moveTo(CLEAR, { duration: 450 }),
      b.call(({ api }) => (api.clear as () => void)(), { duration: 500 }),
      b.call(({ api }) => (api.collapse as () => void)(), { duration: 700 }),
    ]
  }
  return [
    b.mark('Expand'),
    b.caption('Click the search icon'),
    b.pointer('mouse', { at: [0.55, 0.7] }),
    ...b.click(TRIGGER, { moveDuration: 950 }),
    b.notice(plain ? 'The field is there in a single frame; focus moves straight into the input' : 'The field grows from the icon and focus moves straight into the input', { target: '[data-demo="field"]', placement: 'left', hold: 1900 }),
    b.wait(1500),
    b.mark('Search'),
    b.caption('Typing filters the files live'),
    b.type(INPUT, 'repo', { perChar: 110 }),
    ...(config.highlightMatches ? [b.notice('The matching part of each name is highlighted', { target: '[data-demo="result-0"]', placement: 'left', hold: 1900 })] : []),
    b.wait(1300),
    b.caption('The clear button resets the query and keeps focus in the field'),
    ...b.click(CLEAR, { moveDuration: 600 }),
    b.wait(500),
    b.type(INPUT, 'road', { perChar: 110 }),
    b.wait(500),
    b.caption('Arrow keys move through the results; Enter opens one'),
    b.key('ArrowDown'),
    b.key('ArrowDown'),
    b.key('Enter'),
    b.notice(plain ? 'The chosen file is opened, and the icon is back at once' : 'The chosen file is opened and the field collapses back to an icon', { target: '[data-demo="opened-row"]', placement: 'bottom', hold: 1900 }),
    b.wait(1400),
    b.mark('Collapse'),
    b.caption(config.collapseOnBlur ? plain ? 'An empty field is an icon again when it loses focus' : 'An empty field collapses when it loses focus' : 'An empty field stays open when it loses focus'),
    ...b.click(TRIGGER, { moveDuration: 800 }),
    b.wait(900),
    b.moveTo({ at: [0.3, 0.8] }, { duration: 700 }),
    ...b.click(),
    b.wait(1000),
    b.hidePointer(),
    b.caption(null),
  ]
}
