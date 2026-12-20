import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Tasks
  'Create your account': 'Konto erstellen',
  'Your workspace is ready to use.': 'Dein Arbeitsbereich ist einsatzbereit.',
  'Verify your email': 'E-Mail bestätigen',
  'Confirm the address you signed up with.': 'Bestätige die Adresse, mit der du dich registriert hast.',
  'Invite a teammate': 'Teammitglied einladen',
  'Collaboration works best with two.': 'Zusammenarbeit funktioniert am besten zu zweit.',
  'Connect a data source': 'Datenquelle verbinden',
  'Import sales data from a file or database.': 'Importiere Verkaufsdaten aus einer Datei oder Datenbank.',
  'Publish your first report': 'Ersten Bericht veröffentlichen',
  'Share a live dashboard with your team.': 'Teile ein Live-Dashboard mit deinem Team.',

  // Card
  'All set': 'Alles erledigt',
  'Every step is complete.': 'Alle Schritte sind abgeschlossen.',
  'Almost there': 'Fast geschafft',
  '{count} step left': 'Noch {count} Schritt',
  '{count} steps left': 'Noch {count} Schritte',
  'Get started': 'Erste Schritte',
  '{count} of {total} steps done': '{count} von {total} Schritten erledigt',
  '{count} of {total} done': '{count} von {total} erledigt',
  'Up next': 'Als Nächstes',
  'Your workspace is ready. Your team can start collaborating.': 'Dein Arbeitsbereich ist bereit. Dein Team kann jetzt zusammenarbeiten.',
  Dismiss: 'Ausblenden',
  'Setup guide dismissed.': 'Einrichtungshilfe ausgeblendet.',
  'Show setup guide': 'Einrichtungshilfe anzeigen',

  // Step Through
  'Progress at a glance': 'Fortschritt auf einen Blick',
  'Two of five tasks are done. The ring and the “2 of 5 done” text show how far along the user is, which makes the remaining work feel finite.':
    'Zwei von fünf Aufgaben sind erledigt. Der Ring und der Text „2 von 5 erledigt“ zeigen, wie weit der Nutzer ist, sodass sich die verbleibende Arbeit überschaubar anfühlt.',
  'The next suggested task': 'Die nächste vorgeschlagene Aufgabe',
  'The first open task is emphasised with a tinted row and an “Up next” label, so the user always knows what to do.':
    'Die erste offene Aufgabe wird mit einer getönten Zeile und der Beschriftung „Als Nächstes“ hervorgehoben, sodass der Nutzer immer weiß, was zu tun ist.',
  'first incomplete task': 'erste offene Aufgabe',
  'Completing a task': 'Eine Aufgabe erledigen',
  'Activating a task draws its check mark and advances the ring and the counter. The emphasis moves to the next open task.':
    'Das Aktivieren einer Aufgabe zeichnet ihr Häkchen und lässt Ring und Zähler weiterrücken. Die Hervorhebung wandert zur nächsten offenen Aufgabe.',
  'With one task left the copy changes to “Almost there”: progress already made is a strong reason to finish.':
    'Ist nur noch eine Aufgabe offen, wechselt der Text zu „Fast geschafft“: Bereits erzielter Fortschritt ist ein starker Grund, abzuschließen.',
  'copy follows progress': 'Text folgt dem Fortschritt',
  'Success state': 'Erfolgszustand',
  'When everything is done the list collapses into a calm confirmation that can be dismissed.':
    'Ist alles erledigt, klappt die Liste zu einer ruhigen Bestätigung zusammen, die sich ausblenden lässt.',

  // Script
  'To-do list': 'To-do-Liste',
  'A plain list: no progress, no emphasis on what comes next': 'Eine schlichte Liste: kein Fortschritt, keine Hervorhebung dessen, was als Nächstes kommt',
  'Finishing looks exactly like not finishing': 'Fertig sein sieht genauso aus wie nicht fertig sein',
  Progress: 'Fortschritt',
  'The card shows how far along the user is and what comes next': 'Die Karte zeigt, wie weit der Nutzer ist und was als Nächstes kommt',
  'Two of five done: the ring and the counter make progress visible': 'Zwei von fünf erledigt: Ring und Zähler machen den Fortschritt sichtbar',
  'Complete a task': 'Aufgabe erledigen',
  'Completing a task draws its check and advances the progress': 'Eine erledigte Aufgabe zeichnet ihr Häkchen und lässt den Fortschritt wachsen',
  'The check draws itself and the ring advances': 'Das Häkchen zeichnet sich selbst, und der Ring rückt weiter',
  'The emphasis moves to the next suggested task': 'Die Hervorhebung wandert zur nächsten vorgeschlagenen Aufgabe',
  'With one step left the copy encourages the user to finish': 'Bei einem verbleibenden Schritt ermutigt der Text zum Abschließen',
  Done: 'Fertig',
  'The list collapses into a calm success state that can be dismissed': 'Die Liste klappt zu einem ruhigen Erfolgszustand zusammen, der sich ausblenden lässt',
} satisfies Dictionary

export const keep: Keep = []
