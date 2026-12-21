import type { Dictionary } from '../../core'

/**
 * The desktop application (macOS): its two settings, the About card with the build, and the wording of texts
 * that name the browser or the local server in the web version. The menu bar and the dialogs of the system are
 * not in the window and have their own texts (desktop/labels.ts).
 */
export default {
  /* ——— Settings → AI assistant ——— */
  'Shared key file': 'Gemeinsame Schlüsseldatei',
  'Optional. A file with ANTHROPIC_API_KEY that you share with other tools. Only its place is remembered: the key is read from it each time it is needed and never copied.':
    'Optional. Eine Datei mit ANTHROPIC_API_KEY, die du mit anderen Werkzeugen teilst. Gemerkt wird nur ihr Ort: Der Schlüssel wird jedes Mal aus ihr gelesen, wenn er gebraucht wird, und nie kopiert.',
  'The key is read from this file each time it is needed and never copied.': 'Der Schlüssel wird jedes Mal aus dieser Datei gelesen, wenn er gebraucht wird, und nie kopiert.',
  'Choose…': 'Auswählen…',
  'Choose another file…': 'Andere Datei auswählen…',
  'Choose another folder…': 'Anderen Ordner auswählen…',
  'Shared key file chosen': 'Gemeinsame Schlüsseldatei ausgewählt',
  'Shared key file removed from the settings': 'Gemeinsame Schlüsseldatei aus den Einstellungen entfernt',
  'This file contains no ANTHROPIC_API_KEY.': 'In dieser Datei steht kein ANTHROPIC_API_KEY.',
  'Nothing was changed.': 'Es wurde nichts geändert.',
  'The file could not be chosen.': 'Die Datei konnte nicht ausgewählt werden.',
  'The setting could not be changed.': 'Die Einstellung konnte nicht geändert werden.',
  'Project folder': 'Projektordner',
  'Optional. Choose the folder of the UI Live Dictionary project, and pattern requests are written there, where Claude Code finds them. Until then they are kept here:':
    'Optional. Wähle den Ordner des Projekts UI Live Dictionary aus, dann werden Pattern-Anfragen dorthin geschrieben, wo Claude Code sie findet. Bis dahin liegen sie hier:',
  'Pattern requests are written into the project, where Claude Code finds them:': 'Pattern-Anfragen werden ins Projekt geschrieben, wo Claude Code sie findet:',
  'Project folder chosen': 'Projektordner ausgewählt',
  'Project folder removed from the settings': 'Projektordner aus den Einstellungen entfernt',
  'This folder is not the UI Live Dictionary project.': 'Dieser Ordner ist nicht das Projekt UI Live Dictionary.',
  'It needs the project’s package.json and its src/patterns folder. Nothing was changed.': 'Er braucht die package.json des Projekts und dessen Ordner src/patterns. Es wurde nichts geändert.',
  'The folder could not be chosen.': 'Der Ordner konnte nicht ausgewählt werden.',
  'Show in Finder': 'Im Finder zeigen',
  'The folder could not be shown.': 'Der Ordner konnte nicht angezeigt werden.',
  'Optional. Saved on this computer, in a file that only you can read, and never shown again. It takes precedence over a shared key.':
    'Optional. Wird auf diesem Computer in einer Datei gespeichert, die nur du lesen kannst, und nie wieder angezeigt. Er hat Vorrang vor einem gemeinsamen Schlüssel.',
  'Conversations and their images are stored in this application, on this device. Answers are billed to the account behind the API key.':
    'Gespräche und ihre Bilder liegen in dieser Anwendung, auf diesem Gerät. Antworten werden über das Konto hinter dem API-Schlüssel abgerechnet.',

  /* ——— The assistant, where the web version names its local server or the browser ——— */
  'The assistant could not be reached.': 'Der Assistent ist nicht erreichbar.',
  'The assistant reported an error.': 'Der Assistent hat einen Fehler gemeldet.',
  'Quit the application and open it again.': 'Beende die Anwendung und öffne sie erneut.',
  'It may have been deleted, or it was started outside this application.': 'Vielleicht wurde es gelöscht, oder es wurde außerhalb dieser Anwendung begonnen.',
  'Conversations cannot be saved right now: they are kept only until the application is closed.': 'Gespräche können gerade nicht gespeichert werden und bleiben nur, bis die Anwendung beendet wird.',
  'Patterns you decided to add. Each is a file in <code>pattern-requests/</code> with a prompt: paste it into Claude Code in the project of the library to build the pattern.':
    'Patterns, die du aufnehmen willst. Jede Anfrage ist eine Datei in <code>pattern-requests/</code> mit einem Prompt: Füge ihn in Claude Code im Projekt der Bibliothek ein, um das Pattern zu bauen.',
  'A title is shown for conversations that are kept in this application.': 'Einen Titel haben Gespräche, die in dieser Anwendung gespeichert sind.',
  'The application did not answer as expected.': 'Die Anwendung hat nicht wie erwartet geantwortet.',
  'Not a colour this application understands.': 'Keine Farbe, die diese Anwendung versteht.',

  /* ——— About ——— */
  'Simulated events are marked as untrusted by the browser engine, so they never trigger the application’s keyboard shortcuts or leave the preview canvas.':
    'Die Browser-Engine markiert simulierte Events als nicht vertrauenswürdig. Deshalb lösen sie nie die Tastenkürzel der Anwendung aus und verlassen nie die Vorschaufläche.',
  'Everything runs locally in this application. Favorites, collections, notes, presets, settings and the conversations with the assistant are stored on this computer — there is no account, no analytics and no tracking. Use <link>Settings → Data</link> to export or import your data as JSON.':
    'Alles läuft lokal in dieser Anwendung. Favoriten, Sammlungen, Notizen, Voreinstellungen, Einstellungen und die Gespräche mit dem Assistenten liegen auf diesem Computer – es gibt kein Konto, keine Analyse und kein Tracking. Unter <link>Einstellungen → Daten</link> kannst du deine Daten als JSON exportieren oder importieren.',
  'This application': 'Diese Anwendung',
  'The desktop application contains the library as it was when the application was built. New patterns arrive with a new build.':
    'Die Desktop-Anwendung enthält die Bibliothek so, wie sie beim Erstellen der Anwendung war. Neue Patterns kommen mit einem neuen Build.',
  Version: 'Version',
  'Built on': 'Erstellt am',
  Commit: 'Commit',
  '{commit}, with changes that were not committed': '{commit}, mit Änderungen, die nicht committet waren',
  'Nothing is known about this build.': 'Über diesen Build ist nichts bekannt.',
} satisfies Dictionary
