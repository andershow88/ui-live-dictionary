import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Fictional internal documents of the sample company Northwind (the name stays).
  'Air travel': 'Flugreisen',
  'Northwind Travel Policy · Section 4.2': 'Northwind-Reiserichtlinie · Abschnitt 4.2',
  'Economy class is the default fare for flights under six hours. Premium economy needs written approval from a department lead.':
    'Für Flüge unter sechs Stunden ist Economy der Standardtarif. Premium Economy braucht eine schriftliche Freigabe der Abteilungsleitung.',
  Accommodation: 'Unterkunft',
  'Northwind Travel Policy · Section 5.1': 'Northwind-Reiserichtlinie · Abschnitt 5.1',
  'Hotel bookings should stay within the nightly rate listed for the destination city in Appendix B.':
    'Hotelbuchungen sollten im Satz pro Nacht bleiben, der in Anhang B für die Zielstadt angegeben ist.',
  Receipts: 'Belege',
  'Northwind Expense Handbook · Section 2.3': 'Northwind-Spesenhandbuch · Abschnitt 2.3',
  'Receipts for every expense must be uploaded to the expense tool within 30 days of the return date.':
    'Belege für jede Ausgabe müssen innerhalb von 30 Tagen nach dem Rückreisedatum in das Spesentool hochgeladen werden.',
  'Reimbursement timing': 'Zeitpunkt der Erstattung',
  'Northwind Finance FAQ · Payments': 'Northwind-Finanz-FAQ · Zahlungen',
  'Approved expense reports are paid with the next monthly payroll run.': 'Genehmigte Spesenabrechnungen werden mit der nächsten monatlichen Gehaltsabrechnung ausgezahlt.',

  // The answer (the first two sentences also on the card)
  'Book economy class for flights under six hours; premium economy needs written approval.': 'Buche Economy für Flüge unter sechs Stunden; Premium Economy braucht eine schriftliche Freigabe.',
  'Keep hotel stays within the nightly rate listed for the destination city.': 'Bleib bei Hotels unter dem für die Zielstadt angegebenen Satz pro Nacht.',
  'Upload every receipt within 30 days of returning.': 'Lade jeden Beleg innerhalb von 30 Tagen nach der Rückkehr hoch.',
  'Approved reports are paid with the next monthly payroll run.': 'Genehmigte Abrechnungen werden mit der nächsten monatlichen Gehaltsabrechnung ausgezahlt.',
  'What are the rules for booking business travel?': 'Welche Regeln gelten für die Buchung von Dienstreisen?',

  'Source {n}: {doc}': 'Quelle {n}: {doc}',
  Sources: 'Quellen',
  'Sources · {count}': 'Quellen · {count}',
  'Policy Assistant': 'Richtlinien-Assistent',
  'Scripted demo · fictional documents': 'Demo mit Skript · fiktive Dokumente',

  // Script
  Answer: 'Antwort',
  'The answer makes four claims; the sources are only listed at the end': 'Die Antwort enthält vier Aussagen; die Quellen stehen nur als Liste am Ende',
  'Which source supports which claim? The reader has to guess': 'Welche Quelle belegt welche Aussage? Man muss raten',
  Chips: 'Chips',
  'Each claim carries a numbered citation': 'Jede Aussage trägt eine nummerierte Quellenangabe',
  'The supported sentence is highlighted and the source previewed': 'Der belegte Satz wird hervorgehoben und die Quelle als Vorschau gezeigt',
  'Jump to source': 'Zur Quelle springen',
  'Activating a chip scrolls the sources panel and focuses the source': 'Ein aktivierter Chip scrollt die Quellenliste und fokussiert die Quelle',
  'The source is previewed': 'Die Quelle wird als Vorschau gezeigt',
  'Source 3 is scrolled into view and highlighted': 'Quelle 3 wird in den sichtbaren Bereich gescrollt und hervorgehoben',
  Keyboard: 'Tastatur',
  'Focus shows the same preview, and Escape closes it': 'Fokus zeigt dieselbe Vorschau, und Esc schließt sie',
} satisfies Dictionary

export const keep: Keep = []
