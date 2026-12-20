import type { DocsTranslation } from '@/registry/localize'
import type { HickConfig } from './index'

const documentation: DocsTranslation<HickConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Das Hick-Hyman-Gesetz beschreibt, wie die Wahlreaktionszeit mit der Zahl der Alternativen wächst. Oft wird es als „mehr Optionen brauchen länger für die Entscheidung“ zusammengefasst, doch der Zusammenhang ist logarithmisch, nicht linear: Jede Verdopplung der Zahl gleich wahrscheinlicher Optionen fügt einen ungefähr konstanten Zeitbetrag hinzu.',
    howItWorks:
      'Für n gleich wahrscheinliche Alternativen gilt RT = a + b × log₂(n + 1). RT ist die Reaktionszeit, a der Anteil, der nicht von der Zahl der Optionen abhängt (Wahrnehmung, motorische Ausführung), und b die Zeit pro Bit Entscheidungsinformation. Hick (1952) formulierte den Zusammenhang; Hyman (1953) zeigte, dass RT auch linear mit dem Informationsgehalt H der Reizmenge wächst, was das Gesetz auf ungleiche Wahrscheinlichkeiten verallgemeinert (H = Σ pᵢ log₂(1/pᵢ)). In diesem Experiment soll ein genannter Befehl unter 2, 4, 8 oder 16 gefunden werden – flach, gruppiert, hinter einem Suchfeld oder hinter Progressive Disclosure verborgen. Jeder Durchlauf erfasst die mittlere Zeit der richtigen Versuche und die Genauigkeit, und Durchläufe mit verschiedenem n werden über log₂(n + 1) aufgetragen, sodass sich eine Gerade anpassen lässt.',
    trigger: 'Einen Befehlsnamen lesen und den passenden Befehl aus einer Menge von Alternativen auswählen.',
    whyUseful:
      'Es macht die Kosten langer, flacher Optionslisten greifbar und zeigt, dass Organisation (Gruppierung, Suche, Progressive Disclosure) diese Kosten verändert. Es zeigt auch, wo das Gesetz keine gute Beschreibung mehr ist.',
    userExperience:
      'Bei zwei Optionen antwortest du fast sofort. Bei sechzehn unbekannten Einträgen beginnst du zu suchen. Gruppenüberschriften, ein Suchfeld oder eine zweistufige Hierarchie können dieselben sechzehn Befehle leichter wirken lassen – bis du die Positionen gelernt hast; dann wird sogar die flache Liste schnell.',
    commonlyUsed: ['Navigations- und Menügestaltung', 'Einstellungsseiten', 'Befehlspaletten', 'Symbolleisten und Kontextmenüs', 'Formularfelder mit vielen Optionen'],
  },
  technical: {
    animationProperties: ['Keine – das Experiment misst Entscheidungen; die einzige sichtbare Änderung ist die Rückmeldung zum Zustand.'],
    implementationTechniques: [
      'Versuchsschleife „erst Hinweis, dann Auswahl“ mit kurzem Intervall zwischen den Versuchen; die Zeitmessung startet, wenn der Hinweis erscheint (performance.now())',
      'Gleich wahrscheinliche Ziele, gleichverteilt zufällig gezogen, nie zweimal hintereinander dasselbe',
      'Layouts: flache Liste, gruppierte Spalten mit Überschriften, Suche mit Filtern beim Tippen, Progressive Disclosure (zuerst eine Kategorie öffnen)',
      'Optionales Neumischen pro Versuch, damit keine Positionen gelernt werden',
      'Mittlere RT über die richtigen Versuche, Genauigkeit pro Durchlauf, lineare Anpassung der mittleren RT an log₂(n + 1)',
    ],
    suggestedTiming: 'Nicht anwendbar: a und b hängen von Aufgabe, Person, Übung und Antwortmodalität ab. Nicht fest im Code hinterlegen.',
    suggestedEasing: 'Nicht anwendbar.',
    performance: [
      'Einige Dutzend DOM-Knoten pro Versuch; im Leerlauf keine Animationsschleife.',
      'Die Pause zwischen den Versuchen und die Rückmeldung werden über die Uhr der Demo geplant, sodass Pause und Geschwindigkeit wirken.',
    ],
    accessibility: [
      'Die Optionen sind echte Buttons (oder ein Suchfeld mit Ergebnissen) und per Tastatur erreichbar; das Such-Layout unterstützt Tippen und Enter.',
      'Für die Rückmeldung richtig/falsch nicht nur auf Farbe setzen: Die Hinweisleiste nennt das Ergebnis auch als Text.',
      'In echten Produkten helfen Gruppenüberschriften und ein sichtbares Suchfeld auch Screenreader- und Tastaturnutzern, sich in langen Listen zurechtzufinden.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Über lange Menüs, Einstellungslisten oder Befehlssätze nachdenken',
      'Zwischen flacher Liste, Gruppierung, Suche und Hierarchie wählen',
      'Die häufigsten Optionen priorisieren (ungleiche Wahrscheinlichkeiten)',
    ],
    whenNotToUse: [
      'Als Regel, dass weniger Optionen immer besser sind – Gruppierung, Vertrautheit und Suche verändern die Kosten, und eine Liste auf viele Ebenen aufzuteilen, bringt eigene zusätzliche Schritte',
      'Für Aufgaben, die eher von visueller Suche oder vom Lesen bestimmt sind als von der Wahl zwischen bekannten Alternativen',
      'Als Begründung, wichtige Optionen hinter zusätzlichen Klicks zu verstecken',
    ],
    recommendedBehavior: [
      'Verwandte Optionen unter klaren Überschriften gruppieren und Kategoriebezeichnungen eindeutig halten',
      'Suche oder Filter anbieten, wenn die Liste lang ist und Nutzer wissen, was sie wollen',
      'Häufige Optionen zuerst zeigen; seltene schrittweise einblenden',
      'Positionen stabil halten, damit Nutzer sie lernen können',
    ],
    commonMistakes: [
      'Optionen so radikal streichen, dass Aufgaben insgesamt mehr Schritte brauchen',
      'Kategorienamen verwenden, die nicht verraten, wo ein Eintrag zu finden ist',
      'Übung ignorieren: Erfahrene wählen aus einer vertrauten Liste weit schneller als Neulinge',
      'Eine log-lineare Anpassung aus wenigen Versuchen als genaues Gesetz für die eigene Oberfläche lesen',
    ],
    mobile: ['Auf kleinen Bildschirmen scrollt eine lange Liste; Gruppierung mit Sticky-Überschriften und ein Suchfeld halten die effektive Zahl sichtbarer Optionen klein.'],
    reducedMotion:
      'Die einzige Bewegung ist die Farbüberblendung von 100 ms auf den Options-Buttons und das Drehen des Gruppen-Chevrons. Bei reduzierter Bewegung wechseln die Optionen ihre Farbe sofort, und der Chevron springt ohne Drehung zwischen geschlossener und offener Ausrichtung. Die Zustände richtig, falsch und Ziel behalten ihre Farben und Ringe, sodass die Rückmeldung nie von Bewegung abhängt; Versuche, Zeitmessung und Ergebnisse bleiben unverändert.',
  },
  useCases: [
    { context: 'Anwendungsmenüs', example: 'Gruppen „Datei“, „Bearbeiten“ und „Ansicht“ statt einer alphabetischen Liste mit dreißig Einträgen.' },
    { context: 'Befehlspaletten', example: 'Tippen schränkt eine lange Liste auf die wenigen passenden Befehle ein.' },
    { context: 'Einstellungen', example: 'Erst Kategorien, die einzelnen Einstellungen nach dem Öffnen einer Kategorie (Progressive Disclosure).' },
  ],
  interpretationNote:
    '„Hicks Law“ (der vorgegebene Name) ist eine verbreitete Schreibweise von „Hick’s law“; der vollständigere wissenschaftliche Name ist Hick-Hyman-Gesetz, nach W. E. Hick (1952) und Ray Hyman (1953). Das klassische Gesetz betrifft die Wahlreaktionszeit bei gleich wahrscheinlichen, gut gelernten Reiz-Reaktions-Paaren. Dieses Experiment ist eine praktische Variante – einen genannten Befehl finden –, daher enthält die gemessene Zeit neben dem Entscheiden auch Lesen, visuelle Suche und Zeigen und wird von Vertrautheit und Übung beeinflusst. Das „+1“ in log₂(n + 1) wird häufig damit erklärt, dass es die Unsicherheit abbildet, ob überhaupt reagiert werden soll. Ein persönliches Experiment im Browser ist illustrativ, keine validierte Messung, und die Verzögerungen des simulierten Zeigers sind mit einem Term log₂(n + 1) geskriptet; der Trend in simulierten Durchläufen ist also eingebaut und kein Beleg.',
}

