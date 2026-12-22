import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { TreeViewConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'A tree view shows hierarchical data as nested nodes that can be expanded and collapsed, such as the folders and files of a project. It is a composite widget with a defined keyboard model, not just a styled nested list.',
    howItWorks:
      'The container has role="tree", nodes have role="treeitem" and child lists have role="group". Parent nodes expose aria-expanded; every node exposes aria-level, aria-setsize and aria-posinset so assistive technology can announce its position without needing the whole DOM. Only one node is in the Tab order (roving tabindex); arrow keys move among the visible nodes. Expanding animates the group height with a grid-template-rows transition while the chevron rotates.',
    trigger: 'Clicking a node, or keyboard navigation inside the tree.',
    whyUseful:
      'Hierarchies of arbitrary depth fit in a small space, people can focus on the branch they need, and keyboard users get the same efficiency as pointer users.',
    userExperience:
      'Folders open and close with a short height animation, indentation and guide lines show depth, and the arrow keys behave the way they do in desktop file managers.',
    commonlyUsed: ['File explorers in code editors', 'Documentation and navigation sidebars', 'Organisation charts and permission trees', 'Category pickers'],
  },
  technical: {
    animationProperties: ['grid-template-rows: 0fr → 1fr (group height)', 'transform: rotate() (chevron)', 'visibility (removes collapsed content from the accessibility tree after the transition)'],
    implementationTechniques: [
      'role="tree", "treeitem" and "group" with aria-expanded, aria-level, aria-setsize, aria-posinset and aria-selected',
      'Roving tabindex: tabIndex 0 on the focused node, −1 on all others, moved when focus moves',
      'A flat list of visible nodes derived from the expanded set to implement Up, Down, Home, End and type-ahead',
      'Right: expand a closed parent, or move to its first child when open. Left: collapse an open parent, or move to the parent',
      'Type-ahead with a short buffer that resets after a pause',
      'Animating height with a one-row grid whose track goes from 0fr to 1fr, so the natural height needs no measuring',
      'Indentation guides drawn as one absolutely positioned line per group',
    ],
    suggestedTiming: '180–260 ms for expanding and collapsing; the chevron rotation is shorter (about 150–200 ms).',
    suggestedEasing: 'Ease-out such as cubic-bezier(0.22, 1, 0.36, 1).',
    performance: [
      'Animating grid-template-rows triggers layout, so keep groups small or skip the animation for hundreds of children.',
      'For very large trees render only the visible nodes (virtualize the flat list) and keep aria-setsize/aria-posinset correct.',
      'Collapsed groups are hidden with visibility after the transition so they are neither focusable nor read.',
    ],
    accessibility: [
      'Follow the WAI-ARIA APG tree view keyboard model: Up/Down, Right/Left, Home/End, type-ahead and Enter.',
      'Expose level, set size and position on every node, since nested DOM alone does not convey it reliably.',
      'Show the keyboard focus indicator from state when focus is moved programmatically; do not rely on the browser alone.',
      'Selection (aria-selected) and focus are different: focus moves with the arrows, selection happens on Enter, Space or click.',
      'Do not make the whole tree a tab stop per node: one Tab stop for the tree is the expected behaviour.',
    ],
  },
  bestPractices: {
    whenToUse: ['Deep, structured hierarchies', 'Navigation with many sections and sub-sections', 'Selecting an item from a hierarchy'],
    whenNotToUse: ['Flat lists', 'Two-level navigation that a simple disclosure or accordion handles better', 'Content that users must compare side by side'],
    recommendedBehavior: [
      'Make the whole row the click target for expanding and selecting',
      'Remember the expanded state between visits when the tree represents a persistent structure',
      'Keep indentation to 16–20 px per level so deep trees stay readable',
      'Provide a visible chevron for parents and no chevron for leaves',
      'Support type-ahead in any tree that can grow beyond a screenful',
    ],
    commonMistakes: [
      'Using nested lists with click handlers but no keyboard model',
      'Making every node tabbable',
      'Hiding collapsed content only visually, so it stays in the tab order',
      'Omitting aria-level and aria-setsize on trees that render lazily',
      'Animating height with a pixel value that is measured once and goes stale',
    ],
    mobile: ['Touch targets need at least 44 px row height. Consider a larger indent only for the first levels and horizontal scrolling for very deep trees.'],
    reducedMotion:
      'With reduced motion, folders expand and collapse instantly and the chevron switches direction at once; the state is still clear from the chevron direction and the visible children.',
  },
  useCases: [
    { context: 'Code editors', example: 'A project explorer with folders and files.' },
    { context: 'Documentation', example: 'A sidebar with chapters and sections.' },
    { context: 'Administration', example: 'A permission or organisation hierarchy.' },
  ],
  references: [
    { title: 'Tree View Pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/treeview/', source: 'WAI-ARIA APG' },
    { title: 'Developing a Keyboard Interface', url: 'https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/', source: 'WAI-ARIA APG' },
    { title: ':focus-visible', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible', source: 'MDN' },
  ],
}

