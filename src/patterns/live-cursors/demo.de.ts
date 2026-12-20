import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  'Pricing page copy': 'Texte Preisseite',
  'Three plans, annual toggle': 'Drei Tarife, Schalter für Jahrespreise',
  'Onboarding emails': 'Onboarding-E-Mails',
  'Day 1, day 3, day 7': 'Tag 1, Tag 3, Tag 7',
  'Release checklist': 'Release-Checkliste',
  'QA, changelog, announce': 'QA, Changelog, Ankündigung',

  // The pointer readout: normalised coordinates with a decimal comma, so the pair is separated by a semicolon.
  '{x}, {y}': '{x}; {y}',
  'Launch plan': 'Launch-Plan',
  Whiteboard: 'Whiteboard',
  'Updates every {interval} ms · smoothed': 'Update alle {interval} ms · geglättet',
  'Updates every {interval} ms · raw': 'Update alle {interval} ms · roh',
  'People on this board, {count} active': 'Personen auf diesem Board, {count} aktiv',
  You: 'Du',
  '{name}, active': '{name}, aktiv',
  '{name}, idle': '{name}, inaktiv',
  '{name}, not editing': '{name}, bearbeitet nicht',
  '{name} selected': 'Auswahl: {name}',
  'Your pointer': 'Dein Zeiger',

  // Script
  Join: 'Beitreten',
  'Collaborators join the board and their cursors appear': 'Mitwirkende betreten das Board, und ihre Zeiger erscheinen',
  Movement: 'Bewegung',
  'Raw positions jump at the rate they arrive': 'Rohe Positionen springen im Takt, in dem sie eintreffen',
  'Positions arrive a few times a second; the cursor glides between them': 'Positionen treffen einige Male pro Sekunde ein; der Zeiger gleitet zwischen ihnen',
  'Each network message moves the cursor in a step': 'Jede Netzwerknachricht versetzt den Zeiger mit einem Sprung',
  'Interpolation fills the gaps between messages': 'Interpolation füllt die Lücken zwischen den Nachrichten',
  Selection: 'Auswahl',
  'A collaborator selects a note and it gets an outline in their colour': 'Wählt jemand eine Notiz aus, erhält sie eine Umrandung in der Farbe dieser Person',
  'The selection outline uses the person’s colour': 'Die Umrandung der Auswahl hat die Farbe der Person',
  Idle: 'Inaktiv',
  'Cursors that stop sending updates fade out': 'Zeiger, die keine Updates mehr senden, werden ausgeblendet',
  'No update for about a second and a half: the cursor fades': 'Etwa anderthalb Sekunden kein Update: Der Zeiger wird ausgeblendet',
} satisfies Dictionary

export const keep: Keep = [
  // Sample people (first names on cursors and labels, full names in the presence list).
  'Maya',
  'Jonas',
  'Aiko',
  'Maya Chen',
  'Jonas Weber',
  'Aiko Tanaka',
]
