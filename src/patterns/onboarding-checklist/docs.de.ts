import type { DocsTranslation } from '@/registry/localize'
import type { OnboardingChecklistConfig } from './index'

const documentation: DocsTranslation<OnboardingChecklistConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Onboarding-Checkliste (auch Einrichtungs-Checkliste genannt) ist eine kompakte Karte mit den wenigen Aufgaben, die neue Nutzer erledigen sollten, um Nutzen aus einem Produkt zu ziehen. Sie zeigt mit einem Fortschrittsring oder -balken, wie viele erledigt sind („2 von 5 erledigt“), hebt die nächste vorgeschlagene Aufgabe hervor und endet in einem ruhigen Erfolgszustand, der sich ausblenden lässt.',
    howItWorks:
      'Die Karte führt eine geordnete Liste von Aufgaben mit einem Erledigt-Flag. Der Fortschritt ist die Anzahl erledigter Aufgaben geteilt durch die Gesamtzahl und steuert den stroke-dashoffset des Rings und den Zähler. Die erste nicht erledigte Aufgabe ist die „nächste vorgeschlagene Aufgabe“ und wird mit einer getönten Zeile und einer Beschriftung hervorgehoben. Das Erledigen einer Aufgabe schaltet ihr Flag um: Das Häkchen ist ein SVG-Pfad, der per stroke-dashoffset gezeichnet wird, der Ring rückt weiter, und die Hervorhebung wandert weiter. Sind alle Aufgaben erledigt, klappt die Liste zusammen (grid-template-rows von 1fr auf 0fr) und macht einer Erfolgsmeldung mit einem Button „Ausblenden“ Platz; das Ausblenden entfernt die Karte und lässt einen Weg, sie zurückzuholen.',
    trigger: 'Eine Aufgabe aktivieren (oder das Produkt erkennt, dass der Nutzer sie anderswo erledigt hat); die letzte Aufgabe erledigen; Ausblenden.',
    whyUseful:
      'Eine sichtbare Liste macht aus „alles einrichten“ eine kurze, überschaubare Aufgabe. Der bisher gezeigte Fortschritt und ein klarer nächster Schritt erleichtern das Weitermachen; der Goal-Gradient-Effekt und der Zeigarnik-Effekt sind zwei Prinzipien, die in diesem Zusammenhang oft genannt werden.',
    userExperience:
      'Der Nutzer weiß immer, wie viel noch fehlt und was als Nächstes zu tun ist, und der Abschluss fühlt sich wie eine kleine, stille Belohnung an statt wie eine Unterbrechung.',
    commonlyUsed: ['SaaS-Dashboards nach der Registrierung', 'Startseiten von Admin-Bereichen und Einstellungen', 'Entwicklerkonsolen und Projekteinrichtung', 'Karten zur Vollständigkeit des Profils'],
  },
  technical: {
    animationProperties: [
      'stroke-dashoffset (Häkchen und Fortschrittsring)',
      'background-color und border-color des Häkchen-Kreises',
      'grid-template-rows und opacity (Zusammenklappen zum Erfolgszustand)',
    ],
    implementationTechniques: [
      'Eine geordnete Aufgabenliste; die nächste vorgeschlagene Aufgabe ist die erste, die nicht erledigt ist',
      'Fortschrittsring: ein SVG-Kreis mit stroke-dasharray gleich seinem Umfang und stroke-dashoffset = Umfang × (1 − erledigt / gesamt), um −90° gedreht, damit er oben beginnt',
      'Häkchen: ein SVG-Pfad mit pathLength="1", stroke-dasharray 1 und einem stroke-dashoffset, der von 1 auf 0 übergeht',
      'Jede Aufgabe ist eine Checkbox (role="checkbox" mit aria-checked) oder ein natives Input; die ganze Zeile ist die Zielfläche',
      'Zusammenklappen mit grid-template-rows: 1fr → 0fr und inert am ausgeblendeten Bereich',
      'Ein höflicher Statusbereich, der „3 von 5 Schritten erledigt“ ansagt',
    ],
    suggestedTiming: 'Häkchen zeichnen 300 – 400 ms; Ring-Fortschritt 400 – 600 ms; Zusammenklappen zum Erfolgszustand 350 – 450 ms nach einer kurzen Pause von etwa einer halben Sekunde.',
    suggestedEasing: 'Ease-in-out für das Häkchen, Ease-out für den Ring und das Zusammenklappen.',
    performance: [
      'Nur stroke-dashoffset, Farbe und die Größen der Grid-Spuren ändern sich; die Liste hat etwa fünf Zeilen.',
      'Den Aufgabenstatus auf dem Server oder im Speicher sichern, damit der Fortschritt ein Neuladen übersteht.',
      'Nicht nach Erledigung pollen; aktualisieren, wenn die zugrunde liegende Aktion erfolgreich ist.',
    ],
    accessibility: [
      'Jeder Aufgabe einen zugänglichen Zustand geben: role="checkbox" mit aria-checked oder ein echtes Checkbox-Input mit Beschriftung.',
      'Den Fortschritt als Text bereitstellen („2 von 5 erledigt“), nicht nur als Ring.',
      'Änderungen des Fortschritts über einen höflichen Statusbereich ansagen, einmal pro Änderung.',
      'Die zusammengeklappte Liste mit inert (oder visibility: hidden) verbergen, damit sie die Tab-Reihenfolge verlässt.',
      'Sich nicht allein auf Farbe verlassen: Auch die Form des Häkchens und die Beschriftung „Als Nächstes“ kennzeichnen den Zustand.',
      'Bei prefers-reduced-motion: reduce das Häkchen und die Änderung des Rings sofort zeigen und zum Erfolgszustand überblenden.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Eine Handvoll konkreter Einrichtungsaufgaben führt zu einem ersten Erfolg',
      'Nutzer müssen mehrere Dinge auf verschiedenen Bildschirmen erledigen',
      'Eine leichtgewichtige Alternative zu einer geführten Tour ist gewünscht',
    ],
    whenNotToUse: ['Wenn es nur eine Aufgabe gibt', 'Für Aufgaben, die zur Nutzung des Produkts eigentlich nicht nötig sind', 'Als dauerhafte Einrichtung: Nutzer sollen sie ausblenden können'],
    recommendedBehavior: [
      'Bei drei bis sechs Aufgaben bleiben und mit einigen bereits erledigten beginnen, da bereits erzielter Fortschritt motiviert.',
      'Die nächste vorgeschlagene Aufgabe hervorheben und jede Zeile zu einer großen, klaren Zielfläche machen.',
      'Den Fortschritt sofort aktualisieren, wenn eine Aufgabe erledigt wird, egal wo das geschieht.',
      'Mit einem ruhigen Erfolgszustand enden und den Nutzer die Karte endgültig ausblenden lassen, mit einem Weg, sie zurückzuholen.',
    ],
    commonMistakes: [
      'Lange Listen, die sich wie Hausaufgaben anfühlen',
      'Fortschritt, der sich nicht bewegt, wenn die Aufgabe anderswo erledigt wird',
      'Erledigung nur mit Farbe kennzeichnen',
      'Eine Karte, die sich nicht ausblenden lässt',
      'Mit lauten Animationen feiern, die die Arbeit unterbrechen',
    ],
    mobile: [
      'Die Karte oben auf dem Startbildschirm zeigen, Zeilen mindestens 44 px hoch halten und erwägen, sie auf eine einzige Zeile mit dem Fortschrittsring zu verkleinern, sobald der Nutzer begonnen hat.',
    ],
    reducedMotion: 'Keine Striche zeichnen: Häkchen und Ring-Fortschritt sofort zeigen und in höchstens 150 ms zwischen Liste und Erfolgszustand überblenden.',
  },
  useCases: [
    { context: 'SaaS-Onboarding', example: '„Erste Schritte“ mit Konto, Einladung, Daten verbinden und Veröffentlichen.' },
    { context: 'Entwicklerkonsole', example: 'Ein Projekt anlegen, einen API-Schlüssel hinzufügen, eine erste Anfrage senden.' },
    { context: 'Profil vervollständigen', example: 'Ein Foto, eine Kurzbiografie und eine Kontaktmöglichkeit hinzufügen.' },
  ],
  interpretationNote:
    'Die zwei Prinzipien, die oft für Checklisten genannt werden, wie lawsofux.com sie beschreibt: Der Goal-Gradient-Effekt ist die Tendenz, sich einem Ziel zu nähern, die mit der Nähe zum Ziel zunimmt, und der Zeigarnik-Effekt besagt, dass Menschen sich an unerledigte oder unterbrochene Aufgaben besser erinnern als an erledigte. Die Demo wendet sie als Gestaltungsabsicht an (sichtbarer Fortschritt, klarer nächster Schritt); sie misst ihre Wirkung nicht.',
}

