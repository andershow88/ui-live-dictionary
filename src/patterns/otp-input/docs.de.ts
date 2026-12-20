import type { DocsTranslation } from '@/registry/localize'
import type { OtpInputConfig } from './index'

const documentation: DocsTranslation<OtpInputConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Eingabe für Einmalcodes nimmt den kurzen numerischen Code auf, den ein Dienst per SMS, E-Mail oder Authenticator-App schickt. Sie wird als Reihe segmentierter Kästchen dargestellt, eines pro Ziffer, sodass man sieht, wie viele Ziffern erwartet werden und wo sie stehen.',
    howItWorks:
      'Am robustesten ist ein einziges echtes Textfeld, das den Wert trägt; die Kästchen dahinter werden aus diesem Wert gezeichnet. Das Feld behält sein natives Verhalten (Tippen, Rücktaste, Auswahl, Einfügen, Autofill, Screenreader-Unterstützung); die Kästchen sind Dekoration. Die Eingabe wird auf Ziffern gefiltert, das Kästchen an der Einfügemarke ist hervorgehoben, und sobald die letzte Ziffer da ist, kann sich das Formular selbst absenden.',
    trigger: 'Ziffern in das Feld tippen oder einfügen, oder ein Codevorschlag der Tastatur oder des Passwortmanagers.',
    whyUseful:
      'Eine segmentierte Reihe zeigt die erwartete Länge auf einen Blick und gibt jeder Ziffer einen klaren Platz. Weil es ein einziges Feld ist, können Browser und Betriebssystem es erkennen, einen per SMS empfangenen Code vorschlagen und ihn in einem Schritt eintragen.',
    userExperience:
      'Der Fokus landet im Feld, die Ziffern erscheinen Kästchen für Kästchen, ein eingefügter Code füllt alle Kästchen, und ein vollständiger Code wird ohne weiteren Klick geprüft. Ein falscher Code wird in Text erklärt, das Feld wird geleert, und die Einfügemarke bleibt dort, wo der nächste Versuch beginnt.',
    commonlyUsed: ['Zwei-Faktor-Anmeldung', 'Bestätigung der Telefonnummer', 'E-Mail-Bestätigung', 'Zahlungsbestätigung', 'Kontowiederherstellung'],
  },
  technical: {
    animationProperties: ['transform (Wackeln bei einem Fehler)', 'opacity', 'box-shadow (Statusring der Kästchen)'],
    implementationTechniques: [
      'Ein echtes <input> mit autocomplete="one-time-code" und inputmode="numeric"; die Kästchen sind aria-hidden und werden aus seinem Wert abgeleitet',
      'Bei der Eingabe und beim Einfügen bereinigen: nur Ziffern behalten, auf die Codelänge kürzen',
      'Das hervorgehobene Kästchen an der Einfügemarke aus selectionStart ableiten, damit sich Pfeiltasten und Klicks nativ verhalten',
      'Automatisch absenden, wenn der Wert die Codelänge erreicht, mit einem sichtbaren Zustand „Wird geprüft…“',
      'Bei einem Fehler: Meldung, kurzes Wackeln, Wert leeren und den Fokus im Feld halten',
      'Optionales Maskieren der Ziffern, in den Kästchen gezeichnet statt durch Ändern des input-Typs',
    ],
    suggestedTiming:
      'Wackeln 300 – 400 ms; Zustandswechsel der Kästchen 150 ms; einen Prüfzustand zeigen, sobald das Absenden beginnt; die abgelehnten Ziffern nach etwa 700 ms leeren, damit sie noch gelesen werden können.',
    suggestedEasing: 'ease-in-out für das Wackeln; ease-out für das Erscheinen der Ziffern.',
    performance: ['Sechs bis acht kleine Elemente werden pro Tastendruck neu gerendert; keine Layout-Abfragen. Das Wackeln animiert nur transform.'],
    accessibility: [
      'Das einzige Feld bekommt einen zugänglichen Namen, der den sichtbaren Anweisungstext enthält (aria-labelledby auf die Überschrift oder den Absatz).',
      'Den Code nicht auf getrennte Felder mit automatischen Fokussprüngen aufteilen: Screenreader sagen sie als voneinander unabhängige Felder an, und Autofill kann sie nicht füllen.',
      'Fehler sind Text mit einem Icon, verknüpft über aria-describedby und aria-invalid; Prüf- und Ergebnismeldungen laufen über eine Live-Region (polite).',
      'Den Fehlerzustand nie allein über Farbe vermitteln; die Kästchen verstärken die Meldung nur.',
      'Die Fokusanzeige sichtbar halten: der Ring um das Kästchen an der Einfügemarke plus das native Fokusverhalten des echten Feldes.',
      'Einfügen erlauben und Autofill nicht blockieren.',
    ],
    compatibility: [
      'autocomplete="one-time-code" ist ein standardisiertes Autofill-Token; Tastaturen und Passwortmanager entscheiden, ob sie einen Code anbieten.',
      'Die WebOTP API kann in unterstützenden Browsern einen Code aus einer SMS lesen. Per Feature-Erkennung prüfen (auf OTPCredential testen) und das manuelle Feld als Fallback behalten.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Der Code hat eine feste, kurze Länge (4 – 8 Ziffern).',
      'Der Code wird von einem anderen Gerät oder aus einer Nachricht abgetippt.',
      'Der Code soll geprüft werden, sobald er vollständig ist.',
    ],
    whenNotToUse: [
      'Lange oder alphanumerische Codes, bei denen ein normales Textfeld mit klarem Formathinweis einfacher ist.',
      'Fälle, in denen ein Link oder eine Push-Bestätigung das Eintippen überflüssig macht.',
    ],
    recommendedBehavior: [
      'Das Einfügen des vollständigen Codes akzeptieren, auch mit umgebenden Leerzeichen oder einem Bindestrich, und alles entfernen, was keine Ziffer ist.',
      'Nach einem Fehler den Fokus im Feld halten und den abgelehnten Code leeren.',
      'Sagen, was schiefgelaufen ist und was als Nächstes zu tun ist („Dieser Code ist falsch“), und eine Möglichkeit anbieten, einen neuen Code anzufordern.',
      'Einen sichtbaren Button anbieten, wenn automatisches Absenden ausgeschaltet ist oder fehlschlägt.',
      'Einen Prüfzustand zeigen, statt das Feld einzufrieren.',
    ],
    commonMistakes: [
      'Ein Feld pro Ziffer, zwischen denen der Fokus springt (das macht Autofill, Einfügen und Screenreader kaputt).',
      'Einfügen blockieren.',
      'Die Kästchen nur rot färben, ohne Meldung.',
      'Das Feld leeren, ohne zu sagen, warum.',
      'type="number" verwenden, das Drehpfeile hinzufügt und führende Nullen verwirft.',
    ],
    mobile: [
      'inputmode="numeric" zeigt die Zifferntastatur.',
      'Jedes Kästchen und die ganze Reihe bequem antippbar machen; das echte Feld überdeckt die Reihe.',
      'Die Plattform den empfangenen Code über der Tastatur vorschlagen lassen.',
    ],
    reducedMotion:
      'Bei reduzierter Bewegung entfallen das Wackeln bei einem Fehler und das Erscheinen der Ziffern. Der Fehler wird weiterhin durch die Meldung mit ihrem Icon und durch die Farbe der Kästchen vermittelt, und das Feld wird genauso geleert.',
  },
  useCases: [
    { context: 'Zwei-Faktor-Anmeldung', example: 'Den 6-stelligen Code aus der Authenticator-App eingeben, um die Anmeldung abzuschließen.' },
    { context: 'Telefonbestätigung', example: 'Eine Mobilnummer mit einem per SMS gesendeten Code bestätigen.' },
    { context: 'E-Mail-Bestätigung', example: 'Eine neue Adresse mit einem kurzen Code statt eines Links bestätigen.' },
  ],
}

