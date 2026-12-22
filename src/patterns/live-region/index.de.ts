import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Live-Region-Ansagen', 'ARIA-Live-Regionen', 'Screenreader-Ansagen', 'Statusmeldungen für Screenreader'],
  shortDescription: 'Sichtbare Änderungen, gekoppelt mit aria-live-Regionen, damit Screenreader sie ansagen, ohne dass sich der Fokus bewegt.',
  description:
    'Eine Live-Region ist ein Element, dessen Textänderungen von assistiven Technologien angesagt werden. Höfliche Regionen (role="status") warten auf eine Pause; dringliche (role="alert") unterbrechen. Schnelle Änderungen wie beim Filtern werden zu einer einzigen Ansage entprellt, und jede Ansage hat eine sichtbare Entsprechung.',
  tags: ['aria-live', 'Screenreader', 'Status', 'Alert', 'Ansage', 'Entprellung', 'Rückmeldung', 'Dringlichkeit'],
  searchKeywords: [
    'Screenreader sagt Änderung an',
    '„In den Warenkorb gelegt“ ansagen',
    'Anzahl der Ergebnisse ansagen',
    'role alert oder role status',
    'aria live polite assertive',
    'Statusmeldung ohne Fokus',
  ],
  performanceNote: 'Jede Ansage ist eine einzige Textänderung in einem vorhandenen Element; die Entprellung verhindert, dass schnelle Änderungen die Warteschlange der Sprachausgabe überfluten.',
  interactionLabel: 'Datenänderung',
  trigger: 'Eine Zustandsänderung ohne Fokuswechsel: in den Warenkorb legen, Ergebnisse aktualisiert, Speichern fehlgeschlagen',
  techniques: ['aria-live-Regionen', 'role="status" und role="alert"', 'Entprellte Ansagen', 'Visuell verborgene Regionen', 'Dauerhaft vorhandene Regionen'],
  parameters: {
    debounceMs: { label: 'Entprellung der Ansage', description: 'Wie lange das Tippen pausieren muss, bevor die Zahl der Ergebnisse angesagt wird.' },
    errorMode: {
      label: 'Fehlerregion',
      description: 'Ob der Fehler dringlich (role="alert") oder höflich (role="status") angesagt wird.',
      options: { alert: 'role="alert"', status: 'role="status"' },
    },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    immediate: { name: 'Sofort', description: 'Keine Entprellung: Jede neue Zahl von Ergebnissen wird sofort angesagt (meist zu gesprächig).' },
    patient: { name: 'Geduldig', description: 'Wartet auf eine längere Pause, bevor die Ergebnisse angesagt werden.' },
    'polite-errors': { name: 'Höfliche Fehler' },
  },
  comparison: {
    baselineLabel: 'Nur visuell',
    enhancedLabel: 'Live-Regionen',
    description: 'Ohne Live-Regionen ändert sich die Seite für Screenreader-Nutzer lautlos; mit ihnen wird jede Änderung mit der passenden Dringlichkeit angesagt.',
  },
  instruction: 'Füge ein Produkt hinzu, tippe in den Filter, drücke dann „Änderungen speichern“ und beobachte das simulierte Protokoll.',
  related: {
    'toast-stack': 'Toasts sind visuelle Meldungen, die eine Live-Region brauchen, um Screenreader-Nutzer zu erreichen.',
    'skeleton-to-content': 'Auch Ladezustände sollten ansagen, wenn der Inhalt angekommen ist.',
    'confirmation-pulse': 'Eine visuelle Bestätigung, die mit einer Ansage gekoppelt werden sollte.',
    'focus-visible': 'Live-Regionen ergänzen das Fokusmanagement um nicht visuelle Rückmeldungen.',
    'autosave-status': 'Ein Status, der sich an Ort und Stelle ändert (Wird gespeichert…, Gespeichert) und höflich angesagt wird, ohne den Fokus zu verschieben.',
  },
})
