import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Goal-Gradient-Effekt', 'Goal-Gradient-Hypothese'],
  shortDescription: 'Die Neigung, sich einem Ziel zu nähern, wächst mit der Nähe zum Ziel: Zeige ehrlichen, sichtbaren Fortschritt.',
  description:
    'Der Goal-Gradient-Effekt besagt, dass die Neigung, sich einem Ziel zu nähern, mit der Nähe zum Ziel zunimmt; deshalb wird ein klarer Hinweis auf den Fortschritt empfohlen. Dieses Experiment vergleicht eine Anzeige zur Profilvervollständigung, die bei null beginnt, mit einer, die bereits erledigte Schritte ehrlich mitzählt, und hebt die letzte Etappe hervor. Es veranschaulicht das Prinzip; es misst seine Wirkung nicht.',
  tags: ['Goal Gradient', 'Fortschritt', 'Vervollständigung', 'Onboarding', 'Motivation', 'Checkliste', 'UX-Gesetz'],
  searchKeywords: [
    'Fortschritt der Profilvervollständigung',
    'Fortschritt zeigen, um Nutzer zu motivieren',
    'Fortschrittsbalken kurz vor dem Ziel',
    'Fortschritt einer Onboarding-Checkliste',
    'Fortschritt auf einer Treuekarte',
    'bereits erledigte Schritte',
  ],
  performanceNote: 'Zwei kleine Fortschrittsbalken mit Übergängen der Breite; in Ruhe wird nichts animiert.',
  interactionLabel: 'Interaktives Experiment',
  trigger: 'Erledige die Schritte nacheinander und vergleiche die beiden Fortschrittsanzeigen',
  techniques: ['Fortschrittsanzeige', 'Ehrlicher bisheriger Fortschritt', 'Hervorhebung nahe am Ziel', 'progressbar-Semantik'],
  parameters: {
    steps: { label: 'Offene Schritte', description: 'Wie viele Schritte noch zu erledigen sind.' },
    priorDone: { label: 'Bereits erledigte Schritte', description: 'Schritte, die wirklich schon früher erledigt wurden (Konto, E-Mail …) und in der zweiten Anzeige mitgezählt werden.' },
    nearGoal: { label: 'Letzte Etappe hervorheben', description: 'Macht den Balken dicker und farbig, wenn höchstens zwei Schritte übrig sind.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    short: { name: 'Kurze Checkliste' },
    long: { name: 'Lange Checkliste' },
    'no-prior': { name: 'Keine früheren Schritte', description: 'Beide Anzeigen sind identisch.' },
  },
  comparison: {
    baselineLabel: 'Keine Fortschrittsanzeige',
    enhancedLabel: 'Sichtbarer Fortschritt',
    description:
      'Die Ausgangslösung ist eine schlichte Checkliste; die Seite mit dem Experiment zeigt zwei ehrliche Fortschrittsanzeigen, die sich nur darin unterscheiden, ob bereits erledigte frühere Schritte mitgezählt werden.',
  },
  instruction: 'Drücke „Schritt erledigen“ und vergleiche, wie die beiden Anzeigen den Fortschritt darstellen.',
  related: {
    'button-to-progress': 'Ein Button, der sich für eine einzelne Aktion in eine Fortschrittsanzeige verwandelt.',
    'checkmark-draw': 'Rückmeldung über das Erledigen einzelner Schritte.',
    'von-restorff-effect': 'Aus derselben Gruppe: ein weiteres Prinzip, als Veranschaulichung dargestellt.',
    'skeleton-to-content': 'Eine weitere Art zu zeigen, dass etwas im Gange ist.',
    'multi-step-form': 'Ein Stepper, der zeigt, wie viele Schritte noch fehlen, und so das nahende Ziel sichtbar macht.',
    'onboarding-checklist': 'Eine Checkliste, deren Fortschrittsring zeigt, wie nah die Einrichtung am Abschluss ist.',
  },
})
