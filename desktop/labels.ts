/**
 * The texts of the application around the window: the menu bar, the context menu and the dialogs of the system.
 * The window's own texts are translated in src/i18n; these few live here because they are shown by the system,
 * outside the window. They follow the language of the application (the switch in the sidebar).
 *
 * `{app}` stands for the name of the application. Where the application has a name for the same thing (a page,
 * its keyboard shortcuts), the text here is that name: labels.test.ts compares them.
 */
export type AppLanguage = 'en' | 'de'

const en = {
  // Application menu
  about: 'About {app}',
  settings: 'Settings…',
  services: 'Services',
  hide: 'Hide {app}',
  hideOthers: 'Hide Others',
  showAll: 'Show All',
  quit: 'Quit {app}',
  // File
  file: 'File',
  closeWindow: 'Close Window',
  // Edit
  edit: 'Edit',
  undo: 'Undo',
  redo: 'Redo',
  cut: 'Cut',
  copy: 'Copy',
  paste: 'Paste',
  pasteAndMatchStyle: 'Paste and Match Style',
  delete: 'Delete',
  selectAll: 'Select All',
  find: 'Find',
  findOnPage: 'Find…',
  findNext: 'Find Next',
  findPrevious: 'Find Previous',
  // View
  view: 'View',
  reload: 'Reload',
  actualSize: 'Actual Size',
  zoomIn: 'Zoom In',
  zoomOut: 'Zoom Out',
  fullScreen: 'Toggle Full Screen',
  developerTools: 'Developer Tools',
  // Go
  go: 'Go',
  back: 'Back',
  forward: 'Forward',
  allPatterns: 'All Patterns',
  favorites: 'Favorites',
  assistant: 'Assistant',
  // Window
  window: 'Window',
  minimize: 'Minimize',
  zoom: 'Zoom',
  bringAllToFront: 'Bring All to Front',
  // Help
  help: 'Help',
  shortcuts: 'Keyboard Shortcuts',
  // Context menu
  openLink: 'Open Link in Browser',
  copyLink: 'Copy Link',
  // Dialogs
  chooseKeyFileTitle: 'Choose the shared key file',
  chooseKeyFileMessage: 'Choose the file that holds ANTHROPIC_API_KEY. Hidden files are shown.',
  chooseProjectFolderTitle: 'Choose the project folder',
  chooseProjectFolderMessage: 'Choose the folder of the UI Live Dictionary project. Pattern requests are written into its pattern-requests folder.',
  choose: 'Choose',
  saveTitle: 'Save',
  saveFailedTitle: 'The file could not be saved',
  saveFailedDetail: 'Check that the folder can be written to, and try again.',
  windowFailedTitle: 'The window could not be displayed',
  windowFailedDetail: 'The window stopped working twice in a row.',
  startFailedTitle: '{app} could not be started',
  startFailedDetail: 'Open the application again.',
  reloadWindow: 'Reload',
  ok: 'OK',
}

const de: typeof en = {
  about: 'Über {app}',
  settings: 'Einstellungen …',
  services: 'Dienste',
  hide: '{app} ausblenden',
  hideOthers: 'Andere ausblenden',
  showAll: 'Alle einblenden',
  quit: '{app} beenden',
  file: 'Ablage',
  closeWindow: 'Fenster schließen',
  edit: 'Bearbeiten',
  undo: 'Widerrufen',
  redo: 'Wiederholen',
  cut: 'Ausschneiden',
  copy: 'Kopieren',
  paste: 'Einsetzen',
  pasteAndMatchStyle: 'Einsetzen und Stil anpassen',
  delete: 'Löschen',
  selectAll: 'Alles auswählen',
  find: 'Suchen',
  findOnPage: 'Suchen …',
  findNext: 'Weitersuchen',
  findPrevious: 'Vorheriges suchen',
  view: 'Darstellung',
  reload: 'Neu laden',
  actualSize: 'Originalgröße',
  zoomIn: 'Vergrößern',
  zoomOut: 'Verkleinern',
  fullScreen: 'Vollbildmodus ein/aus',
  developerTools: 'Entwicklerwerkzeuge',
  go: 'Gehe zu',
  back: 'Zurück',
  forward: 'Vorwärts',
  allPatterns: 'Alle Patterns',
  favorites: 'Favoriten',
  assistant: 'Assistent',
  window: 'Fenster',
  minimize: 'Im Dock ablegen',
  zoom: 'Zoomen',
  bringAllToFront: 'Alle nach vorne bringen',
  help: 'Hilfe',
  shortcuts: 'Tastenkürzel',
  openLink: 'Link im Browser öffnen',
  copyLink: 'Link kopieren',
  chooseKeyFileTitle: 'Gemeinsame Schlüsseldatei auswählen',
  chooseKeyFileMessage: 'Wähle die Datei aus, in der ANTHROPIC_API_KEY steht. Versteckte Dateien werden angezeigt.',
  chooseProjectFolderTitle: 'Projektordner auswählen',
  chooseProjectFolderMessage: 'Wähle den Ordner des Projekts UI Live Dictionary aus. Pattern-Anfragen werden in seinen Ordner pattern-requests geschrieben.',
  choose: 'Auswählen',
  saveTitle: 'Sichern',
  saveFailedTitle: 'Die Datei konnte nicht gesichert werden',
  saveFailedDetail: 'Prüfe, ob in den Ordner geschrieben werden darf, und versuche es erneut.',
  windowFailedTitle: 'Das Fenster konnte nicht angezeigt werden',
  windowFailedDetail: 'Das Fenster ist zweimal hintereinander ausgefallen.',
  startFailedTitle: '{app} konnte nicht gestartet werden',
  startFailedDetail: 'Öffne die Anwendung erneut.',
  reloadWindow: 'Neu laden',
  ok: 'OK',
}

export type LabelKey = keyof typeof en
export const LABELS: Record<AppLanguage, Record<LabelKey, string>> = { en, de }

export type Labels = (key: LabelKey) => string

/** The texts of one language, with the name of the application filled in. */
export function labelsFor(language: AppLanguage, app: string): Labels {
  const texts = LABELS[language] ?? LABELS.en
  return (key) => texts[key].replaceAll('{app}', app)
}

export function isAppLanguage(value: unknown): value is AppLanguage {
  return value === 'en' || value === 'de'
}
