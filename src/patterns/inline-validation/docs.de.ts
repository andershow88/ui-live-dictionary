import type { DocsTranslation } from '@/registry/localize'
import type { InlineValidationConfig } from './index'

const WHEN: Record<string, string> = {
  blur: 'beim Verlassen des Feldes (Fokusverlust)',
  input: 'schon beim Tippen (ab dem ersten Zeichen)',
  submit: 'erst beim Absenden des Formulars',
}

const documentation: DocsTranslation<InlineValidationConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Inline-Validierung prüft ein Feld und meldet das Ergebnis direkt daneben, statt auf das Absenden zu warten und alles oben aufzulisten. Fehler sind in einfacher Sprache formuliert, dem Feld zugeordnet, zu dem sie gehören, und verschwinden, sobald der Wert korrigiert ist.',
    howItWorks:
      'Ein Feld wird zum ersten Mal zu einem frei gewählten Zeitpunkt geprüft (meist beim Verlassen, damit niemand schon während des Tippens auf einen Fehler hingewiesen wird). Ab dann wird es bei jeder Eingabe geprüft, sodass die Meldung verschwindet, sobald der Wert gültig ist. Prüfungen, die einen Server brauchen, etwa die Verfügbarkeit eines Benutzernamens, werden per Debounce verzögert und zeigen währenddessen einen kleinen Spinner.',
    trigger: 'Ein Feld verliert den Fokus (Blur), danach jede Änderung an einem Feld, das bereits einen Fehler zeigt; das Absenden des Formulars.',
    whyUseful:
      'Man erfährt von einem Problem, solange das Feld noch vor einem liegt, weiß genau, wo es ist, und sieht sofort, wenn es gelöst ist. Das vermeidet die Schleife aus Absenden, Scrollen, Suchen, Korrigieren und erneutem Absenden.',
    userExperience:
      'Wer ein Feld mit einem unvollständigen Wert verlässt, sieht ein Icon und einen kurzen Satz mit einem Korrekturvorschlag. Die Korrektur entfernt die Meldung sofort und zeigt optional ein Häkchen. Eine Prüfung des Benutzernamens wartet kurz, zeigt einen Spinner und sagt dann, ob der Name verfügbar ist.',
    commonlyUsed: ['Registrierungs- und Anmeldeformulare', 'Checkout- und Adressformulare', 'Profil- und Einstellungsseiten', 'Verfügbarkeitsprüfung von Benutzernamen oder Domains'],
  },
  technical: {
    animationProperties: ['opacity (Einblenden der Meldung)', 'transform: scale (Häkchen bei Erfolg)', 'box-shadow (Ring um das Feld)'],
    implementationTechniques: [
      'Zustand pro Feld: Wert, berührt (touched), Ergebnis (idle, checking, valid, invalid) und Fehlertext',
      'Erste Validierung beim Verlassen; sobald ein Feld berührt wurde, bei jeder Eingabe validieren',
      'Asynchrone Prüfungen per Debounce verzögern und die vorherige abbrechen, wenn sich der Wert ändert',
      'noValidate am Formular, damit die App die Meldungen steuert; die Constraint Validation API des Browsers (validity, setCustomValidity) nutzen, wo sie passt',
      'Platz für die Meldungszeile reservieren, damit das Layout nicht springt',
      'Beim Absenden das erste ungültige Feld fokussieren und die Anzahl der Probleme ansagen',
    ],
    suggestedTiming: 'Asynchrone Prüfungen per Debounce um etwa 300 – 600 ms verzögern; Einblenden der Meldung 150 – 200 ms.',
    suggestedEasing: 'ease-out für die Meldung und das Häkchen.',
    performance: ['Validierungsfunktionen sind günstig; aufwendig ist nur die Netzwerkabfrage, die per Debounce verzögert wird und abbrechbar ist.'],
    accessibility: [
      'Das Feld mit aria-invalid markieren und die Meldung über aria-describedby verknüpfen, damit sie zusammen mit dem Feld vorgelesen wird.',
      'Für Fehler ein Icon plus Text verwenden; Farbe allein reicht nicht.',
      'Ergebnisse, die erscheinen, während der Fokus woanders ist (eine Verfügbarkeitsprüfung, ein Fehler nach dem Verlassen), über eine Live-Region (polite) ansagen; nicht jeden Tastendruck ansagen.',
      'Meldungen schreiben, die sagen, was zu tun ist, und eine Korrektur vorschlagen, wenn eine bekannt ist.',
      'Eine sichtbare Beschriftung behalten; Platzhalter sind keine Beschriftungen.',
      'Bei der Validierung beim Verlassen den Fokus nicht verschieben; ihn erst nach einem Absendeversuch auf das erste ungültige Feld setzen.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Felder mit klaren Regeln (Format, Länge, Verfügbarkeit).',
      'Formulare, in denen Fehler sonst erst nach dem Absenden auffallen würden.',
      'Überall dort, wo eine serverseitige Prüfung schnell beantwortet werden kann.',
    ],
    whenNotToUse: [
      'Leere optionale Felder nicht validieren und kein Feld markieren, das noch nicht fertig ausgefüllt ist.',
      'Keine Fehler für Regeln zeigen, die man ohne einen Hinweis neben dem Feld nicht im Voraus kennen kann.',
    ],
    recommendedBehavior: [
      'Zuerst beim Verlassen validieren, dann live, solange ein Fehler angezeigt wird („früh belohnen, spät bestrafen“).',
      'In einfachen Worten sagen, was falsch ist und wie es sich beheben lässt.',
      'Erfolg nur dort zeigen, wo er eine Information trägt, z. B. bei der Verfügbarkeit.',
      'Beim Absenden immer erneut validieren, und noch einmal auf dem Server.',
    ],
    commonMistakes: [
      'Einen Fehler zeigen, während die ersten Zeichen eines gültigen Werts getippt werden.',
      'Rote Rahmen ohne Meldung.',
      'Meldungen, die weit vom Feld entfernt erscheinen oder das Layout verschieben.',
      'Den Fehler erst beim nächsten Verlassen des Feldes entfernen.',
      'Screenreadern jeden Tastendruck ansagen.',
    ],
    mobile: ['Für jedes Feld den passenden input-Typ und inputmode verwenden, damit die Tastatur passt.', 'Meldungen kurz halten; sie teilen sich den Bildschirm mit der Tastatur.'],
    reducedMotion:
      'Meldungen und das Häkchen bei Erfolg erscheinen sofort, statt einzublenden oder hineinzuskalieren. Der Spinner läuft nur, solange eine Prüfung aussteht, und jeder Zustand wird auch als Text vermittelt.',
  },
  useCases: [
    { context: 'Registrierung', example: 'Format der geschäftlichen E-Mail-Adresse und Verfügbarkeit des Benutzernamens mit Vorschlägen.' },
    { context: 'Checkout', example: 'Format von Postleitzahl oder Kartennummer, geprüft beim Verlassen des Feldes.' },
    { context: 'Einrichtung eines Workspace', example: 'Eine Domain oder ein Workspace-Name, deren Verfügbarkeit beim Tippen geprüft wird.' },
  ],
}

