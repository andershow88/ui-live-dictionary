import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Übergang vom Skeleton zum Inhalt', 'Skeleton-Übergabe', 'Ladeskelett', 'Platzhalter beim Laden', 'Lade-Platzhalter'],
  shortDescription: 'Ein Lade-Skeleton, das das endgültige Layout nachbildet und dann ohne Layoutverschiebung in den echten Inhalt überblendet.',
  description:
    'Während Daten laden, nehmen graue Platzhalter genau den Platz ein, den der echte Inhalt einnehmen wird. Treffen die Daten ein, blendet jeder Platzhalter in seinen Inhalt über, auf Wunsch gestaffelt, sodass die Seite weder springt noch aufblitzt. Das Skeleton ist ein Versprechen: So wird das endgültige Layout aussehen.',
  tags: ['Skeleton', 'Laden', 'Platzhalter', 'Schimmer', 'Überblendung', 'Layoutverschiebung', 'CLS', 'wahrgenommene Performance', 'Staffelung'],
  searchKeywords: [
    'Lade-Skeleton',
    'Skeleton Screen',
    'Platzhalter beim Laden',
    'Schimmer-Effekt',
    'Layoutverschiebung verhindern',
    'Spinner oder Skeleton',
    'Inhalt lädt sanft herein',
    'Skeleton blendet in den Inhalt über',
    'Cumulative Layout Shift beim Laden',
  ],
  performanceNote:
    'Platzhalter und Inhalt teilen sich ein Layout, und nur opacity (und auf Wunsch eine leichte Unschärfe) ändert sich. Der Schimmer animiert eine Verlaufsposition auf kleinen Elementen; für große Flächen ist ein per transform animiertes Overlay besser.',
  interactionLabel: 'Datenaktualisierung',
  trigger: 'Daten treffen nach dem ersten oder einem erneuten Laden ein',
  techniques: ['Platzhalter passend zum Layout', 'Überblendung pro Element', 'Gestaffeltes Aufdecken', 'Schimmer-Verlauf', 'Reservierter Platz (keine Layoutverschiebung)'],
  parameters: {
    loadTime: { label: 'Simulierte Ladezeit', description: 'Wie lange das Skeleton gezeigt wird, bevor die Daten eintreffen.' },
    duration: { label: 'Dauer der Überblendung', description: 'Länge jeder Überblendung vom Platzhalter zum Inhalt.' },
    stagger: { label: 'Staffelung', description: 'Verzögerung zwischen den Überblendungen aufeinanderfolgender Blöcke.' },
    shimmer: { label: 'Schimmer', description: 'Lässt während des Ladens einen hellen Verlauf über die Platzhalter wandern.' },
    blurIn: { label: 'Weiches Scharfstellen', description: 'Der Inhalt erscheint aus einer leichten Unschärfe für eine weichere Übergabe.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    subtle: { name: 'Dezent', description: 'Kurze, gleichzeitige Überblendung.' },
    choreographed: { name: 'Choreografiert', description: 'Eine deutlich sichtbare Übergabe von oben nach unten.' },
    'slow-network': { name: 'Langsames Netzwerk' },
  },
  comparison: {
    baselineLabel: 'Spinner, dann abrupter Inhalt',
    enhancedLabel: 'Skeleton-Übergabe',
    description: 'Die einfache Variante zeigt einen Spinner in einem kleinen Kasten und ersetzt ihn dann durch den Inhalt, sodass das Layout springt. Das Skeleton reserviert das endgültige Layout und blendet in dieses über.',
  },
  instruction: 'Drücke „Neu laden“, um den Inhalt erneut zu laden.',
  related: {
    'shared-element-transition': 'Detailinhalte laden oft nach, wenn ein gemeinsames Element bereits angekommen ist.',
    'button-to-progress': 'Ein weiterer Übergang, der einen laufenden Ladevorgang vermittelt.',
    'doherty-threshold': 'Warum die wahrgenommene Wartezeit zählt: Feedback sollte schnell kommen.',
    'scroll-reveal': 'Nutzt ein ähnlich gestaffeltes Erscheinen für Inhalte, die bereits verfügbar sind.',
    odometer: 'Zahlen können an ihren Platz hochzählen, sobald die Daten eingetroffen sind.',
    'delayed-spinner': 'Kurz warten, bevor überhaupt eine Anzeige erscheint, damit schnelle Antworten nie einen Ladeindikator aufblitzen lassen.',
    'progressive-image': 'Platzhalter für Bilder: eine unscharfe Vorschau, die ohne Layoutverschiebung zum vollständigen Bild scharf wird.',
  },
})
