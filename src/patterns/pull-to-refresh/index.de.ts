import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Zum Aktualisieren ziehen', 'Ziehen zum Aktualisieren', 'Nach unten ziehen zum Aktualisieren', 'Wischen zum Aktualisieren'],
  shortDescription: 'Eine Liste über ihren oberen Rand nach unten ziehen, um sie neu zu laden: Die Anzeige folgt, kippt an der Schwelle um und lädt dann.',
  description:
    'Ist eine Liste bereits ganz oben, nimmt eine Bewegung nach unten den Inhalt mit zunehmendem Widerstand mit und deckt eine Anzeige auf. Beim Überschreiten einer Schwelle ändert sich die Anzeige; Loslassen jenseits davon startet das Laden und fügt neue Einträge oben ein, während ein zu frühes Loslassen zurückfedert. Ein sichtbarer Button zum Aktualisieren ist die Alternative für alle, die keine Gesten nutzen, und overscroll-behavior verhindert, dass der Browser dazwischenfunkt.',
  tags: ['Pull to Refresh', 'Geste', 'Touch', 'Overscroll', 'Feed', 'Aktualisieren', 'Anzeige', 'Schwelle'],
  searchKeywords: [
    'Liste nach unten ziehen zum Neuladen',
    'Feed durch Ziehen aktualisieren',
    'Zum Aktualisieren loslassen',
    'overscroll-behavior contain',
    'Nach unten wischen zum Aktualisieren',
    'Geste zum Neuladen eines mobilen Feeds',
  ],
  performanceNote: 'Beim Ziehen ändern sich nur ein transform an der Liste und eine kleine Anzeige; während der Geste wird kein Layout gelesen.',
  interactionLabel: 'Geste',
  trigger: 'Ein Ziehen per Touch nach unten, das am Anfang der Liste beginnt',
  techniques: ['Gedämpfte Umrechnung des Ziehens', 'Auslösen an einer Schwelle', 'Zurückfedern', 'Pointer Capture', 'Eindämmen des Scrollens'],
  parameters: {
    threshold: { label: 'Schwelle', description: 'Versatz des Inhalts, ab dem Loslassen eine Aktualisierung startet.' },
    resistance: { label: 'Widerstand', description: 'Höhere Werte lassen den Inhalt dem Finger enger folgen.' },
    loadMs: { label: 'Ladezeit', description: 'Wie lange die simulierte Anfrage dauert.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    light: { name: 'Leichtes Ziehen', description: 'Kurze Schwelle, weniger Widerstand.' },
    deliberate: { name: 'Bewusst', description: 'Es braucht ein längeres Ziehen.' },
    slow: { name: 'Langsames Netz' },
  },
  comparison: {
    baselineLabel: 'Nur Button zum Aktualisieren',
    enhancedLabel: 'Zum Aktualisieren ziehen',
    description: 'Die einfache Variante bietet nur einen Button in der Kopfzeile; die Variante mit Geste ergänzt das Ziehen samt Feedback und behält denselben Button.',
  },
  instruction: 'Ziehe den Feed von oben nach unten, über die Schwelle hinaus, und lass los. Oder drücke den Button zum Aktualisieren.',
  related: {
    'rubber-band-overscroll': 'Dieselbe Widerstandskurve sorgt dafür, dass sich Overscroll elastisch anfühlt.',
    'swipe-actions': 'Eine weitere Touch-Ziehgeste auf Listeninhalten.',
    'skeleton-to-content': 'Eine Ladedarstellung, die auf das Aktualisieren folgen kann.',
    'button-to-progress': 'Ladefeedback, das ein Button auslöst, wie beim Button zum Aktualisieren.',
    'infinite-scroll': 'Ältere Einträge laden, wenn das Ende desselben Feeds erreicht ist, mit „Mehr laden“ als Ausweichlösung.',
  },
})
