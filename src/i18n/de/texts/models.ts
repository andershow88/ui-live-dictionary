import type { Dictionary } from '../../core'

/** Settings → AI assistant → Models, and what the list of models changes elsewhere in the assistant. */
export default {
  /* ——— The row in the settings ——— */
  Models: 'Modelle',
  'The built-in list. Add, change or remove models yourself, for example when Anthropic releases a new one.':
    'Die eingebaute Liste. Du kannst selbst Modelle hinzufügen, ändern oder entfernen, zum Beispiel wenn Anthropic ein neues veröffentlicht.',
  'Your own list with {count} model.': 'Deine eigene Liste mit {count} Modell.',
  'Your own list with {count} models.': 'Deine eigene Liste mit {count} Modellen.',
  'The file {location} could not be read as a list of models. The built-in list is used until you save one here or correct the file.':
    'Die Datei {location} ließ sich nicht als Liste von Modellen lesen. Es gilt die eingebaute Liste, bis du hier eine speicherst oder die Datei korrigierst.',
  'Edit models…': 'Modelle bearbeiten…',

  /* ——— The list ——— */
  'The models the assistant can be asked. The list applies to the browser version and the Mac application on this computer.':
    'Die Modelle, die der Assistent befragen kann. Die Liste gilt für die Browser-Version und die Mac-App auf diesem Computer.',
  'No price: no cost estimate': 'Kein Preis: keine Kostenschätzung',
  'Edit {name}': '{name} bearbeiten',
  'Remove {name}': '{name} entfernen',
  'Prices: US dollars per million tokens of input / output. They are only used to estimate what an answer costs.':
    'Preise: US-Dollar je Million Tokens für Eingabe / Ausgabe. Sie dienen nur dazu, die Kosten einer Antwort zu schätzen.',
  'Restore the built-in list…': 'Eingebaute Liste wiederherstellen…',
  'Restore the built-in list?': 'Eingebaute Liste wiederherstellen?',
  'Your own list of models with its prices is removed from this computer. Conversations and statistics stay as they are.':
    'Deine eigene Liste mit ihren Preisen wird von diesem Computer entfernt. Gespräche und Statistiken bleiben, wie sie sind.',
  Restore: 'Wiederherstellen',
  'Look up at Anthropic': 'Bei Anthropic nachsehen',
  'Add a model': 'Modell hinzufügen',
  '{name} added': '{name} hinzugefügt',
  '{name} saved': '{name} gespeichert',
  '{name} removed': '{name} entfernt',
  'The assistant answers with {name} now.': 'Der Assistent antwortet jetzt mit {name}.',
  'The built-in list is back': 'Die eingebaute Liste gilt wieder',
  'The list of models could not be saved': 'Die Liste der Modelle konnte nicht gespeichert werden',

  /* ——— One model ——— */
  'Change {name}': '{name} ändern',
  'ID, name and prices of the model.': 'ID, Name und Preise des Modells.',
  'Model ID': 'Modell-ID',
  'The name the API knows the model by.': 'Der Name, unter dem die API das Modell kennt.',
  'It takes the place of {id}: where that model was chosen, this one answers from now on.': 'Es tritt an die Stelle von {id}: Wo jenes Modell gewählt war, antwortet ab jetzt dieses.',
  'Prices in US dollars per million tokens': 'Preise in US-Dollar je Million Tokens',
  'Cache read': 'Cache lesen',
  'Cache write': 'Cache schreiben',
  'Optional. Without all four prices the cost of an answer is not estimated.': 'Optional. Ohne alle vier Preise werden die Kosten einer Antwort nicht geschätzt.',
  'The API names no prices. These are the prices of {name}: compare them with the price list.': 'Die API nennt keine Preise. Das hier sind die Preise von {name}: Vergleiche sie mit der Preisliste.',
  'Anthropic’s price list': 'Preisliste von Anthropic',
  'Another model may answer when a request is declined': 'Ein anderes Modell darf antworten, wenn eine Anfrage abgelehnt wird',
  'Only some models support this. If the API rejects requests because of “fallbacks”, turn it off.': 'Das unterstützen nur manche Modelle. Weist die API Anfragen wegen „fallbacks“ zurück, schalte es aus.',
  'Enter the ID as Anthropic writes it, for example {example}.': 'Gib die ID so ein, wie Anthropic sie schreibt, zum Beispiel {example}.',
  'This ID is on the list already.': 'Diese ID steht schon auf der Liste.',
  'The name is too long or contains characters that cannot be shown.': 'Der Name ist zu lang oder enthält Zeichen, die sich nicht anzeigen lassen.',
  'Enter prices as numbers from 0 to {max}.': 'Gib Preise als Zahlen von 0 bis {max} ein.',
  'Enter all four prices, or none.': 'Gib alle vier Preise ein oder keinen.',
  Back: 'Zurück',

  /* ——— What the API offers ——— */
  'Models at Anthropic': 'Modelle bei Anthropic',
  'The models your API key can use, the newest first. Asking for the list is free.': 'Die Modelle, die dein API-Schlüssel nutzen kann, das neueste zuerst. Die Liste abzufragen ist kostenlos.',
  'Asking Anthropic…': 'Anthropic wird gefragt…',
  '{count} model': '{count} Modell',
  '{count} models': '{count} Modelle',
  'Being retired': 'Läuft aus',
  'since {date}': 'seit {date}',
  'Cannot be used here: it does not support the thinking modes of the assistant.': 'Hier nicht nutzbar: Es unterstützt die Denkmodi des Assistenten nicht.',
  'Does not support: {features}.': 'Unterstützt nicht: {features}.',
  images: 'Bilder',
  'web search': 'Websuche',
  'On your list': 'Auf deiner Liste',
  'Replace {old}': '{old} ersetzen',
  'Replace {old} with {name}': '{old} durch {name} ersetzen',
  Add: 'Hinzufügen',
  'Add {name}': '{name} hinzufügen',

  /* ——— Elsewhere ——— */
  'Prices: US dollars per million tokens of input / output, as entered in your list of models.': 'Preise: US-Dollar je Million Tokens für Eingabe / Ausgabe, wie in deiner Liste der Modelle eingetragen.',
  'Cost estimated from the prices in the list of models at the time of each request. The invoice is authoritative.':
    'Kosten geschätzt nach den Preisen, die bei der jeweiligen Anfrage in der Liste der Modelle standen. Maßgeblich ist die Rechnung.',
  'Cost estimated from the prices in the list of models at the time of each request (built-in list: prices of {date}). The invoice is authoritative.':
    'Kosten geschätzt nach den Preisen, die bei der jeweiligen Anfrage in der Liste der Modelle standen (eingebaute Liste: Stand {date}). Maßgeblich ist die Rechnung.',
  'Estimated from the prices in the list of models at the time of each request.': 'Geschätzt nach den Preisen, die bei der jeweiligen Anfrage in der Liste der Modelle standen.',
  'This model cannot be used: the API does not know it, or not for your key, or it is no longer on the list. Check the list under Settings → AI assistant → Models.':
    'Dieses Modell lässt sich nicht verwenden: Die API kennt es nicht, oder nicht für deinen Schlüssel, oder es steht nicht mehr auf der Liste. Prüfe die Liste unter Einstellungen → KI-Assistent → Modelle.',
  'The account behind the API key cannot pay for this request. Check its credits in the Claude Console.': 'Das Konto hinter dem API-Schlüssel kann diese Anfrage nicht bezahlen. Prüfe sein Guthaben in der Claude Console.',
} satisfies Dictionary
