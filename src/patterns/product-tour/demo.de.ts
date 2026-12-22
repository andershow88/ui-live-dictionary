import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Tour steps
  'Your workspace': 'Dein Arbeitsbereich',
  'Switch between the overview, reports and your audience from the sidebar.': 'Wechsle in der Seitenleiste zwischen Übersicht, Berichten und deiner Zielgruppe.',
  'Find anything': 'Alles finden',
  'Search reports, people and settings from one place.': 'Durchsuche Berichte, Personen und Einstellungen an einem Ort.',
  'Create a report': 'Bericht erstellen',
  'Start from a template or a blank page and share it with your team.': 'Starte mit einer Vorlage oder leeren Seite und teile ihn mit deinem Team.',
  'Track performance': 'Leistung verfolgen',
  'Revenue and activity update live, so you always see where you stand.': 'Umsatz und Aktivität werden live aktualisiert, so siehst du immer, wo du stehst.',

  // Dashboard
  Overview: 'Übersicht',
  Reports: 'Berichte',
  Audience: 'Zielgruppe',
  Settings: 'Einstellungen',
  Search: 'Suche',
  'Take the tour': 'Tour starten',
  'New report': 'Neuer Bericht',
  Dashboard: 'Dashboard',
  Revenue: 'Umsatz',
  'Active users': 'Aktive Nutzer',
  Conversion: 'Konversionsrate',
  '$48.2k': '48,2 Tsd. $',
  '8,431': '8.431',
  '4.8%': '4,8 %',
  '+12.4%': '+12,4 %',
  '+3.1%': '+3,1 %',
  '+0.6%': '+0,6 %',
  'Revenue this quarter': 'Umsatz in diesem Quartal',

  // Popover
  '{current} of {total}': '{current} von {total}',
  'Skip tour': 'Überspringen',
  Back: 'Zurück',
  Next: 'Weiter',
  Done: 'Fertig',

  // Static modal (comparison)
  'Welcome to Northwind': 'Willkommen bei Northwind',
  Close: 'Schließen',
  'Workspace sidebar': 'Seitenleiste des Arbeitsbereichs',
  'Switch between overview, reports and audience.': 'Wechsle zwischen Übersicht, Berichten und Zielgruppe.',
  'Find reports, people and settings.': 'Finde Berichte, Personen und Einstellungen.',
  'Start from a template or a blank page.': 'Starte mit einer Vorlage oder einer leeren Seite.',
  'Live chart': 'Live-Diagramm',
  'Revenue and activity update in real time.': 'Umsatz und Aktivität aktualisieren sich in Echtzeit.',
  'Got it': 'Verstanden',

  // Step Through
  'Entry point': 'Einstieg',
  'The tour is offered, never forced: a visible “Take the tour” button starts it, and it can be restarted at any time.':
    'Die Tour wird angeboten, nie aufgezwungen: Ein sichtbarer Button „Tour starten“ startet sie, und sie lässt sich jederzeit neu starten.',
  'Spotlight and popover': 'Spotlight und Popover',
  'A dimmed layer with a cut-out highlights the first target. A popover next to it explains the feature and shows the position (“1 of 4”). Focus moves into the popover.':
    'Eine abgedunkelte Ebene mit einer Aussparung hebt das erste Ziel hervor. Ein Popover daneben erklärt die Funktion und zeigt die Position („1 von 4“). Der Fokus wandert in das Popover.',
  'Moving between targets': 'Wechsel zwischen den Zielen',
  'Next moves the cut-out and the popover smoothly to the next target. Back returns, Skip ends the tour.':
    '„Weiter“ bewegt Aussparung und Popover fließend zum nächsten Ziel. „Zurück“ kehrt zurück, „Überspringen“ beendet die Tour.',
  'Last step': 'Letzter Schritt',
  'The final step replaces Next with Done and closes the tour.': 'Im letzten Schritt ersetzt „Fertig“ den Button „Weiter“ und schließt die Tour.',
  'Next → Done': 'Weiter → Fertig',
  Finish: 'Abschluss',
  'The layer disappears, the page is interactive again and focus returns to the control that started the tour.':
    'Die Ebene verschwindet, die Seite ist wieder bedienbar, und der Fokus kehrt zu dem Bedienelement zurück, das die Tour gestartet hat.',
  'focus() → start button': 'focus() → Start-Button',

  // Script
  Modal: 'Modal',
  'A static modal explains every feature at once': 'Ein statisches Modal erklärt alle Funktionen auf einmal',
  'Four features in one block: easy to skim, hard to remember': 'Vier Funktionen in einem Block: schnell überflogen, schwer zu merken',
  'Dismissing it leaves no connection to the interface behind': 'Nach dem Schließen bleibt kein Bezug zur Oberfläche zurück',
  Start: 'Start',
  'The tour starts from a visible button': 'Die Tour startet über einen sichtbaren Button',
  'The cut-out highlights the target; everything else is dimmed': 'Die Aussparung hebt das Ziel hervor; alles andere wird abgedunkelt',
  Steps: 'Schritte',
  'Next moves the spotlight and the popover to the next target': '„Weiter“ bewegt Spotlight und Popover zum nächsten Ziel',
  'The popover shows the position in the tour: “3 of 4”': 'Das Popover zeigt die Position in der Tour: „3 von 4“',
  'Done ends the tour and returns focus to the button that started it': '„Fertig“ beendet die Tour und gibt den Fokus an den Button zurück, der sie gestartet hat',
  Escape: 'Esc',
  'Escape is switched off: only the buttons end the tour': 'Esc ist abgeschaltet: Nur die Buttons beenden die Tour',
  'Escape skips the tour at any time': 'Esc überspringt die Tour jederzeit',
} satisfies Dictionary

export const keep: Keep = [
  // Sample product name.
  'Northwind',
]
