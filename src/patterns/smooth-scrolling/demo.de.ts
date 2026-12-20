import type { Dictionary } from '@/i18n'
import type { Keep } from '@/i18n/demo'

export default {
  // Sections of the sample guide (titles, paragraphs)
  'Getting started': 'Erste Schritte',
  'Atlas is a component library for building dashboards. This guide walks through installing it, configuring a theme and shipping your first screen.':
    'Atlas ist eine Komponentenbibliothek zum Erstellen von Dashboards. Diese Anleitung führt durch die Installation, das Einrichten eines Themes und das Ausliefern deiner ersten Ansicht.',
  'Every step is independent, so you can use the table of contents to jump straight to what you need.':
    'Jeder Schritt steht für sich, du kannst also über das Inhaltsverzeichnis direkt zu dem springen, was du brauchst.',
  Installation: 'Installation',
  'Install the package with your package manager and import the base stylesheet once at the root of your application.':
    'Installiere das Paket mit deinem Paketmanager und importiere das Basis-Stylesheet einmal an der Wurzel deiner Anwendung.',
  Configuration: 'Konfiguration',
  'Create a configuration file next to your application entry point. Every option has a sensible default, so start small and add options as you need them.':
    'Lege neben dem Einstiegspunkt deiner Anwendung eine Konfigurationsdatei an. Jede Option hat einen sinnvollen Standardwert: Fang klein an und ergänze Optionen nach Bedarf.',
  'Environment-specific values are read from environment variables and are never bundled into client code.':
    'Umgebungsspezifische Werte werden aus Umgebungsvariablen gelesen und nie in den Client-Code gebündelt.',
  Theming: 'Theming',
  'Colours, radii and spacing are exposed as design tokens. Override a token once and every component that uses it follows.':
    'Farben, Radien und Abstände stehen als Design-Tokens bereit. Überschreibe einen Token einmal, und jede Komponente, die ihn nutzt, folgt.',
  'Light and dark appearances share the same token names.': 'Helles und dunkles Erscheinungsbild verwenden dieselben Token-Namen.',
  Components: 'Komponenten',
  'The library includes buttons, menus, dialogs, tables and charts. All of them are keyboard accessible and documented with live examples.':
    'Die Bibliothek enthält Buttons, Menüs, Dialoge, Tabellen und Diagramme. Alle sind per Tastatur bedienbar und mit Live-Beispielen dokumentiert.',
  Deployment: 'Bereitstellung',
  'Build the application, then publish the output directory to any static host. Preview deployments are created automatically for every pull request.':
    'Baue die Anwendung und veröffentliche dann das Ausgabeverzeichnis auf einem beliebigen statischen Host. Für jeden Pull Request werden automatisch Vorschau-Deployments erstellt.',

  'On this page': 'Auf dieser Seite',
  'Guide content': 'Inhalt der Anleitung',

  // Script
  'Jump to a section': 'Zu einem Abschnitt springen',
  'An anchor link jumps instantly to the section': 'Ein Ankerlink springt sofort zum Abschnitt',
  'An anchor link scrolls the section into view': 'Ein Ankerlink scrollt den Abschnitt ins Bild',
  'The content changes instantly; there is no cue where it came from': 'Der Inhalt wechselt sofort; nichts zeigt, woher er kam',
  'The motion shows where the section sits relative to the previous one': 'Die Bewegung zeigt, wo der Abschnitt im Verhältnis zum vorherigen liegt',
  'Far target': 'Entferntes Ziel',
  'The active section follows the destination, not what scrolls past': 'Der aktive Abschnitt folgt dem Ziel, nicht dem, was vorbeiscrollt',
  'The address and the highlighted entry already match the destination': 'Adresse und hervorgehobener Eintrag entsprechen bereits dem Ziel',
  Back: 'Zurück',
  'Going back is an equally abrupt jump': 'Der Weg zurück ist ein ebenso abrupter Sprung',
  'Wheel, touch or keyboard input would interrupt the animation': 'Eingaben per Mausrad, Touch oder Tastatur würden die Animation unterbrechen',
} satisfies Dictionary

export const keep: Keep = [
  // Address bar of the sample docs site: domain, path and the section id in the URL fragment.
  'atlas.dev/docs/guide',
  /^(getting-started|installation|configuration|theming|components|deployment)$/,
  // Install command shown as code.
  'npm install @atlas/ui',
]
