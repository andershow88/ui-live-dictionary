import { useCallback, useEffect, useState } from 'react'
import type { AnyPattern, DemoModule, DocsModule, PatternConfig } from '@/registry/types'

/**
 * Lazy loading for demonstration and documentation modules. Each pattern's demo and docs are
 * separate chunks; loaded modules are cached so the library card, Quick Look, the inspector and
 * the comparison workspace share one instance.
 */
const demoCache = new Map<string, Promise<DemoModule<PatternConfig>>>()
const docsCache = new Map<string, Promise<DocsModule<PatternConfig>>>()
const resolvedDemos = new Map<string, DemoModule<PatternConfig>>()
const resolvedDocs = new Map<string, DocsModule<PatternConfig>>()

export function loadDemo(pattern: AnyPattern): Promise<DemoModule<PatternConfig>> {
  let promise = demoCache.get(pattern.slug)
  if (!promise) {
    promise = pattern.demo().then((module) => {
      resolvedDemos.set(pattern.slug, module)
      return module
    })
    promise.catch(() => demoCache.delete(pattern.slug))
    demoCache.set(pattern.slug, promise)
  }
  return promise
}

/** Documentation exists once per language; a translated pattern carries its `language` (registry/localize.ts). */
const docsKey = (pattern: AnyPattern) => `${pattern.slug}:${pattern.language ?? 'en'}`
const demoKey = (pattern: AnyPattern) => pattern.slug

export function loadDocs(pattern: AnyPattern): Promise<DocsModule<PatternConfig>> {
  const key = docsKey(pattern)
  let promise = docsCache.get(key)
  if (!promise) {
    promise = pattern.docs().then((module) => {
      resolvedDocs.set(key, module)
      return module
    })
    promise.catch(() => docsCache.delete(key))
    docsCache.set(key, promise)
  }
  return promise
}

function useModule<M>(pattern: AnyPattern | undefined, resolved: Map<string, M>, load: (pattern: AnyPattern) => Promise<M>, keyOf: (pattern: AnyPattern) => string) {
  const [state, setState] = useState<{ slug: string | null; module: M | null; error: Error | null }>(() => ({
    slug: pattern ? keyOf(pattern) : null,
    module: pattern ? (resolved.get(keyOf(pattern)) ?? null) : null,
    error: null,
  }))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!pattern) return
    let cancelled = false
    const key = keyOf(pattern)
    const cached = resolved.get(key)
    if (cached) {
      setState({ slug: key, module: cached, error: null })
      return
    }
    setState({ slug: key, module: null, error: null })
    load(pattern).then(
      (module) => !cancelled && setState({ slug: key, module, error: null }),
      (error: unknown) => !cancelled && setState({ slug: key, module: null, error: error instanceof Error ? error : new Error(String(error)) }),
    )
    return () => {
      cancelled = true
    }
  }, [pattern, resolved, load, keyOf, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const matches = !!pattern && state.slug === keyOf(pattern)
  return { module: matches ? state.module : null, error: matches ? state.error : null, retry }
}

export function useDemoModule(pattern: AnyPattern | undefined) {
  return useModule(pattern, resolvedDemos, loadDemo, demoKey)
}

export function useDocsModule(pattern: AnyPattern | undefined) {
  return useModule(pattern, resolvedDocs, loadDocs, docsKey)
}
