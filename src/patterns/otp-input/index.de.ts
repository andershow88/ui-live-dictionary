import { definePatternTranslation } from '@/registry/localize'

export default definePatternTranslation({
  aliases: ['Einmalcode-Eingabe', 'Bestätigungscode-Feld', 'Verifizierungscode-Eingabe', 'PIN-Eingabe', 'OTP-Feld', '2FA-Code-Eingabe'],
  shortDescription: 'Ein segmentiertes Ziffernfeld für Bestätigungscodes mit Einfügen, automatischem Weiterrücken, automatischem Absenden und klarer Fehlerbehebung.',
  description:
    'Ein einziges echtes Eingabefeld, dargestellt als Reihe von Kästchen, nimmt den kurzen Code auf, der per SMS oder von einer Authenticator-App kommt. Es nimmt nur Ziffern an, das Kästchen an der Einfügemarke ist hervorgehoben, ein eingefügter Code füllt alle Kästchen, und ein vollständiger Code kann sich selbst prüfen. Ein falscher Code wird in Text erklärt, das Feld wird geleert und der Fokus bleibt, wo er ist.',
  tags: ['OTP', 'Bestätigung', 'Zwei-Faktor', '2FA', 'Code', 'Einfügen', 'Autofill', 'segmentierte Eingabe', 'PIN'],
  searchKeywords: [
    'OTP-Eingabe mit Kästchen',
    'Feld für sechsstelligen Code',
    'Eingabe für Bestätigungscode',
    'Code aus SMS eingeben',
    'Zwei-Faktor-Code eingeben',
    'PIN-Code-Kästchen',
    'Code in Kästchen einfügen',
  ],
  performanceNote: 'Pro Tastendruck ändert sich eine Handvoll kleiner Elemente; das Wackeln bei einem Fehler animiert nur transform.',
  interactionLabel: 'Tastatur-Interaktion',
  trigger: 'Ziffern in das Codefeld tippen oder einfügen',
  techniques: [
    'Ein echtes Eingabefeld, als Segmente dargestellt',
    'Ziffernfilter und Behandlung von Einfügen',
    'Automatisches Absenden bei Vollständigkeit',
    'Fehlerbehebung mit beibehaltenem Fokus',
    'Live-Region (polite)',
  ],
  parameters: {
    length: { label: 'Codelänge', description: 'Anzahl der Ziffern im Code.' },
    groupSplit: { label: 'Gruppentrennung', description: 'Fügt in der Mitte einen Trenner ein, z. B. 3 + 3.' },
    autoSubmit: { label: 'Automatisch absenden', description: 'Prüft, sobald die letzte Ziffer eingegeben ist; sonst erscheint ein Button „Bestätigen“.' },
    maskDigits: { label: 'Ziffern maskieren', description: 'Zeigt in den Kästchen Punkte statt Ziffern.' },
    verifyDelay: { label: 'Prüfdauer', description: 'Wie lange die simulierte Prüfung dauert.' },
  },
  presets: {
    standard: { name: 'Standard' },
    'four-digit': { name: 'Vier Ziffern' },
    'manual-submit': { name: 'Manuell absenden' },
    masked: { name: 'Maskiert' },
  },
  comparison: {
    baselineLabel: 'Einfaches Textfeld',
    enhancedLabel: 'Segmentierte Eingabe',
    description:
      'Die einfache Variante ist ein einziges unformatiertes Textfeld mit einem Button „Bestätigen“: kein Ziffernfilter, keine sichtbare Länge, kein automatisches Absenden, und der abgelehnte Text bleibt im Feld.',
  },
  instruction: 'Tippe beliebige Ziffern und dann den richtigen Code 482915 (Einfügen funktioniert auch).',
  related: {
    'inline-validation': 'Beide machen aus einer ungültigen Eingabe eine klare Textmeldung neben dem Feld.',
    'button-to-progress': 'Der Prüfzustand ähnelt einem Button, der sich in eine Fortschrittsanzeige verwandelt.',
    'password-strength-meter': 'Ein weiteres Feld für Zugangsdaten mit Live-Rückmeldung und Überlegungen zu Einfügen und Autofill.',
    'toast-stack': 'Auch dort werden Ergebnisse über eine Live-Region (polite) angesagt.',
  },
})
