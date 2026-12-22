import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { CodeIcon, Heading1Icon, Heading2Icon, ListIcon, ListTodoIcon, MinusIcon, QuoteIcon, TypeIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { SlashCommandMenuConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

export type BlockType = 'paragraph' | 'h1' | 'h2' | 'todo' | 'bullet' | 'quote' | 'code' | 'divider'
type Block = { id: string; type: BlockType; text: string; checked?: boolean }
export type Command = { type: BlockType; label: string; description: string; hint: string; keywords: string; icon: LucideIcon }

export const COMMANDS: Command[] = [
  { type: 'paragraph', label: 'Text', description: 'Plain paragraph', hint: '', keywords: 'paragraph plain body', icon: TypeIcon },
  { type: 'h1', label: 'Heading 1', description: 'Large section title', hint: '#', keywords: 'title header h1 heading', icon: Heading1Icon },
  { type: 'h2', label: 'Heading 2', description: 'Medium section title', hint: '##', keywords: 'subtitle header h2 heading', icon: Heading2Icon },
  { type: 'todo', label: 'To-do list', description: 'Track tasks with a checkbox', hint: '[]', keywords: 'todo task checkbox checklist', icon: ListTodoIcon },
  { type: 'bullet', label: 'Bulleted list', description: 'A simple list of points', hint: '-', keywords: 'list bullets unordered', icon: ListIcon },
  { type: 'quote', label: 'Quote', description: 'Capture a quotation', hint: '"', keywords: 'blockquote citation', icon: QuoteIcon },
  { type: 'code', label: 'Code', description: 'Monospaced snippet', hint: '```', keywords: 'snippet monospace pre', icon: CodeIcon },
  { type: 'divider', label: 'Divider', description: 'Visually separate sections', hint: '---', keywords: 'line separator rule hr', icon: MinusIcon },
]

const TYPE_LABEL: Record<BlockType, string> = {
  paragraph: 'Text block',
  h1: 'Heading 1',
  h2: 'Heading 2',
  todo: 'To-do item',
  bullet: 'Bulleted list item',
  quote: 'Quote',
  code: 'Code block',
  divider: 'Divider',
}

/** The query after a leading "/" when the block text is a slash command in progress, else null. */
export function slashQuery(text: string): string | null {
  const match = /^\/(\S*)$/.exec(text)
  return match ? match[1] : null
}

export function filterCommands(query: string): Command[] {
  const q = query.trim().toLowerCase()
  if (!q) return COMMANDS
  // Matches the label as shown (translated) and the English keywords.
  return COMMANDS.filter((command) => t(command.label).toLowerCase().includes(q) || command.keywords.includes(q))
}

function Highlight({ label, query }: { label: string; query: string }) {
  const q = query.trim().toLowerCase()
  const index = q ? label.toLowerCase().indexOf(q) : -1
  if (index === -1) return <>{label}</>
  return (
    <>
      {label.slice(0, index)}
      <mark className="rounded-[3px] bg-accent-blue/20 px-px text-foreground">{label.slice(index, index + q.length)}</mark>
      {label.slice(index + q.length)}
    </>
  )
}

export default function SlashCommandMenuDemo({ config, variant, size }: DemoProps<SlashCommandMenuConfig>) {
  const uid = useId()
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const counter = useRef(10)
  const editorRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const inputs = useRef(new Map<string, HTMLInputElement>())
  const wrappers = useRef(new Map<string, HTMLElement>())
  const pendingFocus = useRef<string | null>(null)

  const [blocks, setBlocks] = useState<Block[]>(() => [
    { id: 'b1', type: 'h1', text: t('Weekly review') },
    { id: 'b2', type: 'paragraph', text: compact ? t('Highlights from Monday’s planning:') : t('Highlights from Monday’s planning session.') },
    { id: 'b3', type: 'paragraph', text: compact && enhanced ? '/' : '' },
  ])
  const [activeId, setActiveId] = useState<string | null>(compact && enhanced ? 'b3' : null)
  const [lastActive, setLastActive] = useState('b3')
  const [dismissed, setDismissed] = useState<string | null>(null)
  const [highlight, setHighlight] = useState<BlockType | null>(null)
  const [converted, setConverted] = useState<{ id: string; n: number } | null>(null)
  const [announce, setAnnounce] = useState('')
  // The compact card is shown with the menu already open: it says nothing until the editor takes focus.
  const [engaged, setEngaged] = useState(!(compact && enhanced))
  const [place, setPlace] = useState({ top: 0, left: 0, maxHeight: 240 })

  const activeBlock = blocks.find((block) => block.id === activeId) ?? null
  const query = enhanced && activeBlock && activeBlock.type !== 'divider' ? slashQuery(activeBlock.text) : null
  const open = query !== null && dismissed !== activeBlock?.text
  const items = open ? filterCommands(query ?? '') : []
  const activeIndex = Math.max(0, items.findIndex((item) => item.type === highlight))
  const activeItem = items[activeIndex]
  const menuId = `${uid}-menu`
  const itemId = (type: BlockType) => `${uid}-item-${type}`

  /* ——— Block operations ——— */
  const update = (id: string, patch: Partial<Block>) => setBlocks((current) => current.map((block) => (block.id === id ? { ...block, ...patch } : block)))
  const newId = () => `b${counter.current++}`

  const focusBlock = (id: string) => {
    pendingFocus.current = id
    setLastActive(id)
  }

  useLayoutEffect(() => {
    const id = pendingFocus.current
    if (!id) return
    const element = inputs.current.get(id)
    if (element) {
      pendingFocus.current = null
      element.focus({ preventScroll: true })
    }
  })

  const convert = (id: string, type: BlockType) => {
    setConverted((current) => ({ id, n: (current?.n ?? 0) + 1 }))
    if (type === 'divider') {
      const fresh = newId()
      setBlocks((current) => {
        const index = current.findIndex((block) => block.id === id)
        const next = current.slice()
        next[index] = { id, type: 'divider', text: '' }
        next.splice(index + 1, 0, { id: fresh, type: 'paragraph', text: '' })
        return next
      })
      focusBlock(fresh)
    } else {
      update(id, { type, text: '', checked: type === 'todo' ? false : undefined })
      focusBlock(id)
    }
    setDismissed(null)
    setAnnounce(t('Converted to {block}', { block: t(COMMANDS.find((command) => command.type === type)?.label ?? '') }))
  }

  // A subtle transition on the converted block (WAAPI; opacity only with reduced motion).
  useLayoutEffect(() => {
    if (!converted) return
    const element = wrappers.current.get(converted.id)
    if (!element || typeof element.animate !== 'function') return
    const keyframes = reduced ? [{ opacity: 0.4 }, { opacity: 1 }] : [{ opacity: 0.35, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }]
    element.animate(keyframes, { duration: reduced ? 120 : config.transition, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  }, [converted, reduced, config.transition])

  /* ——— Menu anchoring: below the block, flipped above when there is no room ——— */
  useLayoutEffect(() => {
    if (!open || !activeId) return
    const editor = editorRef.current
    const block = wrappers.current.get(activeId)
    if (!editor || !block) return
    const room = editor.clientHeight
    const top = block.offsetTop + block.offsetHeight + 4
    const wanted = Math.min(compact ? 118 : 268, items.length * (compact ? 28 : config.showDescriptions ? 46 : 36) + 16)
    const below = room - top - 10
    if (below >= Math.min(wanted, 150) || block.offsetTop < wanted) setPlace({ top, left: block.offsetLeft + (compact ? 20 : 34), maxHeight: Math.max(96, Math.min(wanted, below)) })
    else setPlace({ top: Math.max(6, block.offsetTop - wanted - 4), left: block.offsetLeft + (compact ? 20 : 34), maxHeight: wanted })
  }, [open, activeId, items.length, compact, blocks, config.showDescriptions])

  // Keep the highlighted command visible inside the menu's own scroller.
  useLayoutEffect(() => {
    const menu = menuRef.current
    if (!menu || !open || !activeItem) return
    const element = menu.querySelector<HTMLElement>(`[data-type="${activeItem.type}"]`)
    if (!element) return
    if (element.offsetTop < menu.scrollTop) menu.scrollTop = element.offsetTop - 4
    else if (element.offsetTop + element.offsetHeight > menu.scrollTop + menu.clientHeight) menu.scrollTop = element.offsetTop + element.offsetHeight - menu.clientHeight + 4
  }, [activeItem, open])

  /* ——— Keyboard ——— */
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>, block: Block) => {
    if (open && enhanced) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        if (items.length === 0) return
        const next = (activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length
        setHighlight(items[next].type)
        return
      }
      if ((event.key === 'Enter' || event.key === 'Tab') && activeItem) {
        event.preventDefault()
        convert(block.id, activeItem.type)
        return
      }
      if (event.key === 'Escape') {
        event.preventDefault()
        setDismissed(block.text) // the menu closes; the typed text stays
        setAnnounce(t('Menu closed'))
        return
      }
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const keepType = (block.type === 'todo' || block.type === 'bullet') && block.text !== ''
      if (block.text === '' && block.type !== 'paragraph') {
        update(block.id, { type: 'paragraph', checked: undefined })
        return
      }
      const fresh = newId()
      setBlocks((current) => {
        const index = current.findIndex((entry) => entry.id === block.id)
        const next = current.slice()
        next.splice(index + 1, 0, { id: fresh, type: keepType ? block.type : 'paragraph', text: '', checked: keepType && block.type === 'todo' ? false : undefined })
        return next
      })
      focusBlock(fresh)
    } else if (event.key === 'Backspace' && block.text === '') {
      if (block.type !== 'paragraph') {
        event.preventDefault()
        update(block.id, { type: 'paragraph', checked: undefined })
      } else if (blocks.length > 1) {
        event.preventDefault()
        const index = blocks.findIndex((entry) => entry.id === block.id)
        const previous = blocks.slice(0, index).reverse().find((entry) => entry.type !== 'divider')
        setBlocks((current) => current.filter((entry) => entry.id !== block.id))
        if (previous) focusBlock(previous.id)
      }
    }
  }

  /* ——— Rendering ——— */
  const blockEl = (block: Block) => {
    if (block.type === 'divider') {
      return (
        <div key={block.id} ref={(node) => { if (node) wrappers.current.set(block.id, node); else wrappers.current.delete(block.id) }} className="py-2">
          <hr data-demo="block-divider" className="border-border" />
        </div>
      )
    }
    const isActive = activeId === block.id
    const inputClass = cn(
      'min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-tertiary',
      block.type === 'h1' && (compact ? 'text-[16px] font-semibold tracking-tight' : 'text-[26px] leading-9 font-semibold tracking-tight'),
      block.type === 'h2' && (compact ? 'text-[14px] font-semibold' : 'text-[19px] leading-8 font-semibold tracking-tight'),
      (block.type === 'paragraph' || block.type === 'bullet' || block.type === 'todo') && (compact ? 'text-[12px]' : 'text-[14.5px] leading-7'),
      block.type === 'quote' && (compact ? 'text-[12px] italic' : 'text-[15px] leading-7 italic'),
      block.type === 'code' && (compact ? 'font-mono text-[11px]' : 'font-mono text-[13px] leading-7'),
      block.type === 'todo' && block.checked && 'text-muted-foreground line-through',
    )
    return (
      <div
        key={block.id}
        ref={(node) => {
          if (node) wrappers.current.set(block.id, node)
          else wrappers.current.delete(block.id)
        }}
        data-demo={`block-${block.id}`}
        data-type={block.type}
        className={cn(
          'flex items-center gap-2 rounded-md px-1 transition-colors duration-150',
          compact ? 'min-h-6' : 'min-h-8',
          isActive && 'bg-muted/60',
          block.type === 'quote' && 'border-l-2 border-foreground/40 pl-3',
          block.type === 'code' && 'rounded-lg bg-muted px-3',
        )}
      >
        {block.type === 'bullet' ? <span aria-hidden className="w-4 shrink-0 text-center text-muted-foreground">•</span> : null}
        {block.type === 'todo' ? (
          <label className="flex size-6 shrink-0 cursor-pointer items-center justify-center">
            <input type="checkbox" aria-label={t('Mark as done')} checked={!!block.checked} onChange={(event) => update(block.id, { checked: event.target.checked })} className="size-4 accent-[var(--accent-blue)]" />
          </label>
        ) : null}
        <input
          ref={(node) => {
            if (node) inputs.current.set(block.id, node)
            else inputs.current.delete(block.id)
          }}
          data-demo={`input-${block.id}`}
          type="text"
          role="combobox"
          aria-label={t(TYPE_LABEL[block.type])}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-expanded={isActive && open}
          aria-controls={isActive && open ? menuId : undefined}
          aria-activedescendant={isActive && open && activeItem ? itemId(activeItem.type) : undefined}
          autoComplete="off"
          spellCheck={false}
          placeholder={block.id === lastActive && block.text === '' && block.type === 'paragraph' ? (enhanced ? t('Type “/” for commands') : t('Write something…')) : block.type === 'h1' ? t('Heading') : undefined}
          value={block.text}
          onChange={(event) => {
            update(block.id, { text: event.target.value })
            setHighlight(null)
            setDismissed(null)
          }}
          onFocus={() => {
            setActiveId(block.id)
            setLastActive(block.id)
          }}
          onBlur={() => setActiveId((current) => (current === block.id ? null : current))}
          onKeyDown={(event) => onKeyDown(event, block)}
          className={inputClass}
        />
      </div>
    )
  }

  const setType = (type: BlockType) => {
    const target = blocks.find((block) => block.id === lastActive)
    if (!target || target.type === 'divider') return
    if (type === 'divider') return convert(target.id, 'divider')
    setConverted((current) => ({ id: target.id, n: (current?.n ?? 0) + 1 }))
    update(target.id, { type, checked: type === 'todo' ? false : undefined })
    focusBlock(target.id)
  }

  const toolbar = !enhanced ? (
    <div role="toolbar" aria-label={t('Formatting')} data-demo="toolbar" className={cn('flex items-center gap-1 border-b border-separator', compact ? 'px-2 py-1' : 'px-4 py-2 @max-[519px]/demo:pt-11')}>
      {COMMANDS.map((command) => {
        const Icon = command.icon
        const current = blocks.find((block) => block.id === lastActive)?.type === command.type
        return (
          <button
            key={command.type}
            type="button"
            data-demo={`tool-${command.type}`}
            aria-label={t(command.label)}
            aria-pressed={current}
            title={t(command.label)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setType(command.type)}
            className={cn(
              'flex items-center justify-center rounded-md text-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus',
              compact ? 'size-6' : 'size-8',
              current ? 'bg-muted' : 'bg-transparent',
            )}
          >
            <Icon className={compact ? 'size-3.5' : 'size-4'} aria-hidden />
          </button>
        )
      })}
    </div>
  ) : null

  return (
    <div data-demo="window" className="relative flex size-full flex-col overflow-hidden bg-card">
      {toolbar}
      <div ref={editorRef} data-demo="editor" onFocusCapture={() => setEngaged(true)} className={cn('relative min-h-0 flex-1 overflow-hidden', compact ? 'px-3 py-2' : 'mx-auto w-full max-w-[560px] px-8 py-8 @max-[519px]/demo:px-4 @max-[519px]/demo:pt-12')}>
        {!compact && enhanced ? <div className="mb-3 text-[11px] font-semibold tracking-[0.06em] text-tertiary uppercase">{t('Team notes')}</div> : null}
        <div className={cn('flex flex-col', compact ? 'gap-0.5' : 'gap-1')}>{blocks.map(blockEl)}</div>

        {enhanced ? (
          <div
            ref={menuRef}
            id={menuId}
            role="listbox"
            aria-label={t('Insert block')}
            data-demo="menu"
            data-state={open ? 'open' : 'closed'}
            hidden={!open || items.length === 0}
            onMouseDown={(event) => event.preventDefault()}
            className={cn('absolute z-20 overflow-y-auto overscroll-contain rounded-xl bg-popover p-1 text-popover-foreground shadow-popover ring-1 ring-border', compact ? 'w-[170px]' : 'w-[286px]', open && !reduced && 'animate-fade-in')}
            style={{ top: place.top, left: place.left, maxHeight: place.maxHeight }}
          >
            {items.map((item) => {
              const Icon = item.icon
              const isActive = item.type === activeItem?.type
              return (
                <div
                  key={item.type}
                  id={itemId(item.type)}
                  role="option"
                  aria-selected={isActive}
                  data-type={item.type}
                  data-demo={`item-${item.type}`}
                  onPointerMove={() => {
                    if (!isActive) setHighlight(item.type)
                  }}
                  onClick={() => activeId && convert(activeId, item.type)}
                  className={cn('flex cursor-default items-center gap-2.5 rounded-lg px-2 select-none', compact ? 'h-7' : config.showDescriptions ? 'h-[46px]' : 'h-9', isActive && 'bg-muted')}
                >
                  <span className={cn('flex shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground', compact ? 'size-5' : 'size-8')}>
                    <Icon className={compact ? 'size-3' : 'size-4'} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn('block truncate font-medium text-foreground', compact ? 'text-[11.5px]' : 'text-[13px]')}>
                      <Highlight label={t(item.label)} query={query ?? ''} />
                    </span>
                    {!compact && config.showDescriptions ? <span className="block truncate text-[11.5px] text-muted-foreground">{t(item.description)}</span> : null}
                  </span>
                  {!compact && config.showHints && item.hint ? <span className="font-mono text-[11px] text-tertiary">{item.hint}</span> : null}
                </div>
              )
            })}
          </div>
        ) : null}
        {enhanced && open && items.length === 0 ? (
          <div
            data-demo="menu-empty"
            className="absolute z-20 rounded-xl bg-popover px-3 py-2 text-[12px] text-muted-foreground shadow-popover ring-1 ring-border"
            style={{ top: place.top, left: place.left }}
          >
            {t('No results for “{query}”', { query: query ?? '' })}
          </div>
        ) : null}
      </div>
      <div className="sr-only" role="status" aria-live="polite">
        {/* English says “blocks” for every count; the separate one-form key lets German use the singular. */}
        {open ? (!engaged ? '' : items.length ? t.n(items.length, '{count} block available', '{count} blocks available') : t('No results')) : announce}
      </div>
    </div>
  )
}

const input = (id: string) => `[data-demo="input-${id}"]`
const tool = (type: string) => `[data-demo="tool-${type}"]`

export const script: ScriptFactory<SlashCommandMenuConfig> = (b, { config, size, variant }) => {
  if (variant === 'baseline') {
    if (size === 'card') {
      return [
        b.pointer('mouse', { at: [0.5, 0.9] }),
        ...b.click(input('b3'), { moveDuration: 600 }),
        ...b.click(tool('todo'), { moveDuration: 600 }),
        b.type(input('b3'), t('Send recap'), { perChar: 90 }),
        b.wait(900),
        b.hidePointer(),
      ]
    }
    return [
      b.caption('Without a slash menu, block types are picked from a toolbar with the mouse'),
      b.pointer('mouse', { at: [0.5, 0.9] }),
      ...b.click(input('b3'), { moveDuration: 700 }),
      ...b.click(tool('h2'), { moveDuration: 700 }),
      b.type(input('b3'), t('Next steps'), { perChar: 70 }),
      b.key('Enter'),
      ...b.click(tool('todo'), { moveDuration: 700 }),
      b.type(input('b10'), t('Send recap to the team'), { perChar: 60 }),
      b.wait(1100),
      b.hidePointer(),
      b.caption(null),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.7, 0.9] }),
      ...b.click(input('b3'), { moveDuration: 650 }),
      b.wait(400),
      b.type(input('b3'), 'to', { perChar: 140 }),
      b.wait(500),
      b.key('Enter'),
      b.type(input('b3'), t('Send recap'), { perChar: 70 }),
      b.wait(900),
      b.hidePointer(),
    ]
  }
  return [
    b.mark('Trigger'),
    b.caption('Typing “/” at the start of a block opens the menu'),
    b.pointer('mouse', { at: [0.75, 0.9] }),
    ...b.click(input('b3'), { moveDuration: 800 }),
    b.type(input('b3'), '/', { perChar: 100 }),
    b.notice('The menu is anchored under the block being edited; focus stays in the text', { target: '[data-demo="menu"]', placement: 'right', hold: 2000 }),
    b.wait(900),
    b.mark('Filter'),
    b.caption('Keep typing to filter; arrow keys move the highlight'),
    // The filter text matches the labels in the current language (“hea” → Heading, “übe” → Überschrift).
    b.type(input('b3'), t('hea'), { perChar: 120 }),
    b.wait(600),
    b.key('ArrowDown'),
    b.key('Enter'),
    b.caption('Enter converts the block — the “/hea” text is consumed'),
    b.notice(config.transition > 0 ? 'The block turns into Heading 2 with a short transition' : 'The block turns into Heading 2 at once', { target: '[data-demo="block-b3"]', placement: 'right', hold: 1700 }),
    b.type(input('b3'), t('Next steps'), { perChar: 55 }),
    b.key('Enter'),
    b.type(input('b10'), '/to', { perChar: 110 }),
    b.wait(450),
    b.key('Enter'),
    b.type(input('b10'), t('Send recap'), { perChar: 55 }),
    b.key('Enter'),
    b.key('Enter'),
    b.mark('Escape'),
    b.caption('Escape closes the menu and keeps what you typed'),
    b.type(input('b11'), t('/di'), { perChar: 110 }),
    b.wait(400),
    b.key('Escape'),
    b.notice('The menu is gone but “/di” stays as ordinary text', { target: input('b11'), placement: 'right', hold: 1700 }),
    b.wait(1100),
    b.clear(input('b11')),
    b.wait(500),
    b.hidePointer(),
    b.caption(null),
  ]
}
