import type { Translator } from '@/i18n'
import { MODELS, type ModelId } from './protocol'

/** One factual line per model for the pickers: what sets it apart. Prices come from the list in protocol.ts. */
export function modelNote(t: Translator, id: ModelId): string {
  switch (id) {
    case 'claude-fable-5-2':
      return t('The most capable model')
    case 'claude-opus-5-5':
      return t('Half the price of Fable')
    case 'claude-sonnet-5-5':
      return t('A quarter of the price of Fable')
    case 'claude-haiku-5-5':
      return t('The lowest price')
  }
}

export const priceOf = (id: ModelId) => {
  const price = MODELS.find((model) => model.id === id)?.price
  return price ? `$${price.input} / $${price.output}` : null
}
