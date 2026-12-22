import type { DocsModule, PatternDocumentation } from '@/registry/types'
import type { FittsConfig } from './index'

const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Fitts’s law is a model from human–computer interaction that predicts how long it takes to move a pointer (or finger) to a target. Movement time grows with the distance to the target and shrinks as the target gets larger. It explains why big, close controls are quick to hit and small, distant ones are slow and error-prone.',
    howItWorks:
      'The widely used Shannon formulation (popularised in HCI by MacKenzie, 1992) is MT = a + b × log₂(1 + D/W). MT is the movement time, D the distance from the start point to the target centre, and W the target width measured along the direction of movement. The logarithm is the index of difficulty (ID), in bits: doubling the distance or halving the width adds roughly one bit. The constants a and b are not universal; they are estimated by linear regression from measured trials and depend on the device, the person and the task. In this experiment you tap two bars alternately (a reciprocal tapping task). Each run records mean movement time, error rate and throughput (ID divided by mean time, in bits per second), and several runs are plotted so a line can be fitted.',
    trigger: 'Clicking alternating targets of adjustable width and distance with a pointer.',
    whyUseful:
      'It turns “make the button bigger” from taste into a reasoned trade-off: it shows which levers (size, distance, screen edges, hit-area padding) lower the cost of reaching a control, and lets you feel the difference instead of just reading about it.',
    userExperience:
      'Large, near targets are hit almost without thinking. Small, distant targets force a deliberate slow-down at the end of the movement, and misses become frequent. That felt difference is what the law quantifies.',
    commonlyUsed: ['Sizing buttons, tabs and menu items', 'Placing primary actions near where the pointer already is', 'Screen-edge and corner controls (menu bars, docks)', 'Padding the hit area of small icons', 'Touch target sizing'],
  },
  technical: {
    animationProperties: ['None — the experiment measures pointer movement; no animation is required.'],
    implementationTechniques: [
      'Reciprocal (serial) tapping task: two bars of width W at centre distance D, alternating target on every click',
      'Timing with performance.now() deltas between consecutive clicks (high-resolution, monotonic)',
      'Hit test with getBoundingClientRect() of the active bar; every click is recorded as hit or miss',
      'Index of difficulty ID = log₂(1 + D/W); throughput TP = ID / mean MT',
      'Least-squares regression of mean MT on ID to estimate a and b from several runs',
    ],
    suggestedTiming: 'Not applicable: a and b must be estimated per device and population. Do not hard-code them; in this app the simulated pointer uses illustrative constants only for the scripted demonstration.',
    suggestedEasing: 'Not applicable.',
    performance: [
      'Only a handful of pointer events per trial; handle pointerdown rather than click to avoid adding the release delay to the measurement.',
      'The plot is a small inline SVG that re-renders once per completed run.',
    ],
    accessibility: [
      'WCAG 2.2 SC 2.5.8 Target Size (Minimum, AA) asks for pointer targets of at least 24 × 24 CSS pixels (with exceptions such as sufficient spacing); SC 2.5.5 Target Size (Enhanced, AAA) asks for 44 × 44 CSS pixels.',
      'Making a target larger does not have to make it look larger: pad the hit area while keeping the visual small.',
      'The experiment itself requires a pointing device and is not keyboard-operable; it is a demonstration, not a production control.',
    ],
    compatibility: ['Pointer Events and performance.now() are supported in all current major browsers. Timer resolution can be reduced by browsers for privacy reasons, which adds noise to very short times.'],
  },
  bestPractices: {
    whenToUse: ['Deciding the size and spacing of frequently used controls', 'Choosing where an action appears relative to the pointer’s likely position', 'Reviewing touch and pointer target sizes'],
    whenNotToUse: [
      'As a model of decision time — Fitts’s law covers aimed movement, not choosing between options (see the Hick–Hyman law)',
      'For very slow, careful or non-aimed movements, or for keyboard-only interaction',
      'As a justification for making every control huge: space, hierarchy and error cost still matter',
    ],
    recommendedBehavior: [
      'Make frequent and important targets larger, and keep them close to where the pointer already is',
      'Use screen edges and corners, where the pointer stops, as effectively very large targets',
      'Extend the hit area with padding or a pseudo-element instead of enlarging the visual',
      'Keep destructive actions small enough and far enough away to avoid accidental hits',
    ],
    commonMistakes: [
      'Making the clickable area exactly as small as the icon',
      'Placing a tiny control at the far end of a long workflow',
      'Treating a and b as constants that apply to every device',
      'Over-interpreting a few trials from one person as evidence',
    ],
    mobile: ['Touch targets need to be large enough for a fingertip and well separated; follow the minimum sizes in the platform guidelines and WCAG. Thumb reach on large phones makes position as important as size.'],
    reducedMotion: 'The only animation in the task is the short fade and glow that moves the active highlight from one bar to the other. With reduced motion the highlight switches instantly, so the next target is shown by its blue fill and ring rather than by a transition. Trial logic, timing, results and the plot are unchanged.',
  },
  useCases: [
    { context: 'Toolbars', example: 'Icon buttons with 44 px hit areas around 20 px glyphs.' },
    { context: 'Context menus', example: 'Opening the menu at the pointer so the first item is already close.' },
    { context: 'Desktop shells', example: 'A menu bar or dock pinned to a screen edge, where overshooting is impossible.' },
  ],
  interpretationNote:
    '“Fitts law” (the supplied name) is the established short name for the model by Paul M. Fitts. Fitts’s original 1954 index of difficulty was log₂(2D/W); the form used here, log₂(1 + D/W), is the Shannon formulation that is now standard in HCI. The experiment is a personal, in-browser demonstration: timings depend on your device, pointer settings and practice, and a handful of trials is illustrative only, not a validated measurement. The simulated pointer’s times are scripted from an illustrative model and are not data.',
  references: [
    { title: 'Fitts, P. M. (1954). The information capacity of the human motor system in controlling the amplitude of movement. Journal of Experimental Psychology, 47(6), 381–391.', url: 'https://doi.org/10.1037/h0055392', source: 'Research' },
    { title: 'Fitts’s law', url: 'https://en.wikipedia.org/wiki/Fitts%27s_law', source: 'Wikipedia' },
    { title: 'Fitts’s Law — Laws of UX', url: 'https://lawsofux.com/fitts-law/', source: 'Laws of UX' },
    { title: 'Understanding SC 2.5.8: Target Size (Minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html', source: 'W3C' },
    { title: 'Understanding SC 2.5.5: Target Size (Enhanced)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html', source: 'W3C' },
    { title: 'Pointer events', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events', source: 'MDN' },
    { title: 'Performance: now()', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Performance/now', source: 'MDN' },
  ],
}

function implementation(config: FittsConfig) {
  const { targetWidth, distance, trials } = config
  return [
    {
      id: 'typescript',
      label: 'TypeScript',
      language: 'ts' as const,
      explanation: 'Index of difficulty, prediction, regression and a minimal reciprocal tapping task configured like the live demo.',
      code: `/** Shannon formulation: ID = log2(D / W + 1), in bits. */
export const indexOfDifficulty = (distance: number, width: number) => Math.log2(distance / width + 1)

/** MT = a + b × ID. a (ms) and b (ms/bit) must be estimated from your own data. */
export const predictMovementTime = (id: number, a: number, b: number) => a + b * id

/** Ordinary least-squares fit of mean movement time against ID. */
export function fitFitts(runs: Array<{ id: number; meanMs: number }>) {
  const n = runs.length
  const mx = runs.reduce((s, r) => s + r.id, 0) / n
  const my = runs.reduce((s, r) => s + r.meanMs, 0) / n
  const sxx = runs.reduce((s, r) => s + (r.id - mx) ** 2, 0)
  if (n < 2 || sxx === 0) return null // need at least two different difficulties
  const b = runs.reduce((s, r) => s + (r.id - mx) * (r.meanMs - my), 0) / sxx
  return { a: my - b * mx, b }
}

// Reciprocal tapping task: two bars of width W, centres D apart, alternating.
const WIDTH = ${targetWidth}      // px
const DISTANCE = ${distance}   // px, centre to centre
const TRIALS = ${trials}

export function runTappingTask(arena: HTMLElement, barA: HTMLElement, barB: HTMLElement) {
  const times: number[] = []
  let misses = 0
  let target: HTMLElement = barB
  let last = 0
  let started = false

  function onPointerDown(event: PointerEvent) {
    if (event.button !== 0) return
    const r = target.getBoundingClientRect()
    const hit = event.clientX >= r.left && event.clientX <= r.right
    if (!started) {
      if (event.target !== barA) return // the first click on bar A starts timing
      started = true
      last = performance.now()
      return
    }
    const now = performance.now()
    times.push(now - last)
    if (!hit) misses++
    last = now
    target = target === barA ? barB : barA
    if (times.length === TRIALS) {
      const mean = times.reduce((s, t) => s + t, 0) / TRIALS
      const id = indexOfDifficulty(DISTANCE, WIDTH)
      console.log({ id, meanMs: mean, errorRate: misses / TRIALS, throughput: id / (mean / 1000) })
      arena.removeEventListener('pointerdown', onPointerDown) // the run is over: record nothing more
    }
  }

  arena.addEventListener('pointerdown', onPointerDown)
  return () => arena.removeEventListener('pointerdown', onPointerDown)
}`,
      notes: ['Use pointerdown instead of click so the button-release delay is not part of the movement time.', 'For two-dimensional targets, use the extent of the target along the approach direction (or the smaller dimension as a conservative choice) for W.'],
    },
    {
      id: 'css',
      label: 'CSS',
      language: 'css' as const,
      explanation: 'Lower the index of difficulty without changing how the control looks: keep the visual small but extend the pointer hit area.',
      code: `.icon-button {
  position: relative;
  inline-size: 28px;          /* visual size */
  block-size: 28px;
}

/* Invisible hit-area extension. The target is at least ${Math.max(targetWidth, 44)} × ${Math.max(targetWidth, 44)} CSS px. */
.icon-button::after {
  content: '';
  position: absolute;
  inset: calc((28px - ${Math.max(targetWidth, 44)}px) / 2);
}

/* Do not let extended hit areas of neighbouring controls overlap. */
.toolbar { display: flex; gap: 8px; }

@media (pointer: coarse) {
  .icon-button::after { inset: calc((28px - 48px) / 2); }
}`,
      notes: ['WCAG 2.2 SC 2.5.8 requires at least 24 × 24 CSS px (or enough spacing); SC 2.5.5 (AAA) asks for 44 × 44.'],
    },
  ]
}

function prompt(config: FittsConfig) {
  const matrix = config.protocol === 'matrix'
  return `Build an interactive Fitts's law experiment (a reciprocal tapping task) in React and TypeScript.

Task: two full-height vertical bars inside an arena. ${matrix ? 'Run four conditions one after another — large (64 px) and small (14 px) targets at near (110 px) and far (320 px) distances —' : `Bar width W = ${config.targetWidth} px, centre-to-centre distance D = ${config.distance} px,`} with ${config.trials} recorded clicks per run. The first click on the highlighted bar starts timing; afterwards the target alternates on every click. Clamp D so the bars always fit in the arena and show the fitted value.

Measure with performance.now() deltas between consecutive pointerdown events. Record each click as hit or miss using the active bar's getBoundingClientRect(). Per run compute: index of difficulty ID = log2(1 + D/W) in bits, mean movement time, error rate, and throughput = ID / mean time (bits/s). ${config.showMarks ? 'Draw a dot at every click position (hit/miss colours).' : ''}

UI: show D and W annotations, the current ID with its calculation, the model MT = a + b × log2(1 + D/W) with each variable explained, a results table (W×D, ID, MT, error rate, throughput) and an SVG scatter plot of mean MT against ID with a least-squares line once two different difficulties exist (display a and b).

Honesty requirements: state that a personal in-browser experiment is illustrative, not a validated measurement; do not invent statistics; cite Fitts (1954), Journal of Experimental Psychology 47(6), and mention that the Shannon formulation is attributed to MacKenzie (1992).

Also provide an automatic demonstration with a simulated pointer that is clearly labelled "Simulated trials — run it yourself in Manual mode" and never mixes simulated results with the user's own measurements.

Accessibility: honour prefers-reduced-motion, keep controls reachable by keyboard where possible, and use design tokens for colour.`
}

export { documentation, implementation, prompt }

void ({ documentation, implementation, prompt } satisfies DocsModule<FittsConfig>)
