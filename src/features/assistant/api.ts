/**
 * The local assistant server, without the chat itself (see chat.ts): status, key and pattern requests. Kept free
 * of the SDK so that Settings can use it without loading the assistant.
 */
import { API_BASE, CLIENT_HEADER, CLIENT_ID, type AssistantStatus, type AvailableModel, type ErrorBody, type ErrorCode, type ModelInfo, type PatternRequest, type UsageResponse } from './protocol'

/** A failure of the assistant, with a code the interface can explain in the application language. */
export class AssistantError extends Error {
  readonly code: ErrorCode
  readonly requestId?: string

  constructor(code: ErrorCode, message: string, requestId?: string) {
    super(message)
    this.name = 'AssistantError'
    this.code = code
    this.requestId = requestId
  }
}

const headers = (json: boolean): Record<string, string> => ({ [CLIENT_HEADER]: CLIENT_ID, Accept: 'application/json', ...(json ? { 'Content-Type': 'application/json' } : {}) })

async function failure(response: Response): Promise<AssistantError> {
  // A static host answers unknown paths with a page (or with nothing): there is no assistant server behind it.
  if (!/^application\/json\b/i.test(response.headers.get('content-type') ?? '')) return new AssistantError('unavailable', 'The assistant server is not available.')
  try {
    const body = (await response.json()) as Partial<ErrorBody>
    if (body.error && typeof body.error.code === 'string') return new AssistantError(body.error.code, String(body.error.message ?? ''), body.error.requestId)
  } catch {
    /* fall through */
  }
  return new AssistantError('server', `The assistant server answered with status ${response.status}.`)
}

/** One request to the local assistant server. Rejects with an `AssistantError`. */
export async function call(path: string, init: RequestInit = {}): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, headers: { ...headers(init.body !== undefined), ...(init.headers as Record<string, string> | undefined) } })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new AssistantError('unavailable', 'The assistant server could not be reached.')
  }
  if (!response.ok) throw await failure(response)
  return response
}

async function json<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await call(path, init)
  if (!/^application\/json\b/i.test(response.headers.get('content-type') ?? '')) throw new AssistantError('unavailable', 'The assistant server is not available.')
  return (await response.json()) as T
}

export const getStatus = () => json<AssistantStatus>('/status')
export const testConnection = () => json<{ ok: true }>('/test', { method: 'POST', body: '{}' })
export const saveKey = (apiKey: string) => json<AssistantStatus>('/key', { method: 'PUT', body: JSON.stringify({ apiKey }) })
export const removeKey = () => json<AssistantStatus>('/key', { method: 'DELETE' })

/** The list of models: the whole list is stored at once. Both answer with the status, which holds the list in use. */
export const saveModels = (models: readonly ModelInfo[]) => json<AssistantStatus>('/models', { method: 'PUT', body: JSON.stringify({ models }) })
export const resetModels = () => json<AssistantStatus>('/models', { method: 'DELETE' })
/** What the API offers to the key in use. A question to Anthropic, free of charge. */
export const availableModels = (signal?: AbortSignal) => json<{ models: AvailableModel[] }>('/models/available', { signal }).then((body) => body.models)

export const listRequests = () => json<{ requests: PatternRequest[] }>('/requests').then((body) => body.requests)
export const addRequest = (request: Pick<PatternRequest, 'slug' | 'name' | 'language' | 'markdown'>) =>
  json<{ request: PatternRequest }>('/requests', { method: 'POST', body: JSON.stringify(request) }).then((body) => body.request)
export const removeRequest = (slug: string) => json<{ ok: true }>(`/requests/${encodeURIComponent(slug)}`, { method: 'DELETE' })

/** The usage ledger: one record per request the server sent to the API (Assistant → Statistics). */
export const getUsage = (signal?: AbortSignal) => json<UsageResponse>('/usage', { signal })
export const clearUsage = () => json<{ ok: true }>('/usage', { method: 'DELETE' })
