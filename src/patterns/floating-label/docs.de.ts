import type { DocsTranslation } from '@/registry/localize'
import type { FloatingLabelConfig } from './index'

const documentation: DocsTranslation<FloatingLabelConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Floating Label ist eine Beschriftung für ein Textfeld, die im leeren Feld beginnt, dort, wo sonst ein Platzhalter stünde, und an den oberen Rand wandert, wenn das Feld den Fokus erhält oder einen Wert enthält. Anders als ein Platzhalter als einzige Beschriftung benennt es das Feld auch während und nach der Eingabe.',
    howItWorks:
      'Ein echtes <label> liegt mit pointer-events: none über dem Eingabefeld, sodass ein Klick darauf das Feld erreicht. Solange das Feld leer ist und keinen Fokus hat, ruht die Beschriftung in seiner Mitte. Bei Fokus oder sobald das Feld einen Wert enthält, wird die Beschriftung mit scale() um ihren linken Rand verkleinert und mit translateY() nach oben verschoben: auf den Rahmen eines Felds mit Rahmen, wo der Hintergrund der Beschriftung eine Aussparung in die Linie schneidet, oder an den oberen Rand innerhalb eines gefüllten Felds, dessen Wert tiefer sitzt, um Platz zu machen. Mit CSS allein gelingt das über :focus und :not(:placeholder-shown) an einem Eingabefeld mit leerem Platzhalter.',
    trigger: 'Ein Textfeld fokussieren, hineintippen, das Ausfüllen durch den Browser oder ein Skript und das Feld leer lassen.',
    whyUseful:
      'Es spart die Höhe einer eigenen Beschriftungszeile über jedem Feld und hält trotzdem jedes ausgefüllte Feld benannt, sodass man die Eingaben vor dem Absenden des Formulars prüfen kann. Ein Platzhalter als einzige Beschriftung verschwindet beim ersten Tastendruck.',
    userExperience:
      'Das leere Formular liest sich wie eine Liste benannter Kästen. Ein Klick oder Tab in ein Feld schiebt seine Beschriftung nach oben aus dem Weg; dort bleibt sie, solange das Feld einen Wert enthält, und kehrt zurück, wenn das Feld leer verlassen wird.',
    commonlyUsed: ['Registrierungs- und Anmeldeformulare', 'Checkout- und Adressformulare', 'Dichte Einstellungs- und Profilformulare', 'Textfelder in Material Design'],
  },
  technical: {
    animationProperties: ['transform: translateY() + scale() der Beschriftung', 'color der Beschriftung (Akzentfarbe, solange das Feld den Fokus hat)', 'border-color und box-shadow des Felds (Fokuszustand)'],
    implementationTechniques: [
      'Ein echtes <label for>, im Quelltext nach dem Eingabefeld platziert und darüber positioniert; das Schweben ist rein visuell, der zugängliche Name ändert sich nie',
      'Schweben mit input:focus + label und input:not(:placeholder-shown) + label; placeholder=" " sorgt dafür, dass :placeholder-shown „das Feld ist leer“ bedeutet',
      'Auch bei :autofill schweben, in einer eigenen Regel',
      'transform-origin: left hält die skalierte Beschriftung bündig mit dem Anfang des Werts',
      'Felder mit Rahmen: Der Hintergrund der Beschriftung entspricht dem Feldhintergrund und überdeckt den Rahmen dort, wo die Beschriftung schwebt (die Aussparung)',
      'Gefüllte Felder: Zusätzlicher Innenabstand oben im Eingabefeld hält den Wert unterhalb der schwebenden Beschriftung',
      'pointer-events: none an der Beschriftung, sodass ein Klick irgendwo im Feld das Eingabefeld fokussiert',
      'Hinweise und Fehler unter dem Feld, verbunden mit aria-describedby',
    ],
    suggestedTiming: 'Etwa 150 – 200 ms in beide Richtungen (180 ms in der Demo). Die Beschriftung legt nur wenige Pixel zurück; eine längere Bewegung läuft noch, während man zu tippen beginnt.',
    suggestedEasing: 'Eine abbremsende Kurve wie cubic-bezier(0.2, 0, 0, 1), in beide Richtungen gleich, sodass die Beschriftung sanft an ihrem Platz ankommt.',
    performance: [
      'Nur die Beschriftung bewegt sich, per transform, sodass während der Bewegung kein neues Layout berechnet wird; das Eingabefeld behält seine Größe.',
      'Die CSS-Variante braucht überhaupt kein JavaScript: ein Übergang pro Feld.',
      'Nicht stattdessen top oder font-size animieren: Jeder Frame würde ein Layout auslösen.',
    ],
    accessibility: [
      'Ein echtes <label> verwenden, verbunden über for und id. Ein Floating Label aus einem <div> oder <span> gibt dem Feld keinen zugänglichen Namen, und ein Klick darauf bewirkt nichts.',
      'Ein Platzhalter ist keine Beschriftung: placeholder=" " ist nur ein Ansatzpunkt fürs Styling. Echter Platzhaltertext würde außerdem mit einer ruhenden Beschriftung kollidieren.',
      'Die schwebende Beschriftung lesbar halten: Bei 75 % von 16 px ist sie 12 px groß und braucht einen Kontrast von mindestens 4,5:1 zum Feldhintergrund (WCAG 1.4.3), auch dort, wo sie auf dem Rahmen eines Felds mit Rahmen sitzt.',
      'Das Feld braucht eine eigene sichtbare Fokusanzeige (einen dickeren oder farbigen Rahmen), nicht nur die wandernde Beschriftung.',
      'Hinweis- und Fehlertexte unter das Feld setzen und mit aria-describedby verbinden: Eine schwebende Beschriftung lässt keinen Platz dafür.',
      'Feld und Weg des Schwebens in rem oder em bemessen, damit Beschriftung und Wert bei vergrößertem Text nicht kollidieren.',
    ],
    compatibility: [
      ':placeholder-shown greift nur bei einem Eingabefeld mit placeholder-Attribut; deshalb ist der leere Platzhalter nötig.',
      'Ein Browser, der einen Selektor nicht unterstützt, verwirft die ganze Selektorliste, die ihn enthält; deshalb steht die :autofill-Regel für sich.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Formulare mit vielen kurzen Feldern, bei denen eine Beschriftungszeile über jedem Feld zu viel Höhe kosten würde.',
      'Produkte, deren Designsystem bereits Textfelder mit Floating Labels verwendet, aus Gründen der Konsistenz.',
      'Kurze Beschriftungen aus einem bis drei Wörtern.',
    ],
    whenNotToUse: [
      'Felder, die einen Hinweistext oder ein Formatbeispiel brauchen: Eine Beschriftung über dem Feld lässt Platz für beides.',
      'Lange Beschriftungen oder Oberflächen, die in Sprachen mit langen Wörtern übersetzt werden: In einem schmalen Feld wird die schwebende Beschriftung abgeschnitten.',
      'Formulare, die so leicht lesbar wie möglich sein müssen: Eine feste Beschriftung über dem Feld ist größer und bewegt sich nie (der Zielkonflikt, den Adam Silver beschreibt).',
      'Checkboxen, Radiobuttons und andere Bedienelemente ohne Textwert: Sie können nicht dieselbe Position für die Beschriftung nutzen.',
    ],
    recommendedBehavior: [
      'Bei Fokus schweben und immer dann, wenn das Feld einen Wert enthält, auch bei Werten, die der Browser ausgefüllt hat.',
      'Die Beschriftung nur dann in die Ruhelage zurückbringen, wenn das Feld leer ist und den Fokus verloren hat.',
      'Die schwebende Beschriftung bei etwa 75 – 85 % ihrer Größe in Ruhelage und bei vollem Textkontrast halten.',
      'In beide Richtungen dieselbe kurze, abbremsende Bewegung verwenden.',
      'Hinweise und Fehler als Text unter dem Feld zeigen.',
      'Optionale Felder in der Beschriftung selbst kennzeichnen, zum Beispiel „Firma (optional)“.',
    ],
    commonMistakes: [
      'Platzhaltertext als einzige Beschriftung: Er verschwindet, sobald man zu tippen beginnt, und ausgefüllte Felder sagen nicht mehr, was sie sind.',
      'Ein echter Platzhalter oder ein Beispiel, das angezeigt wird, während die Beschriftung im Feld ruht: Die beiden überlagern sich.',
      'Automatisches Ausfüllen vergessen: Die Beschriftung bleibt unten und verdeckt den Wert, den der Browser eingetragen hat.',
      'Die Fokusanzeige entfernen, weil sich die Beschriftung ja schon bewegt.',
      'Eine schwebende Beschriftung, die so klein oder so hell ist, dass sie den Mindestkontrast für Text verfehlt.',
      'top und font-size statt transform animieren.',
    ],
    mobile: [
      'Den passenden type und das passende autocomplete-Token verwenden (type="email" autocomplete="email"), damit Tastatur und automatisches Ausfüllen zum Feld passen.',
      'Das ganze Feld einschließlich der ruhenden Beschriftung als eine Zielfläche mit angenehmer Höhe gestalten.',
      'Prüfen, ob die schwebende Beschriftung auf Smartphone-Größe noch lesbar ist.',
    ],
    reducedMotion:
      'Die Beschriftung wandert nicht: Sie wechselt sofort die Position und wird dort über etwa 120 ms eingeblendet (nur opacity), sodass der Wechsel trotzdem bemerkt wird. Der Farbwechsel des fokussierten Felds bleibt.',
  },
  useCases: [
    { context: 'Registrierung', example: 'Felder für Name, E-Mail und Passwort, die nach dem Ausfüllen beschriftet bleiben, sodass man sie vor dem Erstellen des Kontos prüfen kann.' },
    { context: 'Checkout', example: 'Ein kompaktes Adressformular, in dem das automatische Ausfüllen die meisten Felder ergänzt und jedes Feld trotzdem seinen Namen zeigt.' },
    { context: 'Einstellungs-Panel', example: 'Ein dichtes Profilformular in einem Seitenpanel, in dem eine Beschriftungszeile über jedem Feld die Höhe verdoppeln würde.' },
  ],
}

