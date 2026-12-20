import type { DocsTranslation } from '@/registry/localize'
import type { PasswordStrengthConfig } from './index'

const documentation: DocsTranslation<PasswordStrengthConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Passwortstärke-Anzeige gibt live Rückmeldung, während jemand ein Passwort erstellt: einen segmentierten Balken, ein Wort wie „Mittel“ oder „Stark“ und einen kurzen Hinweis, was es verbessern würde. Ein Umschalter zum Anzeigen/Verbergen lässt prüfen, was getippt wurde.',
    howItWorks:
      'Bei jeder Eingabe wird das Passwort von einer Heuristik bewertet. Das Ergebnis steuert die gefüllten Segmente, die Textbeschriftung und den Hinweis. Die Heuristik der Demo ist bewusst einfach und nachvollziehbar: Sie misst die Länge (wiederholte Zeichen zählen nur teilweise), prüft eine winzige Liste bekannter Passwörter und stellt keine Regeln zu Zeichenarten auf. Das Textergebnis wird assistiven Technologien erst angesagt, wenn das Tippen pausiert.',
    trigger: 'Tippen im Passwortfeld; Drücken des Umschalters zum Anzeigen/Verbergen.',
    whyUseful:
      'Man bekommt sofort eine konkrete Anleitung statt einer Ablehnung nach dem Absenden, und die Anleitung lenkt zu längeren Passphrasen statt zu Rätseln mit Sonderzeichen.',
    userExperience:
      'Die Anzeige beginnt leer mit einem neutralen Hinweis. Je länger das Passwort wird, desto mehr Segmente füllen sich, die Beschriftung wechselt und der Hinweis wird konkret („Füge noch ein, zwei Wörter hinzu“). Der Augen-Button blendet den Text ein oder aus, ohne den Wert zu verlieren.',
    commonlyUsed: ['Registrierungsformulare', 'Bildschirme zum Ändern des Passworts', 'Abläufe zum Zurücksetzen des Passworts', 'Kontowiederherstellung'],
  },
  technical: {
    animationProperties: ['background-color (Segmente)'],
    implementationTechniques: [
      'Reine Bewertungsfunktion: Wert hinein, { level, label, hint } heraus',
      'Die Segmente der Anzeige sind dekorativ (aria-hidden); Textbeschriftung und Hinweis tragen die Bedeutung',
      'Umschalter zum Anzeigen/Verbergen: ein Button mit gleichbleibendem zugänglichem Namen und aria-pressed, der den input-Typ zwischen password und text wechselt',
      'Die Ansage der Live-Region per Debounce verzögern, damit sie nicht bei jedem Tastendruck vorgelesen wird',
      'autocomplete="new-password", damit Passwortmanager anbieten können, ein Passwort zu erzeugen und zu speichern',
    ],
    suggestedTiming: 'Farbwechsel der Segmente etwa 300 ms; Ansage nach ungefähr 700 – 1000 ms ohne Tippen.',
    suggestedEasing: 'ease für Farbübergänge.',
    performance: [
      'Eine Heuristik kostet wenige Zeichenkettenoperationen pro Tastendruck. Aufwendige Schätzverfahren oder Abfragen geleakter Passwörter sollten per Debounce verzögert laufen, und eine Prüfung auf geleakte Passwörter sollte ein Server oder eine datenschutzfreundliche Abfrage übernehmen.',
    ],
    accessibility: [
      'Stärke nie allein über Farbe zeigen: Beschriftung und Hinweis sind Text.',
      'Den Namen des Umschalters gleich halten („Passwort anzeigen“) und den Zustand mit aria-pressed bereitstellen; er braucht einen sichtbaren Fokusring und eine Zielfläche von mindestens 24 × 24 px.',
      'Den Hinweis per aria-describedby mit dem Feld verknüpfen.',
      'Das Ergebnis höflich (polite) und erst nach einer Tipppause ansagen.',
      'Einfügen und Passwortmanager erlauben.',
    ],
  },
  bestPractices: {
    whenToUse: ['Wenn ein neues Passwort gewählt wird.', 'Wenn eine aussagekräftige, ehrliche Bewertung möglich ist (Länge und eine Prüfung gegen gängige Passwörter).'],
    whenNotToUse: [
      'Bei der Anmeldung: Eine Anzeige für ein bestehendes Passwort ist nur Rauschen.',
      'Als einzige Hürde: Eine grüne Anzeige macht ein Passwort nicht sicher, und der Server muss seine eigene Richtlinie anwenden.',
    ],
    recommendedBehavior: [
      'Länge vor Zusammensetzungsregeln. NIST SP 800-63B (Digital Identity Guidelines) sagt, dass Verifier keine Zusammensetzungsregeln vorschreiben dürfen, etwa eine Mischung von Zeichenarten, und dass Passwörter als einziger Faktor eine Mindestlänge von 15 Zeichen haben (8, wenn das Passwort nur Teil einer Mehr-Faktor-Authentifizierung ist).',
      'Dieselbe Richtlinie sagt, dass Verifier eine Höchstlänge von mindestens 64 Zeichen erlauben sollten, ein neues Passwort mit einer Sperrliste häufig verwendeter, erwartbarer oder kompromittierter Passwörter vergleichen müssen (und der Person sagen, warum es abgelehnt wurde), Passwortmanager und Autofill erlauben müssen, Einfügen erlauben sollten und eine Option anbieten sollten, das Passwort während der Eingabe anzuzeigen. Vor dem Festlegen der eigenen Richtlinie den aktuellen Text von Abschnitt 3.1.1 lesen.',
      'Hinweise geben, die sagen, was als Nächstes zu tun ist, statt abstrakt, was falsch ist.',
      'Offen sagen, dass die Heuristik der Demo nur illustrativ ist; eine Prüfung in der Produktion sollte eine große Liste bekannter geleakter oder gängiger Passwörter verwenden.',
    ],
    commonMistakes: [
      'Einen Großbuchstaben, eine Ziffer und ein Sonderzeichen verlangen, was zu vorhersehbaren Ersetzungen verleitet.',
      'Anzeigen, die nur mit Farbe arbeiten.',
      'Einfügen oder Autofill blockieren.',
      'Die Länge stillschweigend auf einen niedrigen Wert begrenzen.',
      'Die Anzeige bei jedem Tastendruck ansagen.',
    ],
    mobile: ['Den Umschalter als bequeme Touch-Zielfläche gestalten.', 'Den Hinweistext das Feld nicht aus dem sichtbaren Bereich schieben lassen, wenn die Tastatur offen ist.'],
    reducedMotion:
      'Die Farben der Segmente wechseln innerhalb von 100 ms, statt über 300 ms überzublenden. Die Anzeige ist nie auf Bewegung angewiesen: Beschriftung und Hinweis tragen dieselbe Information.',
  },
  useCases: [
    { context: 'Registrierung', example: 'Ein Passwort für ein neues Workspace-Konto wählen.' },
    { context: 'Passwortänderung', example: 'Ein Passwort in den Kontoeinstellungen ersetzen.' },
    { context: 'Wiederherstellung', example: 'Nach einem Link zum Zurücksetzen ein neues Passwort festlegen.' },
  ],
}

