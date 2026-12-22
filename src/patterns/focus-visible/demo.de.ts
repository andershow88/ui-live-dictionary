import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Settings form
  'Account settings': 'Kontoeinstellungen',
  'Change photo': 'Foto ändern',
  Remove: 'Entfernen',
  'Display name': 'Anzeigename',
  Email: 'E-Mail',
  'Email notifications': 'E-Mail-Benachrichtigungen',
  'Receive a summary of activity every morning.': 'Erhalte jeden Morgen eine Zusammenfassung der Aktivitäten.',
  'Product updates': 'Produktneuigkeiten',
  'Hear about new features and improvements.': 'Erfahre von neuen Funktionen und Verbesserungen.',
  'Privacy policy': 'Datenschutzerklärung',
  'Export my data': 'Meine Daten exportieren',
  Cancel: 'Abbrechen',
  'Save changes': 'Speichern',

  // Modality bar
  Pointer: 'Zeiger',
  Keyboard: 'Tastatur',
  'Last input: <b>{input}</b>': 'Letzte Eingabe: <b>{input}</b>',
  ':focus-visible · ring <b>shown</b>': ':focus-visible · Rahmen <b>sichtbar</b>',
  ':focus-visible · ring <b>hidden</b>': ':focus-visible · Rahmen <b>verborgen</b>',
  'outline: none · ring <b>never shown</b>': 'outline: none · Rahmen <b>nie sichtbar</b>',

  // Step Through
  'Pointer click': 'Klick mit dem Zeiger',
  'A mouse click focuses the button, but the browser does not draw a focus ring: the pointer already shows where the user is.':
    'Ein Mausklick fokussiert den Button, aber der Browser zeichnet keinen Fokusrahmen: Der Zeiger zeigt bereits, wo sich der Nutzer befindet.',
  ':focus without :focus-visible': ':focus ohne :focus-visible',
  'Keyboard focus': 'Tastaturfokus',
  'Pressing Tab switches the input modality to keyboard. Focus now matches :focus-visible and a ring appears.':
    'Ein Druck auf Tab schaltet die Eingabemodalität auf Tastatur um. Der Fokus passt jetzt zu :focus-visible, und ein Rahmen erscheint.',
  'Text fields always show it': 'Textfelder zeigen ihn immer',
  'Text inputs match :focus-visible however they receive focus, because the user is about to type.':
    'Texteingabefelder passen zu :focus-visible, egal wie sie den Fokus erhalten, weil gleich getippt wird.',
  'Not obscured': 'Nicht verdeckt',
  'The container reserves space for the sticky header with scroll padding, so a focused control is never hidden beneath it.':
    'Der Container reserviert mit Scroll-Padding Platz für den Sticky-Header, sodass ein fokussiertes Bedienelement nie darunter verborgen ist.',

  // Script
  'Without a focus style, the focused element is invisible': 'Ohne Fokusstil ist das fokussierte Element unsichtbar',
  'Clicking a button does not draw a focus ring': 'Ein Klick auf einen Button zeichnet keinen Fokusrahmen',
  'Focus is here, but nothing shows it': 'Der Fokus ist hier, aber nichts zeigt ihn an',
  'Focused by mouse: no ring': 'Per Maus fokussiert: kein Rahmen',
  'Keyboard users cannot tell where they are': 'Tastaturnutzer können nicht erkennen, wo sie sind',
  'Tab switches to keyboard input: the ring appears and moves': 'Tab wechselt zur Tastatureingabe: Der Rahmen erscheint und wandert',
  'Nothing marks the focused field': 'Nichts markiert das fokussierte Feld',
  'The ring is on the next control at once': 'Der Rahmen ist sofort auf dem nächsten Bedienelement',
  'The ring glides to the next control': 'Der Rahmen gleitet zum nächsten Bedienelement',
  'Without scroll padding, the sticky header can cover the focus': 'Ohne Scroll-Padding kann der Sticky-Header den Fokus verdecken',
  'The container scrolls so the sticky header never covers the focus': 'Der Container scrollt, damit der Sticky-Header den Fokus nie verdeckt',
  'The browser counts what lies under the header as visible': 'Für den Browser gilt auch als sichtbar, was unter dem Header liegt',
  'Scroll padding keeps the focused control clear of the header': 'Scroll-Padding hält das fokussierte Bedienelement vom Header frei',
} satisfies Dictionary

/** Initials of the sample person in the avatar. */
export const keep: Keep = ['MB']
