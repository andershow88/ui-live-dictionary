// @vitest-environment node
import path from 'node:path'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'
import { PATTERNS } from '@/registry/patterns'
import { singleSettings } from '@/tests/pattern-contract'

/*
 * The code of the documentation is meant to be copied, and it is written by a template for every configuration. A
 * branch nobody looks at breaks without a word: with "Move focus" switched off, a comment in the example of Back to Top
 * swallowed the closing brace behind it. So every TypeScript example is compiled, strictly, for the defaults and for
 * every single setting. Files exist in memory only.
 */

const ROOT = path.resolve(import.meta.dirname, '../..')
const HERE = path.join(ROOT, 'src/__examples__')
const AMBIENT = path.join(HERE, 'ambient.d.ts')

/**
 * The motion library is no dependency of this project, so what an example takes from it has no types here: a parameter
 * nobody describes (7006), type arguments for something that has none (2635).
 */
const WITHOUT_TYPES = new Set([7006, 2635])

interface Origin {
  slug: string
  id: string
  setting: string
}

/** The examples as files: one folder per configuration, so that an example finds the one it imports beside it. */
async function writeExamples() {
  const files = new Map<string, string>([[AMBIENT, "declare module '*.css'\ndeclare module 'motion/react'\n"]])
  const origins = new Map<string, Origin>()
  const seen = new Set<string>()
  for (const pattern of PATTERNS) {
    const docs = await pattern.docs()
    for (const { name, config } of [{ name: 'defaults', config: pattern.defaults }, ...singleSettings(pattern)]) {
      const examples = docs.implementation(config).filter((example) => ['ts', 'tsx', 'typescript'].includes(example.language))
      const same = `${pattern.slug}\n${examples.map((example) => example.code).join('\n')}`
      if (seen.has(same)) continue
      seen.add(same)
      const folder = path.join(HERE, `${pattern.slug}-${seen.size}`)
      for (const example of examples) {
        const file = path.join(folder, `${example.id}.${example.language === 'tsx' ? 'tsx' : 'ts'}`)
        files.set(file, `${example.code}\nexport {}\n`)
        origins.set(file, { slug: pattern.slug, id: example.id, setting: name })
        // "from './fuzzy'": the pure functions are the example of another tab.
        for (const [, module] of example.code.matchAll(/from '\.\/([\w-]+)'/g)) {
          const other = examples.find((entry) => entry !== example && entry.language !== 'tsx')
          if (other && other.id !== module) files.set(path.join(folder, `${module}.ts`), `export * from './${other.id}'\n`)
        }
      }
    }
  }
  return { files, origins }
}

function compile(files: Map<string, string>) {
  const options: ts.CompilerOptions = {
    strict: true, noEmit: true, skipLibCheck: true, types: [], jsx: ts.JsxEmit.ReactJSX,
    target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
    lib: ['lib.esnext.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
  }
  const host = ts.createCompilerHost(options)
  const { fileExists, readFile, getSourceFile, directoryExists } = host
  host.fileExists = (file) => files.has(path.normalize(file)) || fileExists(file)
  host.readFile = (file) => files.get(path.normalize(file)) ?? readFile(file)
  host.directoryExists = (folder) => path.normalize(folder).startsWith(HERE) || (directoryExists?.(folder) ?? true)
  host.getSourceFile = (file, version, ...rest) => {
    const text = files.get(path.normalize(file))
    return text === undefined ? getSourceFile(file, version, ...rest) : ts.createSourceFile(file, text, version, true)
  }
  return ts.getPreEmitDiagnostics(ts.createProgram([...files.keys()], options, host))
}

describe('the code examples of the documentation', () => {
  it('compile for every setting', { timeout: 120_000 }, async () => {
    const { files, origins } = await writeExamples()
    expect(origins.size).toBeGreaterThan(500)
    const problems = compile(files).flatMap((problem) => {
      const message = ts.flattenDiagnosticMessageText(problem.messageText, ' ')
      if (!problem.file) return [message]
      const origin = origins.get(path.normalize(problem.file.fileName))
      if (WITHOUT_TYPES.has(problem.code) && problem.file.text.includes("from 'motion/react'")) return []
      const line = problem.file.getLineAndCharacterOfPosition(problem.start ?? 0).line
      return [`${origin ? `${origin.slug} (${origin.id}, ${origin.setting})` : problem.file.fileName}, line ${line + 1}: ${message} — ${problem.file.text.split('\n')[line].trim()}`]
    })
    expect(problems).toEqual([])
  })

  it('are really compiled: a mistake is reported', () => {
    const broken = path.join(HERE, 'broken/react.tsx')
    const problems = compile(new Map([[broken, "import { useState } from 'react'\nexport const useCount = () => useState<number>('one')\nconst finish = () => { done() // the end }\n"]]))
    expect(problems.map((problem) => problem.code)).toEqual(expect.arrayContaining([1005, 2345]))
  })
})
