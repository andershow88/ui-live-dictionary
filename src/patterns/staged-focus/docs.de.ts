import type { DocsTranslation } from '@/registry/localize'
import type { StagedFocusConfig } from './index'

const documentation: DocsTranslation<StagedFocusConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Staged Focus Transition lenkt die Aufmerksamkeit über eine bewusste Abfolge auf ein Modal, eine Befehlspalette oder einen fokussierten Editor, statt alles auf einmal zu zeigen: Der Hintergrund tritt zurück, die fokussierte Fläche hebt sich, und ihr Inhalt erscheint in Lesereihenfolge.',
    howItWorks:
      'Das Öffnen der Fläche löst mehrere abgestimmte Übergänge mit unterschiedlichen Verzögerungen aus. Ein Scrim blendet ein, und die Oberfläche dahinter wird weichgezeichnet und leicht verkleinert. Einen Moment später blendet die Fläche ein, wächst aus einer etwas kleineren Skalierung und erhält einen größeren Schatten. Zum Schluss blendet jedes untergeordnete Element mit einer kleinen Aufwärtsbewegung ein, verzögert um seinen Index mal das Staffelungsintervall. Das Schließen kehrt die Phasen ohne Verzögerungen um.',
    trigger: 'Ein Button, ein Menüeintrag oder ein Tastenkürzel (zum Beispiel ⌘K), der die fokussierte Fläche öffnet.',
    whyUseful:
      'Die Abfolge macht die Veränderung lesbar. Man sieht, woher die neue Ebene kommt, versteht, dass der Rest der Oberfläche vorübergehend nicht verfügbar ist, und liest den Inhalt in einer bewussten Reihenfolge.',
    userExperience: 'Der Bildschirm kommt zur Ruhe, die Palette hebt sich an ihren Platz, und ihre Optionen erscheinen von oben nach unten. Der Effekt wirkt wie eine einzige ruhige Bewegung, nicht wie vier getrennte.',
    commonlyUsed: ['Befehlspaletten', 'Bestätigungs-, Teilen- und Einstellungsdialoge', 'Fokussierte Editoren und ablenkungsfreie Modi', 'Spotlights beim Onboarding'],
  },
  technical: {
    animationProperties: ['opacity (Scrim, Fläche, Elemente)', 'filter: blur() auf dem Hintergrund', 'transform: translateY() scale()', 'box-shadow (Erhebung)', 'transition-delay'],
    implementationTechniques: [
      'Ein Scrim-Element oder das Pseudo-Element ::backdrop des Dialogs zum Abdunkeln',
      'Den Hintergrund mit filter: blur() weichzeichnen oder den Scrim mit backdrop-filter',
      'Eine transition-delay pro Element, berechnet als Index × Staffelung',
      'Das Attribut inert (oder ein nativer modaler Dialog), damit der Hintergrund nicht erreichbar ist, solange die Fläche offen ist',
      'Der Fokus wird beim Öffnen in die Fläche verschoben und beim Schließen an den Auslöser zurückgegeben',
    ],
    suggestedTiming: 'Abdunkeln und Fläche: 200 – 400 ms. Staffelung: 25 – 60 ms zwischen den Elementen und insgesamt nicht mehr als etwa 300 ms, damit die Abfolge die Nutzung nie verzögert.',
    suggestedEasing: 'Eine abbremsende Kurve wie cubic-bezier(0.22, 1, 0.36, 1) für das Erscheinen und ein kürzeres Ease-in für das Verschwinden.',
    performance: [
      'Die Unschärfe ist der teure Teil: Sie rastert den weichgezeichneten Bereich neu. Einen moderaten Radius verwenden, ihn auf eine einzige Ebene anwenden und nur, solange die Fläche offen ist.',
      'opacity und transform sind Compositor-freundlich; box-shadow auf großen Elementen nicht Frame für Frame animieren (stattdessen den endgültigen Schatten setzen und das Element einblenden).',
      'Die Staffelung kurz halten: Lange Abfolgen lassen häufige Aktionen langsam wirken.',
    ],
    accessibility: [
      'Echte modale Semantik verwenden: <dialog> mit showModal() oder role="dialog" mit aria-modal="true" und einem zugänglichen Namen.',
      'Den Fokus in die Fläche verschieben (in einer Palette in das Eingabefeld), ihn dort halten, solange sie offen ist, Esc unterstützen und den Fokus an den Auslöser zurückgeben.',
      'Den Hintergrund inert machen, statt sich darauf zu verlassen, dass der Scrim Klicks abfängt.',
      'Der Inhalt muss sofort nutzbar sein; niemand sollte auf das Ende der Staffelung warten müssen, bevor getippt werden kann.',
      'Bei prefers-reduced-motion: reduce Bewegung und Unschärfe weglassen und eine einfache Änderung der opacity verwenden.',
    ],
    compatibility: [
      'Das Attribut inert und das Element <dialog> werden in aktuellen Evergreen-Browsern unterstützt. backdrop-filter wird breit unterstützt, sollte aber als Verbesserung behandelt werden.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Eine Aufgabe, die volle Aufmerksamkeit braucht und die Oberfläche dahinter vorübergehend blockiert',
      'Befehlspaletten und Schnellaktionen',
      'Wichtige Entscheidungen oder Einstellungen, die nicht mit der Seite dahinter vermischt werden sollen',
    ],
    whenNotToUse: [
      'Nicht blockierende Informationen wie Tipps oder Toasts',
      'Menüs und Popovers, bei denen die Seite bedienbar bleiben soll',
      'Flächen, die viele Male hintereinander geöffnet werden und bei denen eine vollständige Abfolge ermüden würde',
    ],
    recommendedBehavior: [
      'Mit dem Hintergrund beginnen, dann die Fläche, dann ihr Inhalt, nie umgekehrt.',
      'Handeln ermöglichen, bevor die Abfolge abgeschlossen ist.',
      'Das Schließen schneller machen als das Öffnen.',
      'Im ganzen Produkt eine einheitliche Deckkraft des Scrims verwenden.',
    ],
    commonMistakes: [
      'Starke Unschärfe auf großen Bildschirmen, die zu ausgelassenen Frames führt',
      'Staffelungen, die so lang sind, dass der Inhalt eine Sekunde lang nicht nutzbar ist',
      'Abdunkeln, ohne den Hintergrund inert zu machen, sodass der Tastaturfokus hinter den Dialog entwischt',
      'Den Effekt für einen Tooltip oder ein Dropdown verwenden, wo er unverhältnismäßig wirkt',
    ],
    mobile: ['Bottom Sheets erreichen denselben Fokus mit einem Sheet, das vom Rand hereingleitet; das Abdunkeln beibehalten und die Staffelung auf kleinen Bildschirmen verkürzen.'],
    reducedMotion: 'Den abgedunkelten Hintergrund und die Fläche nur mit einer kurzen opacity-Überblendung zeigen, ohne Skalierung, Unschärfe oder Staffelung.',
  },
  useCases: [
    { context: 'Produktivitäts-Apps', example: 'Eine Befehlspalette, die mit ⌘K über einer Dokumentliste geöffnet wird.' },
    { context: 'Tools für die Zusammenarbeit', example: 'Ein Teilen-Dialog, dessen Mitwirkende nacheinander erscheinen.' },
    { context: 'Editoren', example: 'Ein fokussierter Bearbeitungsmodus, der die umgebende Oberfläche abdunkelt.' },
  ],
  interpretationNote:
    '„Stage the focus“ hat keinen etablierten Namen in der Branche. „Staged Focus Transition“ beschreibt das Verhalten: Die Aufmerksamkeit wird in Stufen gelenkt. Es kombiniert die gängigen Bausteine Scrim, Hintergrund-Unschärfe, Erhebung und gestaffeltes Einblenden des Inhalts.',
}

