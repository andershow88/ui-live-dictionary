import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Feed entries: an area and what happened to it, shown as a headline (“Suchindex: Latenz wieder normal”).
  '{area} {event}': '{area}: {event}',
  'Billing API': 'Abrechnungs-API',
  'Search index': 'Suchindex',
  'Mobile app 4.8': 'Mobile App 4.8',
  'Export service': 'Exportdienst',
  Webhooks: 'Webhooks',
  Dashboard: 'Dashboard',
  'Auth service': 'Auth-Dienst',
  Notifications: 'Benachrichtigungen',
  'latency is back to normal': 'Latenz wieder normal',
  'shipped to all workspaces': 'für alle Workspaces ausgerollt',
  'scheduled maintenance completed': 'geplante Wartung abgeschlossen',
  'got a new rate limit': 'neues Rate Limit',
  'is now in public beta': 'jetzt in der öffentlichen Beta',
  'fixed an intermittent timeout': 'sporadischen Timeout behoben',
  'added audit log entries': 'Audit-Log-Einträge hinzugefügt',
  'moved to the new region': 'in die neue Region umgezogen',
  '{minutes} min ago': 'vor {minutes} Min.',
  '{hours} h ago': 'vor {hours} Std.',

  'Platform updates': 'Plattform-Updates',
  '{count} of {total}': '{count} von {total}',
  'Page {page} of {pages}': 'Seite {page} von {pages}',
  'Page {page} of {pages}.': 'Seite {page} von {pages}.',
  '{added} more updates loaded. Showing {next} of {total}.': '{added} weitere Updates geladen. {next} von {total} werden angezeigt.',
  'Loading page…': 'Seite wird geladen…',
  'Load more updates': 'Weitere Updates laden',
  'You’re all caught up — {total} updates': 'Du hast alles gesehen – {total} Updates',
  'Status page · Changelog': 'Statusseite · Changelog',
  Subscribe: 'Abonnieren',
  Pagination: 'Seitennavigation',
  'Previous page': 'Vorherige Seite',
  'Next page': 'Nächste Seite',
  'Page {n}': 'Seite {n}',

  // Script
  'Numbered pagination: each page is a separate view': 'Nummerierte Seiten: Jede Seite ist eine eigene Ansicht',
  'The list empties, then the next page replaces it': 'Die Liste leert sich, dann ersetzt die nächste Seite sie',
  'Every page costs a click, and the position in the list is lost': 'Jede Seite kostet einen Klick, und die Position in der Liste geht verloren',
  Scroll: 'Scrollen',
  'Scroll to the end of the loaded items': 'Scrolle bis zum Ende der geladenen Einträge',
  'The sentinel enters the scroll container: the next page is requested': 'Das Sentinel-Element erreicht den Scroll-Container: Die nächste Seite wird angefordert',
  'Skeleton rows hold the space while the data loads': 'Skeleton-Zeilen halten den Platz frei, während die Daten laden',
  'New items fade in below; nothing above them moves': 'Neue Einträge blenden unten ein; darüber bewegt sich nichts',
  Fallback: 'Fallback',
  'Automatic loading stops after a few pages: a button takes over': 'Nach einigen Seiten endet das automatische Laden: Ein Button übernimmt',
  'A real button: reachable with the keyboard and works without IntersectionObserver': 'Ein echter Button: per Tastatur erreichbar und funktioniert ohne IntersectionObserver',
  End: 'Ende',
  'At the end, a message replaces the button, and the footer stays reachable': 'Am Ende ersetzt eine Meldung den Button, und die Fußzeile bleibt erreichbar',
  'The footer lives outside the scroll area': 'Die Fußzeile liegt außerhalb des Scrollbereichs',
} satisfies Dictionary

export const keep: Keep = [
  // Sample people's names (authors of the updates).
  'Mara Lindqvist',
  'Tomas Reyes',
  'Ines Okafor',
  'Jonas Weber',
  'Priya Nair',
  'Callum Doyle',
  'Sofia Marin',
  'Henrik Aalto',
]
