import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Mehrstufiges Formular', 'Formular-Assistent', 'Schrittweises Formular', 'Einrichtungsassistent'],
  shortDescription: 'Ein Formular in geprüften Schritten mit Fortschrittsanzeige, Übergängen in Laufrichtung und Fokus auf der Überschrift jedes Schritts.',
  description:
    'Ein mehrstufiges Formular teilt eine lange Aufgabe in überschaubare Schritte. Eine Schrittanzeige zeigt abgeschlossene, aktuelle und kommende Schritte; jeder Schritt wird geprüft, bevor es weitergeht, beim Zurückgehen bleiben die Eingaben erhalten, abgeschlossene Schritte lassen sich erneut aufrufen, und das Panel gleitet in Laufrichtung herein, während der Fokus zu einer Überschrift wie „Schritt 2 von 4“ springt.',
  tags: ['Assistent', 'Schrittanzeige', 'Mehrstufig', 'Formularvalidierung', 'Fortschritt', 'Onboarding', 'Fokus-Management', 'Gleitender Übergang'],
  searchKeywords: [
    'Formular Schritt für Schritt',
    'Formular-Assistent mit Fortschritt',
    'langes Formular in Schritte aufteilen',
    'Schrittanzeige mit Validierung',
    'Onboarding-Schritte',
    'zurückgehen ohne Daten zu verlieren',
    'Formular mit Prüfschritt',
    'Schritt gleitet nach links und rechts',
  ],
  performanceNote: 'Nur der aktuelle Schritt wird gerendert und über die Web Animations API mit transform und opacity animiert; die Validierung besteht aus ein paar String-Prüfungen.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Buttons „Weiter“ und „Zurück“ oder ein Klick auf einen abgeschlossenen Schritt',
  techniques: ['Validierung pro Schritt', 'Übergang in Laufrichtung', 'Fokus-Management', 'Schrittanzeige mit aria-current="step"', 'Persistenter Formularzustand', 'Prüfschritt'],
  parameters: {
    duration: { label: 'Dauer des Übergangs', description: 'Länge des gleitenden Übergangs zwischen den Schritten.' },
    distance: { label: 'Gleitweg', description: 'Wie weit sich der neue Schritt horizontal bewegt, bevor er zur Ruhe kommt.' },
    validateOnBlur: { label: 'Beim Verlassen prüfen', description: 'Prüft ein Feld, wenn es den Fokus verliert, nicht erst beim Drücken von „Weiter“.' },
  },
  presets: {
    standard: { name: 'Standard' },
    subtle: { name: 'Dezent' },
    expressive: { name: 'Ausdrucksstark' },
    fade: { name: 'Nur Überblenden' },
  },
  comparison: {
    baselineLabel: 'Ein langes Formular',
    enhancedLabel: 'Mehrstufig',
    description: 'Dieselben Fragen auf einer langen, scrollenden Seite mit Validierung erst beim Absenden, verglichen mit vier kurzen, geprüften Schritten und einer Schrittanzeige.',
  },
  instruction: 'Fülle die Felder aus, drücke „Weiter“, geh „Zurück“ oder klicke in der Schrittanzeige auf einen abgeschlossenen Schritt.',
  related: {
    'staged-focus': 'Lenkt die Aufmerksamkeit ebenfalls durch eine Abfolge, eine Stufe nach der anderen.',
    'checkmark-draw': 'Das Häkchen eines abgeschlossenen Schritts ist ein naheliegender Ort für diese Mikrointeraktion.',
    breadcrumbs: 'Eine weitere Art, die Position auf einem Pfad zu zeigen, für Hierarchien statt Abfolgen.',
    'bottom-tab-bar': 'Ein weiteres Navigations-Pattern, das den Zustand erhält: Jeder Tab behält seinen eigenen Zustand.',
    'inline-validation': 'Die Felder jedes Schritts prüfen, bevor es weitergeht, mit der Meldung direkt beim Feld.',
    'goal-gradient-effect': 'Das Prinzip hinter der Fortschrittsanzeige über die Schritte: Die Neigung, auf ein Ziel hinzuarbeiten, wächst, je näher es rückt.',
  },
})
