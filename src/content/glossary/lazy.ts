import { useEffect, useState } from 'react'

type GlossaryModule = typeof import('./entries')

let loaded: GlossaryModule | null = null
let pending: Promise<GlossaryModule> | null = null

/** Loads the glossary content (its own chunk) once; later calls share the same promise. */
export function loadGlossary(): Promise<GlossaryModule> {
  pending ??= import('./entries').then((module) => (loaded = module))
  return pending
}

/** The glossary module, or `null` until it has loaded. Mounting the hook starts the load. */
export function useGlossary(): GlossaryModule | null {
  const [module, setModule] = useState<GlossaryModule | null>(loaded)
  useEffect(() => {
    if (module) return
    let active = true
    void loadGlossary().then((result) => {
      if (active) setModule(result)
    })
    return () => {
      active = false
    }
  }, [module])
  return module
}
