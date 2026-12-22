import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Feature cards (title, text)
  'Faster builds': 'Schnellere Builds',
  'Incremental compilation reuses cached modules between runs.': 'Inkrementelles Kompilieren verwendet zwischengespeicherte Module über Läufe hinweg wieder.',
  'Live collaboration': 'Live-Zusammenarbeit',
  'See teammates’ cursors and edits as they happen.': 'Sieh die Zeiger und Änderungen deines Teams in Echtzeit.',
  'Audit log': 'Audit-Log',
  'Every permission change is recorded and exportable.': 'Jede Änderung an Berechtigungen wird protokolliert und ist exportierbar.',
  'Unified search': 'Zentrale Suche',
  'Find files, people and commands from one place.': 'Finde Dateien, Personen und Befehle an einer Stelle.',
  'Adaptive appearance': 'Adaptives Aussehen',
  'The interface follows your system theme automatically.': 'Die Oberfläche folgt automatisch dem Erscheinungsbild deines Systems.',
  'Offline mode': 'Offlinemodus',
  'Keep working without a connection and sync on return.': 'Arbeite ohne Verbindung weiter und synchronisiere, sobald sie zurück ist.',
  'Keyboard shortcuts': 'Tastenkürzel',
  'Every action is reachable without leaving the keys.': 'Jede Aktion ist erreichbar, ohne die Tastatur zu verlassen.',
  Webhooks: 'Webhooks',
  'Send events to your own services with signed payloads.': 'Sende Ereignisse mit signierten Payloads an deine eigenen Dienste.',
  'Scheduled reports': 'Geplante Berichte',
  'Deliver weekly summaries to any inbox or channel.': 'Sende wöchentliche Zusammenfassungen in jedes Postfach oder jeden Kanal.',
  'Team roles': 'Teamrollen',
  'Grant exactly the access each person needs.': 'Gib jeder Person genau den Zugriff, den sie braucht.',

  'Release notes': 'Versionshinweise',
  'What’s new': 'Neuigkeiten',
  'Ten improvements shipped this quarter, from faster builds to finer access control.':
    'Zehn Verbesserungen sind in diesem Quartal erschienen, von schnelleren Builds bis zu feinerer Zugriffskontrolle.',
  'Ready to upgrade?': 'Bereit zum Upgrade?',
  'Read the guide': 'Anleitung lesen',
  'Revealed {revealed} / {total}': 'Eingeblendet: {revealed} / {total}',

  // Script
  'Initial view': 'Ausgangsansicht',
  'All content is simply present, whether or not it is in view': 'Alle Inhalte sind einfach da, ob sie im sichtbaren Bereich liegen oder nicht',
  'Content inside the viewport is revealed; the rest stays hidden': 'Inhalte im sichtbaren Bereich werden eingeblendet; der Rest bleibt verborgen',
  'Elements that appear together are revealed at the same time': 'Elemente, die gemeinsam in Sicht kommen, erscheinen gleichzeitig',
  'Elements that appear together are staggered in reading order': 'Elemente, die gleichzeitig erscheinen, werden in Lesereihenfolge gestaffelt',
  'Scroll down': 'Nach unten scrollen',
  'New content arrives with no sense of progression': 'Neue Inhalte erscheinen ohne jedes Gefühl von Fortschritt',
  'Scrolling brings new elements past the visibility threshold': 'Scrollen bringt neue Elemente über die Sichtbarkeitsschwelle',
  'Each element is revealed the moment enough of it is visible': 'Jedes Element wird eingeblendet, sobald genug davon sichtbar ist',
  'Scroll back': 'Zurückscrollen',
  'Re-enter': 'Wiedereintritt',
  'Scrolling back changes nothing': 'Zurückscrollen ändert nichts',
  'Revealed elements stay in place when scrolling back': 'Eingeblendete Elemente bleiben beim Zurückscrollen an ihrem Platz',
  'Elements hide again when they leave and animate on re-entry': 'Elemente verschwinden beim Verlassen wieder und animieren beim Wiedereintritt erneut',
} satisfies Dictionary

export const keep: Keep = [
  // Product name and version of the sample release notes.
  'Meridian 4.2',
]