function implementation(_config: StagedFocusConfig): ReturnType<DocsTranslation<StagedFocusConfig>['implementation']> {
  return {
    css: {
      explanation: 'Ein nativer modaler <dialog>, nur mit CSS inszeniert. Die Staffelungsverzögerung wird pro Element über die Custom Property --i gesetzt.',
      notes: [
        '@starting-style, overlay und allow-discrete ermöglichen es, einen geschlossenen <dialog> einzublenden; Browser ohne diese Funktionen zeigen den Dialog sofort.',
        'dialog.showModal() macht den Rest der Seite inert und bringt die Behandlung von Esc und die Rückgabe des Fokus ohne weiteren Aufwand mit.',
      ],
    },
    react: {
      explanation: 'Dieselbe Abfolge in einer React-Komponente, gesteuert über einen open-Zustand. Die Verzögerungen stehen inline, damit sich die Staffelung konfigurieren lässt.',
      notes: [
        'Einen nativen <dialog> mit showModal() verwenden, wenn die Ebene nicht in einem positionierten Container liegen muss.',
        'Einen Zweig für prefers-reduced-motion ergänzen, der DURATION und STAGGER fast auf null setzt und die Unschärfe entfernt.',
      ],
    },
  }
}

function prompt(config: StagedFocusConfig): string {
  const { scene, dimming, blur, duration, stagger, elevation } = config
  const surface =
    scene === 'palette'
      ? 'eine Befehlspalette (Suchfeld, Liste von Befehlen mit Tastenkürzeln, Hinweise in der Fußzeile), die mit einem Button und ⌘K geöffnet wird'
      : 'einen Teilen-Dialog (Titel, E-Mail-Feld mit Button „Einladen“, Liste der Mitwirkenden, Button „Fertig“)'
  return `Implementiere eine Staged Focus Transition für ${surface}.

Abfolge beim Öffnen (alle Zeiten sind die aktuellen Werte):
1. Abdunkeln: Ein schwarzer Scrim blendet über ${duration} ms (ease-out) auf eine opacity von ${dimming} ein.
2. Weichzeichnen${elevation ? ' und Zurücktreten' : ''}: Die Oberfläche dahinter wird über ${duration} ms um ${blur} px weichgezeichnet${elevation ? ' und auf 0.985 skaliert' : ''}, beginnend etwa ${Math.round(duration * 0.08)} ms nach dem Scrim.
3. ${elevation ? `Anheben: Nach ${Math.round(duration * 0.3)} ms blendet die Fläche über ${Math.round(duration * 0.8)} ms ein, steigt dabei 14 px auf, wächst von scale 0.965 und erhält einen großen, weichen Schatten.` : `Einblenden: Nach ${Math.round(duration * 0.3)} ms blendet die Fläche über ${Math.round(duration * 0.8)} ms ohne Skalierung und mit einem normalen Popover-Schatten ein.`}
4. Staffeln: Jedes Inhaltselement blendet über ${Math.round(duration * 0.7)} ms mit einer Aufwärtsbewegung von 8 px ein, beginnend ${Math.round(duration * 0.55)} ms nach dem Öffnen und verzögert um Index × ${stagger} ms.
Das Schließen kehrt alle Phasen auf einmal und ohne Verzögerungen um und ist schneller als das Öffnen.

Verhalten und Barrierefreiheit
- Die Fläche ist ein modaler Dialog (role="dialog", aria-modal="true", zugänglicher Name). Den Hintergrund inert machen, den Fokus in das ${scene === 'palette' ? 'Suchfeld' : 'E-Mail-Feld'} verschieben, bei Esc oder Klick auf den Scrim schließen und den Fokus an den Auslöser zurückgeben.
${scene === 'palette' ? '- Pfeiltasten verschieben den aktiven Befehl, Enter führt ihn aus, Tippen filtert die Liste. Das Eingabefeld ist sofort nutzbar, schon bevor die Staffelung abgeschlossen ist.\n' : ''}- prefers-reduced-motion respektieren: nur eine kurze opacity-Überblendung, keine Unschärfe, Skalierung oder Staffelung.
- Nur opacity, transform und filter animieren. Die Unschärfe auf eine einzige Hintergrundebene anwenden und nur, solange die Fläche offen ist.

Endergebnis: eine ruhige, einzige Bewegung, in der die Aufmerksamkeit von der Oberfläche zur fokussierten Fläche und dann zu ihrem Inhalt wandert.`
}

export { documentation, implementation, prompt }
