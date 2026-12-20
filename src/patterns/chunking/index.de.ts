import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Informationen gruppieren', 'Eingabe gruppieren', 'Inhalte gliedern'],
  shortDescription: 'Informationen in sinnvolle Gruppen teilen: gruppierte Zeichenketten, formatierte Eingaben und Inhalte mit Überschriften und Aufzählungen.',
  description:
    'Chunking zerlegt einzelne Informationen und gruppiert sie zu einem sinnvollen Ganzen. Dieses Experiment zeigt lange Zeichenketten am Stück und gruppiert, ein Eingabefeld, das sich beim Tippen in Gruppen formatiert, dabei die Einfügemarke an ihrer Stelle hält und ohne Trennzeichen kopiert, sowie denselben Inhalt als einen Block und in Abschnitten mit Überschriften. Es veranschaulicht das Prinzip; es misst es nicht.',
  tags: ['Chunking', 'Miller', 'Gruppierung', 'Eingabeformatierung', 'Lizenzschlüssel', 'Telefonnummer', 'Lesbarkeit', 'Überfliegen', 'UX-Gesetz'],
  searchKeywords: [
    'Eingabe beim Tippen formatieren',
    'Ziffern in Vierergruppen gruppieren',
    'Cursorposition beim Formatieren der Eingabe behalten',
    'lange Nummern in Gruppen aufteilen',
    'Textwand oder Überschriften',
    'ohne Leerzeichen kopieren',
  ],
  performanceNote: 'Pro Tastenanschlag wird eine Zeichenkette neu formatiert und die Einfügemarke einmal wiederhergestellt; nichts wird animiert.',
  interactionLabel: 'Interaktives Experiment',
  trigger: 'Tippe in das Feld, kopiere den Wert und schalte den Inhalt zwischen einem Block und Abschnitten um',
  techniques: ['Eingabemaske', 'Erhalt der Einfügemarke', 'Unformatiertes Kopieren', 'Überschriften und Listen'],
  parameters: {
    format: {
      label: 'Beispielwert',
      description: 'Welcher illustrative Wert angezeigt und formatiert wird.',
      options: { licence: 'Lizenzschlüssel', phone: 'Telefonnummer', reference: 'Kontoreferenz' },
    },
    separator: {
      label: 'Trennzeichen',
      description: 'Das Zeichen, das zwischen den Gruppen angezeigt wird.',
      options: { dash: 'Bindestrich', space: 'Leerzeichen' },
    },
    content: {
      label: 'Inhaltsansicht',
      description: 'Ob das Inhaltsbeispiel mit Abschnitten mit Überschriften oder als ein einziger Absatz beginnt.',
      options: { chunks: 'Gegliedert', wall: 'Ein Block' },
    },
  },
  presets: {
    licence: { name: 'Lizenzschlüssel' },
    phone: { name: 'Telefonnummer' },
    reference: { name: 'Kontoreferenz' },
    wall: { name: 'Zuerst die Textwand' },
  },
  comparison: {
    baselineLabel: 'Am Stück',
    enhancedLabel: 'Gegliedert',
    description: 'Die einfache Variante zeigt ungeteilte Zeichenketten, ein Eingabefeld, das nicht formatiert, und einen einzigen Textblock; die andere Seite gruppiert sie.',
  },
  instruction: 'Tippe etwas in das Feld oder füge es ein, markiere einen Teil davon und kopiere ihn, und schalte dann den Inhalt zwischen einem Block und Abschnitten um.',
  related: {
    'law-of-proximity': 'Aus derselben Reihe: Durch Gruppierung über Abstände werden Chunks sichtbar.',
    'hick-hyman-law': 'Optionen zu gruppieren ist auch ein Weg, eine Auswahl leichter erfassbar zu machen.',
    'von-restorff-effect': 'Aus derselben Reihe: ein weiteres Prinzip, das als Veranschaulichung gezeigt wird.',
    'text-scramble': 'Ein weiteres Pattern, das mit den Zeichen einer Zeichenkette arbeitet, während sie erscheinen.',
    'multi-step-form': 'Dieselbe Idee für ein langes Formular: wenige zusammengehörige Felder pro Schritt statt einer langen Seite.',
    'otp-input': 'Ein Einmalcode, aufgeteilt in zwei Gruppen von Feldern, leichter zu lesen und einzugeben.',
  },
})
