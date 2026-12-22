import type { ImplementationExample, PatternDocumentation } from '@/registry/types'
import type { ProgressiveImageConfig } from './index'

export const documentation: PatternDocumentation = {
  overview: {
    whatItIs:
      'Progressive image loading shows a lightweight stand-in for an image (a dominant colour or a tiny blurred version, often called LQIP, low-quality image placeholder) inside a box that already has the image’s final proportions, then crossfades to the full image when it has loaded.',
    howItWorks:
      'The container reserves space with an aspect ratio (or width and height attributes) so that the layout is final from the first paint. A blurred, low-detail placeholder fills the box. When the full image has loaded and decoded, it fades in over the placeholder. Images far below the viewport are not requested at all until the user approaches them (lazy loading), which saves bandwidth for content that may never be seen.',
    trigger: 'Page load for images in view; scrolling for images below the fold.',
    whyUseful:
      'Without a reserved box an image that arrives late pushes the text down while the user is reading (a layout shift). Without a placeholder the box is empty and the image pops in abruptly. The pattern removes both problems and makes slow connections feel calmer.',
    userExperience: 'A soft colour wash with the right proportions appears first, then resolves into the picture while everything around it stays still.',
    commonlyUsed: ['Articles and blogs with hero images', 'Galleries and product listings', 'Social feeds', 'Documentation and marketing pages'],
  },
  technical: {
    animationProperties: ['opacity (crossfade)', 'filter: blur() on the placeholder (static, not animated)'],
    implementationTechniques: [
      'Reserve space: set width and height attributes on the img (the browser derives an aspect ratio from them) or use the CSS aspect-ratio property on the container.',
      'Placeholder: the dominant colour as a background, or a tiny image (for example 20 px wide, embedded as a data URI) scaled up with filter: blur(). Compute it at build or upload time, not in the browser.',
      'Reveal: render the full image above the placeholder with opacity 0, and set it to 1 in the image’s load event (use img.decode() where available to avoid a jank on first paint). Remove the placeholder afterwards.',
      'Lazy loading: use loading="lazy" on below-the-fold img elements, and avoid it on the image most likely to be the largest above-the-fold content. For custom behaviour use an IntersectionObserver with a root margin so loading starts slightly before the image enters the viewport.',
      'Always keep the real image’s alt text on the img element; the placeholder is decorative.',
      'In this demo the images are inline SVG scenes generated locally and loading is simulated with timers; no network is used.',
    ],
    suggestedTiming: 'Crossfade 300–600 ms. Blur radius of the placeholder roughly 12–30 px, scaled slightly (about 1.1–1.2) so blurred edges stay outside the box.',
    suggestedEasing: 'ease-out for the fade.',
    performance: [
      'A fixed, reserved box prevents layout shift; opacity is compositor-friendly.',
      'Keep placeholders tiny (a colour or a few hundred bytes) and blur them with CSS rather than shipping large blurred files.',
      'Lazy-load below-the-fold images; do not lazy-load the main above-the-fold image.',
      'Prefer responsive images (srcset and sizes) so the file matches the display size.',
    ],
    accessibility: [
      'The final image has a meaningful alt text (or alt="" if it is decorative). The placeholder is aria-hidden.',
      'Optionally announce completion for important images through a polite live region; usually this is unnecessary for decorative content.',
      'Respect prefers-reduced-motion: use a very short fade or none.',
      'Do not rely on the placeholder alone to convey content; it is only a stand-in.',
    ],
    compatibility: [
      'The loading attribute and CSS aspect-ratio are available in current browsers; feature-detect and fall back to eager loading and explicit width/height where needed.',
    ],
  },
  bestPractices: {
    whenToUse: ['Images whose size is known in advance', 'Image-heavy pages and galleries', 'Connections where images can take noticeable time'],
    whenNotToUse: ['Tiny icons that load instantly', 'The single most important above-the-fold image where a plain, early request is better than lazy loading', 'Images whose dimensions are unknown and cannot be reserved'],
    recommendedBehavior: [
      'Always reserve the box with width/height or aspect-ratio.',
      'Use a placeholder that resembles the image’s dominant colours.',
      'Lazy-load only images below the fold.',
      'Keep the transition short and consistent across the page.',
    ],
    commonMistakes: [
      'No reserved space, so loaded images push the text down (layout shift)',
      'Lazy-loading the hero image, which delays the most visible content',
      'Heavy placeholders that cost as much as a small image',
      'Forgetting alt text on the final image',
    ],
    mobile: ['Use responsive image sources and a slightly larger root margin on slow connections so images are ready as the user scrolls.'],
    reducedMotion: 'The crossfade is shortened to about 120 ms, which still avoids an abrupt swap; the placeholder stays blurred, which is a static treatment, and the reserved box guarantees that nothing moves.',
  },
  useCases: [
    { context: 'Editorial', example: 'A hero photograph appears from a blurred colour wash while the article text stays in place.' },
    { context: 'E-commerce', example: 'Product grids reserve every tile so the page does not jump while thumbnails load.' },
    { context: 'Galleries', example: 'Images below the fold are requested as the user scrolls toward them.' },
  ],
  references: [
    { title: 'The Image Embed element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/img', source: 'MDN' },
    { title: 'Browser-level image lazy-loading for the web', url: 'https://web.dev/articles/browser-level-image-lazy-loading', source: 'web.dev' },
    { title: 'Cumulative Layout Shift (CLS)', url: 'https://web.dev/articles/cls', source: 'web.dev' },
    { title: 'aspect-ratio', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio', source: 'MDN' },
    { title: 'Intersection Observer API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API', source: 'MDN' },
  ],
}

export function implementation(config: ProgressiveImageConfig): ImplementationExample[] {
  const { blur, fade, lazy } = config
  return [
    {
      id: 'html-css',
      label: 'HTML + CSS',
      language: 'html',
      explanation: 'A reserved box, a blurred placeholder and the real image that fades in on load. Width and height attributes plus aspect-ratio keep the layout stable.',
      code: `<figure class="pic" style="aspect-ratio: 16 / 9; --dominant: #a9cfe6">
  <div class="pic__placeholder" aria-hidden="true"></div>
  <img
    src="/photos/coast.jpg"
    width="1600" height="900"
    alt="Cliffs above a calm sea at sunrise"
    ${lazy ? 'loading="lazy"' : 'loading="eager"'} decoding="async"
  />
</figure>
<!-- Without JavaScript the picture must still show. -->
<noscript><style>.pic img { opacity: 1 }</style></noscript>
<script type="module">
  // addEventListener instead of an inline onload attribute: it also works under a strict Content-Security-Policy
  // (serve this as a file there), and the complete check covers an image that came from the cache before this ran.
  for (const img of document.querySelectorAll('.pic img')) {
    if (img.complete) img.dataset.loaded = ''
    else img.addEventListener('load', () => (img.dataset.loaded = ''), { once: true })
  }
</script>

<style>
.pic { position: relative; overflow: hidden; border-radius: 12px; background: var(--dominant); }
.pic img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity ${fade}ms ease-out; }
.pic img[data-loaded] { opacity: 1; }
.pic__placeholder {
  position: absolute; inset: 0;
  background: var(--dominant) url("data:image/jpeg;base64,REPLACE_WITH_THUMBNAIL_BASE64") center / cover;
  filter: blur(${blur}px);
  transform: scale(1.2);
}
@media (prefers-reduced-motion: reduce) { .pic img { transition-duration: 120ms; } }
</style>`,
      notes: ['Replace REPLACE_WITH_THUMBNAIL_BASE64 with a JPEG about 20 px wide, base64-encoded; create it and the dominant colour when the image is uploaded or built, not in the browser.', 'The script checks img.complete because a cached image may be loaded before the listener is attached.'],
    },
    {
      id: 'react',
      label: 'React + TypeScript',
      language: 'tsx',
      explanation: 'A reusable component that reserves the box, shows the placeholder and fades the image in. Lazy loading is delegated to the browser.',
      code: `import { useRef, useState } from 'react'

type Props = { src: string; alt: string; width: number; height: number; dominant: string; thumb?: string }

export function ProgressiveImage({ src, alt, width, height, dominant, thumb }: Props) {
  const [loaded, setLoaded] = useState(false)
  const ref = useRef<HTMLImageElement>(null)

  return (
    <div style={{ position: 'relative', overflow: 'hidden', aspectRatio: \`\${width} / \${height}\`, background: dominant }}>
      <div
        aria-hidden
        style={{
          position: 'absolute', inset: 0,
          background: thumb ? \`url(\${thumb}) center / cover\` : dominant,
          filter: 'blur(${blur}px)', transform: 'scale(1.2)',
          opacity: loaded ? 0 : 1, transition: 'opacity ${fade}ms ease-out',
        }}
      />
      <img
        ref={(node) => { ref.current = node; if (node?.complete) setLoaded(true) }}
        src={src} alt={alt} width={width} height={height}
        loading="${lazy ? 'lazy' : 'eager'}" decoding="async"
        onLoad={() => setLoaded(true)}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: loaded ? 1 : 0, transition: 'opacity ${fade}ms ease-out' }}
      />
    </div>
  )
}`,
      notes: ['For the hero image above the fold pass loading="eager" (and consider fetchpriority="high").'],
    },
  ]
}

export function prompt(config: ProgressiveImageConfig): string {
  const { blur, fade, loadTime, lazy } = config
  return `Implement progressive image loading (blur-up / LQIP) for an article with a hero image and a two-column gallery.

Layout
- Every image sits in a box with a reserved aspect ratio (16:9 for the hero, 4:3 for gallery images) so that no layout shift occurs when images load. The text below must never move.

Placeholder and reveal
- Show a placeholder first: the image’s dominant colour with soft colour blobs, blurred by ${blur}px and scaled to 1.2 so blurred edges stay hidden. It is decorative (aria-hidden).
- When the full image has loaded (simulated here after about ${loadTime} ms, slightly different per image), crossfade: image opacity 0 → 1 and placeholder opacity 1 → 0 over ${fade} ms with ease-out.
- ${lazy ? 'Lazy loading: only the hero loads immediately. Images below the fold start loading when they get close to the viewport of the article’s own scroll container (IntersectionObserver with that container as root). Show which images are not yet requested.' : 'Eager loading: every image starts loading immediately.'}
- Generate the images locally (inline SVG scenes); never fetch remote images.
- The baseline to avoid: no reserved space and no placeholder, so images pop in late and push the text down. Measure and show how many pixels the content below moved.

Accessibility and performance
- Give every final image a meaningful alt text. Announce nothing for decorative placeholders.
- With prefers-reduced-motion: reduce, shorten the crossfade to about 120 ms.
- Animate opacity only; keep placeholders tiny.

Final result: a stable page where images resolve from soft colour into detail without anything jumping.`
}
