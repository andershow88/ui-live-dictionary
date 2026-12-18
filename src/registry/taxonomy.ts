/**
 * Classification vocabulary (spec §32). Every dimension is a closed union so the type checker
 * rejects classifications that are not part of the taxonomy. Labels are what the UI displays.
 */

export const PATTERN_TYPES = {
  microinteraction: 'Microinteraction',
  'animation-technique': 'Animation Technique',
  transition: 'Transition',
  'interaction-pattern': 'Interaction Pattern',
  'component-pattern': 'Component Pattern',
  'navigation-pattern': 'Navigation Pattern',
  'loading-pattern': 'Loading Pattern',
  'feedback-pattern': 'Feedback Pattern',
  'visual-effect': 'Visual Effect',
  gesture: 'Gesture',
  'ux-principle': 'UX Principle',
  'accessibility-pattern': 'Accessibility Pattern',
  'implementation-technique': 'Implementation Technique',
} as const
export type PatternType = keyof typeof PATTERN_TYPES

export const TRIGGERS = {
  hover: 'Hover',
  'pointer-movement': 'Pointer Movement',
  click: 'Click',
  'double-click': 'Double Click',
  press: 'Press',
  'long-press': 'Long Press',
  drag: 'Drag',
  swipe: 'Swipe',
  scroll: 'Scroll',
  keyboard: 'Keyboard',
  focus: 'Focus',
  input: 'Input',
  selection: 'Selection',
  'state-change': 'State Change',
  'data-update': 'Data Update',
  'page-load': 'Page Load',
  'viewport-entry': 'Viewport Entry',
  automatic: 'Automatic',
  programmatic: 'Programmatic',
} as const
export type Trigger = keyof typeof TRIGGERS

export const MOTION_TYPES = {
  translation: 'Translation',
  scale: 'Scale',
  rotation: 'Rotation',
  opacity: 'Opacity',
  blur: 'Blur',
  morphing: 'Morphing',
  masking: 'Masking',
  clipping: 'Clipping',
  spring: 'Spring',
  inertia: 'Inertia',
  'layout-animation': 'Layout Animation',
  'shared-element': 'Shared Element',
  stagger: 'Stagger',
  perspective: 'Perspective',
  'color-transition': 'Color Transition',
  'stroke-animation': 'Stroke Animation',
} as const
export type MotionType = keyof typeof MOTION_TYPES

export const PLATFORMS = {
  desktop: 'Desktop',
  mobile: 'Mobile',
  tablet: 'Tablet',
  touch: 'Touch',
  pointer: 'Pointer',
  keyboard: 'Keyboard',
  'cross-platform': 'Cross-Platform',
} as const
export type Platform = keyof typeof PLATFORMS

export const DIFFICULTIES = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  expert: 'Expert',
} as const
export type Difficulty = keyof typeof DIFFICULTIES
export const DIFFICULTY_ORDER: Difficulty[] = ['beginner', 'intermediate', 'advanced', 'expert']

export const PERFORMANCE_CLASSES = {
  lightweight: 'Lightweight',
  moderate: 'Moderate',
  'potentially-expensive': 'Potentially Expensive',
} as const
export type PerformanceClass = keyof typeof PERFORMANCE_CLASSES

export const ENVIRONMENTS = {
  'native-css': 'Native CSS',
  'css-js': 'CSS and JavaScript',
  svg: 'SVG',
  canvas: 'Canvas',
  webgl: 'WebGL',
  waapi: 'Web Animations API',
  react: 'React',
  'motion-react': 'Motion for React',
  'browser-apis': 'Browser APIs',
} as const
export type Environment = keyof typeof ENVIRONMENTS

/**
 * How established the display name is (spec §10, §39). The UI shows this so that informal or
 * descriptive names are never presented as official terminology.
 */
export const NAME_STATUSES = {
  established: {
    label: 'Established term',
    description: 'A widely recognised technical term used in documentation, specifications or platform guidelines.',
  },
  common: {
    label: 'Common industry term',
    description: 'Widely used by designers and developers, but not defined by a standard.',
  },
  descriptive: {
    label: 'Descriptive name',
    description: 'No universally accepted name exists. This title describes the behaviour accurately.',
  },
  scientific: {
    label: 'Research-based principle',
    description: 'A named principle or model from human–computer interaction research.',
  },
} as const
export type NameStatus = keyof typeof NAME_STATUSES

export const PERSONAL_STATUSES = {
  interesting: 'Interesting',
  'want-to-use': 'Want to Use',
  'currently-using': 'Currently Using',
  implemented: 'Already Implemented',
  'need-to-learn': 'Need to Learn',
} as const
export type PersonalStatus = keyof typeof PERSONAL_STATUSES

export const LEARNING_STATES = {
  'not-explored': 'Not Explored',
  viewed: 'Viewed',
  practiced: 'Practiced',
  understood: 'Understood',
} as const
export type LearningState = keyof typeof LEARNING_STATES
