import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['400-ms-Regel', 'Schwellenwert der Antwortzeit', 'Antwortzeit'],
  shortDescription: 'Erlebe dieselbe Aktion mit 50 ms bis 3 s Antwortzeit, mit und ohne Feedback während des Wartens.',
  description:
    'Doherty und Thadani (1982) berichteten, dass die Produktivität bei interaktiver Computernutzung deutlich stieg, wenn die Antwortzeiten des Systems sanken; oft zitiert wird dabei der Wert von etwa 400 ms. In diesem Experiment führst du dieselbe Aktion mit simulierten Antwortzeiten von 50 ms bis 3 s und sechs Feedback-Strategien aus. Der Wert von 400 ms ist ein historischer Bezugspunkt, keine allgemeingültige Garantie und keine harte Grenze.',
  tags: ['Doherty', 'Antwortzeit', 'Latenz', 'Feedback', 'Laden', 'Skeleton', 'Optimistic UI', 'Spinner', 'Fortschritt', 'wahrgenommene Performance'],
  searchKeywords: [
    'Doherty',
    'Doherty Threshold',
    'Antwortzeit',
    '400ms',
    '400 ms',
    'Wahrnehmung von Latenz',
    'wahrgenommene Performance',
    'wie schnell sollte eine Oberfläche reagieren',
    'Feedback beim Laden',
    'Spinner oder Skeleton',
    'optimistisches Update',
  ],
  performanceNote: 'Timer über die Uhr der Demo; Spinner-, Shimmer- und Fortschrittsanimationen rein in CSS; im Leerlauf läuft nichts.',
  interactionLabel: 'Interaktives Experiment',
  trigger: 'Klicke auf eine Aktion und beobachte, wie die Oberfläche im Lauf der Zeit reagiert',
  techniques: ['Simulierte Latenz', 'Skeleton Screen', 'Optimistic UI', 'Determinierte Fortschrittsanzeige', 'Sofortige Bestätigung'],
  parameters: {
    responseTime: {
      label: 'Antwortzeit',
      description: 'Simulierte Zeit, bis das Ergebnis bereitsteht. Wird mit der Wiedergabegeschwindigkeit skaliert.',
      options: { '50': '50 ms', '100': '100 ms', '200': '200 ms', '400': '400 ms', '800': '800 ms', '1500': '1,5 s', '3000': '3 s' },
    },
    feedback: {
      label: 'Feedback-Strategie',
      description: 'Was die Oberfläche zeigt, solange das Ergebnis aussteht.',
      options: {
        none: 'Kein Feedback',
        immediate: 'Sofortiges visuelles Feedback',
        spinner: 'Lade-Spinner',
        skeleton: 'Skeleton Loading',
        optimistic: 'Optimistic UI',
        progress: 'Fortschrittsanzeige',
      },
    },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    instant: { name: 'Sofort', description: 'Schnell genug, dass Feedback kaum nötig ist.' },
    'slow-silent': { name: 'Langsam und stumm', description: 'Eine lange Verzögerung ganz ohne Feedback.' },
    'slow-progress': { name: 'Langsam mit Fortschritt', description: 'Dieselbe Verzögerung, durch eine determinierte Fortschrittsanzeige erträglich gemacht.' },
    optimistic: { name: 'Optimistisch', description: 'Zeigt das erwartete Ergebnis sofort.' },
  },
  comparison: {
    baselineLabel: 'Kein Feedback',
    enhancedLabel: 'Mit Feedback',
    description:
      'Beide Seiten verwenden dieselbe simulierte Antwortzeit. Die linke Seite zeigt nichts, bis das Ergebnis eintrifft; die rechte Seite verwendet die gewählte Feedback-Strategie.',
  },
  instruction: 'Wähle eine Antwortzeit und eine Feedback-Strategie, klicke dann auf „Neue Aufgabe“ und achte darauf, wie sich das Warten anfühlt.',
  related: {
    'skeleton-to-content': 'Die hier verglichene Skeleton-Strategie, einschließlich der Übergabe vom Platzhalter an den echten Inhalt.',
    'button-to-progress': 'Den gedrückten Button selbst in eine Fortschrittsanzeige verwandeln.',
    'confirmation-pulse': 'Sofortige Bestätigung einer Aktion, bevor ihr Ergebnis feststeht.',
    'toast-stack': 'Bestätigungen, nachdem eine asynchrone Aktion abgeschlossen ist.',
    'fitts-law': 'Ein verwandtes Gesetz dazu, wie lange Menschen brauchen, um ein Ziel zu erreichen; bei Doherty geht es darum, wie schnell das System antwortet.',
    'optimistic-ui': 'Sofort reagieren, indem das erwartete Ergebnis gezeigt wird, bevor der Server es bestätigt.',
    'delayed-spinner': 'Entscheiden, ab wann ein Warten lang genug für eine Ladeanzeige ist.',
  },
})
