import { countUsage, type ApiUsage, type ModelPrice } from './protocol'
import type { Usage } from './types'

export type { ApiUsage }

export const EMPTY_USAGE: Usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, searches: 0, requests: 0, cost: 0 }

/**
 * Adds one request to the totals of a turn, by the prices of the model that answered (null: it has none). The
 * numbers and the cost estimate are those of the usage ledger (`countUsage` in protocol.ts), so an answer and the
 * statistics never disagree. The cost of a turn stays unknown (null) once one of its requests has no estimate. `declined` names the category of a request that a
 * safety filter declined: most of those are not billed.
 */
export function addUsage(total: Usage, usage: ApiUsage | null | undefined, price: ModelPrice | null, declined?: { category: string | null }): Usage {
  const counts = countUsage(usage, price, declined)
  return {
    // What the model read, whether it was billed in full, read from the cache or written to it.
    input: total.input + counts.input + counts.cacheRead + counts.cacheWrite,
    output: total.output + counts.output,
    cacheRead: total.cacheRead + counts.cacheRead,
    cacheWrite: total.cacheWrite + counts.cacheWrite,
    searches: total.searches + counts.searches,
    requests: total.requests + 1,
    cost: total.cost === null || counts.cost === null ? null : total.cost + counts.cost,
  }
}
