// @vitest-environment node
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { contentSecurityPolicy, staticSite, type StaticSite } from './static.ts'

const INLINE = "document.documentElement.dataset.theme = localStorage.getItem('theme') ?? 'light'"
const PAGE = `<!doctype html>
<html lang="en">
  <head>
    <title>Application</title>
    <script>${INLINE}</script>
    <script type="module" crossorigin src="/assets/index-abc123.js"></script>
    <link rel="stylesheet" href="/assets/index-def456.css" />
  </head>
  <body><div id="root"></div></body>
</html>
`
const hashOf = (script: string) => `'sha256-${createHash('sha256').update(script).digest('base64')}'`

let base: string
let site: StaticSite
const ask = (pathname: string, navigation = false, method = 'GET') => site.respond({ method, pathname, navigation })

beforeAll(async () => {
  base = await mkdtemp(path.join(os.tmpdir(), 'uld-static-'))
  const root = path.join(base, 'dist')
  await mkdir(path.join(root, 'assets'), { recursive: true })
  await mkdir(path.join(root, 'folder.js'), { recursive: true })
  await writeFile(path.join(root, 'index.html'), PAGE)
  await writeFile(path.join(root, 'favicon.svg'), '<svg xmlns="http://www.w3.org/2000/svg"/>')
  await writeFile(path.join(root, 'assets', 'index-abc123.js'), 'console.log("application")')
  await writeFile(path.join(root, 'assets', 'index-def456.css'), 'body{margin:0}')
  await writeFile(path.join(root, 'assets', 'geist.woff2'), Buffer.from([0x77, 0x4f, 0x46, 0x32]))
  await writeFile(path.join(root, 'notes.bin'), 'not a kind of file the application has')
  // A second page in the folder: the application has none, and none is ever served.
  await writeFile(path.join(root, 'other.html'), '<!doctype html><script>document.title = "another page"</script>')
  await writeFile(path.join(root, 'with space.txt'), 'a name with a space')
  // Next to the folder, never inside it.
  await writeFile(path.join(base, 'secret.txt'), 'outside the application')
  await writeFile(path.join(base, 'dist-other.txt'), 'a neighbour whose name starts like the folder')
  site = staticSite(root)
})

afterAll(async () => {
  await rm(base, { recursive: true, force: true })
})

describe('the files of the application', () => {
  it('are served with their type', async () => {
    const script = await ask('/assets/index-abc123.js')
    expect(script.status).toBe(200)
    expect(script.headers.get('content-type')).toBe('text/javascript; charset=utf-8')
    expect(script.headers.get('x-content-type-options')).toBe('nosniff')
    expect(await script.text()).toBe('console.log("application")')
    expect((await ask('/assets/index-def456.css')).headers.get('content-type')).toBe('text/css; charset=utf-8')
    expect((await ask('/favicon.svg')).headers.get('content-type')).toBe('image/svg+xml')
    const font = await ask('/assets/geist.woff2')
    expect(font.headers.get('content-type')).toBe('font/woff2')
    expect([...new Uint8Array(await font.arrayBuffer())]).toEqual([0x77, 0x4f, 0x46, 0x32])
    expect(await (await ask('/with%20space.txt')).text()).toBe('a name with a space')
  })

  it('are kept for good when their name carries a hash of their content, and checked again otherwise', async () => {
    expect((await ask('/assets/index-abc123.js')).headers.get('cache-control')).toBe('public, max-age=31536000, immutable')
    expect((await ask('/favicon.svg')).headers.get('cache-control')).toBe('no-cache')
  })

  it('are the same whether the window asks for a page or not', async () => {
    expect(await (await ask('/favicon.svg', true)).text()).toBe('<svg xmlns="http://www.w3.org/2000/svg"/>')
  })

  it('answer HEAD without a body', async () => {
    const head = await ask('/assets/index-abc123.js', false, 'HEAD')
    expect(head.status).toBe(200)
    expect(head.headers.get('content-type')).toBe('text/javascript; charset=utf-8')
    expect(await head.text()).toBe('')
  })

  it('cannot be changed', async () => {
    for (const method of ['POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS']) {
      const refused = await ask('/favicon.svg', false, method)
      expect(refused.status, method).toBe(405)
      expect(refused.headers.get('allow')).toBe('GET, HEAD')
    }
  })
})

