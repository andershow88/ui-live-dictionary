import type { DocsTranslation } from '@/registry/localize'
import type { EmptyStateConfig } from './index'

const documentation: DocsTranslation<EmptyStateConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein leerer Zustand (Empty State) ist das, was eine Liste, Tabelle oder Seite zeigt, wenn sie nichts anzuzeigen hat. Ein guter erklärt, warum sie leer ist, und bietet den nächsten Schritt an. Es gibt drei häufige Arten: erste Nutzung (es wurde noch nichts erstellt), keine Ergebnisse (eine Suche oder ein Filter hat nichts gefunden) und alles erledigt (alles wurde abgearbeitet).',
    howItWorks:
      'Die Oberfläche leitet die Art aus ihren Daten ab: Gibt es gar keine Einträge, ist es die erste Nutzung; gibt es Einträge, aber keiner passt zur aktuellen Suche oder zu den Filtern, sind es keine Ergebnisse; ist jeder Eintrag abgeschlossen oder archiviert, ist alles erledigt. Jede Art bekommt ihre eigene Meldung und ihre eigene Hauptaktion: Erstellen, Filter entfernen oder die nächste Aufgabe. Ändern sich die Daten, weicht der leere Zustand dem Inhalt (oder umgekehrt) mit einer kurzen Überblendung.',
    trigger: 'Eine Sammlung hat nichts anzuzeigen, weil sie neu ist, wegen der aktuellen Suche oder Filter oder weil die Arbeit erledigt ist.',
    whyUseful:
      'Eine leere Fläche wirkt kaputt und bietet keinen Weg weiter. Ein leerer Zustand sagt, wofür der Bereich da ist, warum nichts angezeigt wird und was als Nächstes zu tun ist; so wird aus einer Sackgasse Orientierung. Die drei Arten brauchen unterschiedliche Meldungen, weil der Grund für die Leere jeweils ein anderer ist.',
    userExperience: 'Der Bereich ist nie leer. Neue Nutzer werden eingeladen anzufangen, Suchende erfahren, wonach gesucht wurde und wie sie die Suche erweitern, und wer alles erledigt hat, bekommt das gesagt.',
    commonlyUsed: ['Projekt- und Dokumentlisten', 'Suchergebnisse und gefilterte Tabellen', 'Posteingänge und Aufgabenlisten', 'Dashboards, bevor Daten eintreffen'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: translateY (kleiner Auftritt)'],
    implementationTechniques: [
      'Die Art aus den Daten ableiten, nicht aus einem Flag, das an mehreren Stellen gesetzt wird: keine Einträge, keine sichtbaren Einträge bei aktiver Suche oder aktivem Filter, keine aktiven Einträge.',
      'Eine Komponente pro Art rendern, mit eigenem Text und eigener Aktion, aber gemeinsamem Layout (Illustration, Überschrift, Beschreibung, Aktionen).',
      'Den Suchbegriff (maskiert und bei Bedarf gekürzt) in der Meldung „Keine Ergebnisse“ wiederholen und die Hauptaktion die Ursache aufheben lassen: Suche und Filter zurücksetzen.',
      'Die Größe des Containers stabil halten, damit das Layout ringsum beim Wechsel zwischen Inhalt und leerem Zustand nicht springt.',
      'Illustrationen aus Icons oder Inline-SVG bauen und mit aria-hidden kennzeichnen; Überschrift und Beschreibung tragen die Bedeutung.',
      'Den Fokus gezielt verschieben, wenn das aktivierte Bedienelement verschwindet, zum Beispiel nach „Filter entfernen“ ins Suchfeld oder zur Überschrift, wenn die Liste leer wird.',
    ],
    suggestedTiming: 'Überblendung zwischen leerem Zustand und Inhalt in 150 – 300 ms, mit einem kleinen Auftritt um wenige Pixel nach oben.',
    suggestedEasing: 'ease-out.',
    performance: ['Nichts Anspruchsvolles: ein statisches Layout mit kurzem Einblenden. Illustrationen als Teil des Bundles laden (Icons oder Inline-SVG), damit der leere Zustand nicht flackert, während Bilder laden.'],
    accessibility: [
      'Eine echte Überschrift für die Meldung und echte Buttons für die Aktionen verwenden; die Illustration ist dekorativ (aria-hidden).',
      'Änderungen, die man selbst ausgelöst hat, über eine Live-Region dezent ansagen („Keine Projekte passen zu ‚Rechnung‘.“), weil der vorherige Inhalt verschwindet.',
      'Den Tastaturfokus erhalten: den Fokus nicht auf einem Element lassen, das entfernt wurde.',
      'Text und Icons brauchen ausreichenden Kontrast; sich nicht darauf verlassen, dass die Illustration den Grund vermittelt.',
      'Suchfeld und Filter nicht entfernen, wenn die Ergebnisse leer sind: Über sie findet man zurück.',
    ],
  },
  bestPractices: {
    whenToUse: ['Jede Liste, Tabelle oder Ansicht, die leer sein kann', 'Der erste Start einer Funktion', 'Such- und Filterergebnisse'],
    whenNotToUse: ['Kurze, vorübergehende Lücken, während Daten laden (stattdessen ein Skeleton oder einen Spinner verwenden)', 'Fehler, die einen eigenen Zustand mit einer Aktion zum erneuten Versuchen brauchen'],
    recommendedBehavior: [
      'In einer Überschrift und einem Satz sagen, wofür der Bereich da ist und was als Nächstes zu tun ist.',
      'Eine Hauptaktion anbieten; eine Nebenaktion nur hinzufügen, wenn sie einem echten zweiten Weg dient (etwa dem Importieren).',
      'Bei keinen Ergebnissen den Suchbegriff wiederholen und „Filter entfernen“ anbieten.',
      'Bei „alles erledigt“ das Erreichte anerkennen und keine Arbeit erfinden.',
      'Den Ton ruhig und einheitlich mit dem Rest des Produkts halten.',
    ],
    commonMistakes: [
      'Eine leere Fläche oder ein bloßes „Keine Daten“',
      'Dieselbe Meldung für erste Nutzung, keine Ergebnisse und alles erledigt',
      'Keine Aktion oder eine Aktion, die nicht zum Grund der Leere passt',
      'Die Filter verbergen, die das leere Ergebnis verursacht haben',
      'Illustrationen, die so groß sind, dass die Aktion aus dem sichtbaren Bereich rutscht',
    ],
    mobile: ['Die Illustration klein halten, den Inhalt zentrieren und die Hauptaktion mit einer Zielfläche in voller Breite oder ausreichender Größe in Daumenreichweite halten.'],
    reducedMotion: 'Das Hereingleiten entfällt, und der Wechsel zwischen Inhalt und leerem Zustand ist eine kurze opacity-Überblendung (100 ms) oder erfolgt sofort. Meldungen, Aktionen und Ansagen sind identisch.',
  },
  useCases: [
    { context: 'Projektliste', example: 'Ein neuer Workspace lädt zum ersten Projekt ein und bietet „Erstellen“ und „Importieren“ an.' },
    { context: 'Suche', example: 'Eine Suche nach „Rechnung“, die nichts findet, bietet an, die Filter zu entfernen.' },
    { context: 'Posteingang', example: 'Ein Posteingang, der bis auf null archiviert wurde, meldet „Alles erledigt“.' },
  ],
}

