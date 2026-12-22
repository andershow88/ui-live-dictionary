import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Feature cards. The soft hyphens (\u00AD) let the long compounds break inside the narrow card preview.
  'Real-time sync': 'Echtzeit-Sync',
  'Changes appear for everyone within milliseconds.': 'Änderungen erscheinen für alle innerhalb von Millisekunden.',
  'Version history': 'Versions\u00ADverlauf',
  'Restore any earlier state of a document.': 'Stelle jeden früheren Stand eines Dokuments wieder her.',
  'Team permissions': 'Teamrechte',
  'Control who can view, comment or edit.': 'Lege fest, wer ansehen, kommentieren oder bearbeiten darf.',
  'Usage analytics': 'Nutzungs\u00ADanalyse',
  'See which features your team relies on.': 'Sieh, auf welche Funktionen dein Team setzt.',
  'API access': 'API-Zugriff',
  'Automate workflows with scoped tokens.': 'Automatisiere Abläufe mit eingeschränkten Tokens.',
  'Audit log': 'Audit-Log',
  'A searchable record of every change.': 'Ein durchsuchbares Protokoll jeder Änderung.',

  Platform: 'Plattform',
  'Everything your team needs': 'Alles, was dein Team braucht',
  '--x / --y relative to the nearest card': '--x / --y relativ zur nächsten Karte',
  'Reduced motion: the card under the pointer is highlighted, no moving light': 'Reduzierte Bewegung: Die Karte unter dem Zeiger wird hervorgehoben, kein bewegtes Licht',
  'No pointer-reactive light — cards stay static': 'Kein Licht, das auf den Zeiger reagiert – die Karten bleiben statisch',

  // Script
  Enter: 'Eintreten',
  'The pointer enters the feature grid': 'Der Zeiger bewegt sich in das Raster der Funktionen',
  'The card under the pointer looks like all the others': 'Die Karte unter dem Zeiger sieht aus wie alle anderen',
  'The pointer crosses the cards; nothing follows it': 'Der Zeiger fährt über die Karten; nichts folgt ihm',
  'No tint, no edge, no light: the grid does not react': 'Keine Tönung, kein Rand, kein Licht: Das Raster reagiert nicht',
  'Leaving the grid changes nothing either': 'Auch beim Verlassen ändert sich nichts',
  'A radial gradient is centred on the pointer inside each card': 'In jeder Karte ist ein radialer Verlauf auf den Zeiger zentriert',
  Follow: 'Folgen',
  'The light follows the pointer across card boundaries': 'Das Licht folgt dem Zeiger über die Kartengrenzen hinweg',
  'Neighbouring cards catch the edge of the light': 'Benachbarte Karten fangen den Rand des Lichts auf',
  Explore: 'Erkunden',
  Leave: 'Verlassen',
  'Leaving the grid fades the light out': 'Beim Verlassen des Rasters blendet das Licht aus',
} satisfies Dictionary

export const keep: Keep = []
