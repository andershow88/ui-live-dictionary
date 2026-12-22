import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Verzögerter Ladeindikator', 'Verzögerter Spinner', 'Ladeanzeige mit Verzögerung', 'Mindestanzeigedauer für Spinner'],
  shortDescription: 'Zeigt einen Spinner erst nach einer Verzögerung und hält ihn eine Mindestzeit lang, damit schnelle Antworten nie flackern.',
  description:
    'Die Anzeige erscheint nur, wenn eine Anfrage nach Ablauf der Schwelle noch läuft, und bleibt, sobald sie sichtbar ist, eine Mindestdauer lang stehen. Schnelle Antworten zeigen gar keine Anzeige; langsame erhalten eine ruhige. Eine Zeitachse veranschaulicht die Dauer der Anfrage, die Schwelle und das Mindestzeitfenster der Anzeige.',
  tags: ['Spinner', 'Laden', 'Verzögerung', 'Flackern', 'Schwelle', 'Mindestdauer', 'wahrgenommene Performance', 'useTransition'],
  searchKeywords: ['Spinner blitzt bei schnellen Anfragen auf', 'Flackern beim Laden vermeiden', 'Spinner erst nach Verzögerung zeigen', 'Mindestladezeit', 'Blinken des Spinners verhindern', 'Schwelle für Ladeanzeige'],
  performanceNote: 'Zwei Timer und ein boolescher Wert pro Anfrage; der Spinner dreht sich nur, solange er sichtbar ist.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Eine asynchrone Anfrage mit unbekannter Dauer',
  techniques: ['Verzögerungs-Timer', 'Mindestanzeigedauer', 'Abbrechen von Timern', 'Reservierter Platz', 'Einbindung von useTransition'],
  parameters: {
    delay: { label: 'Verzögerungsschwelle', description: 'Wie lange eine Anfrage laufen darf, bevor die Anzeige erscheint.' },
    minDisplay: { label: 'Mindestanzeigedauer', description: 'Wie lange die Anzeige bleibt, sobald sie erschienen ist.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    eager: { name: 'Eifrig', description: 'Früheres Feedback, kürzeres Halten.' },
    patient: { name: 'Geduldig', description: 'Nur deutlich langsame Anfragen zeigen sie.' },
  },
  comparison: {
    baselineLabel: 'Sofortiger Spinner',
    enhancedLabel: 'Verzögert mit Mindestdauer',
    description: 'Die einfache Variante zeigt einen Spinner, sobald eine Anfrage startet, und blitzt bei schnellen Antworten auf; die verbesserte Variante wartet die Schwelle ab und vermeidet dann Flackern.',
  },
  instruction: 'Starte die schnelle, die mittlere und die langsame Anfrage und beobachte die Zeitachse.',
  related: {
    'doherty-threshold': 'Erklärt, warum Feedback innerhalb weniger hundert Millisekunden zählt.',
    'skeleton-to-content': 'Ein Skeleton ist die übliche Alternative für langsamere, strukturierte Ladevorgänge.',
    'button-to-progress': 'Ein weiterer Weg, zu zeigen, dass eine Anfrage läuft.',
    'optimistic-ui': 'Beseitigt die Wartezeit ganz bei Aktionen, die wahrscheinlich gelingen.',
    'progressive-image': 'Lade-Feedback für Bilder, die unterschiedlich schnell eintreffen.',
  },
})