function implementation(_config: OtpInputConfig): ReturnType<DocsTranslation<OtpInputConfig>['implementation']> {
  return {
    react: {
      explanation: 'Ein einziges Feld hält den Wert; aria-hidden-Kästchen spiegeln ihn, und das Kästchen an der Einfügemarke folgt selectionStart.',
      notes: ['Die .box-Elemente mit den eigenen Design-Tokens gestalten; das Feld ist transparent, bleibt aber fokussierbar.'],
    },
    html: {
      explanation: 'Die Attribute, die Autofill und die Zifferntastatur aktivieren, plus eine optionale WebOTP-Anfrage mit Feature-Erkennung.',
    },
  }
}

function prompt(config: OtpInputConfig): string {
  return `Baue eine Eingabe für Einmalcodes (Feld für Bestätigungscodes) für eine React + TypeScript-App.

Struktur: EIN echtes <input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength=${config.length}>, das den Wert hält und visuell als ${config.length} segmentierte Kästchen${config.groupSplit ? ' mit einem Trenner in der Mitte' : ''} dargestellt wird. Die Kästchen sind aria-hidden und werden aus dem Wert abgeleitet; das Feld ist transparent und überdeckt sie. Lege nicht ein Feld pro Ziffer an.

Verhalten: nur Ziffern (alles andere entfernen, auch beim Einfügen); das Kästchen an der Einfügemarke wird anhand von selectionStart hervorgehoben; Rücktaste und Pfeiltasten funktionieren nativ; ein eingefügter vollständiger Code füllt alle Kästchen. ${config.autoSubmit ? 'Sende automatisch ab, sobald alle Ziffern vorhanden sind' : 'Zeige einen Button „Bestätigen“, der aktiv wird, sobald alle Ziffern vorhanden sind, und sende mit Enter ab'}. ${config.maskDigits ? 'Zeige die Ziffern in den Kästchen als Punkte.' : 'Zeige die Ziffern an.'} Zeige während der Prüfung „Wird geprüft…“ und mache das Feld schreibgeschützt (in der Demo ~${config.verifyDelay} ms). Zeige bei Erfolg ein Häkchen und „Code bestätigt“. Zeige bei einem falschen Code einen Fehler aus Icon und Text („Dieser Code ist falsch“), lass die Reihe kurz wackeln (etwa 380 ms, nur translateX), leere das Feld nach ~700 ms und halte den Fokus darin.

Barrierefreiheit: Der zugängliche Name des Feldes enthält den sichtbaren Anweisungstext (aria-labelledby); der Fehlertext ist über aria-describedby und aria-invalid verknüpft; Prüfung und Ergebnisse werden über eine Live-Region (polite) angesagt; nie nur Farbe verwenden; sichtbarer Fokus; prefers-reduced-motion beachten, indem die Animationen für Wackeln und Erscheinen entfallen, während die Meldung bleibt.

Erweiterungen: die WebOTP API (OTPCredential) per Feature-Erkennung prüfen und auf das manuelle Feld zurückfallen. Einfügen und Autofill nicht blockieren.`
}

export { documentation, implementation, prompt }
