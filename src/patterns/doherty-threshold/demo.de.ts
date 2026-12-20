import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Feedback strategies (long and short labels)
  'No feedback': 'Kein Feedback',
  'Immediate visual feedback': 'Sofortiges visuelles Feedback',
  'Loading spinner': 'Lade-Spinner',
  'Skeleton loading': 'Skeleton Loading',
  'Optimistic UI': 'Optimistic UI',
  'Progress indication': 'Fortschrittsanzeige',
  None: 'Ohne',
  Immediate: 'Sofort',
  Spinner: 'Spinner',
  Skeleton: 'Skeleton',
  Optimistic: 'Optimistisch',
  Progress: 'Fortschritt',

  // Sample tasks
  'Review roadmap': 'Roadmap prüfen',
  'Update API docs': 'API-Doku aktualisieren',
  'Prepare release notes': 'Versionshinweise vorbereiten',
  'Fix login redirect': 'Login-Weiterleitung beheben',
  'Schedule design review': 'Design-Review planen',
  'Archive old sprints': 'Alte Sprints archivieren',
  'Design system audit': 'Design-System-Audit',
  'Write changelog': 'Changelog schreiben',
  'Review pull requests': 'Pull Requests prüfen',

  // Descriptive wording for the response time
  'Feels instantaneous': 'Wirkt unmittelbar',
  Responsive: 'Reaktionsschnell',
  'Noticeable delay': 'Spürbare Verzögerung',
  'Sluggish without feedback': 'Träge ohne Feedback',
  'Slow — feedback becomes essential': 'Langsam – Feedback wird unverzichtbar',

  'Adding “{title}”…': '„{title}“ wird hinzugefügt…',
  'Adding “{title}”': '„{title}“ wird hinzugefügt',
  'Saving…': 'Wird gespeichert…',
  Response: 'Antwort',
  Feedback: 'Feedback',
  'Simulated pointer': 'Simulierter Zeiger',
  'Project tasks': 'Projektaufgaben',
  '{time} · {strategy}': '{time} · {strategy}',
  'Roadmap Q1 · {count} tasks': 'Roadmap Q1 · {count} Aufgaben',
  'Adding…': 'Wird hinzugefügt…',
  'Add task': 'Neue Aufgabe',
  'Response timeline': 'Zeitachse der Antwort',
  '0.1 s': '0,1 s',
  'Configured response: {time}': 'Eingestellte Antwortzeit: {time}',
  click: 'Klick',
  '3 s (square-root scale)': '3 s (Quadratwurzel-Skala)',
  'Descriptive wording only — not a measured threshold.': 'Nur beschreibende Worte – kein gemessener Schwellenwert.',
  '{strategy} is showing now.': '{strategy} wird gerade gezeigt.',
  '{strategy}.': '{strategy}.',
  'Re-clicks': 'Mehrfachklicks',
  'Click “Add task” to start.': 'Klicke zum Start auf „Neue Aufgabe“.',
  '{count} repeat click ignored while waiting.': '{count} wiederholter Klick beim Warten ignoriert.',
  '{count} repeat clicks ignored while waiting.': '{count} wiederholte Klicks beim Warten ignoriert.',
  'The ≈400 ms marker is the figure historically associated with Doherty and Thadani (1982), shown as a reference — not a hard boundary. Delays are simulated; at 1× speed they run in real time, and the playback speed scales them.':
    'Die Markierung bei ≈400 ms ist der Wert, der historisch mit Doherty und Thadani (1982) verbunden wird, und dient als Bezugspunkt – nicht als harte Grenze. Die Verzögerungen sind simuliert; bei 1× Geschwindigkeit laufen sie in Echtzeit, die Wiedergabegeschwindigkeit skaliert sie.',
  'Your impression of these delays is subjective; nothing here is a validated measurement.': 'Dein Eindruck dieser Verzögerungen ist subjektiv; nichts hier ist eine validierte Messung.',

  // Script
  'Simulated pointer — the response times are simulated delays. Try it yourself in Manual mode.':
    'Simulierter Zeiger – die Antwortzeiten sind simulierte Verzögerungen. Probier es im Modus „Manuell“ selbst aus.',
  'The ≈400 ms marker is a historical reference point, not a hard boundary': 'Die Markierung bei ≈400 ms ist ein historischer Bezugspunkt, keine harte Grenze',
  'Same delay, but nothing on screen shows that the action was received': 'Gleiche Verzögerung, aber nichts auf dem Bildschirm zeigt, dass die Aktion angekommen ist',
  'Same delay, but the feedback shows that the interface has understood the action': 'Gleiche Verzögerung, aber das Feedback zeigt, dass die Oberfläche die Aktion verstanden hat',
  'Without feedback': 'Ohne Feedback',
  'With feedback': 'Mit Feedback',
  'The same 1.5 s delay with no feedback at all': 'Dieselbe Verzögerung von 1,5 s ganz ohne Feedback',
  'The same 1.5 s delay with skeleton feedback': 'Dieselbe Verzögerung von 1,5 s mit Skeleton-Feedback',
} satisfies Dictionary

export const keep: Keep = []
