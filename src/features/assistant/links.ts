/**
 * The way into the assistant from other pages. The text is put into the message field, where it can be
 * changed; nothing is sent until the user sends it. Kept free of imports: the shell loads this file, not the
 * assistant.
 */
export const askAssistant = (text: string) => `/assistant?q=${encodeURIComponent(text.slice(0, 2000))}`