function implementation(config: OnboardingChecklistConfig): ReturnType<DocsTranslation<OnboardingChecklistConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Aufgabenstatus, Fortschrittsring, die nächste vorgeschlagene Aufgabe und das verzögerte Zusammenklappen zum Erfolgszustand.',
      notes: ['`inert` wird von setState() zusammen mit data-state gesetzt: die offene Liste niemals mit `inert` ausliefern.'],
    },
    css: {
      explanation: `Das Zeichnen des Häkchens (${config.checkMs} ms), der Übergang des Rings (${config.ringMs} ms) und das Zusammenklappen per grid-template-rows, mit einer Variante für reduzierte Bewegung.`,
    },
    html: {
      explanation: 'Ein beschrifteter Abschnitt, Checkbox-Zeilen mit dekorativem Häkchen, der Erfolgsbereich und ein Statusbereich.',
    },
  }
}

function prompt(config: OnboardingChecklistConfig): string {
  const { checkMs, ringMs, successDelay } = config
  return `Implementiere eine Onboarding-Checkliste als Karte („Erste Schritte“).

Layout und Inhalt
- Eine Karte mit einem Fortschrittsring (SVG-Kreis, r = 18 in einer viewBox von 44 px, um −90° gedreht), der „2/5“ enthält, der Überschrift „Erste Schritte“ und dem Text „2 von 5 erledigt · Noch 3 Schritte“. Ist nur noch ein Schritt übrig, lautet die Überschrift „Fast geschafft“.
- Fünf Aufgaben: Konto erstellen, E-Mail bestätigen, Teammitglied einladen, Datenquelle verbinden, Ersten Bericht veröffentlichen. Die ersten beiden sind zu Beginn erledigt. Jede Aufgabe ist eine Zeile in voller Breite mit einem runden Häkchen, einem Titel, einer einzeiligen Beschreibung und role="checkbox" mit aria-checked.
- Die erste nicht erledigte Aufgabe ist die nächste vorgeschlagene Aufgabe: getönter Hintergrund, ein innerer Rahmen von 1 px und eine Beschriftung „Als Nächstes“.

Verhalten
- Das Aktivieren einer Aufgabe schaltet sie um. Das Häkchen ist ein SVG-Pfad (pathLength="1", dasharray 1), dessen stroke-dashoffset über ${checkMs} ms von 1 auf 0 übergeht (ease-in-out, 60 ms Verzögerung), während sich der Kreis mit der Erfolgsfarbe füllt. Der stroke-dashoffset des Rings (Umfang × (1 − erledigt / gesamt)) geht über ${ringMs} ms über (ease-out). Den Zähler aktualisieren und die Hervorhebung zur nächsten offenen Aufgabe verschieben.
- Sind alle Aufgaben erledigt, ${successDelay} ms warten und dann die Liste (grid-template-rows 1fr → 0fr, etwa 420 ms, mit opacity) zu einem Erfolgszustand zusammenklappen: „Dein Arbeitsbereich ist bereit.“ und ein Button „Ausblenden“. Das Ausblenden entfernt die Karte und hinterlässt „Einrichtungshilfe ausgeblendet. Einrichtungshilfe anzeigen“, womit sie zurückkommt. Verborgene Bereiche sind inert.
- Ein visuell verborgener Bereich mit role="status" sagt nach jeder Änderung „3 von 5 Schritten erledigt“ an.

Barrierefreiheit
- Der Fortschritt ist als Text verfügbar, nicht nur als Ring; der Zustand wird nicht allein durch Farbe vermittelt.
- Bei prefers-reduced-motion: reduce Häkchen und Ring sofort ändern und in höchstens 150 ms zum Erfolgszustand überblenden.

Ergebnis: überschaubarer, sichtbarer Fortschritt mit einem klaren nächsten Schritt und einem ruhigen Abschluss.`
}

export { documentation, implementation, prompt }
