import type { DocsTranslation } from '@/registry/localize'
import type { ComboboxConfig } from './index'

const documentation: DocsTranslation<ComboboxConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Eine Combobox ist ein Textfeld mit einer Popup-Liste von Vorschlägen. Man kann tippen, um eine lange Liste einzugrenzen, oder die Liste öffnen und daraus wählen. Die WAI-ARIA Authoring Practices beschreiben mehrere Varianten; diese Demo folgt der Variante „list autocomplete“, bei der Tippen das Popup filtert und die Option ausdrücklich gewählt wird.',
    howItWorks:
      'Das Feld trägt role="combobox" mit aria-expanded, aria-controls (die Listbox) und aria-autocomplete="list". Der Browserfokus verlässt das Feld nie: Die „aktive“ Option wird im Zustand geführt und über aria-activedescendant bereitgestellt, sodass Screenreader sie ansagen, während das Tippen weiter funktioniert. Tippen filtert die Optionen und hebt die passenden Zeichen hervor. Die Pfeiltasten nach unten und oben bewegen die aktive Option, Enter übernimmt sie, Esc schließt das Popup, und ein zweites Esc leert das Feld. Wenn nichts passt, ersetzt ein ausdrücklicher Leerzustand die Liste.',
    trigger: 'Fokussieren oder Anklicken des Feldes, Tippen oder Drücken der Pfeiltaste nach unten oder oben.',
    whyUseful:
      'Ein natives Select mit Dutzenden Einträgen zwingt zum Absuchen und Scrollen. Mit einer Combobox tippen alle, die die Antwort kennen, drei Buchstaben, während die offene Liste das Stöbern für alle anderen weiter ermöglicht.',
    userExperience:
      'Die Liste wird mit jedem Tastendruck kürzer, die passenden Buchstaben werden hervorgehoben, und die Tastatur muss das Feld nie verlassen. Der gewählte Wert erscheint mit einem Häkchen, wenn die Liste erneut geöffnet wird.',
    commonlyUsed: ['Auswahl von Zeitzone, Land und Sprache', 'Felder für zuständige und verantwortliche Personen', 'Adress- und Ortsfelder mit Vorschlägen', 'Eingaben für Befehle und Schlagwörter'],
  },
  technical: {
    animationProperties: ['opacity', 'transform: translateY() am Popup (optional)', 'transform: rotate() am Chevron (optional)'],
    implementationTechniques: [
      'role="combobox" am Feld, role="listbox" am Popup, role="option" an jeder Zeile',
      'aria-activedescendant, um die aktive Option bereitzustellen, während der DOM-Fokus im Feld bleibt',
      'Filtern nach Teilstring (oder Präfix) mit hervorgehobenem Trefferbereich',
      'role="group" mit Beschriftung für gruppierte Optionen',
      'Eine Live-Region (polite), die die Anzahl der Ergebnisse und den übernommenen Wert ansagt',
      'mousedown auf dem Popup verhindern, damit ein Klick auf eine Option dem Feld nie den Fokus nimmt',
    ],
    suggestedTiming: 'Das Popup sollte sofort oder innerhalb von etwa 150 ms erscheinen; das Filtern muss mit dem Tippen Schritt halten, daher bei Listen dieser Größe synchron filtern.',
    suggestedEasing: 'Ein kurzes ease-out für das Einblenden und Gleiten des Popups; ganz ohne Easing ist es auch in Ordnung.',
    performance: [
      'Ein paar Hundert Zeichenketten pro Tastendruck zu filtern ist günstig. Bei Tausenden Optionen das Filtern per Debounce verzögern oder in einen Worker verlagern und die Liste virtualisieren.',
      'Den Listencontainer selbst scrollen, um die aktive Option sichtbar zu halten, statt die Seite zu scrollen.',
      'Am Popup nur opacity und transform animieren.',
    ],
    accessibility: [
      'Dem Tastaturmodell der APG für Comboboxen folgen: Die Pfeiltasten nach unten und oben bewegen die aktive Option, Enter wählt aus, Esc schließt, und ein zweites Esc leert.',
      'Den echten Fokus im Feld halten und aria-activedescendant verwenden; den Fokus nicht in die Optionen verschieben.',
      'Eine sichtbare Beschriftung vorsehen; sich nicht auf den Platzhalter als einzige Beschriftung verlassen.',
      'Die Anzahl der Ergebnisse und den Leerzustand in einer Live-Region (polite) ansagen.',
      'Nicht allein auf Farbe setzen: Die gewählte Option trägt ein Häkchen und verborgenen Text, die aktive Option einen Hintergrund und aria-selected.',
    ],
    compatibility: [
      'aria-activedescendant wird von aktuellen Browsern und assistiven Technologien unterstützt, das Verhalten unterscheidet sich aber leicht zwischen Screenreadern; mit denen testen, auf die die eigenen Nutzer angewiesen sind.',
      'Das HTML-Element <datalist> bietet eine native, einfachere Form der Autovervollständigung, mit weit weniger Kontrolle über Gestaltung, Gruppierung und Leerzustände.',
    ],
  },
  bestPractices: {
    whenToUse: [
      'Die Liste ist lang (etwa mehr als 15 Optionen), und Nutzer wissen oft, was sie wollen',
      'Optionen haben aussagekräftige Namen, die man tippen kann',
      'Der Wert muss aus einer festen Menge stammen',
    ],
    whenNotToUse: [
      'Fünf oder weniger Optionen – ein natives Select oder eine Radio-Gruppe ist einfacher',
      'Freitexteingabe, bei der Vorschläge optional sind (stattdessen einfache Autovervollständigungs-Vorschläge verwenden)',
      'Wenn Optionen nicht getippt oder am Namen erkannt werden können',
    ],
    recommendedBehavior: [
      'Die passenden Zeichen hervorheben, damit sichtbar ist, warum eine Option erscheint',
      'Zusammengehörige Optionen gruppieren und Gruppen ohne Treffer ausblenden',
      'Einen ausdrücklichen Zustand „Keine Treffer“ mit einem Hinweis zeigen',
      'Den Text auf den zuletzt übernommenen Wert zurücksetzen, wenn das Feld ohne Auswahl den Fokus verliert',
      'Den aktuellen Wert in der Liste wieder mit einem Häkchen zeigen',
    ],
    commonMistakes: [
      'Den DOM-Fokus in die Liste verschieben, sodass das Tippen nicht mehr funktioniert',
      'aria-selected für den übernommenen Wert statt für die aktive Option verwenden (die APG nutzt es für die aktive Option)',
      'Das Popup schließen, wenn das Feld durch einen Mausklick auf eine Option den Fokus verliert',
      'Den Leerzustand vergessen, sodass das Popup einfach verschwindet',
      'Jeden Tastendruck ansagen statt der Anzahl der Ergebnisse',
    ],
    mobile: [
      'Zeilen auf Touch-Geräten mindestens 44 px hoch machen und das Popup über der Bildschirmtastatur halten.',
      'Auf kleinen Bildschirmen kann eine Suchliste im Vollbild oder ein natives Select besser passen.',
    ],
    reducedMotion:
      'Das Popup erscheint mit einer kurzen Änderung der Deckkraft und ohne Gleiten, und der Chevron dreht sich nicht. Jeder Zustand wird auch über Text, Farbe und das Häkchen vermittelt, nie allein über Bewegung.',
  },
  useCases: [
    { context: 'Terminplanung', example: 'Eine Zeitzone aus einer gruppierten Liste von Städten wählen.' },
    { context: 'Projektmanagement', example: 'Ein Ticket einem Teammitglied zuweisen, indem man ein paar Buchstaben des Namens tippt.' },
    { context: 'Checkout- und Onboarding-Formulare', example: 'Ein Land oder eine Sprache auswählen.' },
  ],
  interpretationNote:
    '„Combobox“ ist der Name der ARIA-Rolle. Im Alltag heißt dasselbe Bedienelement Autovervollständigung, Typeahead oder durchsuchbares Select. Diese Demo zeigt die editierbare Combobox mit Listen-Autovervollständigung (list autocomplete); eine reine Auswahl-Combobox ohne Tippen (select-only) ist eine verwandte, aber andere Variante.',
}