function implementation(_config: PasswordStrengthConfig): ReturnType<DocsTranslation<PasswordStrengthConfig>['implementation']> {
  return {
    react: {
      explanation: 'Eine reine Bewertungsfunktion steuert eine dekorative Anzeige, eine Textbeschriftung und einen per aria-describedby verknüpften Hinweis.',
      notes: [
        'Die winzige COMMON-Liste durch eine große Liste bekannter oder geleakter Passwörter ersetzen, die auf dem Server geprüft wird.',
        'Eine Ansage der Live-Region per Debounce verzögern; das Vorgehen zeigt die Demo.',
      ],
    },
  }
}

function prompt(config: PasswordStrengthConfig): string {
  return `Baue ein Feld „Erstelle ein Passwort“ mit einer Live-Stärkeanzeige in React + TypeScript.

Feld: <input autoComplete="new-password"> mit sichtbarer Beschriftung und einem Umschalter zum Anzeigen/Verbergen darin (gleichbleibendes aria-label „Passwort anzeigen“, aria-pressed spiegelt den Zustand, Zielfläche mindestens 24 × 24 px, sichtbarer Fokusring). ${config.revealed ? 'Starte mit sichtbarem Passwort.' : 'Starte mit verborgenem Passwort.'}

Anzeige: fünf dekorative Segmente (aria-hidden), die sich mit der Stufe füllen, plus eine sichtbare Textbeschriftung (Zu schwach, Schwach, Mittel, Gut, Stark), damit die Stärke nie allein über Farbe vermittelt wird. ${config.showHints ? 'Zeige darunter einen kurzen, umsetzbaren Hinweis, der sich beim Tippen aktualisiert, z. B. „Füge noch ein, zwei Wörter hinzu.“' : 'Stelle den Hinweistext nur für Screenreader bereit (visuell verborgen).'}

Bewertung: eine nachvollziehbare, längengewichtete Heuristik mit einer Mindestlänge von ${config.minLength}; wiederholte Zeichen zählen nur teilweise; keine Zusammensetzungsregeln (keine Pflicht zu Sonderzeichen oder Ziffern). ${config.checkCommon ? 'Markiere Passwörter aus einer kleinen Liste bekannter Passwörter als „Zu gängig“.' : 'Prüfe nicht gegen eine Liste gängiger Passwörter.'} Erwähne in Kommentaren, dass Produktionscode gegen eine große Liste bekannter oder geleakter Passwörter prüfen sollte und dass der Server die Richtlinie durchsetzt.

Sage das Ergebnis über eine Live-Region (polite) erst an, wenn das Tippen pausiert (etwa 800 ms), nicht bei jedem Tastendruck. Die Farben der Segmente wechseln über ~300 ms; bei prefers-reduced-motion über ~100 ms. Erlaube Einfügen und Passwortmanager.`
}

export { documentation, implementation, prompt }
