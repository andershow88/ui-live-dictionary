#!/usr/bin/env node
/**
 * Builds the two programs of the desktop application into dist-desktop/:
 *
 *   main.cjs        the application itself (desktop/main.ts), with the assistant's endpoints (server/assistant)
 *   preload.cjs     what the window is told about the application around it (desktop/preload.ts)
 *   test-entry.cjs  the entry of the variant for the automated tests (desktop/test-entry.cjs, copied as it is)
 *
 * and two small files the application reads when it starts:
 *
 *   patterns.json  the slugs of the patterns in src/patterns: "the library already has this pattern"
 *   build.json     version, commit and time of this build (shown on the About page)
 *
 * The window shows the ordinary build of the application (`npm run build`, the folder dist/).
 */
import { execFileSync } from 'node:child_process'
import { copyFile, readFile, readdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { build } from 'vite'

const root = path.resolve(import.meta.dirname, '..')
const out = path.join(root, 'dist-desktop')

const program = (entry, file, target, emptyOutDir) =>
  build({
    configFile: false,
    root,
    logLevel: 'warn',
    publicDir: false,
    build: {
      ssr: entry,
      outDir: out,
      emptyOutDir,
      target,
      minify: false,
      sourcemap: false,
      rolldownOptions: { output: { format: 'cjs', entryFileNames: file } },
    },
    // Everything is bundled: the packaged application ships no node_modules. Electron itself is the runtime.
    ssr: { noExternal: true, external: ['electron'] },
  })

await program('desktop/main.ts', 'main.cjs', 'node24', true)
await program('desktop/preload.ts', 'preload.cjs', 'chrome156', false)
await copyFile(path.join(root, 'desktop', 'test-entry.cjs'), path.join(out, 'test-entry.cjs'))

const patterns = []
for (const name of (await readdir(path.join(root, 'src', 'patterns'))).sort()) {
  const index = await stat(path.join(root, 'src', 'patterns', name, 'index.ts')).catch(() => null)
  if (index?.isFile()) patterns.push(name)
}
await writeFile(path.join(out, 'patterns.json'), `${JSON.stringify(patterns)}\n`)

const git = (...args) => {
  try {
    return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return ''
  }
}
const commit = git('rev-parse', '--short', 'HEAD')
// A build from a working copy with changes says so: the commit alone would not describe it.
const changed = commit && git('status', '--porcelain') !== ''
const { version } = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
await writeFile(path.join(out, 'build.json'), `${JSON.stringify({ version, commit: commit ? `${commit}${changed ? '+' : ''}` : null, built: new Date().toISOString() })}\n`)

console.log(`dist-desktop: main.cjs, preload.cjs, ${patterns.length} patterns, version ${version}${commit ? ` (${commit}${changed ? '+' : ''})` : ''}`)
