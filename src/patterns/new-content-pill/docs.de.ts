import type { DocsTranslation } from '@/registry/localize'
import type { NewContentPillConfig } from './index'

const documentation: DocsTranslation<NewContentPillConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Ein Pill-Button für neue Inhalte ist ein kleiner schwebender Button wie „↑ 3 neue Beiträge“, der erscheint, wenn frische Einträge in einem Feed oder Chat eintreffen, während die Lesenden weiter unten sind. Statt die Einträge oberhalb des sichtbaren Bereichs einzufügen und den gerade gelesenen Inhalt zu verschieben, sammelt die Oberfläche sie hinter dem Pill-Button und lässt die Lesenden sie aufdecken, wenn sie so weit sind.',
    howItWorks:
      'Der Feed liegt in einem eigenen Scroll-Container. Trifft ein Eintrag ein, während der Container von der Oberkante weggescrollt ist, wird er in einer Liste zurückgehaltener Einträge gesammelt, und der Pill-Button zeigt ihre Anzahl. Das Aktivieren des Pill-Buttons fügt die zurückgehaltenen Einträge oben ein, gleicht die Scrollposition um die hinzugekommene Höhe aus, sodass sich die Ansicht der Lesenden nicht bewegt, und scrollt dann sanft nach oben, während die neuen Einträge kurz hervorgehoben werden. Ist man bereits ganz oben, werden neue Einträge direkt eingefügt, und der Rest der Liste gleitet mit einer kurzen Animation nach unten.',
    trigger: 'Neue Daten treffen ein, während die Scrollposition nicht ganz oben ist; Aktivieren des Pill-Buttons per Klick, Tippen oder Tastatur.',
    whyUseful:
      'Die Leseposition ist wertvoll. Inhalt, der sich unter den Augen der Lesenden verschiebt, lässt sie die Stelle verlieren und kann zu Fehltipps führen. Der Pill-Button hält die Ansicht stabil, signalisiert, dass es etwas Neues gibt, und überlässt den Lesenden, wann sie hinsehen.',
    userExperience:
      'Die Seite bleibt ruhig, solange die Lesenden beschäftigt sind. Ein kleines Bedienelement zeigt, wie viel wartet, und eine Aktion führt dorthin.',
    commonlyUsed: ['Social- und Aktivitäts-Feeds', 'Chat- und Kommentar-Verläufe', 'Nachrichten- und Timeline-Ansichten', 'Dashboards mit Live-Ereignisströmen'],
  },
  technical: {
    animationProperties: ['opacity und transform des Pill-Buttons', 'transform (FLIP) für nach unten gleitende Listeneinträge', 'opacity und transform für den erscheinenden Eintrag', 'scrollTop (Scrollen nach oben)', 'Hintergrundfarbe (Hervorhebung)'],
    implementationTechniques: [
      'Ein eigener Scroll-Container mit dem Feed als Inhalt und dem Pill-Button absolut darüber positioniert',
      'Eine Liste zurückgehaltener Einträge, solange scrollTop größer als eine kleine Toleranz ist; direktes Einfügen, wenn ganz oben',
      'Scroll-Ausgleich: scrollTop += scrollHeight danach − scrollHeight davor, sodass das Einfügen oberhalb des sichtbaren Bereichs den sichtbaren Inhalt nicht bewegt',
      'overflow-anchor: none am Container, wenn der Ausgleich selbst übernommen wird (sonst können das Scroll Anchoring des Browsers und der eigene Ausgleich beide greifen)',
      'Eine unterbrechbare Scroll-Animation nach oben, die durch Mausrad, Touch oder Tasteneingabe abgebrochen wird',
      'Neue Einträge mit einem Hintergrund hervorheben, der ausblendet',
      'Eine Status-Region (polite), die die Anzahl ansagt',
    ],
    suggestedTiming: 'Pill-Button einblenden und aufsteigen 200 – 240 ms; Scrollen nach oben 300 – 600 ms; Hervorhebung 1,5 – 3 s; direktes Einfügen 250 – 320 ms.',
    suggestedEasing: 'Ease-out (cubic-bezier(0.22, 1, 0.36, 1)) für den Pill-Button und das Scrollen; Ease-out für die gleitenden Einträge.',
    performance: [
      'Zurückgehaltene Einträge in einem Schwung einfügen statt einzeln.',
      'scrollTop und scrollHeight vor und nach dem Einfügen je einmal lesen; das Layout nicht in einer Schleife lesen.',
      'Nur transform und opacity animieren; FLIP für die Liste verwenden.',
      'Bei sehr langen Feeds die Liste virtualisieren und die zurückgehaltenen Einträge bis zum Aufdecken außerhalb des DOM halten.',
    ],
    accessibility: [
      'Einen echten <button> verwenden, dessen Name seinen sichtbaren Text enthält („3 neue Beiträge“); das Pfeil-Icon ist dekorativ.',
      'Die Anzahl über eine Live-Region (polite) ansagen, gedrosselt, damit ein schneller Strom keine Flut von Ansagen erzeugt.',
      'Den Pill-Button aus der Tab-Reihenfolge und dem Accessibility-Tree heraushalten, solange er verborgen ist (visibility: hidden).',
      'Nach dem Aufdecken den Fokus auf den ersten neuen Eintrag setzen (tabindex="-1", preventScroll), damit Tastaturnutzer dort weitermachen, wo der neue Inhalt beginnt.',
      'Neues nicht allein über die Farbe der Hervorhebung kennzeichnen; die Position ganz oben und die Anzahl tragen dieselbe Information.',
      'Bei prefers-reduced-motion: reduce nach oben springen statt zu animieren und den Pill-Button ohne Bewegung einblenden.',
    ],
    compatibility: [
      'Scroll Anchoring ist ein Browserverhalten, das die Scrollposition anpasst, um Verschiebungen zu begrenzen, wenn sich Inhalt oberhalb des sichtbaren Bereichs ändert; ob es greift, hängt vom Browser und von der Situation ab. Die Unterstützung erkennen oder testen und explizit ausgleichen, wenn sich das Layout nicht bewegen darf.',
    ],
  },
  bestPractices: {
    whenToUse: ['Feeds und Verläufe, die sich aktualisieren, während gelesen wird', 'Listen, in denen neue Einträge oberhalb der Leseposition eingefügt werden', 'Immer dann, wenn das Einfügen von Inhalt verschieben würde, was die Lesenden gerade ansehen'],
    whenNotToUse: ['Chats, in denen die neueste Nachricht unten steht und die Lesenden unten sind (stattdessen automatisch scrollen)', 'Listen, die sich nur bei ausdrücklichem Aktualisieren ändern', 'Inhalte, die sofort gesehen werden müssen; stattdessen eine Benachrichtigung verwenden'],
    recommendedBehavior: [
      'Nur direkt einfügen, wenn die Lesenden ganz oben sind.',
      'Eine Anzahl zeigen und sie aktualisieren, wenn weitere Einträge eintreffen.',
      'Beim Aktivieren alles auf einmal aufdecken, nach oben scrollen und das Neue hervorheben.',
      'Die Position der Lesenden stabil halten, während die Einträge gesammelt werden.',
    ],
    commonMistakes: [
      'Oben einfügen, während die Lesenden weiter unten sind, wodurch sich der Inhalt verschiebt',
      'Die Lesenden ungefragt nach oben scrollen',
      'Ein Pill-Button, der sichtbar bleibt, nachdem die Einträge aufgedeckt wurden',
      'Keine Anzahl, sodass die Lesenden nicht einschätzen können, wie viel wartet',
      'Jedes einzelne Eintreffen für Screenreader-Nutzer ansagen',
      'Den Fokus auf dem verschwundenen Pill-Button lassen',
    ],
    mobile: ['Den Pill-Button unterhalb eines fixierten Headers platzieren und für Touch mindestens 44 px hoch machen. Pull-to-Refresh und der Pill-Button lösen unterschiedliche Probleme; sie nicht auf derselben Geste kombinieren.'],
    reducedMotion: 'Sofort nach oben springen statt zu scrollen, den Pill-Button ohne Bewegung einblenden und neue Einträge mit einer kurzen opacity-Änderung statt mit Gleiten einfügen.',
  },
  useCases: [
    { context: 'Social-Timeline', example: '„↑ 12 neue Beiträge“ erscheint, während ältere Beiträge durchgesehen werden.' },
    { context: 'Team-Chat', example: 'Ein Sprung-Button zeigt, wie viele Nachrichten eingetroffen sind, während der Verlauf gelesen wurde.' },
    { context: 'Live-Dashboards', example: 'Eintreffende Ereignisse werden gesammelt, bis die Person am Leitstand bereit ist hinzusehen.' },
  ],
  interpretationNote:
    'Für dieses Bedienelement gibt es keinen Standardnamen. „New posts button“, „new content pill“ und „new messages pill“ sind alle in Gebrauch; das Pattern ist die Kombination aus zurückgehaltenem eingefügtem Inhalt, einem Zähler und einer einzigen Aktion, die ihn aufdeckt.',
}

