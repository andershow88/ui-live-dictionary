import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Tabs. “Eingang” (as in Apple Mail) is the short form of “Posteingang”: it fits under the icon in the card.
  Home: 'Start',
  Search: 'Suche',
  Inbox: 'Eingang',
  Profile: 'Profil',
  Primary: 'Hauptnavigation',
  Menu: 'Menü',
  '{count} unread': '{count} ungelesen',
  '{tab} content': 'Inhalt: {tab}',
  '{tab} tab': 'Tab {tab}',
  '{tab}, scrolled to top': '{tab}, nach oben gescrollt',

  // Home feed
  'Design review': 'Design-Review',
  'Today, 10:30 · Studio B': 'Heute, 10:30 · Studio B',
  'Monthly Report.pdf is ready': 'Monthly Report.pdf ist fertig',
  '2 hours ago': 'vor 2 Std.',
  'Leo joined “Q4 Launch”': 'Leo ist „Q4 Launch“ beigetreten',
  '3 hours ago': 'vor 3 Std.',
  'Priya commented on Roadmap': 'Priya hat Roadmap kommentiert',
  Yesterday: 'Gestern',
  'Sprint planning': 'Sprint-Planung',
  'Tomorrow, 9:00 · Room 4': 'Morgen, 9:00 · Raum 4',
  'Brand Guidelines.pdf updated': 'Brand Guidelines.pdf aktualisiert',
  Mon: 'Mo.',
  'Team offsite poll closes': 'Umfrage zum Team-Offsite endet',
  'Quarterly review': 'Quartalsbesprechung',
  'Wed, 14:00': 'Mi., 14:00',
  'Onboarding Flow.mp4 uploaded': 'Onboarding Flow.mp4 hochgeladen',
  'Last week': 'Letzte Woche',

  // Search
  'Search files and people': 'Dateien und Personen suchen',
  'Recent searches': 'Letzte Suchen',
  'Q4 Budget': 'Q4-Budget',
  'Team calendar': 'Teamkalender',
  'Launch checklist': 'Launch-Checkliste',

  // Inbox
  'Launch checklist is ready for review': 'Die Launch-Checkliste ist bereit zur Prüfung',
  'Brand assets exported to the shared folder': 'Marken-Assets in den geteilten Ordner exportiert',
  'Can we move Thursday’s sync to 11:00?': 'Können wir die Abstimmung am Donnerstag auf 11:00 verschieben?',
  Finance: 'Finanzen',
  'Your December invoice is available': 'Deine Dezember-Rechnung ist verfügbar',
  'Thanks — merging this now': 'Danke – ich merge das jetzt',
  'Release 4.2 notes': 'Versionshinweise zu Release 4.2',
  'Photos from the workshop': 'Fotos vom Workshop',
  Sun: 'So.',
  Support: 'Support',
  'Your ticket #2841 was resolved': 'Dein Ticket #2841 wurde gelöst',
  Fri: 'Fr.',

  // Profile
  'Product Designer · Team plan': 'Product Designer · Tarif Team',
  Notifications: 'Benachrichtigungen',
  'Privacy & security': 'Datenschutz & Sicherheit',
  Preferences: 'Einstellungen',

  // Script
  'The destinations are hidden behind a hamburger': 'Die Ziele verstecken sich hinter einem Hamburger-Menü',
  'Every switch takes two taps, and the menu covers the content': 'Jeder Wechsel braucht zweimal Tippen, und das Menü verdeckt den Inhalt',
  Return: 'Zurück',
  'Going back to Home starts at the top again': 'Zurück auf „Start“ geht es wieder ganz oben los',
  'The scroll position is lost': 'Die Scrollposition geht verloren',
  Switch: 'Wechseln',
  'Tap a tab: the indicator pill moves and the active icon fills': 'Tippe auf einen Tab: Der pillenförmige Indikator wechselt den Platz, und das aktive Icon füllt sich',
  'Tap a tab: the indicator pill slides and the active icon fills': 'Tippe auf einen Tab: Der pillenförmige Indikator gleitet, und das aktive Icon füllt sich',
  'Content and pill change at once': 'Inhalt und Indikator wechseln sofort',
  'The content cross-fades; the pill moves with one transform': 'Der Inhalt wird überblendet; der Indikator bewegt sich mit einem einzigen transform',
  'Scroll memory': 'Scrollposition',
  'Each tab keeps its own scroll position': 'Jeder Tab behält seine eigene Scrollposition',
  'Home is exactly where it was left': '„Start“ steht genau dort, wo es verlassen wurde',
  Reselect: 'Erneut tippen',
  'Tapping the active tab scrolls it back to the top': 'Tippen auf den aktiven Tab scrollt ihn wieder nach oben',
  'Tapping the active tab does nothing in this configuration': 'In dieser Konfiguration bewirkt Tippen auf den aktiven Tab nichts',
} satisfies Dictionary

export const keep: Keep = [
  // Sample people's names, the name of the design system, and document names used as recent searches.
  'Maya Chen',
  'Leo Hartmann',
  'Priya Nair',
  'Sam Okafor',
  'Ana Torres',
  'Design System',
  'Product Roadmap',
  'Monthly Report',
  'Brand Guidelines',
  'Onboarding Flow',
]