function implementation(_config: ComboboxConfig): ReturnType<DocsTranslation<ComboboxConfig>['implementation']> {
  return {
    react: {
      explanation: 'Eine Combobox mit Listen-Autovervollständigung. Der echte Fokus bleibt im Feld; die aktive Option wird über aria-activedescendant bereitgestellt.',
      notes: [
        'Bei großen Listen die Optionen virtualisieren und die aktive Option sichtbar halten, indem scrollTop des Listencontainers angepasst wird.',
        'Optionen mit role="group" und aria-labelledby gruppieren, wenn die Daten Kategorien haben.',
      ],
    },
    html: {
      label: 'HTML-Struktur',
      explanation: 'Die ARIA-Struktur des geöffneten Zustands, als Referenz für den Bau des Bedienelements in jedem Framework.',
    },
  }
}

function prompt(config: ComboboxConfig): string {
  return `Implementiere eine editierbare Combobox mit Listen-Autovervollständigung (Combobox-Pattern der WAI-ARIA Authoring Practices), um eine Zeitzone aus etwa zwanzig gruppierten Optionen zu wählen.

Struktur: ein sichtbares <label>, ein <input role="combobox" aria-autocomplete="list" aria-expanded aria-controls aria-activedescendant> und ein Popup <div role="listbox"> mit Abschnitten mit role="group" und Zeilen mit role="option". Erzeuge jede id mit einem Helfer für eindeutige ids. Der DOM-Fokus bleibt immer im Feld.

Verhalten:
- Tippen filtert die Optionen nach ${config.matchMode === 'starts-with' ? 'dem Anfang der Beschriftung' : 'einem Teilstring der Beschriftung oder ihrer Suchbegriffe, ohne Unterscheidung von Groß- und Kleinschreibung'} und hebt die passenden Zeichen hervor${config.highlightMatches ? '' : ' (die Hervorhebung ist in dieser Konfiguration ausgeschaltet)'}. Gruppen ohne Treffer werden ausgeblendet.
- ArrowDown und ArrowUp öffnen das Popup und bewegen die aktive Option${config.wrap ? ', mit Umlauf an beiden Enden' : ', mit Halt an beiden Enden'}. Die aktive Option wird mit aria-activedescendant und aria-selected bereitgestellt und innerhalb des Listencontainers in den sichtbaren Bereich gescrollt (nie die Seite).
- Enter übernimmt die aktive Option: Der Text wird zu ihrer Beschriftung, das Popup schließt sich, und die gewählte Option zeigt ein Häkchen und den visuell verborgenen Text „aktuelle Auswahl“, wenn die Liste wieder geöffnet wird.
- Esc schließt das Popup; ein weiteres Esc leert das Feld und den Wert.
- Verlassen ohne Auswahl stellt die zuletzt übernommene Beschriftung wieder her. Mausklicks auf das Popup dürfen dem Feld nicht den Fokus nehmen.
- Das Popup zeigt höchstens ${config.maxVisible} Zeilen und scrollt dann. ${config.openOnFocus ? 'Es öffnet sich, wenn das Feld den Fokus erhält.' : 'Es öffnet sich bei Klick, Tippen oder ArrowDown, nicht schon beim Fokus allein.'}
- Wenn nichts passt, zeige einen ausdrücklichen Zustand „Keine Treffer“ statt eines leeren Popups.
- Sage die Anzahl der Ergebnisse („3 Zeitzonen verfügbar“, „Keine Treffer“) und den übernommenen Wert in einer Live-Region (polite) an.

Gestaltung: ein 40 px hohes Feld mit dünnem Rahmen und sichtbarem Fokusring, ein Popup mit weichem Schatten und abgerundeten Ecken, 36 px hohe Zeilen, gedämpfte Gruppenüberschriften in kleinen Großbuchstaben und der UTC-Versatz rechtsbündig in gedämpftem Text. Blende das Popup über 140 ms ein; bei prefers-reduced-motion nur über opacity.

Verwende Design-Tokens für Farben, stelle einen Textkontrast von mindestens 4,5:1 sicher und gib jedem interaktiven Element eine sichtbare Fokusanzeige.`
}

export { documentation, implementation, prompt }