describe('the page', () => {
  it('is what every route of the application gets', async () => {
    for (const pathname of ['/', '/patterns', '/patterns/tooltip', '/assistant/statistics', '/no/such/route', '/index.html', '/assets', '/folder.js', '/missing.js']) {
      const page = await ask(pathname, true)
      expect(page.status, pathname).toBe(200)
      expect(page.headers.get('content-type'), pathname).toBe('text/html; charset=utf-8')
      expect(await page.text(), pathname).toBe(PAGE)
    }
  })

  it('is never what a script, a font or data gets', async () => {
    // A missing chunk must fail as missing: a page in its place would be run as a script.
    for (const pathname of ['/assets/index-000000.js', '/patterns/tooltip', '/', '/index.html', '/assets', '/folder.js', '/notes.bin']) {
      const missing = await ask(pathname)
      expect(missing.status, pathname).toBe(404)
      expect(await missing.text(), pathname).not.toContain('<html')
    }
  })

  it('carries the policy that lets the window load the application and nothing else', async () => {
    const page = await ask('/patterns', true)
    const policy = page.headers.get('content-security-policy') ?? ''
    expect(policy).toBe(contentSecurityPolicy(PAGE))
    const directives = Object.fromEntries(policy.split('; ').map((directive) => [directive.split(' ')[0], directive.split(' ').slice(1)]))
    expect(directives['default-src']).toEqual(["'self'"])
    // The one inline script of the page is allowed by its hash; no other inline script and no eval.
    expect(directives['script-src']).toEqual(["'self'", hashOf(INLINE)])
    expect(directives['connect-src']).toEqual(["'self'"])
    expect(directives['object-src']).toEqual(["'none'"])
    expect(directives['frame-src']).toEqual(["'none'"])
    expect(directives['frame-ancestors']).toEqual(["'none'"])
    expect(directives['base-uri']).toEqual(["'none'"])
    expect(directives['form-action']).toEqual(["'none'"])
    expect(policy).not.toContain('unsafe-eval')
    expect(policy).not.toMatch(/https?:/)
    expect(policy).not.toContain('*')
    expect(page.headers.get('cache-control')).toBe('no-cache')
    expect(page.headers.get('referrer-policy')).toBe('no-referrer')
  })

  it('answers HEAD without a body', async () => {
    const head = await ask('/patterns', true, 'HEAD')
    expect(head.status).toBe(200)
    expect(head.headers.get('content-security-policy')).toBe(contentSecurityPolicy(PAGE))
    expect(await head.text()).toBe('')
  })

  it('is the only HTML there is: no file is served as a page, however its name is spelled', async () => {
    // A volume that ignores case finds index.html under each of these names.
    for (const pathname of ['/index.html', '/Index.html', '/INDEX.HTML', '/index.HTML', '/index.Html', '/other.html', '/OTHER.HTML', '/assets/../index.html', '/%69ndex.html', '/Index%2Ehtml']) {
      for (const method of ['GET', 'HEAD']) {
        // Asked for as a page: the page itself, with its policy.
        const page = await ask(pathname, true, method)
        if (page.status === 200) {
          expect(page.headers.get('content-security-policy'), pathname).toBe(contentSecurityPolicy(PAGE))
          if (method === 'GET') expect(await page.text(), pathname).toBe(PAGE)
        } else {
          expect(page.status, pathname).toBe(400)
        }
        // Asked for as anything else: nothing.
        const file = await ask(pathname, false, method)
        expect([400, 404], pathname).toContain(file.status)
        expect(file.headers.get('content-type'), pathname).toBe('text/plain; charset=utf-8')
        expect(await file.text(), pathname).not.toContain('<')
      }
    }
  })

  it('is not replaced by a picture: one that is shown in its place runs nothing', async () => {
    for (const navigation of [true, false]) {
      const picture = await ask('/favicon.svg', navigation)
      expect(picture.status).toBe(200)
      const policy = picture.headers.get('content-security-policy') ?? ''
      expect(policy.split('; ')).toEqual(["default-src 'none'", "style-src 'unsafe-inline'", 'sandbox'])
    }
    // Nothing else that is served can be shown as a document that runs something.
    for (const pathname of ['/assets/index-abc123.js', '/assets/index-def456.css', '/assets/geist.woff2', '/with%20space.txt']) {
      const file = await ask(pathname, true)
      expect(file.status, pathname).toBe(200)
      expect(file.headers.get('content-type'), pathname).not.toMatch(/html|xml/)
      expect(file.headers.get('x-content-type-options'), pathname).toBe('nosniff')
    }
  })

  it('says so when the application files are missing', async () => {
    const empty = staticSite(path.join(base, 'nothing-here'))
    expect((await empty.respond({ method: 'GET', pathname: '/', navigation: true })).status).toBe(500)
    expect((await empty.respond({ method: 'GET', pathname: '/assets/index.js', navigation: false })).status).toBe(404)
  })
})

