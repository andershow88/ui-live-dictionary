import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Sample projects: subtitles, last update and descriptions (titles and owners are names and stay)
  'Components · Tokens': 'Komponenten · Tokens',
  'Dashboards · Reports': 'Dashboards · Berichte',
  'Planning · Q1': 'Planung · Q1',
  'Guides · API': 'Leitfäden · API',
  'Assets · Brand': 'Assets · Marke',
  'Payments · Invoices': 'Zahlungen · Rechnungen',
  'Flows · Emails': 'Abläufe · E-Mails',
  '2 hours ago': 'vor 2 Stunden',
  Yesterday: 'Gestern',
  '3 days ago': 'vor 3 Tagen',
  'Last week': 'Letzte Woche',
  '5 days ago': 'vor 5 Tagen',
  '2 weeks ago': 'vor 2 Wochen',
  Today: 'Heute',
  '4 days ago': 'vor 4 Tagen',
  'Shared tokens and components used across the web and mobile products.': 'Gemeinsame Tokens und Komponenten für die Web- und Mobilprodukte.',
  'Usage dashboards and scheduled reports for the customer success team.': 'Nutzungs-Dashboards und geplante Berichte für das Customer-Success-Team.',
  'The companion app with offline mode and push notifications.': 'Die Begleit-App mit Offlinemodus und Push-Benachrichtigungen.',
  'Quarterly planning board with milestones, owners and dependencies.': 'Board für die Quartalsplanung mit Meilensteinen, Verantwortlichen und Abhängigkeiten.',
  'Developer guides and the public API reference.': 'Leitfäden für Entwickler und die öffentliche API-Referenz.',
  'Brand photography, icon sets and licensed illustrations.': 'Markenfotografie, Icon-Sets und lizenzierte Illustrationen.',
  'Subscription billing, invoices and payment recovery.': 'Abo-Abrechnung, Rechnungen und Einzug offener Zahlungen.',
  'Guided setup flows and lifecycle emails for new accounts.': 'Geführte Einrichtung und Lifecycle-E-Mails für neue Konten.',

  // Grid
  Projects: 'Projekte',
  'Brand Gallery': 'Markengalerie',
  '{count} image': '{count} Bild',
  '{count} images': '{count} Bilder',
  '{count} project': '{count} Projekt',
  '{count} projects': '{count} Projekte',
  'Open {title}': '{title} öffnen',

  // Detail views
  Close: 'Schließen',
  Active: 'Aktiv',
  Members: 'Mitglieder',
  Updated: 'Aktualisiert',
  Status: 'Status',
  'On track': 'Im Plan',
  'Open project': 'Projekt öffnen',
  'Owner · {owner}': 'Verantwortlich · {owner}',
  Owner: 'Verantwortlich',
  Download: 'Herunterladen',
  Inspector: 'Inspektor',

  // Step Through
  'Compact state': 'Kompakter Zustand',
  'The project cards sit in a grid. Each card contains a media element and a title that will exist again in the detail view.':
    'Die Projektkarten liegen in einem Raster. Jede Karte enthält ein Medienelement und einen Titel, die es in der Detailansicht noch einmal gibt.',
  'First: measure': 'First: messen',
  'Before anything changes, the position and size of the shared element are recorded with getBoundingClientRect().':
    'Bevor sich etwas ändert, werden Position und Größe des gemeinsamen Elements mit getBoundingClientRect() erfasst.',
  'Last and Invert': 'Last und Invert',
  'The detail view renders in its final layout. The shared element is measured again, then a transform moves it back to where it started, so nothing appears to jump.':
    'Die Detailansicht wird in ihrem endgültigen Layout gerendert. Das gemeinsame Element wird erneut gemessen, dann verschiebt ein transform es zurück an seinen Ausgangspunkt, sodass nichts zu springen scheint.',
  Play: 'Play',
  'The inverted transform is animated to none. The image and title travel and scale into place while only compositor-friendly properties change.':
    'Der invertierte transform wird zu none animiert. Bild und Titel wandern und skalieren an ihren Platz, während sich nur Eigenschaften ändern, die der Compositor übernehmen kann.',
  Reverse: 'Umkehren',
  'Closing runs the same measurement in the other direction: the shared element returns to the card, then the detail view is removed.':
    'Beim Schließen läuft dieselbe Messung in umgekehrter Richtung: Das gemeinsame Element kehrt zur Karte zurück, dann wird die Detailansicht entfernt.',

  // Script
  Select: 'Auswählen',
  'Select a project to open it': 'Wähle ein Projekt aus, um es zu öffnen',
  Expand: 'Aufklappen',
  'The same image travels into the detail view': 'Dasselbe Bild wandert in die Detailansicht',
  'The same image and title travel into the detail view': 'Dasselbe Bild und derselbe Titel wandern in die Detailansicht',
  'The image is the same element in both views — it moves and scales from the card instead of fading in':
    'Das Bild ist in beiden Ansichten dasselbe Element – es bewegt und skaliert sich aus der Karte heraus, statt eingeblendet zu werden',
  'The rest of the content waits until the shared elements have arrived': 'Der übrige Inhalt wartet, bis die gemeinsamen Elemente angekommen sind',
  Collapse: 'Zuklappen',
  'The whole detail view fades in': 'Die ganze Detailansicht blendet ein',
  'Nothing connects this image with the card that was clicked': 'Nichts verbindet dieses Bild mit der angeklickten Karte',
  'Image, title and text arrive together': 'Bild, Titel und Text erscheinen zusammen',
  'Closing fades the view out again': 'Beim Schließen blendet die Ansicht wieder aus',
  'Which card was it? The grid does not say': 'Welche Karte war es? Das Raster sagt es nicht',
  'Closing runs the transition in reverse': 'Das Schließen spielt den Übergang rückwärts ab',
  'The element returns to exactly where it came from': 'Das Element kehrt genau dorthin zurück, woher es kam',
  'Another item': 'Weiterer Eintrag',
  'Any item can be opened the same way': 'Jeder Eintrag lässt sich auf dieselbe Weise öffnen',
} satisfies Dictionary

export const keep: Keep = [
  // Sample project names and their owners.
  'Aurora Design System',
  'Harbor Analytics',
  'Northwind Mobile',
  'Atlas Roadmap',
  'Meridian Docs',
  'Lumen Photo Kit',
  'Cobalt Billing',
  'Ember Onboarding',
  'Mara Lindqvist',
  'Jonas Weber',
  'Priya Nair',
  'Tomás Rivera',
  'Hannah Fischer',
  'Ethan Brooks',
  'Sofia Marino',
  'Liam O’Connor',
  // Platform names.
  'iOS · Android',
  // FLIP step names (First, Last, Invert, Play): the labels of the measured rectangles in Step Through.
  'First',
  'Last',
]
