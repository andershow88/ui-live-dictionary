/**
 * The address of the application inside the desktop application: ui-live-dictionary://app/…
 *
 * It never changes. What the application stores (settings, favourites, conversations) is kept per address by
 * the browser engine, so a fixed address is what lets it survive a restart and a new build. The same address
 * opens the application from outside (a copied link).
 */
export const SCHEME = 'ui-live-dictionary'
export const HOST = 'app'
export const ORIGIN = `${SCHEME}://${HOST}`

/**
 * The route a link to the application names (path, query and fragment), or null when the text is not such a
 * link. Never an endpoint. The route always starts with exactly one slash, so it can only be read as a path.
 */
export function routeOfLink(link: string): string | null {
  let url: URL
  try {
    url = new URL(link)
  } catch {
    return null
  }
  // A link is typed or pasted by people: the case of the host does not matter (the scheme's never does).
  if (url.protocol !== `${SCHEME}:` || url.host.toLowerCase() !== HOST || url.username || url.password || url.port) return null
  const pathname = `/${url.pathname.replace(/^\/+/, '')}`
  if (pathname === '/api' || pathname.startsWith('/api/')) return null
  return `${pathname}${url.search}${url.hash}`
}
