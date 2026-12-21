// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { HOST, ORIGIN, SCHEME, routeOfLink } from './origin.ts'

describe('the address of the application', () => {
  it('is fixed: what the application stores is kept under it', () => {
    expect(SCHEME).toBe('ui-live-dictionary')
    expect(HOST).toBe('app')
    expect(ORIGIN).toBe('ui-live-dictionary://app')
  })
})

describe('routeOfLink', () => {
  it('is the route a link to the application names', () => {
    expect(routeOfLink('ui-live-dictionary://app')).toBe('/')
    expect(routeOfLink('ui-live-dictionary://app/')).toBe('/')
    expect(routeOfLink('ui-live-dictionary://app/patterns/tooltip')).toBe('/patterns/tooltip')
    expect(routeOfLink('ui-live-dictionary://app/patterns/tooltip?mode=step&speed=0.5')).toBe('/patterns/tooltip?mode=step&speed=0.5')
    expect(routeOfLink('UI-Live-Dictionary://APP/patterns')).toBe('/patterns')
    expect(routeOfLink('ui-live-dictionary://app/glossary?q=ease#easing')).toBe('/glossary?q=ease#easing')
    expect(routeOfLink('ui-live-dictionary://app/categories/date%20%26%20time')).toBe('/categories/date%20%26%20time')
  })

  it('is always a path of the application, never an address of its own', () => {
    expect(routeOfLink('ui-live-dictionary://app/../../etc/passwd')).toBe('/etc/passwd')
    // Two slashes at the start would read as the host of another address.
    expect(routeOfLink('ui-live-dictionary://app//evil.example/x')).toBe('/evil.example/x')
    expect(routeOfLink('ui-live-dictionary://app///evil.example')).toBe('/evil.example')
    expect(routeOfLink('ui-live-dictionary://app/https://evil.example')).toBe('/https://evil.example')
  })

  it('is nothing for an address of something else', () => {
    for (const link of ['', 'not a link', '/patterns', 'https://app/patterns', 'http://app/patterns', 'file:///etc/passwd', 'javascript:alert(1)', 'ui-live-dictionary://other/patterns', 'ui-live-dictionary://app.evil.example/patterns', `ui-live-dictionary://${['user', 'secret'].join(':')}@app/patterns`, 'ui-live-dictionary://user@app/patterns', 'ui-live-dictionary://app:8080/patterns', 'ui-live-dictionary:/patterns', 'ui-live-dictionary:patterns', 'ui-live-dictionaryx://app/patterns']) {
      expect(routeOfLink(link), link).toBeNull()
    }
  })

  it('is never an endpoint', () => {
    for (const link of ['ui-live-dictionary://app/api', 'ui-live-dictionary://app/api/', 'ui-live-dictionary://app/api/assistant/usage', 'ui-live-dictionary://app/API/../api/assistant/key', 'ui-live-dictionary://app/x/../api/assistant/status', 'ui-live-dictionary://app//api/assistant/usage', 'ui-live-dictionary://APP/api?x=1']) {
      expect(routeOfLink(link), link).toBeNull()
    }
  })
})
