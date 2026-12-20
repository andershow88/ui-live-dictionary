import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'Finished the empty states for the onboarding flow. Screenshots are in the design channel.': 'Die leeren Zustände für den Onboarding-Flow sind fertig. Screenshots liegen im Design-Kanal.',
  'The nightly build is green again after the dependency update.': 'Der Nightly Build ist nach dem Update der Abhängigkeiten wieder grün.',
  'Customer interviews start Thursday. Who wants to take notes?': 'Die Kundeninterviews beginnen am Donnerstag. Wer möchte protokollieren?',
  'Invoice export now includes tax numbers for all regions.': 'Der Rechnungsexport enthält jetzt Steuernummern für alle Regionen.',
  'Updated the brand guidelines with the new colour tokens.': 'Die Markenrichtlinien enthalten jetzt die neuen Farb-Tokens.',
  'Search results load about twice as fast with the new index.': 'Mit dem neuen Index laden Suchergebnisse etwa doppelt so schnell.',
  'Prototype for the notification centre is ready for review.': 'Der Prototyp für die Benachrichtigungszentrale ist bereit zur Prüfung.',
  'Please add your holiday dates to the team calendar this week.': 'Bitte tragt diese Woche eure Urlaubstage in den Teamkalender ein.',
  'Docs for the new API version are published.': 'Die Doku für die neue API-Version ist veröffentlicht.',
  'Welcome to the team, everyone joining this month!': 'Willkommen im Team an alle, die diesen Monat anfangen!',
  'Release 2.8 is live. Thank you to everyone who tested the beta this week.': 'Release 2.8 ist live. Danke an alle, die diese Woche die Beta getestet haben.',
  'Reminder: the design review moves to 3 pm today.': 'Erinnerung: Das Design-Review wird heute auf 15 Uhr verlegt.',
  'New dashboard filters are on staging. Feedback welcome.': 'Neue Dashboard-Filter sind auf Staging. Feedback willkommen.',
  'Fixed the export timeout. Large reports now finish in one go.': 'Der Export-Timeout ist behoben. Große Berichte laufen jetzt in einem Durchgang durch.',
  'Draft of the Q1 roadmap is in the shared folder.': 'Der Entwurf der Q1-Roadmap liegt im geteilten Ordner.',
  'The support queue is at zero for the first time this quarter.': 'Die Support-Warteschlange ist zum ersten Mal in diesem Quartal leer.',

  '{count} new post': '{count} neuer Beitrag',
  '{count} new posts': '{count} neue Beiträge',
  'New posts': 'Neue Beiträge',
  'Team feed': 'Team-Feed',
  'Simulate new post': 'Neuen Beitrag simulieren',
  'Team feed posts': 'Beiträge im Team-Feed',
  '{label} available': '{label} verfügbar',

  // Script
  Reading: 'Lesen',
  'The reader has scrolled down the feed': 'Wer liest, hat im Feed nach unten gescrollt',
  'New posts arrive': 'Neue Beiträge kommen an',
  'New posts are inserted at the top and push the content down': 'Neue Beiträge werden oben eingefügt und schieben den Inhalt nach unten',
  'New posts arrive above the reader, but nothing moves': 'Neue Beiträge kommen oberhalb der Leseposition an, aber nichts bewegt sich',
  'The post being read keeps moving away': 'Der Beitrag, der gerade gelesen wird, rutscht immer weiter weg',
  'A pill collects them and keeps count': 'Ein Pill-Button sammelt sie und zählt mit',
  'Catch up': 'Aufholen',
  'The reader has to scroll back up by hand': 'Zurück nach oben muss von Hand gescrollt werden',
  'Activating the pill scrolls to the top and highlights the new posts': 'Der Pill-Button scrollt beim Aktivieren nach oben und hebt die neuen Beiträge hervor',
  'No hint about what is new': 'Kein Hinweis darauf, was neu ist',
  'The new posts are highlighted for a moment': 'Die neuen Beiträge werden kurz hervorgehoben',
  'At the top': 'Ganz oben',
  'When the reader is already at the top, new posts insert directly': 'Ist die Leseposition bereits ganz oben, werden neue Beiträge direkt eingefügt',
  'Same behaviour as before': 'Dasselbe Verhalten wie zuvor',
  'The post slides in and the list makes room smoothly': 'Der Beitrag gleitet herein, und die Liste macht sanft Platz',
} satisfies Dictionary

export const keep: Keep = [
  // Sample people.
  'Maya Chen',
  'Jonas Weber',
  'Aiko Tanaka',
  'Lena Fischer',
  'Omar Haddad',
  'Priya Nair',
]
