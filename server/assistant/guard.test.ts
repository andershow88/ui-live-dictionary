// @vitest-environment node
import { Readable } from 'node:stream'
import type { IncomingMessage } from 'node:http'
import { describe, expect, it } from 'vitest'
import { Refusal, assertDesktopApplication, assertLocalApplication, readJson, redact } from './guard.ts'

/** A key-shaped text, assembled here so that no file of the repository contains one. */
const fakeKey = () => ['sk', 'ant', 'api03', 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6'].join('-')

function request(headers: Record<string, string | undefined>, remoteAddress = '127.0.0.1', body: Array<string | Buffer> = []): IncomingMessage {
  const stream = Readable.from(body.map((chunk) => (typeof chunk === 'string' ? Buffer.from(chunk) : chunk)))
  return Object.assign(stream, { headers, socket: { remoteAddress } }) as unknown as IncomingMessage
}

const local = { host: '127.0.0.1:5317', 'x-assistant-client': 'ui-live-dictionary' }
const refusal = (run: () => unknown) => {
  try {
    run()
  } catch (error) {
    if (error instanceof Refusal) return { status: error.status, code: error.code }
    throw error
  }
  return null
}

describe('redact', () => {
  it('removes an API key from any text', () => {
    const key = fakeKey()
    for (const text of [`Invalid key ${key}`, `{"x-api-key":"${key}"}`, `header x-api-key: ${key} was rejected`, `apiKey=${key}; retry`, `${key}`]) {
      const cleaned = redact(text)
      expect(cleaned).not.toContain(key)
      expect(cleaned).not.toContain(key.slice(12))
    }
  })

  it('removes credentials from header-like text, whatever their shape', () => {
    expect(redact('authorization: Bearer abc.def-123')).toBe('authorization: [removed]')
    expect(redact('Authorization=Basic dXNlcjpwYXNz')).not.toContain('dXNlcjpwYXNz')
    expect(redact('"x-api-key": "something-else-entirely"')).not.toContain('something-else-entirely')
    expect(redact('X-Api-Key: 12345')).toBe('X-Api-Key: [removed]')
  })

  it('leaves ordinary messages alone', () => {
    for (const text of ['The model returned no answer.', 'messages.3.content: Input should be a valid list', 'Rate limit of 50 requests per minute reached', 'No API key is configured.']) {
      expect(redact(text)).toBe(text)
    }
  })
})

describe('assertLocalApplication', () => {
  it('accepts the application on this computer', () => {
    expect(refusal(() => assertLocalApplication(request(local)))).toBeNull()
    expect(refusal(() => assertLocalApplication(request({ ...local, host: 'localhost:5317', origin: 'http://localhost:5317', 'sec-fetch-site': 'same-origin' })))).toBeNull()
    expect(refusal(() => assertLocalApplication(request({ ...local, host: '[::1]:5317' }, '::1')))).toBeNull()
    expect(refusal(() => assertLocalApplication(request(local, '::ffff:127.0.0.1')))).toBeNull()
  })

  it('refuses a caller from another computer', () => {
    expect(refusal(() => assertLocalApplication(request(local, '192.168.1.20')))).toEqual({ status: 403, code: 'not_local' })
    expect(refusal(() => assertLocalApplication(request(local, '')))).toEqual({ status: 403, code: 'not_local' })
  })

  it('refuses a foreign host name that resolves to this computer (DNS rebinding)', () => {
    expect(refusal(() => assertLocalApplication(request({ ...local, host: 'evil.example:5317' })))).toEqual({ status: 403, code: 'not_local' })
    expect(refusal(() => assertLocalApplication(request({ ...local, host: '127.0.0.1.evil.example' })))).toEqual({ status: 403, code: 'not_local' })
    expect(refusal(() => assertLocalApplication(request({ ...local, host: undefined })))).toEqual({ status: 403, code: 'not_local' })
  })

  it('refuses another website in the same browser', () => {
    expect(refusal(() => assertLocalApplication(request({ ...local, origin: 'https://evil.example' })))).toEqual({ status: 403, code: 'forbidden' })
    // Another local application on another port is another origin too.
    expect(refusal(() => assertLocalApplication(request({ ...local, origin: 'http://127.0.0.1:8020' })))).toEqual({ status: 403, code: 'forbidden' })
    expect(refusal(() => assertLocalApplication(request({ ...local, origin: 'null' })))).toEqual({ status: 403, code: 'forbidden' })
    expect(refusal(() => assertLocalApplication(request({ ...local, 'sec-fetch-site': 'cross-site' })))).toEqual({ status: 403, code: 'forbidden' })
    expect(refusal(() => assertLocalApplication(request({ ...local, 'sec-fetch-site': 'same-site' })))).toEqual({ status: 403, code: 'forbidden' })
  })

  it('refuses a request that does not carry the application’s header', () => {
    expect(refusal(() => assertLocalApplication(request({ host: local.host })))).toEqual({ status: 403, code: 'forbidden' })
    expect(refusal(() => assertLocalApplication(request({ ...local, 'x-assistant-client': 'something-else' })))).toEqual({ status: 403, code: 'forbidden' })
  })
})

describe('assertDesktopApplication', () => {
  const ORIGIN = 'ui-live-dictionary://app'
  // What the window of the desktop application sends: its protocol carries neither Origin nor Sec-Fetch-Site.
  const own = { host: 'app', 'x-assistant-client': 'ui-live-dictionary' }
  // No network is involved: a request has no remote address.
  const fromWindow = (headers: Record<string, string | undefined>) => Object.assign(Readable.from([]), { headers, socket: {} }) as unknown as IncomingMessage
  const asked = (headers: Record<string, string | undefined>) => refusal(() => assertDesktopApplication(fromWindow(headers), ORIGIN))

  it('accepts the application’s own window', () => {
    expect(asked(own)).toBeNull()
    expect(asked({ ...own, origin: ORIGIN, 'sec-fetch-site': 'same-origin' })).toBeNull()
  })

  it('refuses a request for another address', () => {
    expect(asked({ ...own, host: 'other' })).toEqual({ status: 403, code: 'not_local' })
    expect(asked({ ...own, host: 'app.evil.example' })).toEqual({ status: 403, code: 'not_local' })
    expect(asked({ ...own, host: 'app:8080' })).toEqual({ status: 403, code: 'not_local' })
    expect(asked({ ...own, host: '127.0.0.1:5317' })).toEqual({ status: 403, code: 'not_local' })
    expect(asked({ ...own, host: '' })).toEqual({ status: 403, code: 'not_local' })
    expect(asked({ ...own, host: undefined })).toEqual({ status: 403, code: 'not_local' })
  })

  it('refuses a request that says it comes from elsewhere', () => {
    expect(asked({ ...own, origin: 'https://evil.example' })).toEqual({ status: 403, code: 'forbidden' })
    expect(asked({ ...own, origin: 'ui-live-dictionary://other' })).toEqual({ status: 403, code: 'forbidden' })
    expect(asked({ ...own, origin: 'http://app' })).toEqual({ status: 403, code: 'forbidden' })
    expect(asked({ ...own, origin: 'null' })).toEqual({ status: 403, code: 'forbidden' })
    expect(asked({ ...own, 'sec-fetch-site': 'cross-site' })).toEqual({ status: 403, code: 'forbidden' })
    expect(asked({ ...own, 'sec-fetch-site': 'same-site' })).toEqual({ status: 403, code: 'forbidden' })
    expect(asked({ ...own, 'sec-fetch-site': 'none' })).toEqual({ status: 403, code: 'forbidden' })
  })

  it('refuses a request that does not carry the application’s header', () => {
    // Content from elsewhere cannot add it: the protocol answers no preflight.
    expect(asked({ host: 'app' })).toEqual({ status: 403, code: 'forbidden' })
    expect(asked({ ...own, 'x-assistant-client': 'something-else' })).toEqual({ status: 403, code: 'forbidden' })
  })

  it('refuses everything when it is not told the application’s address', () => {
    for (const origin of ['', 'not an address', 'ui-live-dictionary:']) {
      expect(refusal(() => assertDesktopApplication(fromWindow({ ...own, host: '' }), origin)), origin).toEqual({ status: 403, code: 'not_local' })
      expect(refusal(() => assertDesktopApplication(fromWindow(own), origin)), origin).toEqual({ status: 403, code: 'not_local' })
    }
  })
})

describe('readJson', () => {
  const json = { 'content-type': 'application/json' }
  const failure = async (run: Promise<unknown>) => {
    try {
      await run
    } catch (error) {
      if (error instanceof Refusal) return { status: error.status, code: error.code }
      throw error
    }
    return null
  }

  it('reads a JSON body', async () => {
    expect(await readJson(request(json, '127.0.0.1', ['{"a":', '1}']), 100)).toEqual({ a: 1 })
    expect(await readJson(request({ 'content-type': 'application/json; charset=utf-8' }, '127.0.0.1', ['[1,2]']), 100)).toEqual([1, 2])
  })

  it('refuses anything that is not declared as JSON', async () => {
    // A form or plain-text request can be sent across origins without a preflight: it is never read.
    expect(await failure(readJson(request({ 'content-type': 'text/plain' }, '127.0.0.1', ['{"a":1}']), 100))).toEqual({ status: 415, code: 'bad_request' })
    expect(await failure(readJson(request({ 'content-type': 'application/x-www-form-urlencoded' }, '127.0.0.1', ['a=1']), 100))).toEqual({ status: 415, code: 'bad_request' })
    expect(await failure(readJson(request({}, '127.0.0.1', ['{"a":1}']), 100))).toEqual({ status: 415, code: 'bad_request' })
  })

  it('refuses a body beyond the limit, declared or not', async () => {
    expect(await failure(readJson(request({ ...json, 'content-length': '5000' }, '127.0.0.1', ['{}']), 100))).toEqual({ status: 413, code: 'too_large' })
    expect(await failure(readJson(request(json, '127.0.0.1', [`"${'x'.repeat(60)}`, `${'x'.repeat(60)}"`]), 100))).toEqual({ status: 413, code: 'too_large' })
  })

  it('refuses text that is not JSON', async () => {
    expect(await failure(readJson(request(json, '127.0.0.1', ['{not json']), 100))).toEqual({ status: 400, code: 'bad_request' })
  })
})
