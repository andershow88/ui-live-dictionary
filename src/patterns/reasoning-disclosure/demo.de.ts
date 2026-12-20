import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // The scripted steps: label while working, label when done, detail.
  'Searching documents…': 'Durchsuche Dokumente…',
  'Searched documents': 'Dokumente durchsucht',
  'Matched the Travel Policy, Expense Handbook and Finance FAQ': 'Treffer in Reiserichtlinie, Spesenhandbuch und Finanz-FAQ',
  'Reading 3 sources…': 'Lese 3 Quellen…',
  'Read 3 sources': '3 Quellen gelesen',
  'Travel Policy §4.2 and §5.1, Expense Handbook §2.3': 'Reiserichtlinie § 4.2 und § 5.1, Spesenhandbuch § 2.3',
  'Comparing policy sections…': 'Vergleiche Regelungen…',
  'Compared policy sections': 'Regelungen verglichen',
  'Checked the fare rules against the approval rules': 'Tarifregeln mit den Freigaberegeln abgeglichen',
  'Drafting answer…': 'Entwerfe Antwort…',
  'Drafted answer': 'Antwort entworfen',
  'Two sentences, citing the sections it used': 'Zwei Sätze, mit Angabe der verwendeten Abschnitte',
  'Can I book premium economy for a four-hour flight?': 'Kann ich für einen vierstündigen Flug Premium Economy buchen?',
  'Economy class is the default fare for flights under six hours. Premium economy needs written approval from a department lead.':
    'Für Flüge unter sechs Stunden ist Economy der Standardtarif. Premium Economy braucht eine schriftliche Freigabe der Abteilungsleitung.',

  // Decimal comma for the step durations (“0,8 s”).
  '{integer}.{decimal}': '{integer},{decimal}',
  'Thinking…': 'Denkt nach…',
  'Worked for {seconds} seconds. Answer ready.': 'Hat {seconds} Sek. gearbeitet. Antwort bereit.',
  'Step {step} of {total}': 'Schritt {step} von {total}',
  'Worked for {seconds} s': 'Hat {seconds} s gearbeitet',
  'Travel Assistant': 'Reiseassistent',
  'Run again': 'Erneut ausführen',

  // Step Through
  Working: 'Arbeitet',
  'A compact status row names the current step and shimmers only while the assistant is working. The text is announced politely when it changes.':
    'Eine kompakte Statuszeile nennt den aktuellen Schritt und schimmert nur, solange der Assistent arbeitet. Ändert sich der Text, wird er höflich (polite) angesagt.',
  'Collapsed summary': 'Eingeklappte Zusammenfassung',
  'When the work is done the shimmer stops and the row collapses to a one-line summary. The answer takes the space below.':
    'Ist die Arbeit erledigt, endet das Schimmern, und die Zeile klappt zu einer einzeiligen Zusammenfassung zusammen. Die Antwort nimmt den Platz darunter ein.',
  'Expanded timeline': 'Ausgeklappte Zeitleiste',
  'The disclosure button reveals the steps that were taken, each with its duration, for readers who want to know how the answer was produced.':
    'Der Aufklapp-Button zeigt die ausgeführten Schritte, jeweils mit ihrer Dauer, für alle, die wissen möchten, wie die Antwort entstanden ist.',

  // Script
  'A spinner says only that something is happening': 'Ein Spinner sagt nur, dass etwas passiert',
  'No step, no source, no sense of progress': 'Kein Schritt, keine Quelle, kein Gefühl für den Fortschritt',
  Done: 'Fertig',
  'The answer appears with no record of the work': 'Die Antwort erscheint ohne jeden Nachweis der Arbeit',
  'A compact row names the current step': 'Eine kompakte Zeile nennt den aktuellen Schritt',
  'The shimmer runs only while the assistant is working': 'Das Schimmern läuft nur, solange der Assistent arbeitet',
  Summary: 'Zusammenfassung',
  'Afterwards the row collapses to a one-line summary': 'Danach klappt die Zeile zu einer einzeiligen Zusammenfassung zusammen',
  Disclose: 'Aufklappen',
  'A disclosure button reveals the steps and their durations': 'Ein Aufklapp-Button zeigt die Schritte und ihre Dauer',
  'aria-expanded tells assistive technology the timeline is open': 'aria-expanded teilt assistiven Technologien mit, dass die Zeitleiste offen ist',
} satisfies Dictionary

export const keep: Keep = []
