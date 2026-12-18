import type { GlossaryEntry } from './types'
import { mdn, webdev } from './refs'

const c = 'performance' as const

export const PERFORMANCE_ENTRIES: GlossaryEntry[] = [
  {
    id: 'frames-per-second', term: 'Frames Per Second', aliases: ['FPS', 'frame rate', 'refresh rate'], category: c,
    short: 'How many distinct images are shown each second; more frames give smoother-looking motion.',
    detail:
      'Most displays refresh 60 times per second, and many 90, 120 or more. Motion looks smooth when the page produces a new frame for every refresh; when it cannot keep up, frames are dropped and movement stutters.\n\nBecause refresh rates differ between devices, animation code should be driven by elapsed time, not by frame count, so the speed of motion stays the same on every display.',
    example: 'At 60 FPS a frame lasts about 16.7 ms; at 120 FPS only about 8.3 ms.',
    demo: 'fps',
    relatedPatterns: ['doherty-threshold'], relatedTerms: ['frame-budget', 'requestanimationframe', 'repaint'],
    references: [webdev('Rendering performance', 'rendering-performance'), mdn('requestAnimationFrame()', 'Web/API/Window/requestAnimationFrame')],
  },
  {
    id: 'frame-budget', term: 'Frame Budget', aliases: ['frame time'], category: c,
    short: 'The time available to produce one frame, roughly 16.7 ms at 60 Hz, shared by scripting, style, layout, paint and compositing.',
    detail:
      'All the work needed for a frame must finish before the next refresh. Browser overhead takes part of the budget, so the practical time for your own scripting is shorter than the nominal number.\n\nWhen a frame exceeds its budget, it is delayed or skipped. Splitting long tasks, avoiding layout-triggering properties and moving work off the main thread help stay within it.',
    example: 'A scroll handler that spends 20 ms recalculating layout exceeds the 16.7 ms budget at 60 Hz and causes visible jank.',
    demo: 'fps',
    relatedPatterns: ['smooth-scrolling'], relatedTerms: ['frames-per-second', 'reflow', 'layout-thrashing', 'compositing'],
    references: [webdev('Rendering performance', 'rendering-performance')],
  },
  {
    id: 'reflow', term: 'Reflow', aliases: ['relayout'], category: c,
    short: 'The browser recalculating the size and position of elements after something affected the layout.',
    detail:
      'Reflow happens when geometry changes: content is added, an element is resized, fonts load or the window changes. It can ripple to descendants and siblings, and it is followed by a repaint.\n\nAvoid animating properties like width, height, top or margin; prefer transform and opacity, which skip layout.',
    example: 'Animating height from 0 to 200 px forces layout on every frame, whereas scaleY avoids it.',
    relatedPatterns: ['list-item-removal'], relatedTerms: ['layout', 'repaint', 'layout-thrashing', 'compositing'],
    references: [webdev('Avoid large, complex layouts and layout thrashing', 'avoid-large-complex-layouts-and-layout-thrashing'), webdev('Rendering performance', 'rendering-performance')],
  },
  {
    id: 'layout', term: 'Layout', aliases: [], category: c,
    short: 'The rendering stage in which the browser works out the size and position of every element.',
    detail:
      'After styles are computed, the browser runs layout to produce a geometry for each box. Layout is expensive on large documents, and it depends on the content, so one changed element can invalidate many others.\n\nIn design vocabulary, “layout” also means the arrangement of elements on a screen. Both senses matter: a good layout is easy to scan, and an efficient one is cheap to compute.',
    example: 'Reading offsetHeight right after changing a style forces the browser to run layout synchronously.',
    relatedPatterns: ['sticky-navigation'], relatedTerms: ['reflow', 'repaint', 'layout-thrashing', 'cumulative-layout-shift'],
    references: [webdev('Rendering performance', 'rendering-performance'), webdev('Avoid large, complex layouts and layout thrashing', 'avoid-large-complex-layouts-and-layout-thrashing')],
  },
  {
    id: 'repaint', term: 'Repaint', aliases: ['paint', 'painting'], category: c,
    short: 'The rendering stage that draws pixels for an element’s visual appearance, such as colours, borders and shadows.',
    detail:
      'When a property that affects appearance but not geometry changes (colour, background, box-shadow), the browser repaints the affected area without recomputing layout. Large or complex areas, such as big blurs or shadows, are costly to repaint.\n\nProperties handled purely by the compositor skip paint entirely.',
    example: 'Animating box-shadow repaints on each frame; animating the opacity of a pre-rendered shadow layer does not.',
    relatedPatterns: ['hover-feedback', 'drag-lift'], relatedTerms: ['reflow', 'compositing', 'gpu-acceleration'],
    references: [webdev('Rendering performance', 'rendering-performance')],
  },
  {
    id: 'gpu-acceleration', term: 'GPU Acceleration', aliases: ['hardware acceleration', 'will-change'], category: c,
    short: 'Letting the graphics processor draw and composite layers, which makes certain animations cheaper.',
    detail:
      'Transforms and opacity are typically composited on the GPU: the layer is rasterised once and then moved, scaled or faded without being redrawn. This keeps animations smooth even when JavaScript is busy.\n\nLayers cost memory, so promote only what actually animates. The will-change property is a hint to the browser, not a switch to leave on everywhere.',
    example: 'will-change: transform set just before a drag begins and removed afterward.',
    relatedPatterns: ['tilt-card', 'drag-lift'], relatedTerms: ['compositing', 'repaint', 'transform', 'opacity'],
    references: [webdev('Stick to compositor-only properties', 'stick-to-compositor-only-properties-and-manage-layer-count'), mdn('will-change', 'Web/CSS/will-change')],
  },
  {
    id: 'layout-thrashing', term: 'Layout Thrashing', aliases: ['forced synchronous layout', 'forced reflow'], category: c,
    short: 'Repeatedly alternating between writing styles and reading layout, which forces the browser to recompute layout over and over.',
    detail:
      'Reading a geometry value such as offsetHeight or getBoundingClientRect() after a style change forces an immediate layout. Doing this in a loop (write, read, write, read) multiplies the cost.\n\nBatch all reads first and all writes afterwards, or measure once and reuse the results; observers such as ResizeObserver also avoid forced layout.',
    example: 'Looping over 200 items and measuring each one right after setting its width triggers 200 layouts instead of one.',
    relatedPatterns: ['list-item-removal'], relatedTerms: ['reflow', 'layout', 'resize-observer', 'frame-budget'],
    references: [webdev('Avoid large, complex layouts and layout thrashing', 'avoid-large-complex-layouts-and-layout-thrashing')],
  },
  {
    id: 'cumulative-layout-shift', term: 'Cumulative Layout Shift', aliases: ['CLS', 'layout shift'], category: c,
    short: 'A Core Web Vitals metric that measures how much visible content moves unexpectedly while a page loads or updates.',
    detail:
      'Layout shifts happen when content that is already visible changes position without user interaction: images without dimensions, late-loading ads, injected banners or font swaps. They make people click the wrong thing.\n\nReserve space with width and height attributes or aspect-ratio, place late content below existing content, and animate with transforms instead of layout properties.',
    example: 'An image without dimensions loads and pushes the paragraph below it down by 200 px.',
    demo: 'layout-shift',
    relatedPatterns: ['skeleton-to-content'], relatedTerms: ['layout', 'reflow', 'skeleton-screen', 'perceived-performance'],
    references: [webdev('Cumulative Layout Shift (CLS)', 'cls'), webdev('Optimize Cumulative Layout Shift', 'optimize-cls')],
  },
  {
    id: 'debouncing', term: 'Debouncing', aliases: ['debounce', 'debounced'], category: c,
    short: 'Delaying a function until a burst of calls has stopped for a given time.',
    detail:
      'Each new call restarts the timer; the function runs only after the input has been quiet for the wait period. It fits events whose final value is what matters, such as typing in a search field or resizing a window.\n\nThe trade-off is latency: nothing happens until the wait expires. A leading-edge variant fires immediately and ignores the following calls.',
    example: 'A search box requests results 250 ms after the last keystroke, not on every key.',
    demo: 'debounce',
    relatedPatterns: ['expandable-search'], relatedTerms: ['throttling', 'perceived-performance', 'frame-budget'],
    references: [],
  },
  {
    id: 'throttling', term: 'Throttling', aliases: ['throttle', 'throttled'], category: c,
    short: 'Limiting a function to run at most once per time interval, however often it is called.',
    detail:
      'A throttled function runs at a steady maximum rate during a continuous stream of events, such as scrolling or pointer movement. Unlike debouncing, it provides regular updates during the burst.\n\nFor visual updates the best throttle is often requestAnimationFrame, which runs at most once per frame.',
    example: 'A scroll listener updates a progress bar at most every 100 ms while the user keeps scrolling.',
    demo: 'debounce',
    relatedPatterns: ['back-to-top', 'sticky-navigation', 'scroll-reveal'], relatedTerms: ['debouncing', 'requestanimationframe', 'frame-budget'],
    references: [],
  },
  {
    id: 'virtualization', term: 'Virtualization', aliases: ['virtual list', 'windowing', 'list virtualization'], category: c,
    short: 'Rendering only the rows that are visible (plus a small buffer) from a very long list.',
    detail:
      'Instead of creating thousands of DOM nodes, a virtualised list keeps a spacer with the full scroll height and renders just the items within the viewport, repositioning them as the user scrolls.\n\nIt lowers memory use and layout cost but complicates find-in-page, anchor links and accessibility, so use it only when the list is large enough to need it.',
    example: 'A list with 10,000 items keeps about 15 rows in the DOM at any time.',
    demo: 'virtual',
    relatedPatterns: ['smooth-scrolling'], relatedTerms: ['lazy-loading', 'intersection-observer', 'frame-budget'],
    references: [webdev('Virtualize large lists with react-window', 'virtualize-long-lists-react-window')],
  },
  {
    id: 'lazy-loading', term: 'Lazy Loading', aliases: ['lazy load', 'lazy-load'], category: c,
    short: 'Deferring the loading of resources until they are needed, usually when they are about to become visible.',
    detail:
      'Images, iframes, routes and components can load on demand. The browser supports it natively for images and iframes with loading="lazy"; for components and routes, dynamic import() and React.lazy do the job.\n\nDo not lazy-load content visible at the first paint, since that delays the most important content. Reserve space to avoid layout shifts when the content arrives.',
    example: '<img src="photo.jpg" loading="lazy" width="640" height="360" alt="…"> loads only when the image nears the viewport.',
    relatedPatterns: ['scroll-reveal', 'skeleton-to-content'], relatedTerms: ['intersection-observer', 'virtualization', 'cumulative-layout-shift', 'perceived-performance'],
    references: [mdn('Lazy loading', 'Web/Performance/Lazy_loading'), webdev('Browser-level image lazy loading', 'browser-level-image-lazy-loading')],
  },
  {
    id: 'jank', term: 'Jank', aliases: ['dropped frames', 'stutter'], category: c,
    short: 'Visible stutter in motion caused by frames that are late or skipped.',
    detail:
      'Jank appears when the browser cannot finish a frame within its budget, so the previous image stays on screen for an extra refresh. Typical causes are long JavaScript tasks, forced layouts, large paints and animations of layout properties.\n\nIt is most noticeable in steady, predictable motion such as scrolling or a sliding panel. Profile with the browser’s performance tools to find which stage exceeds the budget.',
    example: 'A carousel that glides smoothly but hitches whenever an image decodes on the main thread.',
    demo: 'fps',
    relatedPatterns: ['smooth-scrolling'], relatedTerms: ['frame-budget', 'frames-per-second', 'main-thread', 'layout-thrashing'],
    references: [webdev('Rendering performance', 'rendering-performance')],
  },
  {
    id: 'main-thread', term: 'Main Thread', aliases: ['UI thread'], category: c,
    short: 'The browser thread that runs JavaScript, style calculation, layout and painting for a page.',
    detail:
      'Because one thread handles scripts, input events and most rendering work, a long task blocks everything else: clicks wait, and animations that depend on the main thread stall.\n\nAnimations of transform and opacity can run on the compositor instead, which keeps them smooth while the main thread is busy. Break long work into small chunks or move it to a Web Worker.',
    example: 'A 300 ms synchronous calculation freezes a spinner that is animated with JavaScript but not one animated with CSS transform.',
    relatedPatterns: [], relatedTerms: ['compositing', 'jank', 'frame-budget', 'requestanimationframe'],
    references: [mdn('Using Web Workers', 'Web/API/Web_Workers_API/Using_web_workers')],
  },
]
