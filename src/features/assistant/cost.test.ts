import { describe, expect, it } from 'vitest'
import { addUsage, EMPTY_USAGE } from './cost'
import { MODELS, priceOf } from './protocol'

const price = (id: string) => priceOf(id, MODELS)

describe('addUsage', () => {
  it('adds one request to the totals and prices it from the list prices', () => {
    // Fable 5.2: $8 in, $40 out, $0.20 cache read, $10 cache write per million tokens; $10 per 1,000 searches.
    const usage = addUsage(EMPTY_USAGE, { input_tokens: 1_000_000, output_tokens: 100_000, cache_read_input_tokens: 2_000_000, cache_creation_input_tokens: 500_000, server_tool_use: { web_search_requests: 3 } }, price('claude-fable-5-2'))
    expect(usage).toEqual({ input: 3_500_000, output: 100_000, cacheRead: 2_000_000, cacheWrite: 500_000, searches: 3, requests: 1, cost: 8 + 4 + 0.4 + 5 + 0.03 })
  })

  it('accumulates over the requests of a turn', () => {
    const first = addUsage(EMPTY_USAGE, { input_tokens: 1000, output_tokens: 100 }, price('claude-opus-5-6'))
    const second = addUsage(first, { input_tokens: 2000, output_tokens: 200 }, price('claude-opus-5-6'))
    expect(second).toMatchObject({ input: 3000, output: 300, requests: 2 })
    expect(second.cost).toBeCloseTo((3000 * 4 + 300 * 20) / 1_000_000, 10)
  })

  it('gives no cost for a model without a list price, and keeps it unknown afterwards', () => {
    const unknown = addUsage(EMPTY_USAGE, { input_tokens: 1000, output_tokens: 100 }, price('claude-haiku-5-5'))
    expect(unknown).toMatchObject({ input: 1000, output: 100, requests: 1, cost: null })
    expect(addUsage(unknown, { input_tokens: 1000, output_tokens: 100 }, price('claude-fable-5-2')).cost).toBeNull()
    expect(addUsage(EMPTY_USAGE, { input_tokens: 1 }, price('some-future-model')).cost).toBeNull()
  })

  it('gives no cost when another model took the answer over', () => {
    expect(addUsage(EMPTY_USAGE, { input_tokens: 1000, output_tokens: 100, iterations: [{ type: 'message' }, { type: 'fallback_message' }] }, price('claude-opus-5-6')).cost).toBeNull()
    expect(addUsage(EMPTY_USAGE, { input_tokens: 1000, output_tokens: 100, iterations: [{ type: 'message' }] }, price('claude-opus-5-6')).cost).not.toBeNull()
  })

  it('counts a declined request, and its cost only where the API bills it', () => {
    const usage = { input_tokens: 1_000_000, output_tokens: 0 }
    // Declined before any output: billed in three categories only.
    expect(addUsage(EMPTY_USAGE, usage, price('claude-fable-5-2'), { category: 'cyber' })).toMatchObject({ input: 1_000_000, requests: 1, cost: 0 })
    expect(addUsage(EMPTY_USAGE, usage, price('claude-fable-5-2'), { category: null }).cost).toBe(0)
    expect(addUsage(EMPTY_USAGE, usage, price('claude-fable-5-2'), { category: 'bio' }).cost).toBe(8)
    // Declined after output had started: billed like any other request.
    expect(addUsage(EMPTY_USAGE, { ...usage, output_tokens: 1000 }, price('claude-fable-5-2'), { category: 'cyber' }).cost).toBeCloseTo(8.04, 10)
    // A model without a list price: nothing is billed, so the cost is known.
    expect(addUsage(EMPTY_USAGE, usage, price('claude-haiku-5-5'), { category: 'cyber' }).cost).toBe(0)
  })

  it('ignores numbers that are not counts', () => {
    expect(addUsage(EMPTY_USAGE, { input_tokens: -5, output_tokens: Number.NaN, cache_read_input_tokens: Number.POSITIVE_INFINITY }, price('claude-fable-5-2'))).toEqual({ ...EMPTY_USAGE, requests: 1 })
  })

  it('counts a request without usage numbers', () => {
    expect(addUsage(EMPTY_USAGE, null, price('claude-fable-5-2'))).toEqual({ ...EMPTY_USAGE, requests: 1 })
    expect(addUsage(EMPTY_USAGE, { input_tokens: null, output_tokens: null, server_tool_use: null }, price('claude-fable-5-2'))).toEqual({ ...EMPTY_USAGE, requests: 1 })
  })
})
