import { msg } from '@/i18n/core'

/**
 * Classification vocabulary (spec §32). Every dimension is a closed union so the type checker
 * rejects classifications that are not part of the taxonomy. Labels are what the UI displays: English
 * source texts (`msg`), translated where they are shown (`t(DIFFICULTIES[difficulty])`).
 */

export const PATTERN_TYPES = {
  microinteraction: msg('Microinteraction'),
  'animation-technique': msg('Animation Technique'),
  transition: msg('Transition'),
  'interaction-pattern': msg('Interaction Pattern'),
  'component-pattern': msg('Component Pattern'),
  'navigation-pattern': msg('Navigation Pattern'),
  'loading-pattern': msg('Loading Pattern'),
  'feedback-pattern': msg('Feedback Pattern'),
  'visual-effect': msg('Visual Effect'),
  gesture: msg('Gesture'),
  'ux-principle': msg('UX Principle'),
  'accessibility-pattern': msg('Accessibility Pattern'),
  'implementation-technique': msg('Implementation Technique'),
} as const
export type PatternType = keyof typeof PATTERN_TYPES

export const TRIGGERS = {
  hover: msg('Hover'),
  'pointer-movement': msg('Pointer Movement'),
  click: msg('Click'),
  'double-click': msg('Double Click'),
  press: msg('Press'),
  'long-press': msg('Long Press'),
  drag: msg('Drag'),
  swipe: msg('Swipe'),
  scroll: msg('Scroll'),
  keyboard: msg('Keyboard'),
  focus: msg('Focus'),
  input: msg('Input'),
  selection: msg('Selection'),
  'state-change': msg('State Change'),
  'data-update': msg('Data Update'),
  'page-load': msg('Page Load'),
  'viewport-entry': msg('Viewport Entry'),
  automatic: msg('Automatic'),
  programmatic: msg('Programmatic'),
} as const
export type Trigger = keyof typeof TRIGGERS

export const MOTION_TYPES = {
  translation: msg('Translation'),
  scale: msg('Scale'),
  rotation: msg('Rotation'),
  opacity: msg('Opacity'),
  blur: msg('Blur'),
  morphing: msg('Morphing'),
  masking: msg('Masking'),
  clipping: msg('Clipping'),
  spring: msg('Spring'),
  inertia: msg('Inertia'),
  'layout-animation': msg('Layout Animation'),
  'shared-element': msg('Shared Element'),
  stagger: msg('Stagger'),
  perspective: msg('Perspective'),
  'color-transition': msg('Color Transition'),
  'stroke-animation': msg('Stroke Animation'),
} as const
export type MotionType = keyof typeof MOTION_TYPES

export const PLATFORMS = {
  desktop: msg('Desktop'),
  mobile: msg('Mobile'),
  tablet: msg('Tablet'),
  touch: msg('Touch'),
  pointer: msg('Pointer'),
  keyboard: msg('Keyboard'),
  'cross-platform': msg('Cross-Platform'),
} as const
export type Platform = keyof typeof PLATFORMS

export const DIFFICULTIES = {
  beginner: msg('Beginner'),
  intermediate: msg('Intermediate'),
  advanced: msg('Advanced'),
  expert: msg('Expert'),
} as const
export type Difficulty = keyof typeof DIFFICULTIES
export const DIFFICULTY_ORDER: Difficulty[] = ['beginner', 'intermediate', 'advanced', 'expert']

export const PERFORMANCE_CLASSES = {
  lightweight: msg('Lightweight'),
  moderate: msg('Moderate'),
  'potentially-expensive': msg('Potentially Expensive'),
} as const
export type PerformanceClass = keyof typeof PERFORMANCE_CLASSES

export const ENVIRONMENTS = {
  'native-css': msg('Native CSS'),
  'css-js': msg('CSS and JavaScript'),
  svg: msg('SVG'),
  canvas: msg('Canvas'),
  webgl: msg('WebGL'),
  waapi: msg('Web Animations API'),
  react: msg('React'),
  'motion-react': msg('Motion for React'),
  'browser-apis': msg('Browser APIs'),
} as const
export type Environment = keyof typeof ENVIRONMENTS

/**
 * How established the display name is (spec §10, §39). The UI shows this so that informal or
 * descriptive names are never presented as official terminology.
 */
export const NAME_STATUSES = {
  established: {
    label: msg('Established term'),
    description: msg('A widely recognised technical term used in documentation, specifications or platform guidelines.'),
  },
  common: {
    label: msg('Common industry term'),
    description: msg('Widely used by designers and developers, but not defined by a standard.'),
  },
  descriptive: {
    label: msg('Descriptive name'),
    description: msg('No universally accepted name exists. This title describes the behaviour accurately.'),
  },
  scientific: {
    label: msg('Research-based principle'),
    description: msg('A named principle or model from human–computer interaction research.'),
  },
} as const
export type NameStatus = keyof typeof NAME_STATUSES

export const PERSONAL_STATUSES = {
  interesting: msg('Interesting'),
  'want-to-use': msg('Want to Use'),
  'currently-using': msg('Currently Using'),
  implemented: msg('Already Implemented'),
  'need-to-learn': msg('Need to Learn'),
} as const
export type PersonalStatus = keyof typeof PERSONAL_STATUSES

export const LEARNING_STATES = {
  'not-explored': msg('Not Explored'),
  viewed: msg('Viewed'),
  practiced: msg('Practiced'),
  understood: msg('Understood'),
} as const
export type LearningState = keyof typeof LEARNING_STATES