function implementation(config: FloatingLabelConfig): ReturnType<DocsTranslation<FloatingLabelConfig>['implementation']> {
  const where = config.fieldStyle === 'outlined' ? 'auf den Rahmen eines Felds mit Rahmen' : 'an den oberen Rand innerhalb eines gefüllten Felds'
  return {
    css: {
      explanation: `Floating Labels nur mit CSS: Die Beschriftung wandert ${where} und schrumpft über ${config.duration} ms auf ${config.floatedScale} %. JavaScript ist nicht nötig; automatisch ausgefüllte Felder werden mit :autofill behandelt.`,
      notes: [
        'Für den +-Selektor muss die Beschriftung im Quelltext nach dem Eingabefeld stehen; ihr for-Attribut benennt das Eingabefeld trotzdem für assistive Technologien.',
        'placeholder=" " muss genau ein Leerzeichen bleiben: Es ist unsichtbar, lässt :placeholder-shown aber ein leeres von einem ausgefüllten Feld unterscheiden.',
      ],
    },
    react: {
      explanation: 'Eine wiederverwendbare Feldkomponente für das CSS oben, mit optionalem Hinweis und einer Fehlermeldung unter dem Feld.',
      notes: [
        'Das Schweben hängt nur von CSS ab, daher verhalten sich kontrollierte und unkontrollierte Eingabefelder, automatisches Ausfüllen und per Skript gesetzte Werte gleich.',
        '.field-hint und .field-error als kleinen Text unter dem Feld gestalten; dem Fehler ein Icon oder das Präfix „Fehler:“ geben, damit die Farbe nicht sein einziges Signal ist.',
      ],
    },
  }
}

