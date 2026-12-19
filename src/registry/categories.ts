import type { LucideIcon } from 'lucide-react'
import {
  AccessibilityIcon,
  AppWindowIcon,
  ArrowDownUpIcon,
  BellRingIcon,
  BotIcon,
  BrainCircuitIcon,
  CompassIcon,
  ComponentIcon,
  HandIcon,
  LandmarkIcon,
  LayersIcon,
  LayoutTemplateIcon,
  LoaderCircleIcon,
  MousePointer2Icon,
  MousePointerClickIcon,
  OrbitIcon,
  SignpostIcon,
  SparklesIcon,
  SquareMousePointerIcon,
  Table2Icon,
  TextCursorInputIcon,
  ToggleRightIcon,
  UsersIcon,
  WandSparklesIcon,
} from 'lucide-react'

/**
 * Sidebar categories (spec §5). Patterns may belong to several categories. To add a category,
 * append an entry here and add its id to one group in CATEGORY_GROUPS — the sidebar, filters,
 * command palette and routes pick it up automatically. A category without patterns is hidden
 * (spec: no empty categories). The order here is the order of the groups below.
 */
export const CATEGORIES = [
  /* Interaction */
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
    id: 'hover-pointer',
    label: 'Hover & Pointer Effects',
    icon: MousePointer2Icon,
    description: 'Effects that respond to pointer position, proximity or velocity.',
  },
  {
    id: 'gestures-dragging',
    label: 'Gestures & Dragging',
    icon: HandIcon,
    description: 'Drag, swipe and other direct-manipulation gestures.',
  },
  /* Motion & Effects */
  {
    id: 'animations-transitions',
    label: 'Animations & Transitions',
    icon: WandSparklesIcon,
    description: 'Motion that connects states, values and views.',
  },
  {
    id: 'scrolling',
    label: 'Scrolling',
    icon: ArrowDownUpIcon,
    description: 'Behaviour tied to scroll position and scroll boundaries.',
  },
  {
    id: 'visual-effects',
    label: 'Visual Effects',
    icon: SquareMousePointerIcon,
    description: 'Masks, depth, light and other visual treatments.',
  },
  {
    id: 'loading-states',
    label: 'Loading States',
    icon: LoaderCircleIcon,
    description: 'Perceived performance while content or results arrive.',
  },
  /* Components */
  {
    id: 'navigation',
    label: 'Navigation',
    icon: CompassIcon,
    description: 'Menus, tabs, search and wayfinding components.',
  },
  {
    id: 'overlays-popovers',
    label: 'Overlays & Popovers',
    icon: LayersIcon,
    description: 'Dialogs, sheets, popovers, tooltips and menus layered above the page.',
  },
  {
    id: 'forms-input',
    label: 'Forms & Input',
    icon: TextCursorInputIcon,
    description: 'Fields, validation and input methods that make data entry effortless.',
  },
  {
    id: 'data-display',
    label: 'Data Display',
    icon: Table2Icon,
    description: 'Tables, lists, trees and charts for exploring and acting on data.',
  },
  {
    id: 'layout-components',
    label: 'Layout & Components',
    icon: LayoutTemplateIcon,
    description: 'Lists, stacks, carousels and composite components.',
  },
  /* Product Patterns */
  {
    id: 'feedback-status',
    label: 'Feedback & Status',
    icon: BellRingIcon,
    description: 'Confirming actions and communicating system status.',
  },
  {
    id: 'onboarding-guidance',
    label: 'Onboarding & Guidance',
    icon: SignpostIcon,
    description: 'First-run experiences, empty states and contextual guidance.',
  },
  {
    id: 'collaboration',
    label: 'Collaboration',
    icon: UsersIcon,
    description: 'Presence, real-time updates and working together in shared spaces.',
  },
  {
    id: 'ai-interfaces',
    label: 'AI Interfaces',
    icon: BotIcon,
    description: 'Generated content: streaming, inline suggestions, review and sources.',
  },
  /* Foundations */
  {
    id: 'accessibility',
    label: 'Accessibility',
    icon: AccessibilityIcon,
    description: 'Techniques that make interfaces work with keyboards and assistive technologies.',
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

/**
 * Main categories of the sidebar: every category belongs to exactly one group (checked by the
 * registry tests). Groups are a navigation aid only — patterns are filed under categories.
 */
export const CATEGORY_GROUPS = [
  {
    id: 'interaction',
    label: 'Interaction',
    icon: MousePointerClickIcon,
    categories: ['microinteractions', 'buttons-controls', 'hover-pointer', 'gestures-dragging'],
  },
  {
    id: 'motion',
    label: 'Motion & Effects',
    icon: OrbitIcon,
    categories: ['animations-transitions', 'scrolling', 'visual-effects', 'loading-states'],
  },
  {
    id: 'components',
    label: 'Components',
    icon: ComponentIcon,
    categories: ['navigation', 'overlays-popovers', 'forms-input', 'data-display', 'layout-components'],
  },
  {
    id: 'product',
    label: 'Product Patterns',
    icon: AppWindowIcon,
    categories: ['feedback-status', 'onboarding-guidance', 'collaboration', 'ai-interfaces'],
  },
  {
    id: 'foundations',
    label: 'Foundations',
    icon: LandmarkIcon,
    categories: ['accessibility', 'ux-principles'],
  },
] as const satisfies ReadonlyArray<{ id: string; label: string; icon: LucideIcon; categories: readonly CategoryId[] }>

export type CategoryGroup = (typeof CATEGORY_GROUPS)[number]
export type CategoryGroupId = CategoryGroup['id']

export function groupOfCategory(id: string): CategoryGroup | undefined {
  return CATEGORY_GROUPS.find((group) => (group.categories as readonly string[]).includes(id))
}
