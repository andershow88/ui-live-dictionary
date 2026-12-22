import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Leerer Zustand', 'Leerzustand', 'Keine Ergebnisse', 'Leere Liste', 'Nullzustand'],
  shortDescription: 'Drei Arten leerer Zustände: erste Nutzung, keine Ergebnisse und alles erledigt, jede mit eigener Meldung und Aktion.',
  description:
    'Hat eine Liste nichts anzuzeigen, erklärt die Oberfläche, warum, und bietet den nächsten Schritt an. Die erste Nutzung lädt zum ersten Eintrag ein, „keine Ergebnisse“ wiederholt die Suche und bietet „Filter entfernen“ an, und „alles erledigt“ sagt, dass alles getan ist. Der Zustand weicht dem Inhalt mit einer kurzen Überblendung.',
  tags: ['Leerer Zustand', 'Nullzustand', 'Leere Seite', 'Keine Ergebnisse', 'Erster Start', 'Onboarding', 'Suche', 'Inbox Zero', 'Orientierung'],
  searchKeywords: [
    'Meldung, wenn nichts anzuzeigen ist',
    'Seite ohne Suchergebnisse',
    'Ansicht für neue Nutzer',
    'Ansicht „Alles erledigt“',
    'Inbox-Zero-Zustand',
    'was zeigen, wenn die Liste leer ist',
    'erstes Projekt erstellen',
  ],
  performanceNote: 'Ein statisches Layout mit kurzem Einblenden und Gleiten. Mitgelieferte Icons oder Inline-SVG verwenden, damit der Zustand nicht flackert, während Bilder laden.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Eine Sammlung wird leer oder ist von Anfang an leer',
  techniques: ['Art aus den Daten abgeleitet', 'Text je Art', 'Wiederholter Suchbegriff', 'Illustration aus Icons', 'Fokus-Management, wenn die Aktion verschwindet'],
  parameters: {
    illustration: { label: 'Illustration', description: 'Zeigt die dekorative Illustration aus Icons über der Meldung.' },
    secondaryAction: { label: 'Nebenaktion', description: 'Zeigt die Nebenaktion („Importieren“ oder „Alle wiederherstellen“).' },
    echoQuery: { label: 'Suchbegriff wiederholen', description: 'Wiederholt den Suchbegriff in der Meldung „Keine Ergebnisse“.' },
  },
  presets: {
    guided: { name: 'Geführt' },
    minimal: { name: 'Minimal', description: 'Keine Illustration und keine Nebenaktion.' },
    generic: { name: 'Allgemein', description: 'Allgemeiner Text für „Keine Ergebnisse“, ohne den Suchbegriff zu wiederholen.' },
  },
  comparison: {
    baselineLabel: '„Keine Daten“',
    enhancedLabel: 'Leere Zustände',
    description: 'Die einfache Variante zeigt in jeder Situation dasselbe „Keine Daten“ und keinen Weg weiter. Jeder leere Zustand erklärt seine Ursache und bietet die passende Aktion an.',
  },
  instruction: 'Wechsle zwischen den drei Arten oder erstelle ein Projekt, suche nach „Rechnung“ und archiviere das Projekt, um jeden Zustand zu sehen.',
  related: {
    'skeleton-to-content': 'Der Zustand, bevor Daten eintreffen; ein leerer Zustand ist das, was bleibt, wenn es keine Daten zu zeigen gibt.',
    'list-item-removal': 'Das Entfernen oder Archivieren des letzten Eintrags führt in den leeren Zustand „alles erledigt“.',
    'expandable-search': 'Eine Suche ist die übliche Ursache für den Zustand ohne Ergebnisse.',
    'toast-stack': 'Eine weitere Art, Ergebnisse zu bestätigen; ein leerer Zustand ist eine bleibende statt einer flüchtigen Meldung.',
    'reasoning-disclosure': 'Beide machen aus einem Moment des Wartens oder der Leere eine informative Orientierung.',
    'faceted-filters': 'Filter, die für jede Option eine Zahl der Ergebnisse zeigen, sodass eine Auswahl ohne Treffer schon vorher erkennbar ist.',
  },
})
