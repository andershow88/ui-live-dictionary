import { describe, expect, it } from 'vitest'
import { MAX_TIME, asTime, entriesOf, isOwnKey, isTime, isWebAddress, ownValue } from './storage'

describe('a time read from storage or from a file', () => {
  it('is a number a date can hold', () => {
    for (const value of [0, -1, 1_797_000_000_000, 0.5, MAX_TIME, -MAX_TIME]) {
      expect(isTime(value), String(value)).toBe(true)
      expect(Number.isNaN(new Date(value).getTime()), String(value)).toBe(false)
    }
    for (const value of [MAX_TIME + 2, -MAX_TIME - 2, 1e20, -1e20, Number.MAX_VALUE, Infinity, -Infinity, NaN]) {
      expect(isTime(value), String(value)).toBe(false)
      // What such a number does where it is shown.
      expect(Number.isNaN(new Date(value).getTime()), String(value)).toBe(true)
      expect(() => new Intl.DateTimeFormat('en-US').format(value), String(value)).toThrow(RangeError)
    }
    for (const value of ['5', null, undefined, {}, [], true, new Date(5), 5n]) expect(isTime(value), String(value)).toBe(false)
  })

  it('falls back to the given time when it is none', () => {
    expect(asTime(5, 9)).toBe(5)
    expect(asTime(MAX_TIME, 9)).toBe(MAX_TIME)
    expect(asTime(1e20, 9)).toBe(9)
    expect(asTime('5', 9)).toBe(9)
    expect(asTime(undefined, 9)).toBe(9)
  })
})

describe('a key read from storage or from a file', () => {
  it('is none that every object has already', () => {
    for (const key of ['tooltip', 'toast-stack', 'chat-1', '', '0', 'prototype', 'length', 'name']) expect(isOwnKey(key), key).toBe(true)
    for (const key of ['constructor', 'toString', 'toLocaleString', 'valueOf', 'hasOwnProperty', 'isPrototypeOf', 'propertyIsEnumerable', '__proto__', '__defineGetter__', '__lookupSetter__']) {
      expect(isOwnKey(key), key).toBe(false)
      // What such a key finds in a record that never stored it.
      expect(({} as Record<string, unknown>)[key], key).toBeDefined()
    }
    // Every name an object has by itself, not only the ones listed above.
    for (const key of Object.getOwnPropertyNames(Object.prototype)) expect(isOwnKey(key), key).toBe(false)
  })

  it('the entries of a record are those with such a key, and nothing for what is no record', () => {
    const stored = JSON.parse('{"tooltip":1,"__proto__":2,"constructor":3,"toString":4,"modal":5}') as unknown
    // JSON.parse makes "__proto__" an ordinary own key: it is in the object, and it is left out here.
    expect(Object.keys(stored as object)).toContain('__proto__')
    expect(entriesOf(stored)).toEqual([['tooltip', 1], ['modal', 5]])
    for (const value of [null, undefined, 'text', 7, true, ['a', 'b']]) expect(entriesOf(value)).toEqual([])
    expect(entriesOf({})).toEqual([])
    // Writing the entries into a new record changes nothing but that record.
    const record: Record<string, unknown> = {}
    for (const [key, value] of entriesOf(stored)) record[key] = value
    expect(Object.getPrototypeOf(record)).toBe(Object.prototype)
    expect(record).toEqual({ tooltip: 1, modal: 5 })
  })
})

describe('a lookup by a name from the address bar or from a file', () => {
  it('finds what the record holds under a key of its own, and nothing else', () => {
    const record = { tooltip: 1, zero: 0, empty: '' } as Record<string, unknown>
    expect(ownValue(record, 'tooltip')).toBe(1)
    // What is stored is found whatever it is.
    expect(ownValue(record, 'zero')).toBe(0)
    expect(ownValue(record, 'empty')).toBe('')
    for (const key of ['modal', '', null, undefined]) expect(ownValue(record, key)).toBeUndefined()
    for (const key of Object.getOwnPropertyNames(Object.prototype)) {
      expect(ownValue(record, key), key).toBeUndefined()
      expect(ownValue({} as Record<string, unknown>, key), key).toBeUndefined()
    }
    // A key of that name that was really stored (JSON.parse stores "__proto__" as a key of its own) is found.
    const stored = JSON.parse('{"__proto__":2,"constructor":3}') as Record<string, unknown>
    expect(ownValue(stored, '__proto__')).toBe(2)
    expect(ownValue(stored, 'constructor')).toBe(3)
  })
})

describe('an address that is shown as a link', () => {
  it('is one of the web, and nothing else a link could start', () => {
    for (const value of ['https://example.com', 'http://example.com/a?b=c#d', 'HTTPS://EXAMPLE.COM', 'https://example.com/with space']) expect(isWebAddress(value), value).toBe(true)
    for (const value of ['javascript:alert(1)', 'data:text/html,x', 'file:///etc/hosts', 'ui-live-dictionary://app/settings', 'mailto:someone@example.com', '//example.com', 'example.com', ' https://example.com', 'https:/example.com', '', 7, null, undefined, {}, ['https://example.com']]) {
      expect(isWebAddress(value), String(value)).toBe(false)
    }
  })
})