function implementation(config: HickConfig): ReturnType<DocsTranslation<HickConfig>['implementation']> {
  const n = Number(config.choices)
  return {
    typescript: {
      explanation: 'Das Modell, die Verallgemeinerung auf ungleiche Wahrscheinlichkeiten und eine Anpassung nach der Methode der kleinsten Quadrate für eigene Messungen.',
      notes: [
        'Nur den Mittelwert der richtigen Versuche verwenden und die Genauigkeit daneben angeben.',
        'Übung verändert sowohl a als auch b; zufällig anordnen oder neu mischen, wenn Suche statt Gedächtnis gemessen werden soll.',
      ],
    },
    tsx: {
      explanation: `Die Organisation „${config.layout}“ für ${n} Befehle als barrierefreie Komponente.`,
      notes: [
        'Nicht benötigter Zustand (query/open) kann bei Layouts entfallen, die ihn nicht brauchen.',
        'Kategoriebezeichnungen eindeutig halten; ein gruppiertes oder progressives Layout hilft nur, wenn man vorhersagen kann, wo ein Eintrag zu finden ist.',
      ],
    },
  }
}

function prompt(config: HickConfig): string {
  const sweep = config.protocol === 'sweep'
  const layoutText: Record<string, string> = {
    flat: 'eine aufgeräumte flache Liste, alphabetisch sortiert',
    grouped: 'gruppierte Spalten mit klaren Überschriften (Datei, Verwalten, Werkzeuge)',
    searchable: 'ein Suchfeld, das die Befehle beim Tippen filtert (Enter wählt das erste Ergebnis)',
    progressive: 'Progressive Disclosure: zuerst Kategorie-Buttons, die Befehle einer Kategorie erst nach dem Öffnen',
  }
  return `Baue ein interaktives Experiment zum Hick-Hyman-Gesetz in React und TypeScript.

Aufgabe: Eine Aufforderung nennt einen Befehl („Gesucht: PDF exportieren“). Die Testperson wählt ihn unter ${sweep ? 'n = 2, 4, 8 und 16 Befehlen (nacheinander durchlaufen)' : `${config.choices} Befehlen`} aus, dargestellt als ${layoutText[config.layout] ?? layoutText.flat}. Jeder Befehl ist mit gleicher Wahrscheinlichkeit das Ziel, und dasselbe Ziel erscheint nie zweimal hintereinander. Ein Durchlauf hat ${config.trials} Versuche. ${config.shuffle ? 'Mische die Positionen bei jedem Versuch neu.' : 'Halte die Positionen stabil, damit Übungseffekte auftreten können.'}

Ablauf: ein Start-Button, eine kurze Pause „Mach dich bereit…“, geplant mit einer pausierbaren Uhr, dann der Hinweis. Starte die Zeitmessung mit performance.now(), wenn der Hinweis erscheint, und stoppe sie bei der Auswahl. Zeige eine Rückmeldung (richtig mit der Zeit oder nach einem Fehler die richtige Antwort) und mache weiter. Zeige am Ende die mittlere RT der richtigen Versuche und die Genauigkeit.

Auswertung: Zeige das Modell RT = a + b × log₂(n + 1), den Wert log₂(n + 1) für das aktuelle n, eine Ergebnistabelle (n, Layout, mittlere RT, Genauigkeit) und ein SVG-Streudiagramm der mittleren RT über log₂(n + 1) mit einer Ausgleichsgeraden nach der Methode der kleinsten Quadrate, sobald mindestens zwei verschiedene n vorliegen.

Stelle außerdem einen Vergleich bereit zwischen einer überladenen, ungeordneten, dichten Wand aller Befehle (bei jedem Versuch neu gemischt) und dem organisierten Layout.

Wissenschaftliche Redlichkeit: Erkläre die Grenzen (Vertrautheit und Übung, Such- gegenüber Entscheidungszeit, ungleiche Wahrscheinlichkeiten, die Zeigezeit ist hier enthalten); sage ausdrücklich, dass weniger Optionen nicht immer besser sind; gib an, dass ein persönliches Experiment im Browser illustrativ ist und keine validierte Messung; zitiere Hick (1952), Quarterly Journal of Experimental Psychology 4(1), und Hyman (1953), Journal of Experimental Psychology 45(3); erfinde keine Statistiken. Kennzeichne jede automatische Demo mit simuliertem Zeiger als „Simulierte Versuche – probier es im manuellen Modus selbst aus“.

Barrierefreiheit: echte Buttons und ein beschriftetes Suchfeld, per Tastatur bedienbar, Ergebnisse als Text und nicht nur über Farbe, Design-Tokens für Farben.`
}

export { documentation, implementation, prompt }