export function implementation(config: TreeViewConfig): ReturnType<DocsModule<TreeViewConfig>['implementation']> {
  const { duration, indent, guides, typeAheadDelay } = config
  return [
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A tree with roving tabindex, the APG arrow-key model, type-ahead and a grid-row height transition.',
      code: `import { useRef, useState } from 'react'

type Node = { key: string; name: string; children?: Node[] }
type Flat = { node: Node; level: number; parent: string | null; setsize: number; pos: number }

const INDENT = ${indent}
const DURATION = ${duration}
const TYPE_AHEAD_MS = ${typeAheadDelay}

const ChevronIcon = ({ style }: { style?: React.CSSProperties }) => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden style={{ transition: 'rotate 150ms', ...style }}>
    <path d="m9 18 6-6-6-6" />
  </svg>
)

function flatten(nodes: Node[], open: Set<string>, level = 1, parent: string | null = null): Flat[] {
  return nodes.flatMap((node, i) => [
    { node, level, parent, setsize: nodes.length, pos: i + 1 },
    ...(node.children && open.has(node.key) ? flatten(node.children, open, level + 1, node.key) : []),
  ])
}

export function Tree({ nodes }: { nodes: Node[] }) {
  const [open, setOpen] = useState(new Set<string>())
  const [focusKey, setFocusKey] = useState(nodes[0].key)
  const [selected, setSelected] = useState<string | null>(null)
  const items = useRef(new Map<string, HTMLLIElement>())
  const typed = useRef({ text: '', timer: 0 })
  const flat = flatten(nodes, open)

  const focus = (key: string) => { setFocusKey(key); items.current.get(key)?.focus({ preventScroll: true }) }
  const toggle = (key: string, value: boolean) => setOpen((s) => { const n = new Set(s); value ? n.add(key) : n.delete(key); return n })

  function onKeyDown(e: React.KeyboardEvent) {
    const i = flat.findIndex((f) => f.node.key === focusKey)
    const cur = flat[i]
    const isOpen = open.has(cur.node.key)
    const go = (n: number) => { e.preventDefault(); focus(flat[Math.max(0, Math.min(flat.length - 1, n))].node.key) }
    if (e.key === 'ArrowDown') return go(i + 1)
    if (e.key === 'ArrowUp') return go(i - 1)
    if (e.key === 'Home') return go(0)
    if (e.key === 'End') return go(flat.length - 1)
    if (e.key === 'ArrowRight' && cur.node.children) { e.preventDefault(); isOpen ? focus(cur.node.children[0].key) : toggle(cur.node.key, true) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); isOpen ? toggle(cur.node.key, false) : cur.parent && focus(cur.parent) }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelected(cur.node.key); cur.node.children && toggle(cur.node.key, !isOpen) }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {                     // type-ahead
      window.clearTimeout(typed.current.timer)
      typed.current.text += e.key.toLowerCase()
      typed.current.timer = window.setTimeout(() => (typed.current.text = ''), TYPE_AHEAD_MS)
      const start = typed.current.text.length === 1 ? i + 1 : i
      const order = [...flat.slice(start), ...flat.slice(0, start)]
      const hit = order.find((f) => f.node.name.toLowerCase().startsWith(typed.current.text))
      if (hit) focus(hit.node.key)
    }
  }

  const render = (list: Node[], level: number): React.ReactNode =>
    list.map((node, i) => {
      const isOpen = open.has(node.key)
      return (
        <li key={node.key} ref={(el) => { el ? items.current.set(node.key, el) : items.current.delete(node.key) }}
            role="treeitem" aria-level={level} aria-setsize={list.length} aria-posinset={i + 1}
            aria-expanded={node.children ? isOpen : undefined} aria-selected={selected === node.key}
            tabIndex={focusKey === node.key ? 0 : -1} onFocus={(e) => { if (e.target === e.currentTarget) setFocusKey(node.key) }}>
          <div style={{ paddingLeft: (level - 1) * INDENT }} onClick={() => { setSelected(node.key); node.children && toggle(node.key, !isOpen) }}>
            {node.children && <ChevronIcon style={{ rotate: isOpen ? '90deg' : '0deg' }} />} {node.name}
          </div>
          {node.children && (
            <div style={{ display: 'grid', gridTemplateRows: isOpen ? '1fr' : '0fr', visibility: isOpen ? 'visible' : 'hidden',
                          transition: \`grid-template-rows \${DURATION}ms cubic-bezier(0.22, 1, 0.36, 1), visibility 0s linear \${isOpen ? 0 : DURATION}ms\` }}>
              <ul role="group" style={{ minHeight: 0, overflow: 'hidden' }}>${guides ? ' {/* indentation guide: absolutely positioned 1px line */}' : ''}{render(node.children, level + 1)}</ul>
            </div>
          )}
        </li>
      )
    })

  return <ul role="tree" aria-label="Project files" onKeyDown={onKeyDown}>{render(nodes, 1)}</ul>
}`,
    },
  ]
}

export function prompt(config: TreeViewConfig): string {
  const { duration, indent, guides, typeAheadDelay } = config
  return `Build an accessible "Tree View" project file explorer in React and TypeScript.

Content: folders (src, components, hooks, lib, public) and files (Button.tsx, README.md, package.json, favicon.svg…), with a detail panel that shows the focused item and the opened file.

Structure and ARIA (WAI-ARIA APG tree view)
- role="tree" > role="treeitem" > role="group" for children. Parents have aria-expanded; every item has aria-level, aria-setsize, aria-posinset and aria-selected. Roving tabindex: only the focused item has tabIndex 0.
- Indent ${indent} px per level${guides ? ' and draw a 1 px indentation guide line for each group' : ''}. Folders show a chevron that rotates 90 degrees when open.

Keyboard
- Up/Down move through visible items; Right expands a closed folder or moves to its first child; Left collapses an open folder or moves to the parent; Home/End jump to first/last visible item; typing letters jumps to the next visible item starting with them (buffer resets after ${typeAheadDelay} ms); Enter activates (selects, toggles folders); Space selects.
- Render the keyboard focus indicator from state (keyboard modality or :focus-visible), because focus can be moved programmatically.

Animation
- Expand/collapse by transitioning grid-template-rows between 0fr and 1fr over ${duration} ms with cubic-bezier(0.22, 1, 0.36, 1); set visibility hidden after collapsing so hidden items leave the tab order and accessibility tree. With prefers-reduced-motion: reduce expand and collapse instantly and do not rotate the chevron.`
}
