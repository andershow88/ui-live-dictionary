import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Tab labels. The card shows four of them in one row (300 px): “Analyse” and “Optionen” are the short words
  // that keep the row as wide as the English one.
  Overview: 'Übersicht',
  Activity: 'Aktivität',
  Analytics: 'Analyse',
  Notifications: 'Mitteilungen',
  Settings: 'Optionen',
  'Workspace sections': 'Workspace-Bereiche',

  'Workspace overview': 'Workspace-Übersicht',
  'A summary of this week across all projects.': 'Eine Zusammenfassung dieser Woche über alle Projekte.',
  'Active projects': 'Aktive Projekte',
  'Open tasks': 'Offene Aufgaben',
  'Due this week': 'Fällig diese Woche',
  'Recent activity': 'Letzte Aktivitäten',
  'Latest changes from your team.': 'Die neuesten Änderungen deines Teams.',
  'Maya updated Design System.fig': 'Maya hat Design System.fig aktualisiert',
  '2 min ago': 'vor 2 Min.',
  'Leo commented on Product Roadmap.md': 'Leo hat Product Roadmap.md kommentiert',
  '18 min ago': 'vor 18 Min.',
  'Build 482 deployed': 'Build 482 bereitgestellt',
  '1 h ago': 'vor 1 Std.',
  'Usage analytics': 'Nutzungsanalyse',
  'Traffic and engagement for the last 30 days.': 'Zugriffe und Interaktion der letzten 30 Tage.',
  'Active Sessions': 'Aktive Sitzungen',
  '8,214': '8.214',
  'API Requests': 'API-Anfragen',
  '1.2M': '1,2 Mio.',
  'Storage Used': 'Belegter Speicher',
  '64%': '64 %',
  'Choose what you are notified about.': 'Lege fest, worüber du benachrichtigt wirst.',
  'Mentions and replies': 'Erwähnungen und Antworten',
  On: 'An',
  'Weekly digest': 'Wöchentliche Zusammenfassung',
  'Product updates': 'Produktneuigkeiten',
  Off: 'Aus',
  'Workspace settings': 'Workspace-Einstellungen',
  'Manage members, billing and integrations.': 'Verwalte Mitglieder, Abrechnung und Integrationen.',
  Members: 'Mitglieder',
  Plan: 'Tarif',
  Integrations: 'Integrationen',
  '5 connected': '5 verbunden',

  // Script
  Click: 'Klick',
  'Select a tab with the pointer': 'Wähle einen Tab mit dem Zeiger aus',
  'The highlight disappears on one tab and appears on the other': 'Die Hervorhebung verschwindet auf dem einen Tab und erscheint auf dem anderen',
  'However far the jump, it looks the same': 'Wie weit der Sprung auch ist, er sieht gleich aus',
  'Nothing shows where the selection came from': 'Nichts zeigt, woher die Auswahl kam',
  'The same jump from the keyboard; only the selected tab is in the Tab order': 'Derselbe Sprung per Tastatur; nur der ausgewählte Tab ist in der Tab-Reihenfolge',
  'One indicator element glides to the new tab — it is not recreated': 'Ein einziges Indikator-Element gleitet zum neuen Tab – es wird nicht neu erzeugt',
  'Variable widths': 'Unterschiedliche Breiten',
  'Equal widths': 'Gleiche Breiten',
  'With equal widths only the position changes': 'Bei gleichen Breiten ändert sich nur die Position',
  'The indicator also resizes to fit each label': 'Der Indikator passt seine Breite auch an jede Beschriftung an',
  'A long jump uses the same spring': 'Ein weiter Sprung nutzt dieselbe Feder',
  'A long jump uses the same spring — width and position settle together': 'Ein weiter Sprung nutzt dieselbe Feder – Breite und Position kommen gemeinsam zur Ruhe',
  Keyboard: 'Tastatur',
  'Arrow keys move focus and selection (roving tabindex)': 'Pfeiltasten bewegen Fokus und Auswahl (Roving Tabindex)',
  'Keyboard users get the same motion; only the selected tab is in the Tab order': 'Tastaturnutzer sehen dieselbe Bewegung; nur der ausgewählte Tab ist in der Tab-Reihenfolge',
} satisfies Dictionary

export const keep: Keep = [
  // Name of the pricing plan, the same in both languages.
  'Team',
]
