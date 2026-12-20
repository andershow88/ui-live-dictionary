import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Navigation of the sample site
  Products: 'Produkte',
  Solutions: 'Lösungen',
  Pricing: 'Preise',
  Customers: 'Kunden',
  Docs: 'Doku',
  Blog: 'Blog',
  Changelog: 'Changelog',
  Support: 'Support',
  Company: 'Unternehmen',
  Contact: 'Kontakt',
  Primary: 'Hauptnavigation',
  Search: 'Suchen',

  // Page content
  'Skip to main content': 'Zum Hauptinhalt springen',
  'Main content': 'Hauptinhalt',
  'See how your team is really doing': 'So steht dein Team wirklich da',
  'Northwind turns usage, sessions and requests into one calm overview, so you can spot trends before your customers do.':
    'Northwind macht aus Nutzung, Sitzungen und Anfragen eine ruhige Übersicht, damit du Trends erkennst, bevor es deine Kunden tun.',
  'Start free trial': 'Kostenlos testen',
  'Book a demo': 'Demo buchen',
  'Live dashboards': 'Live-Dashboards',
  'Usage, sessions and requests update as they happen, across every workspace.': 'Nutzung, Sitzungen und Anfragen aktualisieren sich in Echtzeit, in jedem Workspace.',
  'Scheduled reports': 'Geplante Berichte',
  'Send a weekly summary to any inbox or channel at a time you choose.': 'Sende zu einer Uhrzeit deiner Wahl eine wöchentliche Zusammenfassung an jedes Postfach oder jeden Kanal.',
  'Team permissions': 'Teamberechtigungen',
  'Grant read, comment or edit access per project instead of per workspace.': 'Vergib Lese-, Kommentar- oder Bearbeitungsrechte pro Projekt statt pro Workspace.',
  'Every chart has a table view, every report can be exported, and every workspace keeps its own history. Plans start free and scale with your team.':
    'Jedes Diagramm hat eine Tabellenansicht, jeder Bericht lässt sich exportieren, und jeder Workspace hat seinen eigenen Verlauf. Die Tarife beginnen kostenlos und wachsen mit deinem Team.',

  // Tab press counter
  'Tab press counter': 'Zähler der Tab-Anschläge',
  'Tab presses: {count}': 'Tab-Anschläge: {count}',
  'Without skip link <b>{count} Tab presses</b>': 'Ohne Skip-Link <b>{count} Tab-Anschläge</b>',
  'With skip link <b>1 Tab + Enter</b>': 'Mit Skip-Link <b>1 Tab + Enter</b>',
  'This run (with link)': 'Dieser Durchlauf (mit Link)',
  'This run (no link)': 'Dieser Durchlauf (ohne Link)',
  '{count} press': '{count} Anschlag',
  '{count} presses': '{count} Anschläge',

  // Step Through
  'Without a skip link': 'Ohne Skip-Link',
  'Keyboard users must Tab through the brand, every navigation link and the search button before they reach the page content.':
    'Tastaturnutzer müssen sich mit Tab durch das Logo, jeden Navigationslink und den Such-Button arbeiten, bevor sie den Seiteninhalt erreichen.',
  'Tab stops before main: links + 2': 'Tab-Stopps vor main: Links + 2',
  'First Tab reveals the link': 'Der erste Tab-Anschlag zeigt den Link',
  'The skip link is the first focusable element. It is visually hidden until it receives focus, then appears at the top-left.':
    'Der Skip-Link ist das erste fokussierbare Element. Er ist visuell verborgen, bis er Fokus erhält, und erscheint dann oben links.',
  'Enter moves focus': 'Enter verschiebt den Fokus',
  'Activating it moves focus to the main region and scrolls the page container to it. The next Tab starts inside the content.':
    'Das Aktivieren verschiebt den Fokus auf den Hauptbereich und scrollt den Seitencontainer dorthin. Der nächste Tab-Anschlag beginnt im Inhalt.',

  // Script
  'Tab through the header': 'Mit Tab durch den Header',
  'No skip link: every navigation link is a Tab stop': 'Kein Skip-Link: Jeder Navigationslink ist ein Tab-Stopp',
  'First Tab': 'Erster Tab-Anschlag',
  'The first Tab press reveals the skip link': 'Das erste Drücken von Tab blendet den Skip-Link ein',
  'Hidden until it receives keyboard focus': 'Verborgen, bis er Tastaturfokus erhält',
  Skip: 'Springen',
  'Enter moves focus to the main content': 'Enter verschiebt den Fokus zum Hauptinhalt',
  'Focus lands on the heading; the container scrolled to it': 'Der Fokus landet auf der Überschrift; der Container ist dorthin gescrollt',
  Continue: 'Weiter',
  'The next Tab starts inside the content': 'Der nächste Tab-Anschlag beginnt im Inhalt',
  'One Tab press instead of the whole header': 'Ein Tab-Anschlag statt des ganzen Headers',
} satisfies Dictionary

/** Name of the sample company, the same in both languages. */
export const keep: Keep = ['Northwind']
