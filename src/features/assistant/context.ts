import type { Language } from '@/i18n/language'
import type { AnswerLanguage, Conversation } from './types'

const NAME: Record<Language, string> = { en: 'English', de: 'German' }

export interface Moment {
  /** The application language. */
  language: Language
  /** The answer language the user has set. */
  answer: AnswerLanguage
  /** Today as YYYY-MM-DD. */
  date: string
}

/**
 * What the application tells the model with the next message: the application language and the answer language
 * when the model does not know them yet, the date at the start, how much of a stopped answer the user saw, and
 * what they did in the application meanwhile. Null when there is nothing to tell.
 *
 * It travels inside the user's message (see prompt.ts, "Context notes"), because an earlier part of the
 * conversation can never be edited (history.ts).
 */
export function contextNote(conversation: Conversation, now: Moment): string | null {
  const lines: string[] = []
  if (conversation.statedLanguage !== now.language) lines.push(`Application language: ${NAME[now.language]}.`)
  // A conversation from before the setting never heard of an answer language: the same as 'auto'.
  const stated = conversation.statedAnswer === undefined ? 'auto' : conversation.statedAnswer
  if (stated !== now.answer) {
    lines.push(
      now.answer === 'auto'
        ? 'Answer language: the language the user writes in.'
        : `Answer language: ${NAME[now.answer]}. The user has set this in the application: answer in ${NAME[now.answer]}, whatever language they write in.`,
    )
  }
  if (!conversation.messages.length) lines.push(`Date: ${now.date}.`)
  // A stopped answer is not part of the conversation the model sees; it only learns what the user saw of it.
  const last = conversation.items.at(-1)
  if (last?.kind === 'assistant' && last.state === 'stopped') {
    const seen = last.parts
      .slice(last.kept)
      .flatMap((part) => (part.type === 'text' ? [part.text] : []))
      .join('\n\n')
      .slice(0, 2000)
    lines.push(seen ? `The user stopped your previous answer before it was finished. They saw this much of it:\n"""\n${seen}\n"""` : 'The user stopped your previous answer before any text of it arrived.')
  }
  lines.push(...conversation.notes)
  return lines.length ? `<app_context>\n${lines.join('\n')}\n</app_context>` : null
}
