import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Reveal types (buttons and chapter marks)
  Horizontal: 'Horizontal',
  Vertical: 'Vertikal',
  Circular: 'Kreis',
  Diagonal: 'Diagonal',
  Text: 'Text',

  // Banner
  'Release 4.2': 'Version 4.2',
  'Faster builds,': 'Schnellere Builds,',
  'fewer surprises,': 'weniger Pannen,',
  'every release.': 'jedes Release.',
  'Incremental compilation and smarter caching cut the median build from 94 to 31 seconds.':
    'Inkrementelles Kompilieren und klügeres Caching senken die mediane Build-Dauer von 94 auf 31 Sekunden.',
  'Read the changelog': 'Changelog lesen',
  'Build summary': 'Build-Übersicht',
  'Build time': 'Build-Zeit',
  'Cache hits': 'Cache-Hits',
  'Bundle size': 'Bundle-Größe',
  '{value}%': '{value} %',
  Replay: 'Wiederholen',

  // Script
  'The banner is revealed through a horizontal gradient mask': 'Das Banner wird durch eine horizontale Verlaufsmaske aufgedeckt',
  'Vertical: the region grows from bottom to top': 'Vertikal: Der Bereich wächst von unten nach oben',
  'Circular: a radial-gradient mask grows from the top-left corner': 'Kreis: Eine Radialverlauf-Maske wächst aus der oberen linken Ecke',
  'Circular: a radial-gradient mask grows from the centre': 'Kreis: Eine Radialverlauf-Maske wächst aus der Mitte',
  'Circular: clip-path circle() grows from the top-left corner': 'Kreis: clip-path circle() wächst aus der oberen linken Ecke',
  'Diagonal: a gradient mask sweeps across the corner': 'Diagonal: Eine Verlaufsmaske wischt über die Ecke hinweg',
  'The banner is revealed through a horizontal clipping region': 'Das Banner wird durch einen horizontalen Beschneidungsbereich aufgedeckt',
  'A mask-image gradient feathers the edge of the reveal': 'Ein mask-image-Verlauf lässt die Kante weich auslaufen',
  'clip-path: inset() hides the part that has not been revealed yet': 'clip-path: inset() verbirgt den Teil, der noch nicht aufgedeckt ist',
  'Vertical: the region grows from top to bottom': 'Vertikal: Der Bereich wächst von oben nach unten',
  'Circular: clip-path circle() grows from the centre': 'Kreis: clip-path circle() wächst aus der Mitte',
  'Diagonal: a polygon sweeps across the corner': 'Diagonal: Ein Polygon wischt über die Ecke hinweg',
  'The banner is simply there': 'Das Banner ist einfach da',
  'No direction, no moment of arrival': 'Keine Richtung, kein Moment der Ankunft',
  'Vertical: no difference': 'Vertikal: kein Unterschied',
  'Circular: no difference either': 'Kreis: auch hier kein Unterschied',
  'Diagonal: the same again': 'Diagonal: wieder dasselbe',
  'Text: all lines are there at once': 'Text: Alle Zeilen sind auf einmal da',
  'Nothing leads the eye through the lines': 'Nichts führt das Auge durch die Zeilen',
  'Text reveal: each line rises out of its own mask': 'Text: Jede Zeile steigt aus ihrer eigenen Maske auf',
  'All lines start together; every line clips its own text': 'Alle Zeilen starten gemeinsam; jede Zeile beschneidet ihren eigenen Text',
  'Lines start {stagger} ms apart; every line clips its own text': 'Die Zeilen starten im Abstand von {stagger} ms; jede Zeile beschneidet ihren eigenen Text',
} satisfies Dictionary

export const keep: Keep = []
