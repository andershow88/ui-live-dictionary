import { createHash } from 'node:crypto'
import { lstat, readFile } from 'node:fs/promises'
import path from 'node:path'

/**
 * Serves the built application (the folder `dist`) to the window of the desktop application.
 *
 *   - Only files inside the folder, whatever the path says. A link in the folder is never followed.
 *   - The application's routes are paths without a file behind them (/patterns/tooltip): a request for a page
 *     gets index.html, and the router shows the route. A script, a font or data that is missing is a 404, never
 *     the page.
 *   - The page carries the content security policy: the window loads nothing but the application. Nothing
 *     else is ever sent as a page: no file of the folder is served as HTML, however its name is spelled, and a
 *     picture that is shown in place of the page runs nothing.
 */
export interface PageRequest {
  method: string
  /** As in the URL, still percent-encoded. */
  pathname: string
  /** The window asks for a page, not for a script, a font or data. */
  navigation: boolean
}

export interface StaticSite {
  respond: (request: PageRequest) => Promise<Response>
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
}

/**
 * What the window may load: the application's own files and nothing from anywhere else. The one script that
 * index.html carries inline (it applies the stored theme before the first paint) is allowed by its hash.
 * Styles may be inline: React writes them as attributes, and every demonstration positions things that way.
 */
export function contentSecurityPolicy(html: string): string {
  const inline = [...html.matchAll(/<script(?![^>]*\ssrc\s*=)[^>]*>([\s\S]*?)<\/script>/gi)].map((match) => `'sha256-${createHash('sha256').update(match[1]).digest('base64')}'`)
  return [
    "default-src 'self'",
    ["script-src 'self'", ...inline].join(' '),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    "media-src 'self' data: blob:",
    "connect-src 'self'",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ')
}

/**
 * For a picture that can carry a script (SVG). As a picture in the page it never runs one; shown as a document
 * in place of the page, it would, and without the page's policy. With this it runs nothing and loads nothing.
 */
const PICTURE_POLICY = "default-src 'none'; style-src 'unsafe-inline'; sandbox"

function text(status: number, message: string, headers: Record<string, string> = {}): Response {
  return new Response(message, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } })
}

/** The names a path consists of, or null when the path is malformed or tries to leave the folder. */
function namesOf(pathname: string): string[] | null {
  let decoded: string
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    return null
  }
  if (!decoded.startsWith('/') || decoded.includes('\0') || decoded.includes('\\')) return null
  const names = decoded.split('/').filter(Boolean)
  return names.some((name) => name === '.' || name === '..') ? null : names
}

/** Whether the names lead to a file through folders only. A link is not a file and not a folder. */
async function isFile(base: string, names: string[]): Promise<boolean> {
  let current = base
  for (const [index, name] of names.entries()) {
    current = path.join(current, name)
    const last = index === names.length - 1
    const found = await lstat(current).then(
      (entry) => (last ? entry.isFile() : entry.isDirectory()),
      () => false,
    )
    if (!found) return false
  }
  return names.length > 0
}

export function staticSite(root: string): StaticSite {
  const base = path.resolve(root)

  const page = async (head: boolean): Promise<Response> => {
    let html: string
    try {
      html = await readFile(path.join(base, 'index.html'), 'utf8')
    } catch {
      return text(500, 'The application files are missing.')
    }
    return new Response(head ? null : html, {
      status: 200,
      headers: {
        'Content-Type': TYPES['.html'],
        'Content-Security-Policy': contentSecurityPolicy(html),
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      },
    })
  }

  return {
    async respond({ method, pathname, navigation }) {
      if (method !== 'GET' && method !== 'HEAD') return text(405, 'Method not allowed.', { Allow: 'GET, HEAD' })
      const head = method === 'HEAD'
      const names = namesOf(pathname)
      if (names === null) return text(400, 'Bad request.')
      const file = path.join(base, ...names)
      const extension = path.extname(file).toLowerCase()
      const type = TYPES[extension]
      // HTML is only ever served as the page, with its policy: never a file of the folder as it lies there. That
      // goes by the kind of file and not by its name, which a volume that ignores case finds under other
      // spellings too (Index.html).
      if (type && extension !== '.html' && (await isFile(base, names))) {
        const hashed = file.startsWith(path.join(base, 'assets') + path.sep)
        return new Response(head ? null : await readFile(file), {
          status: 200,
          headers: {
            'Content-Type': type,
            // Files in assets/ carry a hash of their content in their name.
            'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache',
            'X-Content-Type-Options': 'nosniff',
            ...(extension === '.svg' ? { 'Content-Security-Policy': PICTURE_POLICY } : {}),
          },
        })
      }
      if (navigation) return page(head)
      return text(404, 'Not found.')
    },
  }
}