function implementation(config: InlineValidationConfig): ReturnType<DocsTranslation<InlineValidationConfig>['implementation']> {
  return {
    react: {
      explanation: `Ein Feld, das zum ersten Mal ${WHEN[config.validateOn]} validiert wird und danach live, solange ein Fehler angezeigt wird.`,
      notes: ['noValidate am Formular ergänzen, damit die eigenen Meldungen die Blasen des Browsers ersetzen.', 'Immer auch auf dem Server validieren.'],
    },
    async: {
      label: 'Hook für asynchrone Verfügbarkeit',
      explanation: `Verzögert die Abfrage per Debounce um ${config.debounce} ms und bricht veraltete Anfragen ab.`,
      notes: ['Die Demo simuliert die Anfrage lokal; ein echtes Produkt ruft seine eigene API auf.', 'Wird abgeschickt, während eine Prüfung läuft, den Versand nicht ignorieren: zeigen, dass gewartet wird, und das Formular senden, wenn die Prüfung endet (oder den Server entscheiden lassen).'],
    },
  }
}

function prompt(config: InlineValidationConfig): string {
  return `Baue eine Inline-Formularvalidierung für eine Registrierungskarte (geschäftliche E-Mail und Benutzername; kein Passwortfeld) in React + TypeScript.

Zeitpunkt der Validierung: Validiere jedes Feld zum ersten Mal ${WHEN[config.validateOn]}. Sobald ein Feld einen Fehler zeigt, validiere es bei jeder Eingabe erneut, damit der Fehler verschwindet, sobald der Wert gültig ist. ${config.showSuccess ? 'Zeige ein Häkchen im Feld, sobald es gültig ist.' : 'Zeige keine Erfolgsanzeigen.'} Validiere beim Absenden immer alles erneut, fokussiere das erste ungültige Feld und sage an, wie viele Felder überprüft werden müssen.

Die Verfügbarkeit des Benutzernamens wird asynchron geprüft: Debounce von ${config.debounce} ms, die vorherige Anfrage abbrechen, während der Prüfung einen kleinen Spinner und den Text „Verfügbarkeit wird geprüft…“ zeigen, dann „<name> ist verfügbar.“ oder „<name> ist vergeben. Versuche <name>.k oder <name>2027.“ über eine Live-Region (polite, role="status") melden.

Fehler bestehen aus einem Icon und einem kurzen Satz, der sagt, wie sich das Problem beheben lässt, und stehen direkt unter dem Feld in einer reservierten Zeile, damit das Layout nie springt. Verwende aria-invalid und aria-describedby, sichtbare Beschriftungen (keine Platzhalter) und sichtbare Fokusringe. Setze noValidate auf das Formular. Blende die Meldung über ~150 ms ein und skaliere das Häkchen hinein; bei prefers-reduced-motion zeige beides sofort.

Zum Vergleich validiert die herkömmliche Variante nur beim Absenden und listet alle Fehler in einer Zusammenfassung oben im Formular auf.`
}

export { documentation, implementation, prompt }
