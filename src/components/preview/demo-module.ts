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

export function loadDocs(pattern: AnyPattern): Promise<DocsModule<PatternConfig>> {
  let promise = docsCache.get(pattern.slug)
  if (!promise) {
    promise = pattern.docs().then((module) => {
      resolvedDocs.set(pattern.slug, module)
      return module
    })
    promise.catch(() => docsCache.delete(pattern.slug))
    docsCache.set(pattern.slug, promise)
  }
  return promise
}

function useModule<M>(pattern: AnyPattern | undefined, resolved: Map<string, M>, load: (pattern: AnyPattern) => Promise<M>) {
  const [state, setState] = useState<{ slug: string | null; module: M | null; error: Error | null }>(() => ({
    slug: pattern?.slug ?? null,
    module: pattern ? (resolved.get(pattern.slug) ?? null) : null,
    error: null,
  }))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!pattern) return
    let cancelled = false
    const cached = resolved.get(pattern.slug)
    if (cached) {
      setState({ slug: pattern.slug, module: cached, error: null })
      return
    }
    setState({ slug: pattern.slug, module: null, error: null })
    load(pattern).then(
      (module) => !cancelled && setState({ slug: pattern.slug, module, error: null }),
      (error: unknown) => !cancelled && setState({ slug: pattern.slug, module: null, error: error instanceof Error ? error : new Error(String(error)) }),
    )
    return () => {
      cancelled = true
    }
  }, [pattern, resolved, load, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  const matches = state.slug === pattern?.slug
  return { module: matches ? state.module : null, error: matches ? state.error : null, retry }
}

export function useDemoModule(pattern: AnyPattern | undefined) {
  return useModule(pattern, resolvedDemos, loadDemo)
}

export function useDocsModule(pattern: AnyPattern | undefined) {
  return useModule(pattern, resolvedDocs, loadDocs)
}
