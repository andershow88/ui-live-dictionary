// @vitest-environment node
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import { expect, it } from 'vitest'
import { CLIENT, describeEndpoints, type Answer, type CallOptions } from './endpoints.suite.ts'

/**
 * The endpoints as a browser reaches them: on a real local server, as the dev and preview servers run them.
 * The tests themselves are in endpoints.suite.ts; the desktop application runs the same ones through its own
 * protocol (desktop/endpoints.test.ts).
 */
let server: http.Server
let port: number
/** How many requests have reached the server, and the work of the endpoints that is not over. */
let received = 0
const working = new Set<Promise<void>>()

function call(method: string, pathname: string, options: CallOptions = {}): Promise<Answer> {
  const payload = options.raw ?? (options.body === undefined ? undefined : JSON.stringify(options.body))
  return new Promise((resolve, reject) => {
    const request = http.request(
      { host: '127.0.0.1', port, method, path: pathname, headers: { ...(payload === undefined ? {} : { 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(payload)) }), ...options.headers } },
      (response) => {
        const chunks: Buffer[] = []
        response.on('data', (chunk: Buffer) => chunks.push(chunk))
        response.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8')
          resolve({ status: response.statusCode ?? 0, headers: response.headers, text, json: () => JSON.parse(text) as unknown })
        })
      },
    )
    request.on('error', reject)
    if (payload !== undefined) request.write(payload)
    request.end()
  })
}

describeEndpoints(
  {
    name: 'the endpoints on a local server',
    async start(middleware) {
      server = http.createServer((request, response) => {
        received += 1
        const work = middleware(request, response, () => {
          response.statusCode = 404
          response.end('not the assistant')
        })
        if (!work) return
        const settled = work.catch(() => undefined)
        working.add(settled)
        void settled.then(() => working.delete(settled))
      })
      await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
      port = (server.address() as AddressInfo).port
    },
    stop: () => new Promise<void>((resolve) => server.close(() => resolve())),
    call,
    hangUp: (pathname, headers, payload) =>
      new Promise<void>((resolve, reject) => {
        const request = http.request({ host: '127.0.0.1', port, method: 'POST', path: pathname, headers: { ...headers, 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(payload)) } }, (response) => {
          response.once('data', () => {
            response.destroy()
            resolve()
          })
        })
        request.on('error', (error: NodeJS.ErrnoException) => (error.code === 'ECONNRESET' ? resolve() : reject(error)))
        request.end(payload)
      }),
    giveUp: (pathname, headers, payload) =>
      new Promise<void>((resolve, reject) => {
        const request = http.request({ host: '127.0.0.1', port, method: 'POST', path: pathname, headers: { ...headers, 'content-type': 'application/json', 'content-length': String(Buffer.byteLength(payload)) } }, () =>
          reject(new Error('The answer started before the request was given up.')),
        )
        request.on('error', (error: NodeJS.ErrnoException) => (error.code === 'ECONNRESET' ? resolve() : reject(error)))
        // The request is sent and read; then the connection is cut, as a browser cuts it when the person presses Stop.
        request.end(payload, () =>
          setTimeout(() => {
            request.destroy()
            resolve()
          }, 150),
        )
      }),
    // A connection can be cut while the request is still on its way: the endpoints have its beginning, and the
    // rest never comes.
    async giveUpAtOnce(pathname, headers, payload) {
      const before = received
      const bytes = Buffer.from(payload)
      let answered = false
      const request = http.request({ host: '127.0.0.1', port, method: 'POST', path: pathname, headers: { ...headers, 'content-type': 'application/json', 'content-length': String(bytes.length) } }, () => {
        answered = true
      })
      // The connection that is cut below.
      request.on('error', () => undefined)
      request.write(bytes.subarray(0, Math.floor(bytes.length / 2)))
      await expect.poll(() => received).toBe(before + 1)
      // The endpoints say in the terminal that the request broke off: that line is theirs, not this test's.
      const consoleError = console.error
      console.error = () => undefined
      try {
        request.destroy()
        await expect.poll(() => working.size).toBe(0)
      } finally {
        console.error = consoleError
      }
      expect(answered).toBe(false)
    },
    // A foreign name that resolves to this computer (DNS rebinding) is refused by the endpoints themselves.
    foreignHost: 403,
  },
  () => {
    it('leaves every other address to the application', async () => {
      expect((await call('GET', '/patterns')).text).toBe('not the assistant')
      expect((await call('GET', '/api/assistantx/status', { headers: CLIENT })).text).toBe('not the assistant')
    })
  },
)
