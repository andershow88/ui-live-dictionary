import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Layout names (identifiers in the code, shown through t) and the slider's value text
  Stacked: 'Gestapelt',
  Compact: 'Kompakt',
  Horizontal: 'Horizontal',
  '{width} pixels, stacked layout': '{width} Pixel, gestapeltes Layout',
  '{width} pixels, compact layout': '{width} Pixel, kompaktes Layout',
  '{width} pixels, horizontal layout': '{width} Pixel, horizontales Layout',
  '{width} pixels, viewport queries': '{width} Pixel, Viewport-Queries',

  Width: 'Breite',
  'Active layout': 'Aktives Layout',
  'Viewport queries': 'Viewport-Queries',
  '4.8 · 312 reviews': '4,8 · 312 Bewertungen',
  'Warm, dimmable LED light on a weighted base with a fully adjustable arm. Fits any desk without clamps.':
    'Warmes, dimmbares LED-Licht auf einem beschwerten Fuß mit voll verstellbarem Arm. Passt ohne Klemmen auf jeden Schreibtisch.',
  Dimmable: 'Dimmbar',
  Aluminium: 'Aluminium',
  '$84.00': '84,00 $',
  'Add to cart': 'In den Korb',
  'Container width': 'Containerbreite',
  'The layout follows the browser window, so the card cannot adapt to the room it is given.':
    'Das Layout folgt dem Browserfenster, daher kann sich die Karte nicht an den Platz anpassen, den sie bekommt.',
  'Drag the handle, or focus it and use the arrow keys. The card follows its container, not the window.':
    'Zieh den Griff oder fokussiere ihn und nutze die Pfeiltasten. Die Karte folgt ihrem Container, nicht dem Fenster.',

  // Script
  Wide: 'Breit',
  'The card sits in a wide container and uses its horizontal layout': 'Die Karte sitzt in einem breiten Container und nutzt ihr horizontales Layout',
  'The card measures its container, not the window': 'Die Karte misst ihren Container, nicht das Fenster',
  Narrow: 'Schmal',
  'Dragging the handle shrinks the container only': 'Das Ziehen am Griff verkleinert nur den Container',
  'The card starts in the widest container this range allows': 'Die Karte beginnt im breitesten Container dieses Bereichs',
  'Below the first breakpoint the media moves on top: a compact layout': 'Unter dem ersten Umbruchpunkt rückt das Bild nach oben: ein kompaktes Layout',
  'Narrower still: the stacked layout drops the description': 'Noch schmaler: Das gestapelte Layout lässt die Beschreibung weg',
  'Wide again': 'Wieder breit',
  'The card asks for the width of the window, not of its container': 'Die Karte fragt nach der Breite des Fensters, nicht nach der ihres Containers',
  'The window is as wide as before, so the layout stays': 'Das Fenster ist so breit wie vorher, also bleibt das Layout',
  'Picture and text are squeezed into the width that is left': 'Bild und Text werden in die verbliebene Breite gezwängt',
  'Widening the container gives the card its room back': 'Wird der Container breiter, hat die Karte wieder ihren Platz',
  'Widening the container brings the layouts back': 'Wird der Container breiter, kehren die Layouts zurück',
} satisfies Dictionary

export const keep: Keep = [
  // Sample product name.
  'Arc Desk Lamp',
]
