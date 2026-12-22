import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'Monthly Usage': 'Monatsnutzung',
  'Active Sessions': 'Aktive Sitzungen',
  'API Requests': 'API-Anfragen',
  '84.2k': '84,2 Tsd.',
  '1,284': '1.284',
  '2.1M': '2,1 Mio.',
  'Updated 2 hours ago · 2.4 MB': 'Aktualisiert vor 2 Std. · 2,4 MB',
  'Updated yesterday · 18.7 MB': 'Gestern aktualisiert · 18,7 MB',
  'Updated 3 days ago · 42 items': 'Aktualisiert vor 3 Tagen · 42 Elemente',
  'Maintained by Mara Lindqvist': 'Betreut von Mara Lindqvist',
  'Project overview': 'Projektübersicht',
  Reload: 'Neu laden',

  // Step Through
  'Request sent': 'Anfrage gesendet',
  'While the data is on its way the interface shows placeholder shapes with a gentle shimmer, so the user sees that something is happening.':
    'Während die Daten unterwegs sind, zeigt die Oberfläche Platzhalterformen mit einem sanften Schimmer, damit sichtbar ist, dass etwas passiert.',
  'Same geometry': 'Gleiche Geometrie',
  'Every placeholder has the exact size of the content it stands for. The dashed outlines show that the real content already occupies these boxes.':
    'Jeder Platzhalter hat genau die Größe des Inhalts, für den er steht. Die gestrichelten Umrisse zeigen, dass der echte Inhalt diese Flächen bereits einnimmt.',
  'First block arrives': 'Erster Block kommt an',
  'The header’s placeholder crossfades into the real header. Nothing around it moves.': 'Der Platzhalter des Kopfbereichs blendet in den echten Kopfbereich über. Ringsum bewegt sich nichts.',
  'Staggered handoff': 'Gestaffelte Übergabe',
  'The remaining blocks follow one after another, each delayed a little more than the last, so the eye can follow the update top to bottom.':
    'Die übrigen Blöcke folgen nacheinander, jeder etwas später als der vorige, sodass das Auge der Aktualisierung von oben nach unten folgen kann.',
  Settled: 'Abgeschlossen',
  'The placeholders are gone and the page has not shifted: the layout was the same before and after.':
    'Die Platzhalter sind verschwunden, und die Seite hat sich nicht verschoben: Das Layout war vorher und nachher dasselbe.',

  // Script
  Loading: 'Laden',
  'A spinner says “wait”, but not what is coming': 'Ein Spinner sagt „Warte“, aber nicht, was kommt',
  'The skeleton already shows where the content will be': 'Das Skeleton zeigt bereits, wo der Inhalt stehen wird',
  'The spinner box is much smaller than the content that will replace it': 'Die Spinner-Box ist viel kleiner als der Inhalt, der sie ersetzen wird',
  'Every placeholder has the exact size of the content it stands for': 'Jeder Platzhalter hat genau die Größe des Inhalts, für den er steht',
  Handoff: 'Übergabe',
  'The content appears at once and everything jumps': 'Der Inhalt erscheint auf einen Schlag, und alles springt',
  'Every placeholder crossfades into real content at the same time': 'Alle Platzhalter blenden gleichzeitig in echten Inhalt über',
  'Each placeholder crossfades into real content, one after another': 'Jeder Platzhalter blendet nacheinander in echten Inhalt über',
  'The panel grows and its edges move: a layout shift': 'Das Panel wächst, und seine Ränder bewegen sich: eine Layoutverschiebung',
  'Without a stagger, everything changes at once': 'Ohne Versatz ändert sich alles auf einmal',
  'Staggered crossfades guide the eye from top to bottom': 'Gestaffelte Überblendungen führen das Auge von oben nach unten',
  'The page has shifted while the user was looking at it': 'Die Seite hat sich verschoben, während sie betrachtet wurde',
  'The page never changed size: no layout shift': 'Die Seite hat nie ihre Größe geändert: keine Layoutverschiebung',
} satisfies Dictionary

export const keep: Keep = [
  // Product name and the names of sample files and folders.
  'Aurora Design System',
  'Monthly Report.pdf',
  'Design System.fig',
  'Project Assets',
]