function implementation(_config: EmptyStateConfig): ReturnType<DocsTranslation<EmptyStateConfig>['implementation']> {
  return {
    react: {
      explanation: 'Die Art des leeren Zustands wird aus den Daten abgeleitet; jede Art hat ihre eigene Meldung und Hauptaktion.',
      notes: [
        'Suchfeld und Filter in jeder Art sichtbar lassen, damit man zurückfindet.',
        'Die Änderung über eine Region mit role="status" ansagen und den Fokus steuern, wenn der aktivierte Button verschwindet.',
      ],
    },
    css: {
      explanation: 'Ein ruhiger Auftritt für den leeren Zustand, der bei reduzierter Bewegung entfällt.',
    },
  }
}

function prompt(config: EmptyStateConfig): string {
  const { illustration, secondaryAction, echoQuery } = config
  return `Setze drei leere Zustände für eine Liste „Projekte“ in React + TypeScript um und wechsle anhand der Daten zwischen ihnen.

Arten
1. Erste Nutzung (es gibt keine Projekte): ${illustration ? 'eine dekorative Illustration aus Icons (aria-hidden), ' : ''}Überschrift „Erstelle dein erstes Projekt“, ein erklärender Satz, Hauptbutton „Projekt erstellen“${secondaryAction ? ' und Nebenbutton „Importieren“' : ''}.
2. Keine Ergebnisse (es gibt Projekte, aber Suche oder Filter finden keines): Überschrift ${echoQuery ? '„Keine Projekte passen zu ‚{Begriff}‘“, die den (maskierten, gekürzten) Suchbegriff wiederholt' : '„Keine Projekte passen zu diesen Filtern“'}, ein Hinweis, die Suche zu erweitern, Hauptbutton „Filter entfernen“, der Suche und Filter zurücksetzt und den Fokus ins Suchfeld zurückbringt.
3. Alles erledigt (jedes Projekt ist archiviert): Überschrift „Alles erledigt“, ein kurzer positiver Satz, Hauptbutton „Neues Projekt“${secondaryAction ? ' und Nebenbutton „Alle wiederherstellen“' : ''}.

Verhalten
- Leite die Art aus den Daten ab (keine Einträge; keine sichtbaren Einträge bei Suche oder Filter; keine aktiven Einträge). Das Erstellen des ersten Projekts ersetzt den leeren Zustand durch die Liste, mit einer Überblendung von 300 ms und einem Auftritt um 4 px nach oben (bei prefers-reduced-motion nur opacity über 100 ms).
- Lass Suchfeld und Filter in jedem Zustand sichtbar; halte die Größe des Containers stabil.
- Sag Änderungen dezent über role="status" an und verschiebe den Fokus, wenn der aktivierte Button entfernt wird.

Zu vermeidende einfache Variante: eine leere Fläche, auf der in jeder Situation nur „Keine Daten“ steht.`
}

export { documentation, implementation, prompt }
