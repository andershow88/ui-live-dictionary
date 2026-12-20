import type { DocsTranslation } from '@/registry/localize'
import type { InlineEditingConfig } from './index'

const documentation: DocsTranslation<InlineEditingConfig>['documentation'] = {
  overview: {
    whatItIs:
      'Mit Inline-Bearbeitung ändert man einen Wert genau dort, wo er angezeigt wird. Der Wert ist ein Button; wird er aktiviert, tritt an seine Stelle ein gleich großes Eingabefeld, und Übernehmen oder Abbrechen bringt den Wert zurück.',
    howItWorks:
      'In Ruhe ist jeder Wert ein Button mit einem Stift als Hinweis, der beim Hovern mit dem Zeiger und bei Tastaturfokus erscheint. Wird er aktiviert, erscheint ein Texteingabefeld mit demselben Kasten, sein Inhalt wird markiert und der Fokus wandert hinein. Enter übernimmt (nach der Validierung), Esc stellt den vorherigen Wert wieder her, und das Verlassen des Felds übernimmt oder bricht ab, je nach festgelegter Regel. Nach Enter oder Esc kehrt der Fokus zum Wert-Button zurück.',
    trigger: 'Aktivieren eines Werts (Klick, Tippen, Enter oder Leertaste); Enter, Esc oder Verlassen des Felds während der Bearbeitung.',
    whyUseful:
      'Der Umweg über einen separaten Bearbeitungsbildschirm oder einen Bearbeitungsmodus für das ganze Formular entfällt. Man korrigiert einen Wert nach dem anderen im Kontext, und der Rest des Layouts bleibt ruhig.',
    userExperience:
      'Ein Stift beim Hovern deutet an, dass der Wert bearbeitbar ist. Ein Klick macht ihn zum Feld, ohne dass sich etwas bewegt; Enter speichert mit einer kurzen Bestätigung „Gespeichert“, Esc setzt den alten Wert zurück, und bei einem ungültigen Wert bleibt das Feld mit einer Meldung offen.',
    commonlyUsed: ['Titel von Projekten und Dokumenten', 'Profil- und Kontodaten', 'Tabellenzellen', 'Werte in Einstellungen', 'Aufgabennamen und Fälligkeitsdaten'],
  },
  technical: {
    animationProperties: ['opacity (Stift, Bestätigung)'],
    implementationTechniques: [
      'Button und Eingabefeld mit identischer Höhe, identischem Innenabstand, identischer Schrift und negativem Außenabstand rendern, damit ihr Austausch keine Layoutverschiebung verursacht',
      'Hover mit Pointer Events und Fokus mit Focus-Events verfolgen; sich für die Anzeige des Hinweises nie auf CSS :hover verlassen',
      'Beim Wechsel in den Bearbeitungsmodus das Eingabefeld fokussieren und seinen Text markieren; bei Enter oder Esc den Fokus an den Wert-Button zurückgeben',
      'Bei Enter validieren; bei ungültigem Wert das Feld mit einem Fehler direkt am Feld offen lassen',
      'Beim Verlassen des Felds einheitlich entweder einen gültigen Wert speichern oder abbrechen',
      'Ergebnisse wie Gespeichert, Abgebrochen und Fehler über eine höfliche Live-Region ansagen',
    ],
    suggestedTiming: 'Stift-Überblendung 150 ms; Bestätigung etwa 1,5 – 2 s sichtbar.',
    suggestedEasing: 'ease-out für Änderungen der Deckkraft.',
    performance: ['Es gibt immer nur ein Eingabefeld. Nichts drumherum wird neu angeordnet, weil die Größe des Kastens identisch ist.'],
    accessibility: [
      'Der Wert ist ein echter <button>, dessen Name den Wert enthält und angibt, dass er bearbeitet (zum Beispiel „Q1 Roadmap Review, Titel bearbeiten“); der Stift ist dekorativ.',
      'Das Eingabefeld hat einen zugänglichen Namen, der zur sichtbaren Beschriftung der Zeile passt.',
      'Den Hinweis nicht vor Tastaturnutzern verbergen: Er erscheint bei Fokus ebenso wie beim Hovern. Auf Touch-Geräten gibt es kein Hovern, daher kann er dort dauerhaft sichtbar sein.',
      'Nach Enter oder Esc den Fokus an den Wert zurückgeben, damit Tastaturnutzer ihre Position nicht verlieren.',
      'Fehler sind Text mit einem Icon, verbunden über aria-describedby und aria-invalid; Ergebnisse laufen über eine höfliche Live-Region.',
      'Einen ungültigen Wert beim Verlassen des Felds nicht stillschweigend speichern; den alten Wert wiederherstellen und das mitteilen.',
    ],
  },
  bestPractices: {
    whenToUse: ['Kurze Felder mit einem einzelnen Wert, die gelegentlich bearbeitet werden.', 'Detailkarten und Tabellen, in denen ein vollständiges Formular schwerfällig wäre.'],
    whenNotToUse: [
      'Lange Bearbeitungen oder solche über mehrere Felder, die in ein Formular mit ausdrücklichem Speichern gehören.',
      'Werte, deren Änderung schwerwiegende Folgen hat und einen Bestätigungsschritt braucht.',
    ],
    recommendedBehavior: [
      'Die Bearbeitbarkeit auffindbar machen: ein Stift bei Hover und Fokus oder dauerhaft auf Touch-Geräten.',
      'Das Eingabefeld genau so groß halten wie den angezeigten Wert.',
      'Enter speichert, Esc bricht ab – und ein Hinweis sagt das.',
      'Nach erfolgreichem Speichern eine kurze Bestätigung zeigen.',
      'Bei ungültiger Eingabe das Feld mit einer konkreten Meldung offen lassen.',
    ],
    commonMistakes: [
      'Das Layout springt, wenn das Eingabefeld den Text ersetzt.',
      'Bearbeitbarkeit, die nur beim Hovern erkennbar ist.',
      'Der Fokus geht nach Speichern oder Abbrechen verloren.',
      'Ungültige Werte werden beim Verlassen des Felds gespeichert.',
      'Keine Möglichkeit zum Abbrechen.',
    ],
    mobile: ['Zum Bearbeiten auf den Wert tippen; ein sichtbarer Stift hilft bei der Auffindbarkeit, da es kein Hovern gibt.', 'Für numerische Felder inputmode verwenden.'],
    reducedMotion:
      'Stift und Bestätigung erscheinen mit einer kurzen Änderung der Deckkraft oder sofort; nichts bewegt sich, daher bleibt die Interaktion ansonsten unverändert.',
  },
  useCases: [
    { context: 'Projektmanagement', example: 'Ein Projekt umbenennen oder seine verantwortliche Person in der Detailkarte ändern.' },
    { context: 'Datentabellen', example: 'Einen Zellwert an Ort und Stelle bearbeiten.' },
    { context: 'Kontoeinstellungen', example: 'Einen Anzeigenamen ändern, ohne ein Formular zu öffnen.' },
  ],
}

