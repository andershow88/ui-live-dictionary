import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Steps done earlier and steps still ahead
  'Create your account': 'Konto erstellen',
  'Verify your email': 'E-Mail-Adresse bestätigen',
  'Choose a workspace name': 'Workspace-Namen wählen',
  'Add a profile photo': 'Profilfoto hinzufügen',
  'Connect your calendar': 'Kalender verbinden',
  'Invite a teammate': 'Teammitglied einladen',
  'Create your first project': 'Erstes Projekt erstellen',
  'Set notification preferences': 'Benachrichtigungen einstellen',
  'Choose a theme': 'Erscheinungsbild wählen',
  'Import your contacts': 'Kontakte importieren',
  'Turn on two-step verification': 'Bestätigung in zwei Schritten aktivieren',

  // Panels
  'Profile setup': 'Profil einrichten',
  'A checklist with no progress indication.': 'Eine Checkliste ohne Fortschrittsanzeige.',
  'From zero': 'Ab null',
  'Starts at zero': 'Beginnt bei null',
  'Counts only the {count} steps still ahead.': 'Zählt nur die {count} noch offenen Schritte.',
  'With prior': 'Mit Vorarbeit',
  'Shows prior progress': 'Zeigt bisherigen Fortschritt',
  // Worded without a plural form: the number can be 0 – 3.
  'Also counts the {count} step already done.': 'Zählt {count} bereits erledigten Schritt mit.',
  'Also counts the {count} steps already done.': 'Zählt {count} bereits erledigte Schritte mit.',
  '{done} of {total}': '{done} von {total}',
  '{title} progress': 'Fortschritt: {title}',
  '{done} of {total} steps done': '{done} von {total} Schritten erledigt',
  'All done': 'Alles erledigt',
  'Almost there: {count} step to go': 'Fast geschafft: noch {count} Schritt',
  'Almost there: {count} steps to go': 'Fast geschafft: noch {count} Schritte',
  // Without “Schritt(e)”, so it reads correctly for one step as well.
  '{count} step to go': 'Noch {count} Schritt',
  '{count} steps to go': 'Noch {count} Schritte',
  'No progress shown.': 'Kein Fortschritt angezeigt.',
  Done: 'Erledigt',
  'To do': 'Offen',
  'The prior steps were really completed. Counting them is honest; adding invented steps just to look further along would not be.':
    'Die früheren Schritte wurden wirklich erledigt. Sie mitzuzählen ist ehrlich; erfundene Schritte hinzuzufügen, nur um weiter zu wirken, wäre es nicht.',
  Reset: 'Zurücksetzen',
  'Setup complete': 'Eingerichtet',
  'Complete next step': 'Schritt erledigen',
  'Step done: {step}': 'Schritt erledigt: {step}',
  'Progress reset': 'Fortschritt zurückgesetzt',

  // Script
  'No progress shown': 'Kein Fortschritt',
  'Two displays': 'Zwei Anzeigen',
  'A checklist without any progress indication': 'Eine Checkliste ganz ohne Fortschrittsanzeige',
  'Both panels track the same real work': 'Beide Panels verfolgen dieselbe echte Arbeit',
  'Without earlier steps, both displays start at zero': 'Ohne frühere Schritte beginnen beide Anzeigen bei null',
  'Same first step, different starting point: the second display already counts the earlier steps':
    'Gleicher erster Schritt, anderer Ausgangspunkt: Die zweite Anzeige zählt die früheren Schritte bereits mit',
  'Near the goal the remaining steps stand out more': 'Nahe am Ziel treten die verbleibenden Schritte stärker hervor',
  'Only real, completed steps are counted: no padding with invented steps': 'Gezählt werden nur echte, erledigte Schritte: kein Auffüllen mit erfundenen Schritten',
} satisfies Dictionary

export const keep: Keep = []
