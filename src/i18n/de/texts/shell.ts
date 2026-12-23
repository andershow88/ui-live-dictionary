import type { Dictionary } from '../../core'

/**
 * Application shell: layout (skip link, mobile header, breadcrumbs, theme toggle), error pages, command palette,
 * keyboard shortcuts, Quick Look, About, search field labels and the shared controls.
 */
export default {
  /* ——— Layout ——— */
  'Skip to content': 'Zum Inhalt springen',
  Sidebar: 'Seitenleiste',
  'Open navigation': 'Navigation öffnen',
  Search: 'Suchen',
  'Loading…': 'Wird geladen…',
  Breadcrumb: 'Brotkrümelnavigation',
  'Theme: {current} · Switch to {next}': 'Erscheinungsbild: {current} · Wechseln zu {next}',
  'Theme: {current}. Switch to {next}': 'Erscheinungsbild: {current}. Wechseln zu {next}',
  '{theme} theme': 'Erscheinungsbild: {theme}',

  /* ——— Error pages ——— */
  'Page not found': 'Seite nicht gefunden',
  'The address does not match any page in UI Live Dictionary.': 'Die Adresse passt zu keiner Seite in UI Live Dictionary.',
  'Go to the library': 'Zur Bibliothek',
  'Unknown error': 'Unbekannter Fehler',
  'Something went wrong': 'Etwas ist schiefgelaufen',
  'This page failed to render. Your saved data is not affected.': 'Diese Seite konnte nicht dargestellt werden. Deine gespeicherten Daten sind nicht betroffen.',
  Reload: 'Neu laden',

  /* ——— Command palette ——— */
  'Command palette': 'Befehlspalette',
  'Play Demonstration': 'Demo abspielen',
  'Try It Manually': 'Manuell ausprobieren',
  'Copy Technical Name': 'Fachbegriff kopieren',
  'Copy AI Implementation Prompt': 'KI-Prompt zur Umsetzung kopieren',
  Preferences: 'Einstellungen',
  Help: 'Hilfe',
  'Switch to Light Theme': 'Erscheinungsbild: Hell',
  'Switch to Dark Theme': 'Erscheinungsbild: Dunkel',
  'Use System Theme': 'Erscheinungsbild: System',
  'Grid Layout': 'Rasterlayout',
  'List Layout': 'Listenlayout',
  'Toggle Sidebar': 'Seitenleiste ein-/ausklappen',
  'Open Settings': 'Einstellungen öffnen',
  'Keyboard Shortcuts': 'Tastenkürzel',
  'About UI Live Dictionary': 'Über UI Live Dictionary',
  Commands: 'Befehle',
  'Search patterns, terms and commands…': 'Patterns, Begriffe und Befehle durchsuchen…',
  'Search patterns, terms and commands': 'Patterns, Begriffe und Befehle durchsuchen',
  Results: 'Ergebnisse',
  'No results for “{query}”. Try an alias, a CSS property or a description like “numbers rolling”.':
    'Keine Ergebnisse für „{query}“. Versuche es mit einem Alias, einer CSS-Eigenschaft oder einer Beschreibung wie „rollende Zahlen“.',
  Navigate: 'Navigieren',
  'palette|Toggle': 'Ein-/Ausblenden',

  /* ——— Search: why a result matched ——— */
  Name: 'Name',
  Alias: 'Alias',
  'Original name': 'Ursprünglicher Name',
  Keyword: 'Suchbegriff',
  Tag: 'Schlagwort',
  Technique: 'Technik',
  'CSS property': 'CSS-Eigenschaft',
  'JavaScript API': 'JavaScript-API',

  /* ——— Keyboard shortcuts ——— */
  'Keyboard shortcuts': 'Tastenkürzel',
  'Shortcuts never fire while you type, or while a control or a demonstration has focus.':
    'Tastenkürzel wirken nie, während du tippst oder während ein Bedienelement oder eine Demo den Fokus hat.',
  Everywhere: 'Überall',
  'Open the command palette': 'Befehlspalette öffnen',
  'Toggle the sidebar': 'Seitenleiste ein- oder ausklappen',
  'Show keyboard shortcuts': 'Tastenkürzel anzeigen',
  'Open settings': 'Einstellungen öffnen',
  'Close the current overlay or inspector': 'Das aktuelle Overlay oder den Inspektor schließen',
  'Focus search': 'Suche fokussieren',
  'Grid view': 'Rasteransicht',
  'List view': 'Listenansicht',
  'Quick Look the selected pattern': 'Ausgewähltes Pattern in der Schnellansicht zeigen',
  'Surprise me — open a random pattern': 'Überrasch mich – zufälliges Pattern öffnen',
  'From search: move into the results': 'Aus der Suche: zu den Ergebnissen wechseln',
  Inspector: 'Inspektor',
  'Play or pause the demonstration': 'Demo abspielen oder pausieren',
  'Toggle favorite': 'Favorit setzen oder entfernen',
  'Previous / next pattern (steps in Step Through)': 'Vorheriges / nächstes Pattern (bei „Schritt für Schritt“: Schritte)',
  'Quick Look': 'Schnellansicht',
  'Previous / next pattern': 'Vorheriges / nächstes Pattern',
  'Play or pause': 'Abspielen oder pausieren',
  'Open the full inspector': 'Im Inspektor öffnen',
  Close: 'Schließen',

  /* ——— Quick Look ——— */
  'Copy Name': 'Namen kopieren',
  'Open Inspector': 'Inspektor öffnen',
  'Close Quick Look': 'Schnellansicht schließen',
  'First pattern': 'Erstes Pattern',
  'Last pattern': 'Letztes Pattern',
  '<k>←</k> <k>→</k> previous / next · <k>Space</k> play / pause · <k>↵</k> open inspector · <k>Q</k> or <k>esc</k> close':
    '<k>←</k> <k>→</k> vorheriges / nächstes · <k>Space</k> abspielen / pausieren · <k>↵</k> Inspektor öffnen · <k>Q</k> oder <k>esc</k> schließen',

  /* ——— About ——— */
  'An interactive reference for UI patterns, microinteractions, motion techniques and UX principles.':
    'Eine interaktive Referenz für UI-Patterns, Mikrointeraktionen, Bewegungstechniken und UX-Prinzipien.',
  'What this is': 'Worum es geht',
  'A personal dictionary of interface techniques: {patterns} patterns, each with a live demonstration you can play automatically or try yourself, adjustable parameters, implementation examples generated from the current configuration, and a ready-to-use AI implementation prompt. {terms} glossary terms explain the vocabulary.':
    'Ein persönliches Wörterbuch für Interface-Techniken: {patterns} Patterns, jedes mit einer Live-Demo, die du automatisch abspielen oder selbst ausprobieren kannst, mit einstellbaren Parametern, Umsetzungsbeispielen aus der aktuellen Konfiguration und einem einsatzbereiten KI-Prompt zur Umsetzung. {terms} Glossarbegriffe erklären das Vokabular.',
  'The goal is to learn the correct technical names so techniques can be described precisely to designers, developers and coding assistants.':
    'Ziel ist es, die korrekten Fachbegriffe zu lernen, damit sich Techniken gegenüber Designern, Entwicklern und Coding-Assistenten präzise beschreiben lassen.',
  'How the demonstrations work': 'So funktionieren die Demos',
  'Every demonstration is a real, interactive component. Automatic playback moves a simulated pointer that dispatches genuine pointer, mouse, keyboard, wheel and input events into the demo — the same code paths you use in Manual mode. Playback speed and pause apply to the demo’s own clock and to its CSS and Web Animations.':
    'Jede Demo ist eine echte, interaktive Komponente. Die automatische Wiedergabe bewegt einen simulierten Zeiger, der echte Pointer-, Maus-, Tastatur-, Mausrad- und Eingabe-Events an die Demo sendet – dieselben Codepfade, die du im manuellen Modus nutzt. Wiedergabegeschwindigkeit und Pause wirken auf die eigene Uhr der Demo sowie auf ihre CSS-Animationen und Web Animations.',
  'Simulated events are marked as untrusted by the browser, so they never trigger the application’s keyboard shortcuts or leave the preview canvas.':
    'Der Browser markiert simulierte Events als nicht vertrauenswürdig. Deshalb lösen sie nie die Tastenkürzel der Anwendung aus und verlassen nie die Vorschaufläche.',
  'Names follow the most widely recognised technical term. Each entry shows how established its name is:':
    'Die Namen folgen dem am weitesten verbreiteten Fachbegriff. Jeder Eintrag zeigt, wie etabliert sein Name ist:',
  'The original supplied name of every pattern stays searchable, including its original spelling.':
    'Der ursprünglich gelieferte Name jedes Patterns bleibt durchsuchbar, auch in seiner ursprünglichen Schreibweise.',
  'Privacy & data': 'Datenschutz & Daten',
  'Everything runs locally in your browser. Favorites, collections, notes, presets, settings and the conversations with the assistant are stored in this browser — there is no account, no analytics and no tracking. Use <link>Settings → Data</link> to export or import your data as JSON.':
    'Alles läuft lokal in deinem Browser. Favoriten, Sammlungen, Notizen, Voreinstellungen, Einstellungen und die Gespräche mit dem Assistenten liegen in diesem Browser – es gibt kein Konto, keine Analyse und kein Tracking. Unter <link>Einstellungen → Daten</link> kannst du deine Daten als JSON exportieren oder importieren.',
  'The one exception is the assistant: what you send to it, and the images you attach, go to the Anthropic API to be answered. Nothing else leaves this computer.':
    'Die eine Ausnahme ist der Assistent: Was du ihm schickst, samt angehängten Bildern, geht zur Beantwortung an die Anthropic-API. Sonst verlässt nichts diesen Computer.',
  Design: 'Design',
  'The interface follows the shared design language of the MyUsage, Agent Dashboard and News-Site applications: the same neutral oklch palette, blue accent, radius scale, sidebar proportions and Geist typeface.':
    'Die Oberfläche folgt der gemeinsamen Designsprache der Anwendungen MyUsage, Agent Dashboard und News-Site: dieselbe neutrale oklch-Palette, derselbe blaue Akzent, dieselbe Radius-Skala, dieselben Proportionen der Seitenleiste und dieselbe Schrift Geist.',
  'Built with': 'Erstellt mit',
  'React, TypeScript, Vite, Tailwind CSS, Radix UI primitives, Lucide icons, zustand, React Router, Sonner and the Geist typeface (SIL Open Font License).':
    'React, TypeScript, Vite, Tailwind CSS, Radix-UI-Primitives, Lucide-Icons, zustand, React Router, Sonner und die Schrift Geist (SIL Open Font License).',

  /* ——— Shared controls and helpers ——— */
  'Could not copy to the clipboard': 'Kopieren in die Zwischenablage fehlgeschlagen',
  '{language} code': '{language}-Code',
  'The file is larger than 5 MB.': 'Die Datei ist größer als 5 MB.',
  'The file is not valid JSON.': 'Die Datei enthält kein gültiges JSON.',

  /* ——— Hold to confirm (src/components/ui/hold.tsx) ——— */
  'Hold to delete at once. A click asks first.': 'Gedrückt halten löscht sofort. Ein Klick fragt vorher nach.',
  'Hold to clear at once. A click asks first.': 'Gedrückt halten leert sofort. Ein Klick fragt vorher nach.',
  'Keep holding…': 'Weiter halten…',
  'Released early: nothing has changed': 'Zu früh losgelassen: Es hat sich nichts geändert',
  'Hold until the bar is full, or click briefly to be asked first.': 'Halte, bis der Balken voll ist, oder klicke kurz, um vorher gefragt zu werden.',
} satisfies Dictionary
