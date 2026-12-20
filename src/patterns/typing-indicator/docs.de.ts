import type { DocsTranslation } from '@/registry/localize'
import type { TypingIndicatorConfig } from './index'

const documentation: DocsTranslation<TypingIndicatorConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Schreibanzeige teilt den Personen in einem Gespräch mit, dass jemand anderes gerade eine Antwort schreibt. Meist ist sie eine kurze Zeile wie „Maya schreibt …“ mit drei animierten Punkten, wird nahe dem Ende des Verlaufs gezeigt und durch die Nachricht ersetzt, sobald diese eintrifft.',
    howItWorks:
      'Während eine Person schreibt, sendet ihr Client etwa jede Sekunde ein leichtgewichtiges „Schreibt“-Ereignis. Empfänger zeigen die Anzeige, wenn ein Ereignis eintrifft, und starten einen Inaktivitäts-Timer; jedes neue Ereignis startet ihn neu. Läuft der Timer ab oder trifft die Nachricht ein, wird die Person aus der Liste entfernt. Die Beschriftung entsteht aus der Liste der Personen (ein Name, zwei Namen oder „Mehrere Personen“). Die Punkte sind nur animiert, solange die Anzeige aktiv ist, und ihre Zeile hat eine feste Höhe, sodass Ein- oder Ausblenden den Verlauf nie verschiebt.',
    trigger: 'Ein „Schreibt“-Ereignis von einer anderen Person; das Eintreffen ihrer Nachricht; eine Zeit ohne weitere Schreib-Ereignisse.',
    whyUseful:
      'Sie signalisiert, dass eine Antwort kommt, was Unsicherheit und doppeltes Senden verringert, und lässt das Gespräch lebendig wirken. Sie ist eine kleine Präsenzinformation, die fast keinen Platz kostet.',
    userExperience:
      'Unter der letzten Nachricht erscheint ein unaufdringlicher Hinweis und macht dann der echten Nachricht Platz, ohne dass etwas springt.',
    commonlyUsed: ['Chat- und Messaging-Apps', 'Support-Widgets und Live-Chat', 'Kollaborative Kommentar-Threads', 'KI-Assistenten, die Antworten streamen oder vorbereiten'],
  },
  technical: {
    animationProperties: ['transform: translateY() an den Punkten', 'opacity (Punkte und Zeile der Anzeige)', 'transform an Nachrichten (FLIP, wenn eine Nachricht eintrifft)'],
    implementationTechniques: [
      'Eine Liste der schreibenden Personen, geordnet nach Beginn, und eine Funktion für die Beschriftung (eine, zwei, mehrere)',
      'Ein Inaktivitäts-Timer pro Person, den jedes Schreib-Ereignis neu startet',
      'Eine Zeile mit fester Höhe, die ein- und ausgeblendet wird, sodass der Verlauf nie neu umbricht',
      'Punkte mit einer endlos wiederholten Keyframe-Animation, die nur existiert, solange jemand schreibt',
      'FLIP (First, Last, Invert, Play), um ältere Nachrichten nach oben gleiten zu lassen, wenn eine Nachricht eintrifft, und eine kurze Einblendung für die neue Nachricht',
      'Eine eigene Live-Region (polite), die das Schreiben höchstens einmal pro Schreibphase ansagt, nicht bei jeder Änderung',
    ],
    suggestedTiming: 'Punkt-Zyklus etwa 1 – 1,4 s mit gestaffelten Verzögerungen; Überblendung 150 – 200 ms; Inaktivitäts-Timeout 2 – 5 s nach dem letzten Schreib-Ereignis; Erscheinen der Nachricht 200 – 300 ms.',
    suggestedEasing: 'Ease-in-out für das Hüpfen der Punkte; Ease-out für das Erscheinen der Nachricht.',
    performance: [
      'Nur transform und opacity animieren; drei Punkte sind günstig.',
      'Die Punkt-Animation anhalten, wenn niemand schreibt, statt sie unsichtbar weiterlaufen zu lassen.',
      'Ausgehende Schreib-Ereignisse drosseln (etwa einmal pro Sekunde), statt bei jedem Tastendruck eines zu senden.',
    ],
    accessibility: [
      'Die Anzeige nicht zu einer assertiven Live-Region machen und nicht jede Änderung ansagen: Schreib-Ereignisse sind häufig und würden Screenreader-Nutzer wiederholt unterbrechen.',
      'Ein vernünftiger Kompromiss ist eine Status-Region (polite), die das Schreiben einmal zu Beginn ansagt und bis zur nächsten Schreibphase still bleibt; die eintreffende Nachricht selbst sagt das Nachrichtenprotokoll an.',
      'Die animierten Punkte als dekorativ kennzeichnen (aria-hidden); der Text trägt die Bedeutung.',
      'Personen, die reduzierte Bewegung bevorzugen, statischen Text wie „Maya schreibt …“ statt hüpfender Punkte zeigen.',
      'Sicherstellen, dass der Text der Anzeige ausreichend Kontrast hat, auch wenn er eine Nebeninformation ist.',
      'Datenschutz bedenken: Manche Produkte lassen Personen Schreibanzeigen abschalten.',
    ],
  },
  bestPractices: {
    whenToUse: ['Echtzeit-Gespräche, in denen Antworten innerhalb von Sekunden erwartet werden', 'Chat-Verläufe, Support-Gespräche und Kommentar-Threads mit anwesenden Teilnehmenden'],
    whenNotToUse: ['Asynchrone Kanäle, in denen Antworten Stunden oder Tage dauern', 'Sensible Kontexte, in denen die Anzeige, dass jemand eine Nachricht verfasst, Druck erzeugen könnte', 'Große Räume, in denen mehrere Personen fast ständig schreiben (zusammenfassen oder weglassen)'],
    recommendedBehavior: [
      'Platz für die Anzeige reservieren, damit ihr Erscheinen den Verlauf nie verschiebt.',
      'Mehrere schreibende Personen in einer Zeile zusammenfassen und ab zwei oder drei Namen auf „Mehrere Personen schreiben“ ausweichen.',
      'Die Anzeige ausblenden, wenn die Nachricht eintrifft oder nach einer Zeit ohne Schreib-Ereignisse.',
      'Die Punkt-Animation nur laufen lassen, solange die Anzeige sichtbar ist.',
    ],
    commonMistakes: [
      'Die Zeile der Anzeige im Layout erscheinen und verschwinden lassen, wodurch der Verlauf springt',
      'Die Punkte endlos weiter animieren, nachdem die Person aufgehört hat',
      'Jede Änderung beim Schreiben an assistive Technologien melden',
      'Nie auslaufen, wenn ein Ereignis für das Ende des Schreibens verloren geht',
      'Eine spinnerartige Anzeige zeigen, die eher ein ladendes System als eine schreibende Person nahelegt',
    ],
    mobile: ['Die Zeile kurz genug für schmale Bildschirme halten und direkt über dem Eingabefeld platzieren, damit sie sichtbar bleibt, während die Tastatur geöffnet ist.'],
    reducedMotion: 'Die hüpfenden Punkte durch statischen Text wie „Maya schreibt …“ ersetzen, die Zeile nur mit einem kurzen opacity-Übergang ein- und ausblenden und die eintreffende Nachricht ohne Gleiten einblenden.',
  },
  useCases: [
    { context: 'Team-Chat', example: '„Maya und Jonas schreiben …“ unter der letzten Nachricht in einem Kanal.' },
    { context: 'Kundensupport', example: 'Die Schreibanzeige eines Support-Mitarbeiters zeigt der Kundin oder dem Kunden, dass eine Antwort unterwegs ist.' },
    { context: 'Kommentar-Threads', example: 'Der Antwortentwurf einer mitwirkenden Person wird signalisiert, bevor er veröffentlicht ist.' },
  ],
}