describe('the folder', () => {
  it('cannot be left through the address', async () => {
    const refused = ['/../secret.txt', '/../dist-other.txt', '/%2e%2e/secret.txt', '/%2E%2E%2Fsecret.txt', '/assets/../../secret.txt', '/assets/..%2f..%2fsecret.txt', '/..%5csecret.txt', '/assets\\..\\..\\secret.txt', '/./favicon.svg', '/secret.txt%00.svg', '/%', '/%zz', '/%c0%ae%c0%ae/secret.txt', 'favicon.svg', '']
    for (const pathname of refused) {
      for (const navigation of [false, true]) {
        const reply = await ask(pathname, navigation)
        expect(reply.status, `${pathname} ${navigation}`).toBe(400)
        expect(await reply.text(), pathname).not.toContain('outside')
      }
    }
  })

  it('does not hold what lies next to it', async () => {
    for (const pathname of ['/secret.txt', '/dist-other.txt', '/..dist-other.txt', '/....//secret.txt', '/dist/secret.txt']) {
      const reply = await ask(pathname)
      expect(reply.status, pathname).toBe(404)
      const body = await reply.text()
      expect(body, pathname).not.toContain('outside')
      expect(body, pathname).not.toContain('neighbour')
    }
  })

  it('never follows a link, to a file or to a folder', async () => {
    // The build writes no links. If one got there, it would lead out of the folder.
    await symlink(path.join(base, 'secret.txt'), path.join(base, 'dist', 'linked.txt'))
    await symlink(base, path.join(base, 'dist', 'linked'))
    await symlink(path.join(base, 'dist', 'assets'), path.join(base, 'dist', 'inside'))
    try {
      for (const pathname of ['/linked.txt', '/linked/secret.txt', '/linked/dist/favicon.svg', '/inside/index-abc123.js']) {
        const reply = await ask(pathname)
        expect(reply.status, pathname).toBe(404)
        expect(await reply.text(), pathname).not.toContain('outside')
      }
      // As a route such an address is just a page of the application.
      expect(await (await ask('/linked.txt', true)).text()).toBe(PAGE)
    } finally {
      for (const name of ['linked.txt', 'linked', 'inside']) await rm(path.join(base, 'dist', name))
    }
  })
})

describe('contentSecurityPolicy', () => {
  it('allows every inline script of the page by its hash, and no script that is loaded', () => {
    const html = `<script>one()</script><script type="module" src="/a.js"></script><SCRIPT data-x="1">\n  two()\n</SCRIPT><script src='/b.js'></script>`
    const scripts = contentSecurityPolicy(html).split('; ').find((directive) => directive.startsWith('script-src'))
    expect(scripts).toBe(`script-src 'self' ${hashOf('one()')} ${hashOf('\n  two()\n')}`)
  })

  it('allows no inline script when the page has none', () => {
    expect(contentSecurityPolicy('<script type="module" src="/a.js"></script>')).toContain("script-src 'self'; ")
  })
})
