import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Master-Detail-Ansicht', 'Listen-Detail-Ansicht', 'Liste mit Detailansicht', 'Geteilte Ansicht'],
  shortDescription: 'Breit: eine Liste neben dem ausgewählten Eintrag. Schmal: eine hereingeschobene Detailansicht mit Zurück-Button.',
  description:
    'Eine Liste und ein Detailbereich teilen sich eine Auswahl. In einem breiten Container stehen sie nebeneinander, und die Auswahl eines Eintrags aktualisiert die Details direkt an Ort und Stelle. In einem schmalen Container schiebt sich die Detailansicht als eigene Ansicht mit einem Zurück-Button herein, und „Zurück“ führt zur Liste, in der der vorherige Eintrag weiterhin markiert ist.',
  tags: ['Master-Detail', 'Liste und Detail', 'Geteilte Ansicht', 'Posteingang', 'Responsiv', 'Push-Navigation', 'Zurück-Button', 'Auswahl'],
  searchKeywords: [
    'E-Mail-Liste mit Vorschaubereich',
    'Liste links, Details rechts',
    'Detailansicht auf dem Handy hereinschieben',
    'Zurück-Button führt zur Liste',
    'geteilte Ansicht klappt auf kleinen Bildschirmen zusammen',
    'Posteingang-Layout',
  ],
  performanceNote:
    'Das Hereinschieben ist ein transform auf einem Streifen, der beide Bereiche enthält, daher animiert der Compositor es. Bei einer Änderung der Auswahl werden nur die Zeilen, deren Zustand sich ändert, und die Details neu gerendert.',
  interactionLabel: 'Zustandswechsel',
  trigger: 'Auswahl eines Listeneintrags; Drücken von „Zurück“ im schmalen Layout; Ändern der Containerbreite',
  techniques: ['Gemeinsamer Auswahlzustand', 'Layoutwechsel nach Containerbreite', 'Streifen für Push-Navigation', 'Inerter verborgener Bereich', 'Fokusmanagement'],
  parameters: {
    breakpoint: { label: 'Umbruchpunkt der Teilung', description: 'Containerbreite, bei der das Layout zwischen nebeneinander und hereingeschobenen Ansichten wechselt.' },
    duration: { label: 'Dauer des Hereinschiebens', description: 'Länge der Gleitbewegung, wenn die Detailansicht hereingeschoben oder wieder herausgeschoben wird.' },
    selectFirst: { label: 'Ersten Eintrag auswählen', description: 'Wählt im breiten Layout die erste Nachricht aus, damit der Detailbereich nie leer ist.' },
  },
  presets: {
    balanced: { name: 'Ausgewogen' },
    snappy: { name: 'Zackig', description: 'Ein schnelles Hereinschieben.' },
    relaxed: { name: 'Entspannt', description: 'Ein langsameres, weicheres Hereinschieben.' },
    empty: { name: 'Leerer Start', description: 'Nichts ist ausgewählt, bis die Person selbst wählt.' },
  },
  comparison: {
    baselineLabel: 'Getrennte Seiten',
    enhancedLabel: 'Liste und Detail',
    description:
      'Die einfache Variante öffnet jede Nachricht bei jeder Größe als eigene Seite und vergisst die Auswahl beim Zurückgehen; das Listen-Detail-Layout passt sich dem Platz an und behält die Position bei.',
  },
  instruction: 'Klicke auf eine Nachricht, drücke in der Liste Pfeil nach oben und unten und schalte die Demo dann auf „Schmal“.',
  related: {
    'shared-element-transition': 'Ein anderer Weg, einen Listeneintrag mit seinen Details zu verbinden: ein Element wird zwischen beiden animiert.',
    'sliding-indicator': 'Ein weiteres Navigations-Pattern, bei dem eine wandernde Markierung zeigt, wo man sich befindet.',
    'resizable-panels': 'Mit einem Fenstertrenner lässt sich die Größe des geteilten Layouts durch die Nutzer verändern.',
    'container-query-card': 'Nutzt dieselbe Idee, sich an die Containerbreite statt an den Viewport anzupassen.',
  },
})
