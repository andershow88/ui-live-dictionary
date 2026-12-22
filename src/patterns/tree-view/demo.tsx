import { useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { ChevronRightIcon, FileCodeIcon, FileJsonIcon, FileTextIcon, FolderIcon, FolderOpenIcon, ImageIcon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { showsFocus, useDemoTimers, useReducedMotionAlternative } from '@/engine'
import type { ScriptFactory } from '@/engine'
import type { DemoProps } from '@/registry/types'
import { cn } from '@/lib/utils'
import type { TreeViewConfig } from './index'
import { demoText } from '@/i18n/demo'
import de from './demo.de'

export const t = demoText({ de })

type FileKind = 'code' | 'text' | 'json' | 'image'
type TreeNode = { key: string; name: string; kind?: FileKind; children?: TreeNode[] }

const TREE: TreeNode[] = [
  {
    key: 'src',
    name: 'src',
    children: [
      {
        key: 'components',
        name: 'components',
        children: [
          { key: 'button', name: 'Button.tsx', kind: 'code' },
          { key: 'card', name: 'Card.tsx', kind: 'code' },
          { key: 'dialog', name: 'Dialog.tsx', kind: 'code' },
        ],
      },
      {
        key: 'hooks',
        name: 'hooks',
        children: [
          { key: 'debounce', name: 'useDebounce.ts', kind: 'code' },
          { key: 'media', name: 'useMediaQuery.ts', kind: 'code' },
        ],
      },
      {
        key: 'lib',
        name: 'lib',
        children: [
          { key: 'api', name: 'api.ts', kind: 'code' },
          { key: 'format', name: 'format.ts', kind: 'code' },
        ],
      },
      { key: 'app', name: 'App.tsx', kind: 'code' },
      { key: 'main', name: 'main.tsx', kind: 'code' },
    ],
  },
  {
    key: 'public',
    name: 'public',
    children: [
      { key: 'favicon', name: 'favicon.svg', kind: 'image' },
      { key: 'robots', name: 'robots.txt', kind: 'text' },
    ],
  },
  { key: 'readme', name: 'README.md', kind: 'text' },
  { key: 'package', name: 'package.json', kind: 'json' },
  { key: 'tsconfig', name: 'tsconfig.json', kind: 'json' },
]

const FILE_ICON: Record<FileKind, LucideIcon> = { code: FileCodeIcon, text: FileTextIcon, json: FileJsonIcon, image: ImageIcon }

type Flat = { node: TreeNode; level: number; parent: string | null; setsize: number; pos: number }

function flatten(nodes: TreeNode[], expanded: Set<string>, level = 1, parent: string | null = null): Flat[] {
  return nodes.flatMap((node, i) => [
    { node, level, parent, setsize: nodes.length, pos: i + 1 },
    ...(node.children && expanded.has(node.key) ? flatten(node.children, expanded, level + 1, node.key) : []),
  ])
}

function pathOf(nodes: TreeNode[], key: string, trail: string[] = []): string[] | null {
  for (const node of nodes) {
    if (node.key === key) return [...trail, node.name]
    if (node.children) {
      const found = pathOf(node.children, key, [...trail, node.name])
      if (found) return found
    }
  }
  return null
}

function findNode(nodes: TreeNode[], key: string): TreeNode | null {
  for (const node of nodes) {
    if (node.key === key) return node
    const found = node.children ? findNode(node.children, key) : null
    if (found) return found
  }
  return null
}

export default function TreeViewDemo({ config, variant, size }: DemoProps<TreeViewConfig>) {
  const compact = size === 'card'
  const enhanced = variant === 'enhanced'
  const reduced = useReducedMotionAlternative()
  const timers = useDemoTimers()
  const uid = useId()
  const labelId = `${uid}-label`
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(compact ? ['src'] : ['src', 'components']))
  const [focusKey, setFocusKey] = useState('src')
  const [selected, setSelected] = useState<string | null>(null)
  const [ring, setRing] = useState(false)
  const [typed, setTyped] = useState('')
  const refs = useRef(new Map<string, HTMLLIElement>())
  const buffer = useRef('')
  const cancelBuffer = useRef<(() => void) | null>(null)
  const modality = useRef<'keyboard' | 'pointer'>('pointer')

  const flat = flatten(TREE, expanded)
  const focusedFlat = flat.find((item) => item.node.key === focusKey) ?? flat[0]
  const indent = compact ? Math.min(config.indent, 12) : config.indent
  const duration = reduced ? 0 : config.duration
  const rowH = compact ? 22 : 30

  const focusNode = (key: string) => {
    setFocusKey(key)
    refs.current.get(key)?.focus({ preventScroll: true })
    setRing(modality.current === 'keyboard')
  }

  const setOpen = (key: string, open: boolean) =>
    setExpanded((current) => {
      const next = new Set(current)
      if (open) next.add(key)
      else next.delete(key)
      return next
    })

  const activate = (item: Flat) => {
    setSelected(item.node.key)
    if (item.node.children) setOpen(item.node.key, !expanded.has(item.node.key))
  }

  const onKeyDown = (event: KeyboardEvent) => {
    modality.current = 'keyboard'
    if (event.key.length > 1) {
      buffer.current = ''
      setTyped('')
    }
    const li = (event.target as HTMLElement).closest<HTMLElement>('[role="treeitem"]')
    const key = li?.dataset.key
    const index = flat.findIndex((item) => item.node.key === key)
    if (index < 0) return
    const current = flat[index]
    const go = (next: number) => {
      event.preventDefault()
      focusNode(flat[Math.max(0, Math.min(flat.length - 1, next))].node.key)
    }
    const isFolder = Boolean(current.node.children)
    const open = expanded.has(current.node.key)
    switch (event.key) {
      case 'ArrowDown':
        return go(index + 1)
      case 'ArrowUp':
        return go(index - 1)
      case 'Home':
        return go(0)
      case 'End':
        return go(flat.length - 1)
      case 'ArrowRight':
        event.preventDefault()
        if (isFolder && !open) setOpen(current.node.key, true)
        else if (isFolder && open) focusNode(current.node.children![0].key)
        return
      case 'ArrowLeft':
        event.preventDefault()
        if (isFolder && open) setOpen(current.node.key, false)
        else if (current.parent) focusNode(current.parent)
        return
      case 'Enter':
      case ' ':
        event.preventDefault()
        activate(current)
        return
    }
    // Type-ahead: printable characters jump to the next visible node that starts with the typed text.
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault()
      buffer.current += event.key.toLowerCase()
      setTyped(buffer.current)
      cancelBuffer.current?.()
      cancelBuffer.current = timers.after(config.typeAheadDelay, () => {
        buffer.current = ''
        setTyped('')
      })
      const text = buffer.current
      const order = [...flat.slice(index + (text.length === 1 ? 1 : 0)), ...flat.slice(0, index + (text.length === 1 ? 1 : 0))]
      const match = order.find((item) => item.node.name.toLowerCase().startsWith(text))
      if (match) focusNode(match.node.key)
    }
  }

  const renderNodes = (nodes: TreeNode[], level: number) =>
    nodes.map((node, i) => {
      const folder = Boolean(node.children)
      const open = folder && expanded.has(node.key)
      const Icon = folder ? (open ? FolderOpenIcon : FolderIcon) : FILE_ICON[node.kind ?? 'text']
      const isSelected = selected === node.key
      const focusedHere = focusKey === node.key
      return (
        <li
          key={node.key}
          ref={(element) => {
            if (element) refs.current.set(node.key, element)
            else refs.current.delete(node.key)
          }}
          role="treeitem"
          data-key={node.key}
          data-demo={`tree-${node.key}`}
          aria-expanded={folder ? open : undefined}
          aria-level={level}
          aria-setsize={nodes.length}
          aria-posinset={i + 1}
          aria-selected={isSelected}
          tabIndex={focusedHere ? 0 : -1}
          className="m-0 list-none outline-none"
        >
          <div
            data-demo={`row-${node.key}`}
            onClick={() => {
              const item = flat.find((entry) => entry.node.key === node.key)
              modality.current = 'pointer'
              focusNode(node.key)
              if (item) activate(item)
            }}
            style={{ paddingLeft: (level - 1) * indent + 6, height: rowH }}
            className={cn(
              'relative mx-1 flex cursor-default items-center gap-1.5 rounded-md pr-2 select-none',
              isSelected ? 'bg-accent-blue/12 text-foreground' : 'text-foreground',
              ring && focusedHere && 'outline-2 -outline-offset-2 outline-solid outline-focus',
            )}
          >
            <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground">
              {folder ? <ChevronRightIcon aria-hidden className={cn('size-3.5', open && 'rotate-90')} style={{ transition: duration ? `transform ${Math.min(duration, 200)}ms ease-out` : 'none' }} /> : null}
            </span>
            <Icon aria-hidden className={cn('shrink-0', compact ? 'size-3.5' : 'size-4', folder ? 'text-accent-blue' : 'text-muted-foreground')} />
            <span className={cn('truncate', compact ? 'text-[10.5px]' : 'text-[13px]', folder ? 'font-medium' : '')}>{node.name}</span>
          </div>
          {folder ? (
            <div
              className="grid"
              style={{
                gridTemplateRows: open ? '1fr' : '0fr',
                visibility: open ? 'visible' : 'hidden',
                transition: duration
                  ? `grid-template-rows ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear ${open ? 0 : duration}ms`
                  : 'none',
              }}
            >
              <ul role="group" className="relative m-0 min-h-0 list-none overflow-hidden p-0">
                {config.guides ? <span aria-hidden className="absolute top-0 bottom-0 w-px bg-border" style={{ left: (level - 1) * indent + 6 + 4 + 8 }} /> : null}
                {renderNodes(node.children!, level + 1)}
              </ul>
            </div>
          ) : null}
        </li>
      )
    })

  const renderPlain = (nodes: TreeNode[], level: number): ReactNode => (
    <ul className="m-0 list-none p-0">
      {nodes.map((node) => {
        const folder = Boolean(node.children)
        const Icon = folder ? FolderIcon : FILE_ICON[node.kind ?? 'text']
        return (
          <li key={node.key} className="m-0">
            <div data-demo={`row-${node.key}`} style={{ paddingLeft: (level - 1) * indent + 8, height: compact ? 18 : 28 }} className="mx-1 flex items-center gap-1.5 pr-2">
              <Icon aria-hidden className={cn('shrink-0 text-muted-foreground', compact ? 'size-3' : 'size-4')} />
              <span className={cn('truncate text-foreground', compact ? 'text-[10px]' : 'text-[13px]')}>{node.name}</span>
            </div>
            {folder ? renderPlain(node.children!, level + 1) : null}
          </li>
        )
      })}
    </ul>
  )

  const info = focusedFlat
  const selectedPath = selected ? pathOf(TREE, selected) : null
  const selectedNode = selected ? findNode(TREE, selected) : null

  const treeBox = (
    <div className={cn('flex min-h-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-md', compact ? 'h-full w-full' : 'h-full w-[270px] shrink-0 @max-[559px]/demo:w-[220px]')}>
      <div className={cn('flex shrink-0 items-center border-b border-separator', compact ? 'h-6 px-2.5' : 'h-10 px-3')}>
        <span id={labelId} className={cn('font-semibold tracking-[0.04em] text-muted-foreground uppercase', compact ? 'text-[8.5px]' : 'text-[11px]')}>
          {t('Explorer · atlas-web')}
        </span>
      </div>
      <div
        // The baseline has no focusable rows, so its overflowing list is made keyboard-scrollable itself; the tree
        // keeps its single roving tab stop instead.
        {...(enhanced ? {} : { tabIndex: 0, role: 'region', 'aria-labelledby': labelId })}
        className={cn(
          'min-h-0 flex-1 overflow-y-auto py-1',
          !enhanced && 'outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus',
        )}
      >
        {enhanced ? (
          <ul
            role="tree"
            aria-labelledby={labelId}
            data-demo="tree"
            className="m-0 list-none p-0"
            onKeyDown={onKeyDown}
            onPointerDown={() => (modality.current = 'pointer')}
            onFocus={(event) => {
              const li = (event.target as HTMLElement).closest<HTMLElement>('[role="treeitem"]')
              if (li?.dataset.key) {
                setFocusKey(li.dataset.key)
                if (showsFocus(event.target)) {
                  modality.current = 'keyboard'
                  setRing(true)
                }
              }
            }}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setRing(false)
            }}
          >
            {renderNodes(TREE, 1)}
          </ul>
        ) : (
          <div data-demo="tree">{renderPlain(TREE, 1)}</div>
        )}
      </div>
    </div>
  )

  if (compact) return <div className="relative flex size-full items-center justify-center overflow-hidden p-2.5">{treeBox}</div>

  return (
    <div className="relative flex size-full items-center justify-center overflow-hidden p-5 @max-[559px]/demo:p-3">
      <div className="flex h-full max-h-[420px] w-[min(720px,100%)] gap-3">
        {treeBox}
        <section aria-label={t('Tree state')} className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-md @max-[559px]/demo:p-3">
          {enhanced ? (
            <>
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Focused item')}</div>
              <div data-demo="state" className="mt-2 rounded-xl bg-muted/60 p-3">
                <div className="truncate text-[14px] font-semibold text-foreground">{info.node.name}</div>
                <dl className="m-0 mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[12px]">
                  <dt className="text-muted-foreground">{'aria-level'}</dt>
                  <dd className="m-0 font-medium text-foreground tabular-nums">{info.level}</dd>
                  <dt className="text-muted-foreground">{'aria-posinset'}</dt>
                  <dd className="m-0 font-medium text-foreground tabular-nums">
                    {t('{pos} of {size}', { pos: info.pos, size: info.setsize })}
                  </dd>
                  <dt className="text-muted-foreground">{'aria-expanded'}</dt>
                  <dd className="m-0 font-medium text-foreground">{info.node.children ? String(expanded.has(info.node.key)) : t('not a parent')}</dd>
                </dl>
              </div>
              <div className="mt-2 flex h-5 items-center gap-1.5 text-[12px] text-muted-foreground">
                {t('Type-ahead')}
                <kbd className="rounded bg-muted px-1.5 py-px font-mono text-[11px] text-foreground">{typed || '—'}</kbd>
              </div>
              <div className="mt-4 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Opened')}</div>
              <div data-demo="opened" className="mt-2 rounded-xl border border-border p-3">
                {selectedNode && selectedPath ? (
                  <>
                    <div className="truncate text-[12px] text-muted-foreground">{selectedPath.join(' / ')}</div>
                    <div className="mt-0.5 text-[14px] font-semibold text-foreground">{selectedNode.name}</div>
                  </>
                ) : (
                  <div className="text-[12.5px] text-muted-foreground">{t('Press Enter on a file or click it.')}</div>
                )}
              </div>
              <ul className="m-0 mt-auto list-none space-y-1 p-0 pt-3 text-[11.5px] text-muted-foreground [@container_demo_(max-height:440px)]:hidden">
                <li>{t('↑ ↓ move · → expand or enter · ← collapse or parent')}</li>
                <li>{t('Home / End · type a letter to jump · Enter activates')}</li>
              </ul>
            </>
          ) : (
            <>
              <div className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{t('Nested lists')}</div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{t('Every folder is always expanded, so the list grows with the project. The rows are not focusable and no keys do anything.')}</p>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

const TREE_EL = (key: string) => `[data-demo="tree-${key}"]`
const ROW = (key: string) => `[data-demo="row-${key}"]`

export const script: ScriptFactory<TreeViewConfig> = (b, { variant, size, config }) => {
  const settle = config.duration + 350
  if (variant === 'baseline') {
    if (size === 'card') return [b.pointer('mouse', { at: [0.6, 0.6] }), ...b.click(ROW('hooks'), { moveDuration: 700 }), b.scroll('[data-demo="tree"]', { to: 'end', duration: 1200 }), b.key('ArrowDown'), b.wait(500)]
    return [
      b.mark('Static list'),
      b.caption('Everything is expanded: the list is long and cannot be collapsed'),
      b.pointer('mouse', { at: [0.2, 0.5] }),
      ...b.click(ROW('hooks'), { moveDuration: 800 }),
      b.wait(700),
      b.notice('Clicking a folder does nothing', { target: ROW('hooks'), placement: 'right', hold: 2000 }),
      b.caption('There is no keyboard model: arrow keys do nothing'),
      b.key('ArrowDown'),
      b.key('ArrowRight'),
      b.wait(800),
      b.scroll('[data-demo="tree"]', { to: 'end', duration: 1200 }),
      b.wait(700),
      b.caption(null),
    ]
  }
  if (size === 'card') {
    return [
      b.pointer('mouse', { at: [0.7, 0.7] }),
      ...b.click(ROW('hooks'), { moveDuration: 700 }),
      b.wait(settle),
      ...b.click(ROW('components'), { moveDuration: 400 }),
      b.wait(settle),
      ...b.click(ROW('button'), { moveDuration: 400 }),
      b.wait(600),
    ]
  }
  return [
    b.mark('Expand'),
    b.caption('Click a folder to expand it'),
    b.pointer('mouse', { at: [0.55, 0.7] }),
    ...b.click(ROW('hooks'), { moveDuration: 900 }),
    b.notice(config.duration > 0 ? 'The chevron rotates while the group grows to its natural height' : 'The group has its natural height at once', { target: ROW('hooks'), placement: 'right', hold: 2400 }),
    b.wait(settle),
    ...b.click(ROW('button'), { moveDuration: 700 }),
    b.wait(500),
    b.mark('Keyboard'),
    b.caption('Arrow keys move through the visible nodes'),
    b.focus(TREE_EL('button')),
    b.key('ArrowDown'),
    b.key('ArrowDown'),
    b.notice('Roving tabindex: only the focused item is a Tab stop', { target: '[data-demo="state"]', placement: 'bottom', hold: 2400 }),
    b.caption('Left collapses a folder or moves to the parent; Right expands it'),
    b.key('ArrowLeft'),
    b.key('ArrowLeft'),
    b.wait(settle - 300),
    b.key('ArrowRight'),
    b.wait(settle - 300),
    b.mark('Jump'),
    b.caption('Type a letter to jump, Home and End to the ends'),
    b.key('p'),
    b.key('End'),
    b.key('r'),
    b.key('Enter'),
    b.wait(900),
    b.caption(null),
  ]
}