function implementation(_config: NewContentPillConfig): ReturnType<DocsTranslation<NewContentPillConfig>['implementation']> {
  return {
    typescript: {
      explanation: 'Einträge zurückhalten, während die Lesenden weiter unten im Feed sind, beim Aktivieren oben mit Scroll-Ausgleich einfügen und ganz oben direkt einfügen.',
      notes: ['Der Entwurf nutzt der Kürze halber natives sanftes Scrollen; bei eigener Animation diese bei Mausrad, Touch oder Tasteneingabe unterbrechen.'],
    },
    css: {
      explanation: 'Der absolut positionierte Pill-Button im Feed, die Hervorhebung und eine Variante für reduzierte Bewegung.',
    },
    html: {
      explanation: 'Eine Scroll-Region, der Pill-Button als echter Button und eine Status-Region (polite).',
    },
  }
}

function prompt(config: NewContentPillConfig): string {
  const { showCount, scrollDuration, highlightMs } = config
  return `Implementiere einen „New Content Pill“ (Pill-Button für neue Inhalte) für einen Feed in einem eigenen Scroll-Container.

Verhalten
- Neue Einträge treffen oben im Feed ein. Ist der Container höchstens 8 px von der Oberkante entfernt, füge sie direkt ein: Der neue Eintrag wird eingeblendet und gleitet herein (etwa 300 ms, ease-out), und die übrigen Einträge gleiten mit einer FLIP-Animation nach unten.
- Ist weiter nach unten gescrollt, ändere das DOM oberhalb des sichtbaren Bereichs nicht. Sammle die Einträge in einer Liste zurückgehaltener Einträge und zeige oben mittig im Container einen Pill-Button: „${showCount ? '↑ 3 neue Beiträge' : '↑ Neue Beiträge'}“ ${showCount ? '(die Anzahl aktualisiert sich, wenn weitere eintreffen, Singular bei einem Eintrag)' : '(ohne Anzahl)'}. Der Pill-Button ist ein echter Button, absolut über dem Container positioniert (nicht fixed), wird über etwa 220 ms eingeblendet und steigt dabei auf, und verwendet visibility: hidden, solange er verborgen ist.
- Das Aktivieren des Pill-Buttons fügt alle zurückgehaltenen Einträge oben ein, gleicht scrollTop um die hinzugekommene Höhe aus (setze overflow-anchor: none am Container, damit nur dein Ausgleich greift), scrollt dann über ${scrollDuration} ms sanft nach oben (Abbruch bei Mausrad, Touch oder Tasteneingabe) und hebt die neuen Einträge mit einem getönten Hintergrund hervor, der nach ${highlightMs} ms ausblendet. Setze danach den Fokus auf den ersten neuen Eintrag (tabindex="-1", preventScroll).
- Sage die Anzahl über eine visuell verborgene Region mit role="status" (polite) an.

Barrierefreiheit und Performance
- Der zugängliche Name des Pill-Buttons entspricht seinem sichtbaren Text; das Pfeil-Icon ist aria-hidden.
- Bei prefers-reduced-motion: reduce ohne Animation nach oben springen, den Pill-Button ohne Bewegung einblenden und Einträge mit einer opacity-Änderung von 120 ms einfügen.
- Nur transform und opacity animieren; das Layout vor und nach jedem Einfügen je einmal lesen.

Ergebnis: Die Stelle, an der gelesen wird, bewegt sich nie unerwartet, und eine einzige Aktion bringt alle auf den neuesten Stand.`
}

export { documentation, implementation, prompt }
