import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  Work: 'Arbeiten',
  About: 'Über uns',
  Contact: 'Kontakt',
  // Cursor labels over media (data-cursor-label), translated where the cursor shows them.
  Play: 'Abspielen',
  View: 'Ansehen',
  'Short film · 12 min': 'Kurzfilm · 12 Min.',
  'Photography · 2025': 'Fotografie · 2025',
  'Illustration · 2026': 'Illustration · 2026',
  'View all projects': 'Alle Projekte ansehen',
  Like: 'Gefällt mir',
  Share: 'Teilen',

  // Script
  Follow: 'Folgen',
  'The system cursor moves without any delay': 'Der Systemzeiger bewegt sich ohne jede Verzögerung',
  'Precise and familiar, and the same everywhere': 'Präzise und vertraut, und überall gleich',
  'Over a link the cursor says nothing about where it leads': 'Über einem Link sagt der Zeiger nichts darüber, wohin er führt',
  'Over media nothing says what a click will do': 'Über Medien sagt nichts, was ein Klick bewirkt',
  'Play, enlarge, open? The cursor does not tell': 'Abspielen, vergrößern, öffnen? Der Zeiger verrät es nicht',
  'An icon button has to be hit exactly': 'Ein Icon-Button muss genau getroffen werden',
  'No pull towards the control and no change of shape': 'Keine Anziehung zum Bedienelement und keine Formänderung',
  'The custom cursor follows the pointer with a spring lag': 'Der eigene Zeiger folgt der Zeigerposition mit federnder Verzögerung',
  'The ring trails the real pointer position': 'Der Ring hängt der echten Zeigerposition hinterher',
  Link: 'Link',
  'Over a link the cursor keeps its size': 'Über einem Link behält der Zeiger seine Größe',
  'Over a link the cursor grows': 'Über einem Link wird der Zeiger größer',
  Media: 'Medien',
  'Over media it grows into a button': 'Über Medien wird er zu einem Button',
  'Over media it becomes a labelled button': 'Über Medien wird er zu einem beschrifteten Button',
  'Without a label, only the shape hints at what a click will do': 'Ohne Beschriftung deutet nur die Form an, was ein Klick bewirkt',
  'The label tells the user what a click will do': 'Die Beschriftung zeigt, was ein Klick bewirkt',
  Magnetic: 'Magnetisch',
  'Over an icon button the cursor takes its shape': 'Über einem Icon-Button übernimmt der Zeiger dessen Form',
  'Without the pull it stays under the pointer': 'Ohne Anziehung bleibt er unter dem Mauszeiger',
  'Near an icon button the cursor snaps onto it': 'In der Nähe eines Icon-Buttons rastet der Zeiger darauf ein',
  'The cursor adopts the shape of the control and is pulled towards its centre': 'Der Zeiger übernimmt die Form des Bedienelements und wird zu seiner Mitte gezogen',
  Leave: 'Verlassen',
} satisfies Dictionary

export const keep: Keep = [
  // Names of the sample studio and of its projects.
  'Studio Nord',
  'Aurora',
  'Harbour Lights',
  'Paper Cities',
]
