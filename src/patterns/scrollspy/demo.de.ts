import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'Developer guide': 'Entwicklerleitfaden',
  'On this page': 'Auf dieser Seite',

  // Sections of the sample guide
  Introduction: 'Einführung',
  'The Atlas API lets you read usage data, manage workspaces and receive events from your own services. It is organised around plain HTTPS resources and returns JSON.':
    'Mit der Atlas API liest du Nutzungsdaten, verwaltest Workspaces und empfängst Ereignisse aus deinen eigenen Diensten. Sie ist um einfache HTTPS-Ressourcen herum aufgebaut und liefert JSON.',
  'This guide covers everything you need to make your first request and to run an integration in production.':
    'Dieser Leitfaden enthält alles, was du für deine erste Anfrage und für den Betrieb einer Integration in Produktion brauchst.',
  Installation: 'Installation',
  'Install the official client library with your package manager. The client handles authentication headers, retries and pagination for you.':
    'Installiere die offizielle Client-Bibliothek mit deinem Paketmanager. Der Client übernimmt für dich Authentifizierungs-Header, Wiederholungen und Paginierung.',
  Configuration: 'Konfiguration',
  'Create a client once and share it across your application. Every option has a sensible default, so you only set what you need.':
    'Erstelle einen Client einmal und nutze ihn in deiner ganzen Anwendung. Jede Option hat einen sinnvollen Standardwert, sodass du nur festlegst, was du brauchst.',
  'Keep keys in environment variables; never commit them to your repository.': 'Bewahre Schlüssel in Umgebungsvariablen auf; committe sie nie in dein Repository.',
  Authentication: 'Authentifizierung',
  'Requests are authenticated with a bearer token. Create separate keys for each environment and revoke any key that may have been exposed.':
    'Anfragen werden mit einem Bearer-Token authentifiziert. Erstelle für jede Umgebung eigene Schlüssel und widerrufe jeden Schlüssel, der offengelegt worden sein könnte.',
  'Keys carry the permissions of the role they were created with, so prefer read-only keys for dashboards.':
    'Schlüssel haben die Berechtigungen der Rolle, mit der sie erstellt wurden; verwende für Dashboards daher bevorzugt Schlüssel mit reinem Lesezugriff.',
  Webhooks: 'Webhooks',
  'Webhooks deliver events such as report.ready or member.invited to an endpoint you control. Respond with a 2xx status within ten seconds to acknowledge a delivery.':
    'Webhooks liefern Ereignisse wie report.ready oder member.invited an einen Endpunkt, den du kontrollierst. Antworte innerhalb von zehn Sekunden mit einem 2xx-Status, um eine Zustellung zu bestätigen.',
  'Failed deliveries are retried with exponential backoff and appear in the delivery log.':
    'Fehlgeschlagene Zustellungen werden mit exponentiellem Backoff wiederholt und erscheinen im Zustellprotokoll.',
  'Rate limits': 'Ratenlimits',
  'Each key can make a fixed number of requests per minute. When the limit is reached the API responds with status 429 and a Retry-After header.':
    'Jeder Schlüssel kann eine feste Zahl von Anfragen pro Minute stellen. Ist das Limit erreicht, antwortet die API mit Status 429 und einem Retry-After-Header.',
  'Spread bulk work over time and cache responses that do not change often.': 'Verteile Massenoperationen über die Zeit und speichere Antworten, die sich selten ändern, im Cache.',
  'Error handling': 'Fehlerbehandlung',
  'Errors use conventional status codes and a JSON body with a machine-readable code and a human-readable message. Treat 5xx responses as retryable and 4xx responses as problems with the request.':
    'Fehler verwenden übliche Statuscodes und einen JSON-Body mit einem maschinenlesbaren Code und einer für Menschen lesbaren Meldung. Behandle 5xx-Antworten als wiederholbar und 4xx-Antworten als Probleme der Anfrage.',

  // Step Through
  'Observe the sections': 'Die Abschnitte beobachten',
  'Every section heading is observed with an IntersectionObserver whose root is the scroll container, not the viewport.':
    'Jede Abschnittsüberschrift wird von einem IntersectionObserver beobachtet, dessen root der Scroll-Container ist, nicht der Viewport.',
  'An activation line': 'Eine Aktivierungslinie',
  'A negative rootMargin turns the observed area into a thin band near the top. The first section inside the band is the active one.':
    'Ein negativer rootMargin macht aus dem beobachteten Bereich ein schmales Band nahe dem oberen Rand. Der erste Abschnitt in diesem Band ist der aktive.',
  'The TOC follows': 'Das Inhaltsverzeichnis folgt',
  'The matching link gets aria-current="true" and a sliding indicator moves to it.': 'Der passende Link erhält aria-current="true", und ein gleitender Indikator bewegt sich zu ihm.',
  'Click to jump': 'Klicken zum Springen',
  'Activating a link scrolls the container smoothly, locks the highlight on the destination, and moves focus to the section heading.':
    'Das Aktivieren eines Links scrollt den Container sanft, hält die Hervorhebung auf dem Ziel fest und setzt den Fokus auf die Überschrift des Abschnitts.',

  // Script
  Scroll: 'Scrollen',
  'A static table of contents does not follow the reader': 'Ein statisches Inhaltsverzeichnis folgt dem Lesen nicht',
  'The active entry follows the section being read': 'Der aktive Eintrag folgt dem Abschnitt, der gerade gelesen wird',
  'No entry is highlighted': 'Kein Eintrag ist hervorgehoben',
  'The current entry is tinted': 'Der aktuelle Eintrag ist getönt',
  'The indicator slides to the current section': 'Der Indikator gleitet zum aktuellen Abschnitt',
  Jump: 'Springen',
  'Clicking a link still scrolls, but there is no state': 'Ein Klick auf einen Link scrollt zwar, aber es gibt keinen Zustand',
  'Clicking an entry jumps there and moves focus to the heading': 'Ein Klick auf einen Eintrag springt dorthin und setzt den Fokus auf die Überschrift',
  'Clicking an entry scrolls smoothly and moves focus to the heading': 'Ein Klick auf einen Eintrag scrollt sanft und setzt den Fokus auf die Überschrift',
  'Where am I now? The TOC does not say': 'Wo bin ich jetzt? Das Inhaltsverzeichnis verrät es nicht',
  'The highlight is on the destination at once': 'Die Hervorhebung ist sofort am Ziel',
  'The highlight stays on the destination while scrolling': 'Die Hervorhebung bleibt während des Scrollens auf dem Ziel',
  Back: 'Zurück',
} satisfies Dictionary

export const keep: Keep = [
  // Product name and code samples.
  'Atlas API',
  'npm install @atlas/client',
  'const atlas = new Atlas({ apiKey: process.env.ATLAS_KEY })',
]
