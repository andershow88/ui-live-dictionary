import type { LucideIcon } from 'lucide-react'
import {
  ArrowDownUpIcon,
  BellRingIcon,
  BrainCircuitIcon,
  CompassIcon,
  HandIcon,
  LayoutTemplateIcon,
  LoaderCircleIcon,
  MousePointer2Icon,
  SparklesIcon,
  SquareMousePointerIcon,
  ToggleRightIcon,
  WandSparklesIcon,
} from 'lucide-react'

/**
 * Sidebar categories (spec §5). Patterns may belong to several categories. To add a category,
 * append an entry here — the sidebar, filters, command palette and routes pick it up automatically.
 * A category without patterns is hidden (spec: no empty categories).
 */
export const CATEGORIES = [
  {
    id: 'microinteractions',
    label: 'Microinteractions',
    icon: SparklesIcon,
    description: 'Small, focused moments of feedback around a single action.',
  },
  {
    id: 'buttons-controls',
    label: 'Buttons & Controls',
    icon: ToggleRightIcon,
    description: 'Buttons, switches and other direct-manipulation controls.',
  },
  {
    id: 'animations-transitions',
    label: 'Animations & Transitions',
    icon: WandSparklesIcon,
    description: 'Motion that connects states, values and views.',
  },
  {
    id: 'navigation',
    label: 'Navigation',
    icon: CompassIcon,
    description: 'Menus, tabs, search and wayfinding components.',
  },
  {
    id: 'gestures-dragging',
    label: 'Gestures & Dragging',
    icon: HandIcon,
    description: 'Drag, swipe and other direct-manipulation gestures.',
  },
  {
    id: 'hover-pointer',
    label: 'Hover & Pointer Effects',
    icon: MousePointer2Icon,
    description: 'Effects that respond to pointer position, proximity or velocity.',
  },
  {
    id: 'scrolling',
    label: 'Scrolling',
    icon: ArrowDownUpIcon,
    description: 'Behaviour tied to scroll position and scroll boundaries.',
  },
  {
    id: 'feedback-status',
    label: 'Feedback & Status',
    icon: BellRingIcon,
    description: 'Confirming actions and communicating system status.',
  },
  {
    id: 'loading-states',
    label: 'Loading States',
    icon: LoaderCircleIcon,
    description: 'Perceived performance while content or results arrive.',
  },
  {
    id: 'visual-effects',
    label: 'Visual Effects',
    icon: SquareMousePointerIcon,
    description: 'Masks, depth, light and other visual treatments.',
  },
  {
    id: 'layout-components',
    label: 'Layout & Components',
    icon: LayoutTemplateIcon,
    description: 'Lists, stacks, carousels and composite components.',
  },
  {
    id: 'ux-principles',
    label: 'UX Principles',
    icon: BrainCircuitIcon,
    description: 'Research-based laws and principles, demonstrated as interactive experiments.',
  },
] as const satisfies ReadonlyArray<{ id: string; label: string; icon: LucideIcon; description: string }>

export type CategoryId = (typeof CATEGORIES)[number]['id']
export type Category = (typeof CATEGORIES)[number]

export const CATEGORY_IDS = CATEGORIES.map((category) => category.id) as CategoryId[]

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((category) => category.id === id)
}
