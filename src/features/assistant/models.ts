import { formatNumber, type Translator } from '@/i18n'
import { MODELS, PRICES_AS_OF, resolveModel, type ModelInfo } from './protocol'
import { useAssistantServer, type ServerState } from './server'

/*
 * The list of models as the page uses it. It is kept by the assistant's endpoints (server/assistant/models.ts) and
 * arrives with their status; until then, and without them, the built-in list stands in.
 */

const listOf = (server: ServerState): readonly ModelInfo[] => (server.phase === 'ready' ? server.status.models.list : MODELS)

export const useModels = (): readonly ModelInfo[] => useAssistantServer((state) => listOf(state.server))
export const currentModels = (): readonly ModelInfo[] => listOf(useAssistantServer.getState().server)

/** The user keeps a list of their own. */
export const useCustomModels = (): boolean => useAssistantServer((state) => state.server.phase === 'ready' && state.server.status.models.custom)

/**
 * The model that is asked for a chosen id. Until the list has arrived it is not known whether a model of the user's
 * own is on it: it is called by the name its id stands for then, and nothing can be sent yet anyway.
 */
export function useChosenModel(id: string): ModelInfo {
  const models = useModels()
  const loading = useAssistantServer((state) => state.server.phase === 'loading')
  const found = resolveModel(id, models)
  return loading && found.id !== id && !found.replaces?.includes(id) ? { id, name: nameFromId(id), fallback: false, price: null } : found
}

/**
 * The name an id stands for: `claude-opus-5-5` is "Claude Opus 5.5". For a model that is not on the list (any more):
 * one that answered an old conversation, or one the API switched to. An id of another shape stays as it is.
 */
export function nameFromId(id: string): string {
  const match = /^claude-([a-z]+)-(\d{1,2})(?:-(\d{1,2}))?(?:-\d{8})?$/.exec(id)
  if (!match) return id
  const [, line, major, minor] = match
  return `Claude ${line.charAt(0).toUpperCase()}${line.slice(1)} ${minor === undefined ? major : `${major}.${minor}`}`
}

export const modelName = (id: string, models: readonly ModelInfo[]): string => models.find((model) => model.id === id)?.name ?? nameFromId(id)

/**
 * One factual line per model for the pickers: what sets it apart. The lines compare the models of the built-in list,
 * so they hold for that list only. On a list of the user's own the id tells the models apart.
 */
export function modelNote(t: Translator, model: ModelInfo, custom: boolean): string {
  if (!custom) {
    if (model.id === 'claude-fable-5-2') return t('For the most demanding tasks')
    if (model.id === 'claude-opus-5-6') return t('Half the price of Fable')
    if (model.id === 'claude-sonnet-5-6') return t('A quarter of the price of Fable')
    if (model.id === 'claude-haiku-5-5') return t('The lowest price')
  }
  return model.id
}

const dollars = (value: number) => `$${formatNumber(value, { maximumFractionDigits: 4 })}`

/** "$4 / $20": input and output, per million tokens. */
export const priceLabel = (model: ModelInfo): string | null => (model.price ? `${dollars(model.price.input)} / ${dollars(model.price.output)}` : null)

/** Where the prices of an estimate come from. A request is priced when it is made: a list that is changed later changes nothing about it. */
export const estimateNote = (t: Translator, custom: boolean): string =>
  custom
    ? t('Cost estimated from the prices in the list of models at the time of each request. The invoice is authoritative.')
    : t('Cost estimated from the prices in the list of models at the time of each request (built-in list: prices of {date}). The invoice is authoritative.', { date: PRICES_AS_OF })
