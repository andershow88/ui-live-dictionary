import type { DocsTranslation } from '@/registry/localize'
import type { ToastStackConfig } from './index'

const documentation: DocsTranslation<ToastStackConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Toast ist eine kurze, nicht blockierende Meldung, die das Ergebnis einer Aktion mitteilt. Ein Toast-Stapel hält mehrere davon gleichzeitig: den neuesten vorn, ältere mit kleinem Versatz und etwas verkleinert dahinter, sodass nichts verloren geht, wenn Benachrichtigungen schnell nacheinander eintreffen.',
    howItWorks:
      'Die Toasts sitzen in einem Container in einer Ecke. Jeder Toast wird um seinen Index mal einen Versatz verschoben und um seinen Index mal eine Schrittweite verkleinert, was Tiefe erzeugt. Solange Zeiger oder Fokus auf dem Stapel sind, werden die Toasts in voller Größe mit Abstand angeordnet, und jeder Timer pausiert. Ein Toast verschwindet über seinen Schließen-Button, durch horizontales Wischen oder wenn seine Lebensdauer endet. Die Toasts dahinter rücken dann nach vorn.',
    trigger: 'Eine Aktion wird abgeschlossen oder schlägt fehl: Speichern, Exportieren, Suche nach Updates, ein Verbindungswechsel.',
    whyUseful:
      'Toasts geben Rückmeldung, ohne die Aufgabe zu unterbrechen. Das Stapeln hält mehrere Meldungen verfügbar, statt sie gegenseitig zu überschreiben, und die Pause beim Hovern gibt Zeit zum Lesen.',
    userExperience: 'Meldungen gleiten in der Ecke herein, sauber übereinandergelegt. Hovern zeigt alle; sie verschwinden von selbst oder auf Wunsch.',
    commonlyUsed: ['Bestätigung von Speichern und Senden', 'Abschluss von Export und Upload', 'Verbindungs- und Synchronisierungsstatus', 'Möglichkeit zum Rückgängigmachen nach destruktiven Aktionen'],
  },
  technical: {
    animationProperties: ['transform: translate() scale()', 'opacity', 'transform-origin: bottom center', 'scaleX am Countdown-Balken'],
    implementationTechniques: [
      'Liste mit dem neuesten Eintrag zuerst; der Index steuert translateY, scale und z-index',
      'Feste Toast-Höhe, damit sich das aufgefächerte Layout ohne Messen berechnen lässt',
      'Auffächern bei Hover und Fokus mit einem Container, der wächst, um den aufgefächerten Stapel abzudecken',
      'Countdown pro Toast, der pausiert, solange der Stapel gehovert oder fokussiert ist',
      'Wischen über Pointer Events mit einer Distanzschwelle, darunter springt der Toast zurück',
      'ARIA-Live-Regionen: role="status" (höflich) für Erfolg und Info, role="alert" für Fehler',
    ],
    suggestedTiming: 'Eintreten und Umpositionieren 300 – 400 ms; Austreten 200 – 250 ms. Lebensdauer 4 – 6 s für kurze Meldungen, länger für Meldungen mit Aktionen.',
    suggestedEasing: 'cubic-bezier(0.22, 1, 0.36, 1) für Bewegung; ease-out für die Deckkraft.',
    performance: [
      'Nur transform und opacity animieren.',
      'Den Countdown-Balken über eine Ref oder eine CSS-Animation aktualisieren, nicht über React-State in jedem Frame.',
      'Die Zahl der aktiven Toasts begrenzen (zum Beispiel 3 – 5) und die ältesten zuerst schließen.',
    ],
    accessibility: [
      'Toasts über eine Live-Region ansagen: role="status" für nicht dringende Meldungen und role="alert" für Fehler.',
      'Sich bei Informationen, auf die reagiert werden muss, nicht auf automatisches Schließen verlassen; WCAG verlangt genug Zeit, um Inhalte zu lesen, die verschwinden. Pausieren bei Hover und Fokus hilft, und langlebige oder dauerhafte Toasts können nötig sein.',
      'Jeder Toast braucht einen per Tastatur erreichbaren Schließen-Button. Wischen ist eine zusätzliche Geste, nie der einzige Weg.',
      'Den Fokus nicht in einen Toast verschieben, wenn er erscheint; er bleibt dort, wo gerade gearbeitet wird.',
      'Bei prefers-reduced-motion: reduce überblenden statt gleiten und Tiefenanimationen vermeiden.',
    ],
  },
  bestPractices: {
    whenToUse: ['Kurze Bestätigungen und Statuswechsel, die keine Entscheidung verlangen', 'Ergebnisse von Hintergrundarbeit (Export, Synchronisierung)', 'Optionales Rückgängigmachen nach einer Aktion'],
    whenNotToUse: [
      'Fehler, die die Aufgabe blockieren oder eine Entscheidung verlangen (eine Inline-Meldung oder einen Dialog verwenden)',
      'Lange oder kritische Meldungen, die nicht übersehen werden dürfen',
      'Meldungen, die innerhalb weniger Sekunden vollständig gelesen werden müssen',
    ],
    recommendedBehavior: [
      'Meldungen auf einen kurzen Satz plus ein optionales Detail beschränken.',
      'Unterscheidbare Typen (Erfolg, Info, Warnung, Fehler) mit einem Icon zusätzlich zur Farbe verwenden.',
      'Timer bei Hover und Fokus pausieren und danach fortsetzen.',
      'Den sichtbaren Stapel begrenzen und doppelte Meldungen zusammenfassen oder ersetzen.',
    ],
    commonMistakes: [
      'Toasts, die verschwinden, bevor sie gelesen werden können',
      'Wichtige Fehler nur über einen Toast mitteilen',
      'Stapeln ohne Obergrenze, sodass die Oberfläche verdeckt wird',
      'Gesten zum Schließen ohne Button als Alternative',
    ],
    mobile: ['Toasts dort platzieren, wo sie keine wichtigen Bedienelemente verdecken (oft oben oder über der unteren Navigation). Wischen zum nächstgelegenen Bildschirmrand ist eine natürliche Art zu schließen.'],
    reducedMotion: 'Gleit- und Tiefenübergänge durch eine kurze Überblendung ersetzen; Ablauf und Pause beim Hovern bleiben unverändert.',
  },
  useCases: [
    { context: 'Editoren', example: '„Änderungen gespeichert“ nach dem Speichern eines Dokuments.' },
    { context: 'Datei- und Berichtswerkzeuge', example: '„Dein Export ist fertig“ mit einer Aktion zum Herunterladen.' },
    { context: 'Vernetzte Apps', example: '„Verbindung unterbrochen“, gefolgt von „Verbindung wiederhergestellt“.' },
  ],
  interpretationNote:
    '„Toast“ ist der in der Branche übliche Name (in Material Design „Snackbar“). Die hier gezeigte gestapelte Variante, die sich beim Hovern auffächert, folgt dem Stil, den Bibliotheken wie Sonner bekannt gemacht haben; sie ist keine standardisierte Komponente.',
}

