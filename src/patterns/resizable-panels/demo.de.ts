import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Pane names (Explorer is the established German name of the panel in code editors)
  Explorer: 'Explorer',
  Preview: 'Vorschau',
  Editor: 'Editor',
  'File explorer': 'Datei-Explorer',
  'Resize explorer': 'Größe des Explorers ändern',
  'Resize preview': 'Größe der Vorschau ändern',
  '{pane} collapsed': '{pane} eingeklappt',
  '{pane} {size} pixels wide': '{pane} {size} Pixel breit',
  Collapsed: 'Eingeklappt',
  'Explorer {left} px · Preview {right} px': 'Explorer {left} px · Vorschau {right} px',
  'Welcome back to Aurora.': 'Willkommen zurück bei Aurora.',
  'Drag a separator, focus it and use the arrow keys, press Enter to collapse or restore, double-click to reset.':
    'Ziehe eine Trennleiste oder fokussiere sie und nutze die Pfeiltasten; drücke Enter zum Einklappen oder Wiederherstellen, doppelklicke zum Zurücksetzen.',
  'Fixed columns: nothing can be resized, so content that needs more room is simply clipped.':
    'Feste Spalten: Nichts lässt sich in der Größe ändern, daher wird Inhalt, der mehr Platz braucht, einfach abgeschnitten.',

  // Script
  Drag: 'Ziehen',
  'The line between the columns cannot be dragged': 'Die Linie zwischen den Spalten lässt sich nicht ziehen',
  'No handle and nothing that answers: it is only a border': 'Kein Griff und nichts, was reagiert: Es ist nur ein Rahmen',
  'Whatever the task needs, every column keeps its width': 'Was die Aufgabe auch braucht, jede Spalte behält ihre Breite',
  'The file list cannot make room for the editor': 'Die Dateiliste kann dem Editor keinen Platz machen',
  'From the keyboard there is nothing to reach': 'Per Tastatur gibt es nichts zu erreichen',
  'Drag the separator to give the editor more or less room': 'Die Trennleiste ziehen, um dem Editor mehr oder weniger Platz zu geben',
  'The separator highlights while it is held, and a badge shows the size': 'Die Trennleiste wird hervorgehoben, solange sie gehalten wird, und ein Badge zeigt die Größe',
  Collapse: 'Einklappen',
  Limit: 'Grenze',
  'The separator highlights while it is held': 'Die Trennleiste wird hervorgehoben, solange sie gehalten wird',
  'Dragging stops at the minimum width': 'Das Ziehen endet bei der Mindestbreite',
  'However far the separator is pulled, the panel keeps its minimum width': 'Wie weit die Trennleiste auch gezogen wird, der Bereich behält seine Mindestbreite',
  'From the keyboard: Enter collapses, arrow keys resize': 'Per Tastatur: Enter klappt ein, die Pfeiltasten ändern die Größe',
  'Dragging past the minimum snaps the panel shut': 'Über das Minimum hinaus gezogen, schnappt der Bereich zu',
  'Below the collapse threshold the panel closes completely': 'Unterhalb der Einklappschwelle schließt sich der Bereich vollständig',
  Keyboard: 'Tastatur',
  'From the keyboard: Enter restores, arrow keys resize': 'Per Tastatur: Enter stellt wieder her, die Pfeiltasten ändern die Größe',
  'Separators are focusable with role="separator" and live aria-valuenow': 'Trennleisten sind fokussierbar, mit role="separator" und laufend aktualisiertem aria-valuenow',
} satisfies Dictionary

export const keep: Keep = [
  // File and folder names, the editor's language mode and the dev-server URL.
  'App.tsx',
  'Greeting.tsx',
  'index.css',
  'utils.ts',
  'package.json',
  'src',
  'TypeScript React',
  'localhost:5173',
  // The code in the editor and its rendered output in the preview (code stays English).
  'import',
  '{ useState }',
  'from',
  "'react'",
  'export function',
  'Greeting()',
  'const',
  "[name] = useState('Aria')",
  'return',
  '<h1>Hello, {name}</h1>',
  'Hello, Aria',
]
