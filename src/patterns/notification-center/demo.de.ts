import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Notifications: the actor (bold) comes first in both languages, followed by the message.
  'mentioned you in “Q4 roadmap review”': 'hat dich in „Q4-Roadmap-Review“ erwähnt',
  'commented on “Pricing page copy”': 'hat „Texte der Preisseite“ kommentiert',
  'passed on the main branch': 'war auf dem main-Branch erfolgreich',
  'mentioned you in “Onboarding flow”': 'hat dich in „Onboarding-Ablauf“ erwähnt',
  'replied to your comment': 'hat auf deinen Kommentar geantwortet',
  'Weekly report': 'Wochenbericht',
  'is ready to download': 'steht zum Download bereit',
  'mentioned you in “Launch checklist”': 'hat dich in „Launch-Checkliste“ erwähnt',
  'commented on “Design tokens”': 'hat „Design-Tokens“ kommentiert',
  Storage: 'Speicher',
  'is 80% full': 'ist zu 80 % voll',
  'mentioned you in “API changelog”': 'hat dich in „API-Changelog“ erwähnt',
  'commented on “Release notes”': 'hat „Versionshinweise“ kommentiert',
  'Invoice 1043': 'Rechnung 1043',
  'was paid': 'wurde bezahlt',
  'mentioned you in “Brand guidelines”': 'hat dich in „Markenrichtlinien“ erwähnt',
  'commented on “Support macros”': 'hat „Support-Makros“ kommentiert',
  'mentioned you in “Sprint 31 plan”': 'hat dich in „Plan für Sprint 31“ erwähnt',

  // Relative times
  '12 min ago': 'vor 12 Min.',
  '38 min ago': 'vor 38 Min.',
  '1 h ago': 'vor 1 Std.',
  '2 h ago': 'vor 2 Std.',
  '3 h ago': 'vor 3 Std.',
  Yesterday: 'Gestern',
  Mon: 'Mo.',
  Sun: 'So.',
  'Just now': 'Gerade eben',

  // Application
  'Product Roadmap': 'Produkt-Roadmap',
  'Updated by the team today': 'Heute vom Team aktualisiert',
  'Q4 roadmap review': 'Q4-Roadmap-Review',
  'Onboarding flow': 'Onboarding-Ablauf',
  'Pricing page copy': 'Texte der Preisseite',
  'Simulate new notification': 'Neue Benachrichtigung simulieren',

  // Bell and panel (the card's panel is narrow: “Mark all as read” stays short)
  Notifications: 'Benachrichtigungen',
  'Notifications, {count} unread': 'Benachrichtigungen, {count} ungelesen',
  'Mark all as read': 'Alle gelesen',
  'Filter notifications': 'Benachrichtigungen filtern',
  All: 'Alle',
  Mentions: 'Erwähnungen',
  Today: 'Heute',
  Earlier: 'Früher',
  Unread: 'Ungelesen',
  'Nothing here. Earlier messages were shown as toasts and are gone.': 'Hier ist nichts. Frühere Meldungen wurden als Toasts angezeigt und sind weg.',

  // Screen reader announcements
  'New notification: {text}': 'Neue Benachrichtigung: {text}',
  'All notifications marked as read': 'Alle Benachrichtigungen als gelesen markiert',

  // Script
  Arrive: 'Eingang',
  'Notifications arrive as transient toasts': 'Benachrichtigungen kommen als flüchtige Toasts',
  'Toasts disappear after a couple of seconds': 'Toasts verschwinden nach ein paar Sekunden',
  Missed: 'Verpasst',
  'Opening the bell shows nothing: the missed messages are gone': 'Die Glocke zeigt nichts: Die verpassten Meldungen sind weg',
  Badge: 'Badge',
  'The bell badge counts unread notifications and caps at the maximum': 'Das Badge an der Glocke zählt ungelesene Benachrichtigungen bis zur Obergrenze',
  'The badge reads {max}+ once the count exceeds the cap; the button’s accessible name carries the same count':
    'Das Badge zeigt {max}+, sobald die Zahl die Obergrenze übersteigt; der zugängliche Name des Buttons enthält dieselbe Zahl',
  'The bell badge counts unread notifications': 'Das Badge an der Glocke zählt ungelesene Benachrichtigungen',
  'The badge shows the number of unread notifications; the button’s accessible name carries the same count':
    'Das Badge zeigt die Zahl der ungelesenen Benachrichtigungen; der zugängliche Name des Buttons enthält dieselbe Zahl',
  Read: 'Gelesen',
  'Clicking a notification marks it as read': 'Ein Klick auf eine Benachrichtigung markiert sie als gelesen',
  'A new notification arrives while the panel is open': 'Eine neue Benachrichtigung trifft ein, während das Panel offen ist',
  'It is inserted at the top with a highlight that fades; screen readers hear it through a polite live region':
    'Sie wird oben eingefügt, mit einer Hervorhebung, die verblasst; Screenreader hören sie über eine höfliche Live-Region',
  Filter: 'Filtern',
  'Tabs filter the list; Mark all as read clears the badge': 'Tabs filtern die Liste; „Alle gelesen“ leert das Badge',
} satisfies Dictionary

export const keep: Keep = [
  // Sample people, the sample product and a build number.
  'Priya Nair',
  'Marcus Webb',
  'Lena Okafor',
  'Tomás Rivera',
  'Dana Whitfield',
  'Jonas Berg',
  'Hana Sato',
  'Rui Almeida',
  'Elena Vogt',
  'Samir Haddad',
  'Nora Lindgren',
  'Northwind Workspace',
  'Build 482',
]