function implementation(_config: ToastStackConfig): ReturnType<DocsTranslation<ToastStackConfig>['implementation']> {
  return {
    react: {
      explanation: 'Ein Toast-Stapel ohne Abhängigkeiten mit Tiefe, Auffächern beim Hovern, Pause beim Hovern, Schließen durch Wischen und automatischem Ablauf.',
      notes: [
        'Den Toast mit einer Eintrittsanimation einhängen (zum Beispiel element.animate von translateY(60%) und opacity 0).',
        'Einen Zweig für prefers-reduced-motion ergänzen, der die Skalierung entfernt und nur opacity verwendet.',
      ],
    },
    sonner: {
      explanation: 'Sonner setzt dieses Pattern um (Stapeln, Auffächern beim Hovern, Wischen, Pause beim Hovern). Die Props unten spiegeln die aktuelle Konfiguration.',
      notes: ['Versatz und Skalierung der Tiefe legt Sonner intern fest; die Parameter für Versatz und Skalierung dieser Demo gelten für die Version ohne Abhängigkeiten.'],
    },
  }
}

function prompt(config: ToastStackConfig): string {
  const { maxVisible, lifetime, offset, scaleStep, expandOnHover } = config
  return `Implementiere ein System gestapelter Toast-Benachrichtigungen für die untere rechte Ecke.

Inhalt
- Vier Typen, jeder mit Icon und Farbe: Erfolg („Änderungen gespeichert“), Info („Dein Export ist fertig“), Warnung („Update verfügbar“), Fehler („Verbindung unterbrochen“). Jeder Toast hat einen Titel, eine optionale einzeilige Beschreibung und einen Schließen-Button.

Verhalten des Stapels
- Der neueste Toast liegt vorn. Ältere Toasts rücken pro Ebene um ${offset}px nach oben und werden um ${scaleStep} verkleinert (transform-origin unten Mitte), und nur ihre Oberkante schaut hervor; den Inhalt der Toasts hinter dem vordersten ausblenden. Höchstens ${maxVisible} Toasts behalten; die ältesten zuerst schließen.
- Neue Toasts steigen von unten an ihren Platz (etwa 380 ms, cubic-bezier(0.22, 1, 0.36, 1)), während ältere nach hinten rücken. Geschlossene Toasts gleiten in etwa 250 ms nach rechts hinaus, und die anderen rücken nach vorn.
- ${expandOnHover ? 'Solange der Zeiger über dem Stapel ist oder der Fokus darin liegt, die Toasts in voller Größe mit 10px Abstand auffächern und jeden Countdown pausieren. Fortsetzen, wenn Zeiger und Fokus den Stapel verlassen.' : 'Den Stapel zusammengeklappt lassen: Zeiger oder Fokus darauf ändern nichts, und die Countdowns laufen weiter.'}
- Jeder Toast läuft nach ${lifetime} ms ab und zeigt an seiner Unterkante einen dünnen Countdown-Balken (scaleX), der ohne erneutes Rendern von React aktualisiert wird.
- Ein Toast lässt sich mit seinem Schließen-Button schließen oder indem man ihn mehr als 70px nach rechts wischt; unterhalb dieser Distanz springt er zurück.

Barrierefreiheit
- Der Container ist eine beschriftete Region. Erfolgs- und Info-Toasts mit role="status" ansagen, Fehler mit role="alert". Den Fokus nicht in einen Toast verschieben. Der Schließen-Button ist per Tastatur bedienbar; Wischen ist nur eine zusätzliche Geste.
- Informationen, auf die reagiert werden muss, dürfen sich nicht allein auf automatisches Schließen verlassen.
- Bei prefers-reduced-motion: reduce überblenden statt gleiten und die Tiefen-Transforms weglassen.

Performance
- Nur transform und opacity animieren. Den Countdown in einem einzigen Timer oder einer einzigen Frame-Schleife ausführen, die nur aktiv ist, solange Toasts existieren.

Erwartetes Ergebnis: Mehrere Benachrichtigungen können nebeneinander bestehen, sind nach Aktualität mit Tiefenwirkung geordnet${expandOnHover ? ', bleiben beim Hovern lesbar' : ''} und verschwinden vorhersehbar.`
}

export { documentation, implementation, prompt }