/** How far the label moves up: onto the border (half the field height) or to the top inside (a quarter). */
const lift = (config: FloatingLabelConfig) => (config.fieldStyle === 'outlined' ? 'var(--field-height) / 2' : 'var(--field-height) / 4')
const scale = (config: FloatingLabelConfig) => config.floatedScale / 100

function prompt(config: FloatingLabelConfig): string {
  const style =
    config.fieldStyle === 'outlined'
      ? 'Feld mit Rahmen: 1 px Rahmen, abgerundete Ecken. Die schwebende Beschriftung sitzt mittig auf dem oberen Rahmen; gib der Beschriftung den Feldhintergrund und seitlich 0.25rem Innenabstand, damit sie eine Aussparung in den Rahmen schneidet.'
      : 'Gefülltes Feld: getönter Hintergrund, abgerundete obere Ecken und eine 1 px Linie unten. Die schwebende Beschriftung sitzt im oberen Viertel innerhalb des Felds; gib dem Eingabefeld oben Innenabstand (etwa 30 % seiner Höhe), damit der Wert unterhalb der Beschriftung bleibt.'
  return `Baue barrierefreie Textfelder mit Floating Labels in HTML und CSS (verpacke sie in eine React-Komponente, wenn das Projekt React verwendet).

Struktur: <div class="field"><input id="…" placeholder=" " …><label for="…">…</label></div>. Setze --field-height: 3.5rem an .field und verwende es als Höhe des Eingabefelds. Die Beschriftung folgt auf das Eingabefeld und ist ein echtes <label>, verbunden über for/id. placeholder=" " (ein Leerzeichen) dient nur als Ansatzpunkt fürs Styling; zeige nie echten Platzhaltertext.

${style}

Verhalten: Die Beschriftung ist absolut über dem Eingabefeld positioniert, vertikal zentriert, mit pointer-events: none und transform-origin: left center. Sie schwebt, solange das Eingabefeld den Fokus hat, solange es einen Wert enthält (input:not(:placeholder-shown) + label) und wenn der Browser es automatisch ausfüllt (input:autofill + label, in einer eigenen Regel). Schweben bedeutet transform: translateY(calc(-50% - ${lift(config)})) scale(${scale(config)}). Animiere transform und color über ${config.duration} ms mit ${config.easing}, in beide Richtungen gleich. Die Beschriftung kehrt nur in die Ruhelage zurück, wenn das Feld leer ist und den Fokus verliert.

Barrierefreiheit und Details:
- Sichtbarer Fokus am Feld selbst (ein 2 px Rahmen oder eine Linie unten in Akzentfarbe) und die Beschriftung in einer Akzentfarbe mit mindestens 4,5:1 Kontrast, solange das Feld fokussiert ist.
- Die schwebende Beschriftung behält mindestens 4,5:1 Textkontrast; lange Beschriftungen enden mit Auslassungspunkten (…), statt sich zu überlagern.
- Hinweise und Fehler sind Text unter dem Feld, verbunden mit aria-describedby; setze bei Fehlern aria-invalid.
- Kennzeichne optionale Felder im Text der Beschriftung, zum Beispiel „Firma (optional)“.
- Verwende für jedes Feld den passenden type und das passende autocomplete-Token (email, name, organization …).
- Bemiss Feld und Weg des Schwebens in rem, damit es auch bei vergrößertem Text funktioniert.
- Bei prefers-reduced-motion: reduce die Beschriftung nicht bewegen: Wechsle ihre Position sofort und blende sie über etwa 120 ms ein (nur opacity).`
}

export { documentation, implementation, prompt }
