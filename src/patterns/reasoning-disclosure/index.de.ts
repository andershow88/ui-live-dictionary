import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Denkanzeige', 'Arbeitsschritte des Assistenten', 'Fortschrittsschritte eines Agenten', 'KI-Aktivitätsverlauf', 'Zusammenfassung der Arbeitszeit'],
  shortDescription: 'Eine Statuszeile nennt den aktuellen Schritt, während ein Assistent arbeitet, und klappt danach zu einer aufklappbaren Zusammenfassung zusammen.',
  description:
    'Während der Assistent arbeitet, nennt eine kompakte Zeile den aktuellen Schritt, mit einem Schimmern, das nur während der Arbeit läuft. Danach klappt sie zu einer Zusammenfassung wie „Hat 5 s gearbeitet“ zusammen, und ein Aufklapp-Button zeigt eine Zeitleiste der Schritte mit ihrer Dauer.',
  tags: ['Denken', 'Fortschritt', 'Schritte', 'Aufklappen', 'KI', 'Agent', 'Schimmern', 'Zeitleiste', 'Status'],
  searchKeywords: [
    'KI-Denkanzeige',
    'zeigen, was der Assistent gerade tut',
    'Status: Dokumente werden durchsucht',
    'hat 12 Sekunden gearbeitet',
    'aufklappbare Denkschritte',
    'Zeitleiste der Agentenschritte',
    'schimmernder Statustext',
  ],
  performanceNote: 'Ein animierter Verlauf auf einem Textelement, solange gearbeitet wird. Die Animation wird beendet, wenn die Arbeit fertig ist, sodass im Ruhezustand nichts in Schleife läuft.',
  interactionLabel: 'Zustandsübergang',
  trigger: 'Ein Assistent beginnt und beendet eine Aufgabe aus mehreren Schritten',
  techniques: ['Datenmodell der Schritte', 'Schimmern, auf den Text zugeschnitten', 'Aufklappbereich mit aria-expanded', 'Höhenübergang mit grid-template-rows', 'Live-Region (polite)'],
  parameters: {
    stepTime: { label: 'Schrittdauer', description: 'Grunddauer eines Schritts; einzelne Schritte dauern einen Bruchteil oder ein Vielfaches davon.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    quick: { name: 'Schnell', description: 'Kurze Schritte.' },
    thorough: { name: 'Gründlich', description: 'Lange Schritte, wie bei einer Rechercheaufgabe.' },
  },
  comparison: {
    baselineLabel: 'Nur ein Spinner',
    enhancedLabel: 'Reasoning Disclosure',
    description:
      'Die einfache Variante zeigt einen unbestimmten Spinner und dann die Antwort. Die Disclosure nennt jeden Schritt und hält danach eine Zeitleiste der Arbeit bereit.',
  },
  instruction: 'Drücke „Erneut ausführen“, um die Schritte zu verfolgen, und öffne dann die Zusammenfassung „Hat … gearbeitet“, um die Zeitleiste zu sehen.',
  related: {
    'skeleton-to-content': 'Ein anderer Weg, Wartezeit informativ zu machen: mit Platzhaltern statt mit benannten Schritten.',
    'button-to-progress': 'Fortschrittsrückmeldung in einem Bedienelement; dieses Pattern nennt Schritte, statt einen Prozentwert zu zeigen.',
    'streaming-response': 'Was auf den Arbeitszustand folgt: die Antwort selbst, gestreamt.',
    'doherty-threshold': 'Sofortige, informative Rückmeldung macht lange Wartezeiten erträglich.',
    accordion: 'Das allgemeine Aufklapp-Pattern: ein Button mit aria-expanded, der einen Abschnitt zeigt und verbirgt.',
  },
})
