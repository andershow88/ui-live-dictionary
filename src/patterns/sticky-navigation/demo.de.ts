import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Navigation links
  Overview: 'Übersicht',
  Activity: 'Aktivität',
  Analytics: 'Analyse',
  Settings: 'Einstellungen',
  Primary: 'Hauptnavigation',
  'Dashboard content': 'Dashboard-Inhalt',

  // Sample report
  'Monthly Usage': 'Monatsnutzung',
  'Active Sessions': 'Aktive Sitzungen',
  'API Requests': 'API-Anfragen',
  '2.4 TB': '2,4 TB',
  '1,284': '1.284',
  '86.2k': '86,2 Tsd.',
  // The activity line reads “<name> <what>”: German keeps the name first and the verb at the end.
  'deployed Design System v3.2': 'hat Design System v3.2 bereitgestellt',
  'commented on Product Roadmap.md': 'hat Product Roadmap.md kommentiert',
  'exported Monthly Report.pdf': 'hat Monthly Report.pdf exportiert',
  'invited three teammates': 'hat drei Teammitglieder eingeladen',
  'archived Project Assets': 'hat Project Assets archiviert',
  'rotated the API key': 'hat den API-Schlüssel rotiert',
  Yesterday: 'Gestern',
  'Usage is trending upward across every region, driven mostly by scheduled exports and the new offline sync. Peak load still arrives on Monday mornings.':
    'Die Nutzung steigt in allen Regionen, vor allem durch geplante Exporte und die neue Offline-Synchronisierung. Die Spitzenlast kommt weiterhin am Montagmorgen.',
  'Session length has stayed stable while the number of short sessions has grown, which suggests people are returning more often for quick checks.':
    'Die Sitzungsdauer ist stabil geblieben, während die Zahl kurzer Sitzungen gewachsen ist. Das deutet darauf hin, dass die Leute öfter für einen kurzen Blick zurückkommen.',
  'Most requests are reads. Write traffic is concentrated in a small number of workspaces that use the import tools every night.':
    'Die meisten Anfragen sind Lesezugriffe. Schreibzugriffe konzentrieren sich auf wenige Workspaces, die jede Nacht die Import-Tools nutzen.',
  'December report': 'Dezemberbericht',
  // Card: the headline stays on one line.
  'Insights that keep up with you': 'Einblicke, die Schritt halten',
  'Usage, activity and requests across every workspace, refreshed as they happen.': 'Nutzung, Aktivität und Anfragen aller Workspaces, laufend aktualisiert.',
  'Recent activity': 'Letzte Aktivitäten',
  Summary: 'Zusammenfassung',
  'End of report. Scroll back up to navigate between sections.': 'Ende des Berichts. Scrolle wieder nach oben, um zwischen den Bereichen zu wechseln.',

  // Status pill
  'Scrolling up': 'Scrollt nach oben',
  'Scrolling down': 'Scrollt nach unten',
  'At rest': 'In Ruhe',
  'header hidden': 'Header ausgeblendet',
  'header visible': 'Header sichtbar',

  // Script
  'The header stays pinned while the content scrolls': 'Der Header bleibt angeheftet, während der Inhalt scrollt',
  'It is still there when scrolling back up': 'Beim Zurückscrollen nach oben ist er immer noch da',
  'Always available, always taking space': 'Immer verfügbar, aber immer auf Kosten von Platz',
  'Scrolling down hides the header to give content room': 'Scrollen nach unten blendet den Header aus, um dem Inhalt Platz zu geben',
  'Scrolling up does not bring it back…': 'Scrollen nach oben holt ihn nicht zurück …',
  'It returns only at the top of the content': 'Er kehrt erst am Anfang des Inhalts zurück',
  'The first upward scroll brings it straight back': 'Das erste Scrollen nach oben holt ihn sofort zurück',
  'Pinned again when the reader wants to navigate': 'Wieder angeheftet, sobald man navigieren möchte',
  'After a short scroll the header condenses': 'Nach kurzem Scrollen wird der Header schmaler',
  'The slimmer bar keeps navigation while saving space': 'Die schmalere Leiste behält die Navigation und spart Platz',
  'It expands again at the top': 'Ganz oben wird er wieder größer',
  'The header turns translucent once content passes beneath it': 'Der Header wird durchscheinend, sobald Inhalt unter ihm hindurchläuft',
  'The blurred backdrop keeps context without a heavy bar': 'Der weichgezeichnete Hintergrund bewahrt den Kontext ohne wuchtige Leiste',
  'At the top it is transparent over the hero': 'Ganz oben ist er über dem Hero-Bereich transparent',
  'The header scrolls away with the content': 'Der Header scrollt mit dem Inhalt weg',
  'To navigate, the reader has to scroll all the way back': 'Zum Navigieren muss man ganz zurückscrollen',
  'Only back at the top is the navigation reachable again': 'Erst ganz oben ist die Navigation wieder erreichbar',
  'Scroll down': 'Nach unten scrollen',
  'Scroll up': 'Nach oben scrollen',
  'Back to top': 'Zurück nach oben',
} satisfies Dictionary

export const keep: Keep = [
  // Product name of the sample dashboard and the names of the sample people.
  'Northwind',
  'Maya Chen',
  'Jonas Weber',
  'Priya Nair',
  'Luca Moretti',
  'Sofia Alvarez',
  'Daniel Okafor',
]
