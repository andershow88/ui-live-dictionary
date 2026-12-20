import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Posts
  'Release 2.14 is live for all workspaces': 'Release 2.14 ist für alle Workspaces live',
  'Release Bot · 12 min ago': 'Release Bot · vor 12 Min.',
  'Design review moved to Thursday, 10:30': 'Design-Review auf Donnerstag, 10:30 verschoben',
  'Mara Ellis · 38 min ago': 'Mara Ellis · vor 38 Min.',
  'Weekly metrics: sign-ups up, churn flat': 'Wochenkennzahlen: mehr Anmeldungen, Abwanderung stabil',
  'Analytics · 1 h ago': 'Analytics · vor 1 Std.',
  'New onboarding checklist is ready for QA': 'Neue Onboarding-Checkliste ist bereit für die QA',
  'Julien Vale · 2 h ago': 'Julien Vale · vor 2 Std.',
  'Status: all systems operational': 'Status: alle Systeme betriebsbereit',
  'Status · 3 h ago': 'Status · vor 3 Std.',
  'Reminder: update your billing contact': 'Erinnerung: Aktualisiere deinen Abrechnungskontakt',
  'Billing · 5 h ago': 'Abrechnung · vor 5 Std.',
  'Roadmap draft for Q1 shared in Docs': 'Roadmap-Entwurf für Q1 in Docs geteilt',
  'Ada Rivers · yesterday': 'Ada Rivers · gestern',
  'Welcome Noor Haddad to the platform team': 'Willkommen im Plattform-Team, Noor Haddad',
  'People · yesterday': 'Personal · gestern',
  'Hotfix 2.14.1 deployed to production': 'Hotfix 2.14.1 in Produktion ausgerollt',
  'Release Bot · just now': 'Release Bot · gerade eben',
  'Ines shared “Pricing experiments”': 'Ines hat „Preisexperimente“ geteilt',
  'Ines Moreau · just now': 'Ines Moreau · gerade eben',
  'Backup completed successfully': 'Backup erfolgreich abgeschlossen',
  'Status · just now': 'Status · gerade eben',
  'Standup notes from this morning': 'Standup-Notizen von heute Morgen',
  'Wren Okafor · just now': 'Wren Okafor · gerade eben',
  'Invoice #2041 was paid': 'Rechnung #2041 wurde bezahlt',
  'Billing · just now': 'Abrechnung · gerade eben',
  'Search latency back to normal': 'Suchlatenz wieder normal',
  New: 'Neu',

  'Team feed': 'Team-Feed',
  'Refresh feed': 'Feed aktualisieren',
  'Team feed posts': 'Beiträge im Team-Feed',
  'Pull to refresh': 'Zum Aktualisieren ziehen',
  'Release to refresh': 'Zum Aktualisieren loslassen',
  'Refreshing…': 'Wird aktualisiert…',
  Refreshing: 'Wird aktualisiert',
  'Feed refreshed. {count} new post.': 'Feed aktualisiert. {count} neuer Beitrag.',
  'Feed refreshed. {count} new posts.': 'Feed aktualisiert. {count} neue Beiträge.',

  // Side panel
  'Pull indicator': 'Anzeige beim Ziehen',
  'Refresh button only': 'Nur Button zum Aktualisieren',
  'Threshold: {threshold} px of content offset.': 'Schwelle: {threshold} px Versatz des Inhalts.',
  'Offset now: {offset} px': 'Aktueller Versatz: {offset} px',
  'Dragging with a mouse also works here. The Refresh button is the alternative for everyone else.':
    'Ziehen mit der Maus funktioniert hier auch. Der Button zum Aktualisieren ist die Alternative für alle anderen.',
  'Without a gesture, the only way to refresh is the button in the header.': 'Ohne Geste ist der Button in der Kopfzeile der einzige Weg zum Aktualisieren.',

  // Script
  Pull: 'Ziehen',
  'Dragging down at the top does nothing without the gesture': 'Ohne die Geste bewirkt Ziehen nach unten am Anfang der Liste nichts',
  Button: 'Button',
  'Only the header button refreshes the feed': 'Nur der Button in der Kopfzeile aktualisiert den Feed',
  'At the top of the feed, drag down: the content follows with resistance': 'Ziehe am Anfang des Feeds nach unten: Der Inhalt folgt mit Widerstand',
  'Below the threshold the indicator reads “Pull to refresh”': 'Unterhalb der Schwelle zeigt die Anzeige „Zum Aktualisieren ziehen“',
  'Early release': 'Frühes Loslassen',
  'Releasing early springs back without refreshing': 'Zu frühes Loslassen federt zurück, ohne zu aktualisieren',
  Threshold: 'Schwelle',
  'Pull past the threshold: the arrow flips': 'Ziehe über die Schwelle hinaus: Der Pfeil dreht sich um',
  'Past the threshold the message changes to “Release to refresh”': 'Hinter der Schwelle wechselt die Meldung zu „Zum Aktualisieren loslassen“',
  Loading: 'Wird geladen',
  'Release: the list holds the indicator while loading, then new posts appear': 'Loslassen: Die Liste hält die Anzeige, solange geladen wird, dann erscheinen neue Beiträge',
  'Three new posts were inserted above the existing ones': 'Drei neue Beiträge wurden über den bestehenden eingefügt',
  Alternative: 'Alternative',
  'The Refresh button does the same without a gesture': 'Der Button zum Aktualisieren macht dasselbe ohne Geste',
} satisfies Dictionary

export const keep: Keep = []
