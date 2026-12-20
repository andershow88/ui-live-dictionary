import { describe, expect, it } from 'vitest'
import { contextNote, type Moment } from './context'
import { newConversation } from './history'
import type { AssistantItem, Conversation } from './types'

const now: Moment = { language: 'en', answer: 'auto', date: '2026-12-19' }
const lines = (note: string | null) => (note ?? '').replace(/^<app_context>\n|\n<\/app_context>$/g, '').split('\n')

/** A conversation whose first exchange is done: language and answer language are known to the model. */
const running = (change: Partial<Conversation> = {}): Conversation => ({
  ...newConversation('chat', 0),
  messages: [
    { role: 'user', content: [{ type: 'text', text: 'Hello' }] },
    { role: 'assistant', content: [{ type: 'text', text: 'Hi' }] },
  ],
  statedLanguage: 'en',
  ...change,
})

describe('the context note', () => {
  it('states the application language and the date with the first message', () => {
    const note = contextNote(newConversation('chat', 0), now)
    expect(note).toBe('<app_context>\nApplication language: English.\nDate: 2026-12-19.\n</app_context>')
    expect(lines(contextNote(newConversation('chat', 0), { ...now, language: 'de' }))).toEqual(['Application language: German.', 'Date: 2026-12-19.'])
  })

  it('is absent when there is nothing new to tell', () => {
    expect(contextNote(running(), now)).toBeNull()
  })

  it('states the application language again when it changed', () => {
    expect(lines(contextNote(running(), { ...now, language: 'de' }))).toEqual(['Application language: German.'])
  })

  it('states a fixed answer language, once', () => {
    const first = contextNote(newConversation('chat', 0), { ...now, answer: 'de' })
    expect(lines(first)).toEqual(['Application language: English.', 'Answer language: German. The user has set this in the application: answer in German, whatever language they write in.', 'Date: 2026-12-19.'])
    // The store records what was stated; the next message says nothing about it.
    expect(contextNote(running({ statedAnswer: 'de' }), { ...now, answer: 'de' })).toBeNull()
  })

  it('says when the answer language changes or goes back to automatic', () => {
    expect(lines(contextNote(running({ statedAnswer: 'de' }), { ...now, answer: 'en' }))).toEqual(['Answer language: English. The user has set this in the application: answer in English, whatever language they write in.'])
    expect(lines(contextNote(running({ statedAnswer: 'de' }), now))).toEqual(['Answer language: the language the user writes in.'])
  })

  it('treats a conversation from before the setting as automatic', () => {
    const { statedAnswer: _dropped, ...old } = running()
    expect(contextNote(old, now)).toBeNull()
    expect(lines(contextNote(old, { ...now, answer: 'de' }))[0]).toMatch(/^Answer language: German\./)
  })

  it('states the answer language again after the message that carried it was taken back', () => {
    // A declined request is removed from the conversation together with its note (runner.ts).
    const afterRefusal = running({ statedLanguage: null, statedAnswer: null })
    expect(lines(contextNote(afterRefusal, now))).toEqual(['Application language: English.', 'Answer language: the language the user writes in.'])
    expect(lines(contextNote(afterRefusal, { ...now, answer: 'de' }))[1]).toMatch(/^Answer language: German\./)
  })

  it('tells how much of a stopped answer the user saw', () => {
    const stopped = (parts: AssistantItem['parts'], kept = 0): Conversation =>
      running({ items: [{ kind: 'assistant', id: 'a', at: 0, model: 'claude-fable-5-2', state: 'stopped', parts, kept, usage: null }] })
    expect(lines(contextNote(stopped([]), now))).toEqual(['The user stopped your previous answer before any text of it arrived.'])
    const note = contextNote(stopped([{ type: 'text', text: 'Kept from an earlier round.', sources: [] }, { type: 'text', text: 'Half a sent', sources: [] }], 1), now)
    expect(note).toContain('They saw this much of it:\n"""\nHalf a sent\n"""')
    expect(note).not.toContain('Kept from an earlier round.')
    // A very long answer is cut, so the note stays small.
    const long = contextNote(stopped([{ type: 'text', text: 'x'.repeat(5000), sources: [] }]), now)!
    expect(long.length).toBeLessThan(2300)
  })

  it('reports what the user did in the application', () => {
    expect(lines(contextNote(running({ notes: ['The user confirmed the proposal "Date Stepper".', 'The user dismissed the proposal "Orbit Menu".'] }), now))).toEqual([
      'The user confirmed the proposal "Date Stepper".',
      'The user dismissed the proposal "Orbit Menu".',
    ])
  })
})