function implementation(_config: InlineEditingConfig): ReturnType<DocsTranslation<InlineEditingConfig>['implementation']> {
  return {
    react: {
      explanation: 'Ein Button und ein gleich großes Eingabefeld tauschen die Plätze; Enter, Esc und das Verlassen des Felds folgen einer einheitlichen Regel.',
      notes: ['In echten Produkten den Stift bei :hover und :focus-visible zeigen.', 'Ergebnisse des Speicherns über eine Live-Region mit role="status" ansagen.'],
    },
  }
}

function prompt(config: InlineEditingConfig): string {
  return `Baue ein Inline-Editing-Pattern (Klicken zum Bearbeiten) für eine Karte „Projektdetails“ in React + TypeScript mit Zeilen für Titel, Leitung und Teamgröße.

In Ruhe ist jeder Wert ein echter <button> (der zugängliche Name enthält den Wert und „, <Feld> bearbeiten“) mit einem Stift-Icon, das beim Hovern mit dem Zeiger und bei Tastaturfokus erscheint${config.pencilAlways ? ' und außerdem immer sichtbar ist' : ''}. Hover mit Pointer Events verfolgen, nicht allein mit CSS :hover.

Beim Aktivieren tritt ein <input> mit genau derselben Höhe, demselben Innenabstand, derselben Schrift und derselben Breite (negativer horizontaler Außenabstand) an seine Stelle, sodass sich nichts verschiebt; das Feld fokussieren und seinen Text markieren. Enter validiert und speichert (Titel erforderlich, höchstens 40 Zeichen; Leitung erforderlich; Teamgröße eine ganze Zahl von 1 bis 50). Esc stellt den vorherigen Wert wieder her. ${config.saveOnBlur ? 'Wegklicken speichert einen gültigen Wert und stellt den alten Wert wieder her, wenn er ungültig ist.' : 'Wegklicken bricht die Bearbeitung ab.'} Ein ungültiger Wert bei Enter lässt das Feld mit einem Fehler aus Icon und Text offen (aria-invalid, aria-describedby). Nach Enter oder Esc den Fokus an den Wert-Button zurückgeben.

Nach einer Änderung etwa ${config.savedDuration} ms lang „Gespeichert“ mit einem Häkchen zeigen und über eine höfliche Live-Region ansagen. prefers-reduced-motion respektieren: sofortige Änderungen oder nur Änderungen der Deckkraft (höchstens 150 ms).`
}

export { documentation, implementation, prompt }
