import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Messages. The card shows the first one in two lines of 15 px monospace: keep it about as long as the English.
  Deployment: 'Deployment',
  'Deployment complete. 3 services are live.': 'Deployment fertig. 3 Dienste sind live.',
  Export: 'Export',
  'Your export is ready to download.': 'Dein Export steht zum Download bereit.',
  Welcome: 'Willkommen',
  'Welcome back, Alex.': 'Willkommen zurück, Alex.',

  'Secure Messages': 'Sichere Nachrichten',
  Incoming: 'Eingehend',
  '{settled}/{letters} decoded': '{settled}/{letters} dekodiert',
  'Decode again': 'Erneut dekodieren',

  // Script
  Trigger: 'Auslöser',
  'A new message arrives': 'Eine neue Nachricht trifft ein',
  Decode: 'Dekodieren',
  'It simply replaces the old one': 'Sie ersetzt einfach die alte',
  'No moment of arrival: the text is just another one': 'Kein Moment der Ankunft: Es steht einfach ein anderer Text da',
  'The next message arrives the same way': 'Die nächste Nachricht kommt genauso an',
  'Every character cycles through random glyphs': 'Jedes Zeichen durchläuft zufällige Glyphen',
  'Without a stagger, all characters settle at the same moment': 'Ohne Versatz rasten alle Zeichen im selben Moment ein',
  'Characters settle one by one, from left to right': 'Die Zeichen rasten nacheinander ein, von links nach rechts',
  'Characters settle one by one, from right to left': 'Die Zeichen rasten nacheinander ein, von rechts nach links',
  'Characters settle one by one, from the centre outward': 'Die Zeichen rasten nacheinander ein, von der Mitte nach außen',
  'Characters settle one by one, in a random order': 'Die Zeichen rasten nacheinander ein, in zufälliger Reihenfolge',
  'Real text stays in the accessibility tree; the scrambled glyphs are decoration':
    'Der echte Text bleibt im Accessibility Tree; die verwürfelten Glyphen sind nur Dekoration',
  Replay: 'Wiederholen',
  'The same seed always produces the same sequence': 'Derselbe Seed erzeugt immer dieselbe Abfolge',
} satisfies Dictionary

export const keep: Keep = []
