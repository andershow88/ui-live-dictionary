import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Changelog entries (title, text, tag)
  'Faster incremental builds': 'Schnellere inkrementelle Builds',
  'Module graphs are cached between runs, so rebuilding after a small edit no longer starts from scratch.':
    'Modulgraphen werden zwischen Läufen zwischengespeichert, daher beginnt ein Neubau nach einer kleinen Änderung nicht mehr bei null.',
  'Fixed export for large reports': 'Export großer Berichte behoben',
  'Exports with more than ten thousand rows no longer time out and now include column formatting.':
    'Exporte mit mehr als zehntausend Zeilen brechen nicht mehr wegen Zeitüberschreitung ab und enthalten jetzt die Spaltenformatierung.',
  'Keyboard shortcuts for navigation': 'Tastenkürzel für die Navigation',
  'Move between workspaces, projects and recent files without leaving the keyboard.':
    'Wechsle zwischen Arbeitsbereichen, Projekten und zuletzt verwendeten Dateien, ohne die Tastatur zu verlassen.',
  'Adaptive appearance': 'Adaptives Aussehen',
  'The interface now follows the system theme and switches at sunset when automatic mode is enabled.':
    'Die Oberfläche folgt jetzt dem Erscheinungsbild des Systems und wechselt bei Sonnenuntergang, wenn der automatische Modus aktiv ist.',
  'Improved offline sync': 'Besserer Offline-Sync',
  'Changes made without a connection are merged more reliably, with clearer conflict messages.':
    'Ohne Verbindung vorgenommene Änderungen werden zuverlässiger zusammengeführt, mit klareren Konfliktmeldungen.',
  'Audit log filters': 'Audit-Log-Filter',
  'Filter the audit log by person, action type and date range, and export the result.': 'Filtere das Audit-Log nach Person, Aktionstyp und Zeitraum und exportiere das Ergebnis.',
  'Webhook retries': 'Webhook-Wiederholungen',
  'Failed webhook deliveries are retried with exponential backoff and show up in the delivery log.':
    'Fehlgeschlagene Webhook-Zustellungen werden mit exponentiellem Backoff wiederholt und erscheinen im Zustellprotokoll.',
  'New navigation': 'Neue Navigation',
  'A redesigned sidebar groups projects by team and keeps recently used items one click away.':
    'Eine neu gestaltete Seitenleiste gruppiert Projekte nach Team und hält zuletzt verwendete Elemente einen Klick entfernt bereit.',
  'Accessible charts': 'Barrierefreie Diagramme',
  'Charts now expose their data as tables for screen readers and support keyboard exploration.':
    'Diagramme stellen ihre Daten jetzt als Tabellen für Screenreader bereit und lassen sich per Tastatur erkunden.',
  'Team roles': 'Teamrollen',
  'Grant read, comment or edit access per project instead of per workspace.': 'Vergib Lese-, Kommentar- oder Bearbeitungsrechte pro Projekt statt pro Arbeitsbereich.',
  'Scheduled reports': 'Geplante Berichte',
  'Deliver weekly summaries to any inbox or channel at a time you choose.': 'Sende wöchentliche Zusammenfassungen zu einer Uhrzeit deiner Wahl in jedes Postfach oder jeden Kanal.',
  'Smaller bundle': 'Kleineres Bundle',
  'The default build is smaller after removing unused locale data and polyfills.': 'Der Standard-Build ist nach dem Entfernen ungenutzter Locale-Daten und Polyfills kleiner.',
  'Search improvements': 'Bessere Suche',
  'Search now understands typos, abbreviations and file extensions.': 'Die Suche versteht jetzt Tippfehler, Abkürzungen und Dateiendungen.',
  'Fixed duplicate notifications': 'Doppelte Benachrichtigungen behoben',
  'A rare race condition could deliver the same notification twice; it is resolved.':
    'Eine seltene Race Condition konnte dieselbe Benachrichtigung doppelt zustellen; sie ist behoben.',
  Performance: 'Performance',
  Fix: 'Behoben',
  Feature: 'Neu',
  Improvement: 'Verbesserung',

  Changelog: 'Änderungen',
  'Release notes': 'Versionshinweise',
  'Everything that changed in Meridian, newest first.': 'Alle Änderungen in Meridian, die neuesten zuerst.',
  'Back to top': 'Nach oben',
  'Scrolled {offset} px · button shown': 'Gescrollt: {offset} px · Button sichtbar',
  'Scrolled {offset} px · button at {threshold} px': 'Gescrollt: {offset} px · Button ab {threshold} px',

  // Script
  'Below the threshold': 'Unter der Schwelle',
  'Near the top the control stays out of the way': 'Nahe am Anfang hält sich das Bedienelement zurück',
  'Scroll down': 'Nach unten scrollen',
  'The button appears after scrolling past {threshold} px': 'Der Button erscheint, sobald mehr als {threshold} px gescrollt wurden',
  'It fades and scales in once the threshold is passed': 'Nach Überschreiten der Schwelle blendet er sich mit einer Skalierung ein',
  'The ring shows how far through the content you are': 'Der Ring zeigt, wie weit du im Inhalt bist',
  'The ring fills with the scroll position': 'Der Ring füllt sich mit der Scrollposition',
  Return: 'Zurück nach oben',
  'Activating it jumps to the top instantly': 'Beim Aktivieren springt die Seite sofort nach oben',
  'Activating it jumps to the top and moves focus there': 'Beim Aktivieren springt die Seite sofort nach oben, und der Fokus wandert an den Anfang',
  'Activating it returns smoothly to the top': 'Beim Aktivieren geht es sanft nach oben',
  'Activating it returns smoothly and moves focus to the top': 'Beim Aktivieren geht es sanft nach oben, und der Fokus wandert an den Anfang',
  'Focus now sits on the heading, so Tab continues from the top': 'Der Fokus liegt jetzt auf der Überschrift, daher macht Tab oben weiter',
  'The button hides again once the top region is reached': 'Der Button verschwindet wieder, sobald der obere Bereich erreicht ist',
} satisfies Dictionary

export const keep: Keep = []
