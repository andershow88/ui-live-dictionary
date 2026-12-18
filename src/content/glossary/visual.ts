import type { GlossaryEntry } from './types'
import { mdn, webdev, m3 } from './refs'

const c = 'visual-properties' as const

export const VISUAL_ENTRIES: GlossaryEntry[] = [
  {
    id: 'opacity', term: 'Opacity', aliases: ['alpha'], category: c,
    short: 'How transparent an element is, from 0 (invisible) to 1 (fully opaque).',
    detail:
      'The opacity property fades an element and all its descendants as a group. An element with opacity 0 is invisible but still occupies space and, unless disabled, still receives pointer events and focus.\n\nThat is why a hidden element often needs visibility: hidden or pointer-events: none as well. Opacity is one of the cheapest properties to animate because browsers can handle it on the compositor.',
    example: 'A menu fades from opacity 0 to 1 while pointer-events switches on so it is clickable only when visible.',
    demo: 'opacity',
    relatedPatterns: ['icon-crossfade', 'scroll-reveal'], relatedTerms: ['compositing', 'gpu-acceleration', 'blur'],
    references: [mdn('opacity', 'Web/CSS/opacity'), mdn('visibility', 'Web/CSS/visibility')],
  },
  {
    id: 'transform', term: 'Transform', aliases: ['css transform', 'css transforms'], category: c,
    short: 'A geometric change (move, rotate, scale, skew) applied to an element without affecting the layout of others.',
    detail:
      'Transforms modify how an element is drawn, not how much room it takes. Siblings do not move, which makes transforms ideal for animation: they do not trigger layout and are usually handled by the compositor.\n\nThe order of transform functions matters, because each applies in the coordinate system produced by the previous ones. The individual properties translate, rotate and scale can also be set independently.',
    example: 'transform: translateY(-4px) scale(1.02) lifts a card on hover without pushing its neighbours.',
    demo: 'transform',
    relatedPatterns: ['tilt-card', 'drag-lift', 'magnetic-button'], relatedTerms: ['translation', 'rotation', 'scale', 'transform-origin', 'gpu-acceleration'],
    references: [mdn('transform', 'Web/CSS/transform'), webdev('Stick to compositor-only properties', 'stick-to-compositor-only-properties-and-manage-layer-count')],
  },
  {
    id: 'translation', term: 'Translation', aliases: ['translate'], category: c,
    short: 'A transform that moves an element along the X, Y or Z axis.',
    detail:
      'Translation shifts the rendering of an element by a distance. Percentages refer to the element’s own size, so translateX(-50%) moves it half its own width, which is the classic way to centre it.\n\nBecause the layout box does not change, translation does not cause reflow.',
    example: 'translate: 0 -8px raises a button by eight pixels.',
    demo: 'transform',
    relatedPatterns: ['magnetic-button', 'swipe-actions'], relatedTerms: ['transform', 'rotation', 'scale'],
    references: [mdn('translate', 'Web/CSS/translate')],
  },
  {
    id: 'rotation', term: 'Rotation', aliases: ['rotate'], category: c,
    short: 'A transform that turns an element around a point, by default its centre.',
    detail:
      'Rotation turns an element by an angle around the transform origin. In 2D it rotates in the screen plane; rotateX and rotateY tilt around horizontal and vertical axes and need a perspective to look three-dimensional.\n\nPositive angles turn clockwise. Interpolating between rotations follows the specified angle, so 0deg to 360deg makes a full turn.',
    example: 'A chevron icon rotates 180° when an accordion section opens.',
    demo: 'transform',
    relatedPatterns: ['tilt-card', 'cover-flow'], relatedTerms: ['transform', 'transform-origin', 'perspective'],
    references: [mdn('rotate', 'Web/CSS/rotate')],
  },
  {
    id: 'scale', term: 'Scale', aliases: ['scaling'], category: c,
    short: 'A transform that enlarges or shrinks an element relative to its transform origin.',
    detail:
      'A scale factor of 1 leaves the element unchanged; values above 1 enlarge, below 1 shrink. Scaling stretches everything, including borders and text, so large changes may look blurry or distorted.\n\nScale animations often work best with factors close to 1 (0.96–1.05) for feedback and from around 0.9 for entrances.',
    example: 'A pressed button scales to 0.97 and returns to 1 on release.',
    demo: 'transform',
    relatedPatterns: ['toggle-squash', 'hover-feedback'], relatedTerms: ['transform', 'transform-origin', 'squash-and-stretch'],
    references: [mdn('scale', 'Web/CSS/scale')],
  },
  {
    id: 'perspective', term: 'Perspective', aliases: [], category: c,
    short: 'The distance from the viewer to the z = 0 plane; it controls how strongly 3D transforms appear foreshortened.',
    detail:
      'Without perspective, rotating an element around the X or Y axis looks flat. The perspective property, set on the parent, or the perspective() function, set in the transform, introduces depth: parts closer to the viewer look larger.\n\nSmaller values (for example 400px) give a dramatic effect, larger values (1200px) a subtle one.',
    example: 'perspective: 800px on a card wrapper makes rotateY(25deg) look like a card turning toward the viewer.',
    demo: 'perspective',
    relatedPatterns: ['tilt-card', 'cover-flow'], relatedTerms: ['depth', 'rotation', 'transform'],
    references: [mdn('perspective', 'Web/CSS/perspective'), mdn('Using CSS transforms', 'Web/CSS/CSS_transforms/Using_CSS_transforms')],
  },
  {
    id: 'depth', term: 'Depth', aliases: ['z-axis', 'z-index', 'stacking context'], category: c,
    short: 'The impression of layers at different distances from the viewer, created by overlap, shadow, scale and perspective.',
    detail:
      'Interfaces communicate depth through drawing order (z-index within stacking contexts), shadows, blur of what lies behind, relative size and 3D transforms. Depth conveys hierarchy: what is in front is interactive or more important.\n\nz-index only works within a stacking context, so an element cannot appear above something that belongs to a context drawn later, regardless of its z-index value.',
    example: 'A dialog sits above a dimmed page; its shadow and the blurred backdrop make the layering obvious.',
    demo: 'stack',
    relatedPatterns: ['cover-flow', 'toast-stack', 'drag-lift'], relatedTerms: ['elevation', 'perspective', 'backdrop-blur'],
    references: [mdn('z-index', 'Web/CSS/z-index'), mdn('Stacking context', 'Web/CSS/CSS_positioned_layout/Understanding_z-index/Stacking_context')],
  },
  {
    id: 'elevation', term: 'Elevation', aliases: [], category: c,
    short: 'The apparent height of a surface above its background, usually expressed with shadows and surface tint.',
    detail:
      'Elevation tells the user which surfaces sit above others. Higher elevation produces larger, softer shadows and, in dark themes, often a lighter surface colour.\n\nChanging elevation is a classic way to give feedback: a card rises when picked up and settles when dropped.',
    example: 'A dragged card goes from a 1 px ring to a 24 px soft shadow while it is lifted.',
    demo: 'stack',
    relatedPatterns: ['drag-lift', 'hover-feedback'], relatedTerms: ['depth', 'secondary-motion'],
    references: [m3('Elevation', 'styles/elevation/overview'), mdn('box-shadow', 'Web/CSS/box-shadow')],
  },
  {
    id: 'blur', term: 'Blur', aliases: ['gaussian blur'], category: c,
    short: 'A filter that softens an element by averaging neighbouring pixels.',
    detail:
      'The filter: blur() function applies a Gaussian blur of a given radius to an element. Animating blur during a crossfade hides the moment where two shapes overlap, so the swap feels like a single morph.\n\nBlur is comparatively expensive on large areas, so keep the radius and the area small and avoid animating it on many elements at once.',
    example: 'Two icons crossfade while one blurs from 0 to 4 px and the other from 4 px to 0.',
    demo: 'blur',
    relatedPatterns: ['icon-crossfade', 'staged-focus'], relatedTerms: ['backdrop-blur', 'opacity', 'gpu-acceleration'],
    references: [mdn('blur()', 'Web/CSS/filter-function/blur'), mdn('filter', 'Web/CSS/filter')],
  },
  {
    id: 'backdrop-blur', term: 'Backdrop Blur', aliases: ['backdrop-filter', 'frosted glass', 'glassmorphism'], category: c,
    short: 'Blurring whatever is rendered behind an element, producing a frosted-glass look.',
    detail:
      'The backdrop-filter property applies filters to the area behind an element, visible only where the element itself is transparent or semi-transparent. It keeps overlays legible while preserving context.\n\nIt is costly because the content behind must be re-rendered, so use it for a few surfaces such as sticky headers and sheets, and verify contrast on the translucent layer.',
    example: 'A sticky header with a semi-transparent background and backdrop-filter: blur(12px) lets content scroll under it softly.',
    demo: 'backdrop',
    relatedPatterns: ['sticky-navigation'], relatedTerms: ['blur', 'depth', 'compositing'],
    references: [mdn('backdrop-filter', 'Web/CSS/backdrop-filter')],
  },
  {
    id: 'masking', term: 'Masking', aliases: ['mask', 'mask-image'], category: c,
    short: 'Controlling which parts of an element are visible using the alpha or luminance of another image.',
    detail:
      'A mask hides or partially reveals content according to a mask image: opaque parts show, transparent parts hide, and semi-transparent parts blend. Because masks use gradients and images, they allow soft edges, unlike clipping, which has hard edges.\n\nAnimating the mask position or size produces wipes and reveals.',
    example: 'A linear-gradient mask fades the end of a scrolling list so content softly disappears.',
    demo: 'clip',
    relatedPatterns: ['mask-reveal', 'circular-theme-reveal'], relatedTerms: ['clipping', 'clipping-path', 'compositing'],
    references: [mdn('mask', 'Web/CSS/mask'), mdn('CSS masking', 'Web/CSS/CSS_masking')],
  },
  {
    id: 'clipping', term: 'Clipping', aliases: [], category: c,
    short: 'Cutting off the parts of an element outside a defined region.',
    detail:
      'Clipping removes everything outside a shape. Overflow clipping (overflow: hidden) cuts at the box edge; clip-path cuts at an arbitrary shape. Clipped parts are not drawn and do not receive pointer events.\n\nClipping has hard edges, which makes it good for reveals and wipes with geometric shapes; for soft edges use masking.',
    example: 'inset(0 100% 0 0) reveals nothing; animating it to inset(0) uncovers an image from left to right.',
    demo: 'clip',
    relatedPatterns: ['mask-reveal'], relatedTerms: ['clipping-path', 'masking', 'compositing'],
    references: [mdn('clip-path', 'Web/CSS/clip-path')],
  },
  {
    id: 'clipping-path', term: 'Clipping Path', aliases: ['clip-path'], category: c,
    short: 'A shape (circle, inset, polygon or SVG path) that defines the visible region of an element.',
    detail:
      'The clip-path property accepts basic shapes such as circle(), ellipse(), inset() and polygon(), or a reference to an SVG clipPath. Shapes with the same function type and the same number of points can be interpolated, which enables smooth reveals and morphs.\n\nAnimated clip-path is a popular technique for circular reveals starting at the pointer location.',
    example: 'clip-path: circle(0% at 90% 10%) grows to circle(150% at 90% 10%) to reveal the new theme from a corner.',
    demo: 'clip',
    relatedPatterns: ['circular-theme-reveal', 'mask-reveal'], relatedTerms: ['clipping', 'masking', 'morphing'],
    references: [mdn('clip-path', 'Web/CSS/clip-path'), mdn('Basic shapes', 'Web/CSS/basic-shape')],
  },
  {
    id: 'compositing', term: 'Compositing', aliases: ['compositor', 'composite layer', 'layer promotion'], category: c,
    short: 'The final rendering step in which separately drawn layers are combined into the image on screen.',
    detail:
      'Browsers paint parts of a page into layers and the compositor merges them, often on the GPU. Changes that affect only compositing (transform, opacity) can be performed without re-running layout or paint, which is why they animate smoothly even when the main thread is busy.\n\nIn graphics, compositing also refers to how two layers blend, defined by blend modes and alpha. Too many layers consume memory, so promote selectively.',
    example: 'Animating transform: translateX() moves a layer; animating left forces layout and paint every frame.',
    relatedPatterns: ['velocity-tilt'], relatedTerms: ['gpu-acceleration', 'repaint', 'reflow', 'transform'],
    references: [webdev('Stick to compositor-only properties', 'stick-to-compositor-only-properties-and-manage-layer-count'), mdn('will-change', 'Web/CSS/will-change')],
  },
  {
    id: 'morphing', term: 'Morphing', aliases: ['morph', 'shape morphing'], category: c,
    short: 'Smoothly changing one shape into another by interpolating between their outlines.',
    detail:
      'Morphing works by interpolating coordinates. For SVG paths or polygons the two shapes need compatible structure, with the same commands or the same number of points; otherwise the interpolation is undefined or jumpy.\n\nOutside shapes, “morphing” also describes UI elements that visually transform into others, such as a button becoming a progress bar.',
    example: 'A square morphs into a circle by interpolating the points of two polygons.',
    demo: 'morph',
    relatedPatterns: ['button-to-progress', 'liquid-heart'], relatedTerms: ['interpolation', 'clipping-path', 'shared-element-transition'],
    references: [mdn('SVG path d attribute', 'Web/SVG/Attribute/d')],
  },
  {
    id: 'parallax', term: 'Parallax', aliases: ['parallax scrolling'], category: c,
    short: 'Layers moving at different speeds in response to scroll or pointer movement, creating an impression of depth.',
    detail:
      'Distant layers move less than near ones, as in real vision. In interfaces the input is typically scroll position or pointer position, and each layer is offset by input × depth factor.\n\nStrong parallax can cause discomfort for people with vestibular disorders; keep it subtle and disable it when the user requests reduced motion.',
    example: 'A hero background shifts 0.3 px for every scrolled pixel while the foreground text scrolls normally.',
    demo: 'parallax',
    relatedPatterns: ['scroll-reveal', 'tilt-card', 'cover-flow'], relatedTerms: ['depth', 'perspective', 'translation'],
    references: [mdn('prefers-reduced-motion', 'Web/CSS/@media/prefers-reduced-motion')],
  },
  {
    id: 'transform-origin', term: 'Transform Origin', aliases: [], category: c,
    short: 'The point around which rotation and scaling are applied, by default the element’s centre.',
    detail:
      'Changing the origin changes the look of a transform: rotating around the top-left corner swings the element like a door, rotating around the centre spins it in place. Scaling from the origin keeps that point fixed.\n\nOrigin-aware animation, such as a menu that grows from the button that opened it, makes the relationship between trigger and result clear.',
    example: 'transform-origin: top right makes a popover scale out of the button in the upper-right corner.',
    demo: 'origin',
    relatedPatterns: ['origin-aware-menu', 'dropdown-menu'], relatedTerms: ['rotation', 'scale', 'transform'],
    references: [mdn('transform-origin', 'Web/CSS/transform-origin')],
  },
]
