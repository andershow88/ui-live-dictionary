import { beforeEach, describe, expect, it } from 'vitest'
import { translatorFor } from '@/i18n'
import { modelName, modelNote, nameFromId, priceLabel } from './models'
import { useAssistantPreferences } from './preferences'
import { DEFAULT_MODEL, MODELS, cleanModelName, isModelId, isSameModel, parseModels, priceOf, resolveModel, type ModelInfo } from './protocol'

const entry = (id: string, extra: Partial<ModelInfo> = {}): ModelInfo => ({ id, name: id, fallback: false, price: null, ...extra })

describe('the built-in list', () => {
  it('is a valid list, and holds the default model', () => {
    expect(parseModels(MODELS)).toEqual(MODELS)
    expect(MODELS.some((model) => model.id === DEFAULT_MODEL)).toBe(true)
  })

  it('offers Opus 5.6 and Sonnet 5.6 in the place of 5.5, at the list prices', () => {
    expect(MODELS.map((model) => model.id)).toEqual(['claude-fable-5-2', 'claude-opus-5-6', 'claude-sonnet-5-6', 'claude-haiku-5-5'])
    expect(priceOf('claude-opus-5-6', MODELS)).toEqual({ input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5 })
    expect(priceOf('claude-sonnet-5-6', MODELS)).toEqual({ input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5 })
  })
})

describe('resolveModel', () => {
  it('gives whoever had chosen 5.5 the model that took its place, not another one', () => {
    expect(resolveModel('claude-opus-5-5', MODELS).id).toBe('claude-opus-5-6')
    expect(resolveModel('claude-sonnet-5-5', MODELS).id).toBe('claude-sonnet-5-6')
  })

  it('prefers the entry itself to one that took its place', () => {
    const list = [entry('claude-new-2', { replaces: ['claude-old-1'] }), entry('claude-old-1')]
    expect(resolveModel('claude-old-1', list).id).toBe('claude-old-1')
  })

  it('falls back to the default model, and to the first of a list without it', () => {
    expect(resolveModel('claude-gone-1', MODELS).id).toBe(DEFAULT_MODEL)
    expect(resolveModel('claude-gone-1', [entry('claude-a-1'), entry('claude-b-1')]).id).toBe('claude-a-1')
    expect(resolveModel('constructor', MODELS).id).toBe(DEFAULT_MODEL)
  })
})

describe('parseModels', () => {
  it('rebuilds every entry from its known fields and tidies the earlier ids', () => {
    expect(parseModels([{ ...entry('claude-a-1', { name: '  My \n model ', replaces: ['claude-a-0', 'claude-a-0', 'claude-a-1'] }), apiKey: 'x' }])).toEqual([entry('claude-a-1', { name: 'My model', replaces: ['claude-a-0'] })])
    const many = Array.from({ length: 30 }, (_, index) => `claude-old-${index}`)
    expect(parseModels([entry('claude-a-1', { replaces: many })])![0].replaces).toEqual(many.slice(-12))
  })

  it('takes ids as the API writes them and nothing else', () => {
    for (const id of ['claude-opus-5-6', 'claude-haiku-4-5-20251001', 'model_1.5']) expect(isModelId(id), id).toBe(true)
    for (const id of ['', 'Claude-Opus', 'claude opus', 'claude--opus', '-claude', 'claude-', 'a/b', '../x', 'claude\n', 'x'.repeat(101), 5, null]) expect(isModelId(id), String(id)).toBe(false)
  })

  it('keeps no name that hides or reorders text', () => {
    expect(cleanModelName('Opus\u202E6.5')).toBeNull()
    expect(cleanModelName('Opus\u0007')).toBeNull()
    expect(cleanModelName('   ')).toBeNull()
    expect(cleanModelName('x'.repeat(61))).toBeNull()
    expect(cleanModelName('Modèle „schnell“ 2')).toBe('Modèle „schnell“ 2')
  })
})

describe('isSameModel', () => {
  it('knows a model by its id with the date', () => {
    expect(isSameModel('claude-haiku-4-5', 'claude-haiku-4-5-20251001')).toBe(true)
    expect(isSameModel('claude-opus-5-6', 'claude-opus-5-6')).toBe(true)
    expect(isSameModel('claude-opus-5', 'claude-opus-5-6')).toBe(false)
    expect(isSameModel('claude-opus-5-6', 'claude-opus-5-5')).toBe(false)
    expect(priceOf('claude-opus-5-6-20261221', MODELS)).toEqual(priceOf('claude-opus-5-6', MODELS))
  })
})

describe('names, notes and prices', () => {
  const t = translatorFor('en')
  beforeEach(() => useAssistantPreferences.setState({ model: DEFAULT_MODEL }))

  it('names a model that is not on the list by its id', () => {
    expect(nameFromId('claude-opus-5-5')).toBe('Claude Opus 5.5')
    expect(nameFromId('claude-haiku-4-5-20251001')).toBe('Claude Haiku 4.5')
    expect(nameFromId('claude-opus-5')).toBe('Claude Opus 5')
    for (const id of ['constructor', 'claude-next', 'other-1', 'claude-opus-5-6-preview']) expect(nameFromId(id)).toBe(id)
    expect(modelName('claude-opus-5-6', [entry('claude-opus-5-6', { name: 'My Opus' })])).toBe('My Opus')
    expect(modelName('claude-opus-5-5', MODELS)).toBe('Claude Opus 5.5')
  })

  it('compares the models of the built-in list only: on a list of the user’s own the id tells them apart', () => {
    expect(MODELS.map((model) => modelNote(t, model, false))).toEqual(['For the most demanding tasks', 'Half the price of Fable', 'A quarter of the price of Fable', 'The lowest price'])
    expect(modelNote(t, MODELS[1], true)).toBe('claude-opus-5-6')
    expect(modelNote(t, entry('claude-new-1'), false)).toBe('claude-new-1')
  })

  it('says what a model costs', () => {
    expect(priceLabel(MODELS[1])).toBe('$4 / $20')
    expect(priceLabel(entry('claude-a-1', { price: { input: 0.1, output: 2.5, cacheRead: 0, cacheWrite: 0 } }))).toBe('$0.1 / $2.5')
    expect(priceLabel(entry('claude-a-1'))).toBeNull()
  })
})
