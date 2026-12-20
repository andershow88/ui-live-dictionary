import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  You: 'Du',
  'Standup notes are in the shared doc if you missed it.': 'Die Standup-Notizen sind im geteilten Dokument, falls du es verpasst hast.',
  'Thanks, Aiko. Anything blocking the release?': 'Danke, Aiko. Blockiert irgendwas das Release?',
  'Nothing from my side.': 'Von meiner Seite nichts.',
  'I pushed the new onboarding flow to staging. Could someone check the empty states?': 'Ich habe den neuen Onboarding-Flow auf Staging gepusht. Kann jemand die leeren Zustände prüfen?',
  'I also updated the copy on the pricing page.': 'Ich habe auch die Texte auf der Preisseite aktualisiert.',
  'On it. I will review the flow right after lunch.': 'Mache ich. Ich prüfe den Flow direkt nach der Mittagspause.',
  'Looks good to me, merging now.': 'Sieht gut aus, ich merge jetzt.',
  'Let me check the numbers first.': 'Ich prüfe erst mal die Zahlen.',
  'Never mind, all good.': 'Hat sich erledigt, alles gut.',

  '{name} is typing': '{name} schreibt',
  'Several people are typing': 'Mehrere Personen schreiben',
  '{first} and {second} are typing': '{first} und {second} schreiben',
  '{names} and {last} are typing': '{names} und {last} schreiben',

  '4 members': '4 Mitglieder',
  'Design team messages': 'Nachrichten des Designteams',
  'Message #design-team': 'Nachricht an #design-team',
  'Send message': 'Nachricht senden',
  'Simulate collaborators': 'Mitwirkende simulieren',
  Simulate: 'Simulieren',
  'Maya replies': 'Maya antwortet',
  'Jonas replies': 'Jonas antwortet',
  'Aiko hesitates': 'Aiko zögert',

  // Script
  Typing: 'Schreiben',
  'Without an indicator, nothing shows that a reply is coming': 'Ohne Anzeige deutet nichts darauf hin, dass eine Antwort kommt',
  'Maya starts typing: an indicator appears below the thread': 'Maya beginnt zu schreiben: Unter dem Verlauf erscheint eine Anzeige',
  'Nothing changes on screen while Maya types': 'Während Maya schreibt, ändert sich auf dem Bildschirm nichts',
  'Three dots and her name; the row had reserved space, so nothing moved': 'Drei Punkte und ihr Name; die Zeile hatte reservierten Platz, daher hat sich nichts verschoben',
  'Message arrives': 'Nachricht kommt an',
  'The message simply appears and pushes the thread up': 'Die Nachricht erscheint einfach und schiebt den Verlauf nach oben',
  'The message replaces the indicator; older messages slide up': 'Die Nachricht ersetzt die Anzeige; ältere Nachrichten gleiten nach oben',
  'Several people': 'Mehrere Personen',
  'Still no sign of who is replying': 'Weiterhin kein Hinweis darauf, wer antwortet',
  'Two people typing share one line': 'Zwei schreibende Personen teilen sich eine Zeile',
  'Both replies will arrive without warning': 'Beide Antworten kommen ohne Vorwarnung an',
  'Names are combined: “Maya and Jonas are typing”': 'Die Namen werden zusammengefasst: „Maya und Jonas schreiben“',
  Inactivity: 'Inaktivität',
  'Nothing to hide or clean up': 'Nichts auszublenden oder aufzuräumen',
  'If someone stops typing, the indicator hides after a timeout': 'Hört jemand auf zu schreiben, verschwindet die Anzeige nach einer Wartezeit',
} satisfies Dictionary

export const keep: Keep = [
  // Sample people and the channel name.
  'Maya',
  'Jonas',
  'Aiko',
  'Maya Chen',
  'Jonas Weber',
  'Aiko Tanaka',
  '# design-team',
]
