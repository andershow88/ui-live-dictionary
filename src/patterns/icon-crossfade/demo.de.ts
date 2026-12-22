import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Player
  Player: 'Player',
  Pause: 'Pausieren',
  Play: 'Abspielen',
  'Product Roadmap — Weekly sync': 'Produkt-Roadmap – Wochen-Sync',
  'Playing · 3:42': 'Wird abgespielt · 3:42',
  'Paused · 3:42': 'Pausiert · 3:42',

  // Install
  Install: 'Installation',
  Copied: 'Kopiert',
  'Copy command': 'Befehl kopieren',
  'Copied to clipboard': 'In die Zwischenablage kopiert',
  'Click to copy': 'Zum Kopieren klicken',

  // Appearance
  Appearance: 'Erscheinungsbild',
  'Switch to light theme': 'Zum hellen Erscheinungsbild wechseln',
  'Switch to dark theme': 'Zum dunklen Erscheinungsbild wechseln',
  Dark: 'Dunkel',
  Light: 'Hell',
  'Applies to this preview only': 'Gilt nur für diese Vorschau',

  // Navigation
  Navigation: 'Navigation',
  'Close menu': 'Menü schließen',
  'Open menu': 'Menü öffnen',
  'Menu is open': 'Menü ist geöffnet',
  'Menu is closed': 'Menü ist geschlossen',
  'Overview · Activity · Analytics': 'Übersicht · Aktivität · Analysen',

  // Script
  'Play and pause': 'Abspielen und Pausieren',
  'Play → Pause': 'Abspielen → Pausieren',
  'The outgoing icon fades and blurs while the new one comes in': 'Das alte Icon blendet aus und wird unscharf, während das neue erscheint',
  'The outgoing icon fades and shrinks while the new one grows in': 'Das alte Icon blendet aus und schrumpft, während das neue hereinwächst',
  'The outgoing icon fades while the new one comes in': 'Das alte Icon blendet aus, während das neue erscheint',
  'The outgoing icon fades, blurs and shrinks while the new one grows in': 'Das alte Icon blendet aus, wird unscharf und schrumpft, während das neue hereinwächst',
  Copy: 'Kopieren',
  'Copy → Check': 'Kopieren → Häkchen',
  Theme: 'Erscheinungsbild',
  'Sun → Moon': 'Sonne → Mond',
  'One icon is gone and the other is there: a single frame': 'Das eine Icon ist weg, das andere da: ein einziges Bild',
  'Two unrelated shapes replace each other with a jump': 'Zwei völlig verschiedene Formen ersetzen einander mit einem Sprung',
  'Reversing the state swaps the icon back': 'Beim Zurückschalten wird das Icon wieder ausgetauscht',
  'The blur hides that two unrelated shapes are being swapped': 'Die Unschärfe verbirgt, dass zwei völlig verschiedene Formen getauscht werden',
  Menu: 'Menü',
  'Menu → Close': 'Menü → Schließen',
  'Reversing the state plays the same transition backwards': 'Kehrt der Zustand um, läuft derselbe Übergang rückwärts ab',
} satisfies Dictionary

export const keep: Keep = [
  // A shell command: code, the same in both languages.
  'npm install ui-dictionary',
]
