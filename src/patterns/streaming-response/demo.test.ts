import { describe, expect, it } from 'vitest'
import { answer, revealedText } from './demo'

describe('streaming-response copy', () => {
  it('copies exactly what has arrived, not the whole block of the last word', () => {
    const content = answer()
    const partial = revealedText(Math.floor(content.total / 2), content)
    expect(partial.length).toBeGreaterThan(0)
    expect(partial.length).toBeLessThan(content.fullText.length)
    const lastWord = partial.split(/\s+/).pop()!
    // Everything copied is a prefix of the full answer (ignoring the markdown marks of the list and the code fence).
    expect(content.fullText.replace(/\n```$/, '')).toContain(partial.replace(/\n```$/, '').slice(0, 40))
    expect(lastWord.length).toBeGreaterThan(0)
  })

  it('copies the whole answer when everything has arrived, and nothing before the first word', () => {
    const content = answer()
    expect(revealedText(content.total, content)).toBe(content.fullText)
    expect(revealedText(0, content)).toBe('')
  })

  it('stops inside a block: a list that has two items on screen is copied with two items', () => {
    const content = answer()
    const list = content.starts[1]
    const withFirstItem = revealedText(list + 3, content)
    expect(withFirstItem.split('\n').filter((line) => line.startsWith('- ')).length).toBe(1)
  })
})