function implementation(_config: TypingIndicatorConfig): ReturnType<DocsTranslation<TypingIndicatorConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Schreibstatus mit Inaktivitäts-Timeout, die Funktion für die Beschriftung, Punkte, die nur bei Aktivität animiert sind, und eine einzige Ansage pro Schreibphase.',
    },
    css: {
      explanation: 'Eine Zeile mit fester Höhe, die ein- und ausgeblendet wird, mit einer Variante für reduzierte Bewegung, die statischen Text zeigt.',
    },
    html: {
      explanation: 'Das Nachrichtenprotokoll, die dekorative Anzeige und die eigene Status-Region (polite).',
    },
    react: {
      explanation: 'Dasselbe Verhalten als Komponente; mit dem CSS-Tab kombinieren.',
    },
  }
}

function prompt(config: TypingIndicatorConfig): string {
  const { timeout, dotCycle, collapseAt } = config
  return `Implementiere eine Schreibanzeige für einen Chat-Verlauf.

Verhalten
- Zeige unter der letzten Nachricht, in einer Zeile mit fester Höhe (etwa 32 px, immer reserviert, damit der Verlauf nie springt), drei kleine Punkte und den Text „<Name> schreibt“, solange jemand schreibt. Zwei Personen: „<A> und <B> schreiben“. ${collapseAt} oder mehr: „Mehrere Personen schreiben“.
- Schreib-Ereignisse kommen von anderen Personen, während sie schreiben. Jedes Ereignis fügt die Person hinzu (geordnet nach Beginn) und startet ihren Inaktivitäts-Timer von ${timeout} ms neu; läuft er ab oder trifft ihre Nachricht ein, wird die Person entfernt. Die Zeile wird ein- und ausgeblendet (opacity und ein translateY von 3 px, etwa 200 ms ease-out) und behält beim Ausblenden den vorherigen Text.
- Die Punkte hüpfen (translateY 0 → −3 px → 0, opacity 0,45 → 1, ein Zyklus alle ${dotCycle} ms, um ein Sechstel des Zyklus gestaffelt) nur, solange die Anzeige aktiv ist; brich die Animation ab, wenn niemand schreibt.
- Trifft eine Nachricht ein, werden die Anzeige und der Schreibstatus der absendenden Person entfernt; ältere Nachrichten gleiten mit einer FLIP-Animation (etwa 260 ms) nach oben, und die neue Nachricht wird eingeblendet und steigt dabei auf.

Barrierefreiheit
- Die Zeile der Anzeige ist aria-hidden. Eine eigene, visuell verborgene Region mit role="status" sagt die Beschriftung einmal an, wenn das Schreiben beginnt, und wird geleert, wenn es endet; sage nicht jede Änderung an. Das Nachrichtenprotokoll (role="log") sagt eintreffende Nachrichten an.
- Bei prefers-reduced-motion: reduce die Punkte ausblenden, den statischen Text mit Auslassungspunkten zeigen („Maya schreibt …“) und nur einen opacity-Übergang von 150 ms verwenden.

Ergebnis: ein ruhiger, vorhersehbarer Präsenzhinweis, der nie Inhalte verschiebt und nie weiter animiert, wenn niemand schreibt.`
}

export { documentation, implementation, prompt }
