import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Brotkrümelnavigation', 'Brotkrümelpfad', 'Pfadnavigation', 'Einklappende Breadcrumbs'],
  shortDescription: 'Ein Pfad aus Links, der den aktuellen Ort zeigt; mittlere Ebenen klappen in „…“ zusammen, wenn der Platz nicht reicht.',
  description:
    'Breadcrumbs zeigen, wo die aktuelle Seite in einer Hierarchie liegt, und führen zu jeder übergeordneten Ebene. Der Pfad ist eine nav-Landmark mit einer geordneten Liste, kennzeichnet die aktuelle Seite mit aria-current, verbirgt dekorative Trennzeichen und klappt mittlere Ebenen in ein Disclosure-Menü ein, wenn sein Container zu schmal wird.',
  tags: ['Breadcrumb', 'Navigation', 'Pfad', 'Hierarchie', 'aria-current', 'Einklappen', 'Responsiv', 'Überlauf'],
  searchKeywords: [
    'Brotkrümelpfad',
    'aktuellen Ort in der Hierarchie zeigen',
    'Breadcrumbs bei wenig Platz einklappen',
    'Breadcrumb-Menü mit Auslassungspunkten',
    'langer Breadcrumb-Pfad',
    'Navigation im Dateipfad',
    'aria-current page',
  ],
  performanceNote:
    'Die Breiten der Einträge werden einmal gemessen und zwischengespeichert; ein ResizeObserver berechnet eine kleine Summe neu, wenn sich der Container ändert. Keine Arbeit pro Frame.',
  interactionLabel: 'Komponente',
  trigger: 'Klick auf eine übergeordnete Ebene oder auf den Button „…“; die Breite des Containers entscheidet, was einklappt',
  techniques: ['nav-Landmark mit geordneter Liste', 'aria-current="page"', 'Breitenmessung und Logik zum Einklappen', 'Disclosure-Menü', 'ResizeObserver'],
  parameters: {
    tailItems: { label: 'Behaltene Einträge am Ende', description: 'Wie viele der letzten Einträge immer sichtbar bleiben, bevor die Mitte einklappt.' },
    separator: { label: 'Trennzeichen', description: 'Das dekorative Zeichen zwischen den Einträgen.', options: { chevron: 'Chevron', slash: 'Schrägstrich' } },
    baselineStyle: {
      label: 'Überlauf ohne Einklappen',
      description: 'Wie die Vergleichsvariante ohne Einklappen mit zu wenig Platz umgeht.',
      options: { wrap: 'Umbrechen', clip: 'Abschneiden' },
    },
  },
  presets: {
    standard: { name: 'Standard' },
    'tail-one': { name: 'Nur aktuelle Seite', description: 'Nur die oberste Ebene und die aktuelle Seite bleiben sichtbar.' },
    'tail-three': { name: 'Mehr Kontext' },
    slash: { name: 'Schrägstriche' },
  },
  comparison: {
    baselineLabel: 'Umbrechen oder abschneiden',
    enhancedLabel: 'Einklappend',
    description:
      'Wird der Container schmaler, bricht der einfache Pfad in mehrere Zeilen um oder wird abgeschnitten; der einklappende Pfad behält die oberste Ebene und die aktuelle Seite und verschiebt die Mitte in ein Menü.',
  },
  instruction: 'Ziehe den Griff am rechten Rand, um die Breite zu ändern, und öffne dann „…“. Der Griff funktioniert auch mit den Pfeiltasten.',
  related: {
    'sticky-navigation': 'Ein weiteres Navigationselement, dessen Layout sich dem verfügbaren Platz anpasst.',
    'dropdown-menu': 'Das Disclosure hinter „…“ ist ein kleines Menü aus Links.',
    'collapsible-sidebar': 'Die Hauptnavigation, die Breadcrumbs ergänzen.',
    'sliding-indicator': 'Ein weiteres Navigationselement mit einem Zustand für den aktuellen Eintrag.',
  },
})
