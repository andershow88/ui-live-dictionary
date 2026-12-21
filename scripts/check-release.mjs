#!/usr/bin/env node
/**
 * Checks the packaged desktop application, the one people use (release/mac-arm64/UI Live Dictionary.app), and
 * the disk image that holds it:
 *
 *   what it says it is          name, identifier, version, the link it opens with, no permission it never asks for
 *   its signature and switches  signed locally and valid; not usable as Node, not open to a debugger, and it runs
 *                               its own unchanged package and nothing else
 *   what is in it               the two builds and nothing else; no key, no token, no home path, and nobody's
 *                               user name, computer name or e-mail address in any file
 *   that it works               it starts, shows the library, plays a demonstration and answers as the assistant
 *   that the switches hold      ELECTRON_RUN_AS_NODE, NODE_OPTIONS and --inspect change nothing, and it does not
 *                               start when it is asked for a debugging port
 *   what it left alone          the configuration folder and the profile of the person who runs the check
 *
 *   npm run app:check               everything
 *   npm run app:check -- --static   without starting the application
 *
 * Nothing here reads or changes what belongs to the person who uses the computer: every start has a home of its
 * own (ULD_TEST_HOME) and the scripted assistant (ASSISTANT_MOCK), and its window opens without taking the
 * keyboard, out of the way.
 *
 * One start is different, because it has to be: the application as people start it, asked for a debugging port,
 * which it must refuse (`refusesToBeDriven`). It gets no home of a test, since with one it may be driven. Its
 * HOME and its profile are still temporary folders, so a start that was not refused would find nothing of the
 * person either; it is ended after a few seconds.
 *
 * Whether all of this held is looked at in the end, from outside: the names, sizes and times of what lies in the
 * person's configuration folder are compared with what they were before. Nothing in it is opened.
 */
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, readlinkSync, rmSync, statSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import asar from '@electron/asar'
import { FuseV1Options, getCurrentFuseWire } from '@electron/fuses'
import { scan } from './check-secrets.mjs'

const root = path.resolve(import.meta.dirname, '..')
const manifest = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const PRODUCT = 'UI Live Dictionary'
const IDENTIFIER = 'local.ui-live-dictionary'
const SCHEME = 'ui-live-dictionary'
const application = path.join(root, 'release', 'mac-arm64', `${PRODUCT}.app`)
const executable = path.join(application, 'Contents', 'MacOS', PRODUCT)
const archive = path.join(application, 'Contents', 'Resources', 'app.asar')
const image = path.join(root, 'release', `${PRODUCT}-${manifest.version}-arm64.dmg`)
const staticOnly = process.argv.includes('--static')

let failures = 0
const ok = (what) => console.log(`  ok    ${what}`)
const fail = (what, detail = '') => {
  failures += 1
  console.log(`  FAIL  ${what}${detail ? `\n          ${String(detail).split('\n').join('\n          ')}` : ''}`)
}
/** One check: `test` returns nothing or throws; a thrown message is the reason. */
async function check(what, test) {
  try {
    await test()
    ok(what)
  } catch (error) {
    fail(what, error instanceof Error ? error.message : String(error))
  }
}
const expect = (condition, message) => {
  if (!condition) throw new Error(message)
}
const same = (actual, wanted, what) => expect(actual === wanted, `${what} is ${JSON.stringify(actual)}, expected ${JSON.stringify(wanted)}`)
const run = (command, args) => spawnSync(command, args, { encoding: 'utf8' })
const temporary = (name) => mkdtempSync(path.join(os.tmpdir(), `uld-check-${name}-`))
const sha256 = (data) => createHash('sha256').update(data).digest('hex')

function* filesBelow(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name)
    if (entry.isSymbolicLink()) continue
    if (entry.isDirectory()) yield* filesBelow(file)
    else if (entry.isFile()) yield file
  }
}

/**
 * What lies in a folder besides files and folders: links that lead out of it (or nowhere), and things that are
 * neither a file, a folder nor a link. The searches below read files and never follow a link, so a link that
 * leaves the folder would be a place nothing here has looked at. `allowed` names links that may leave it.
 */
function strangers(directory, allowed = {}) {
  const found = []
  const base = path.resolve(directory)
  const walk = (folder) => {
    for (const name of readdirSync(folder)) {
      const entry = path.join(folder, name)
      const relative = path.relative(base, entry)
      const kind = lstatSync(entry)
      if (kind.isSymbolicLink()) {
        const target = readlinkSync(entry)
        if (allowed[relative] === target) continue
        const leads = path.resolve(folder, target)
        if (path.isAbsolute(target)) found.push(`${relative}: a link with a whole path`)
        else if (leads !== base && !leads.startsWith(base + path.sep)) found.push(`${relative}: a link that leaves the folder`)
        else if (!existsSync(leads)) found.push(`${relative}: a link to nothing`)
      } else if (kind.isDirectory()) walk(entry)
      else if (!kind.isFile()) found.push(`${relative}: neither a file, a folder nor a link`)
    }
  }
  walk(base)
  return found
}

/**
 * What belongs to the person who runs this check, and what the application they use would write to: its
 * configuration folder (key file, usage ledger, the two settings of the desktop application) and its profile.
 * They are looked at from outside only: names, sizes and times. Nothing in them is opened.
 */
function personsFolders() {
  const home = os.userInfo().homedir
  return { configuration: path.join(home, '.config', 'ui-live-dictionary'), profile: path.join(home, 'Library', 'Application Support', PRODUCT) }
}

/** What a folder looks like from outside, or null when it does not exist. */
function lookOf(folder) {
  if (!existsSync(folder)) return null
  const lines = []
  const walk = (current) => {
    for (const name of readdirSync(current).sort()) {
      const entry = path.join(current, name)
      const kind = lstatSync(entry)
      lines.push(`${path.relative(folder, entry)}\t${kind.isDirectory() ? 'folder' : kind.size}\t${kind.isDirectory() ? '' : kind.mtimeMs}`)
      if (kind.isDirectory() && !kind.isSymbolicLink()) walk(entry)
    }
  }
  walk(folder)
  return lines.join('\n')
}

/**
 * What must not be in anything that is handed on: who built it and where. The values are read here and never
 * printed; a finding names the file and what kind of detail it is.
 */
function privateDetails() {
  const git = (key) => run('git', ['-C', root, 'config', key]).stdout?.trim() ?? ''
  const computer = os.hostname().replace(/\.local$/, '')
  const details = [
    ['the home folder', os.homedir()],
    ['the user name', os.userInfo().username],
    ['the name of the computer', computer],
    ['the name git signs commits with', git('user.name')],
    ['the e-mail address git signs commits with', git('user.email')],
    ['the folder of the project', root],
  ]
  // A short or everyday word would be found by chance in a program of this size.
  const usable = details.filter(([, value]) => value.length >= 6)
  const skipped = details.filter(([, value]) => value.length < 6).map(([kind]) => kind)
  console.log(`\nLooking for: ${usable.map(([kind]) => kind).join(', ')}${skipped.length ? `\nNot looked for (missing, or too short to tell from chance): ${skipped.join(', ')}` : ''}`)
  return usable.map(([kind, value]) => ({ kind, bytes: Buffer.from(value, 'utf8'), wide: Buffer.from(value, 'utf16le') }))
}

/**
 * "Nothing found" is only worth something from a search that finds. Before anything is searched, the two
 * searches are tried on files made for it: each detail once as plain text and once as the system writes text
 * into its own files, and a line that looks like a key.
 */
async function searchesFind(details) {
  console.log('\nThe search itself')
  const samples = temporary('samples')
  try {
    details.forEach((detail, index) => {
      writeFileSync(path.join(samples, `plain-${index}.bin`), Buffer.concat([Buffer.from('before '), detail.bytes, Buffer.from(' after')]))
      writeFileSync(path.join(samples, `wide-${index}.bin`), Buffer.concat([Buffer.from([0, 1, 2]), detail.wide, Buffer.from([3, 4])]))
    })
    writeFileSync(path.join(samples, 'clean.txt'), 'Nothing private in this file.\n')
    await check(`finds each of the ${details.length} details, as plain text and as wide characters, and nothing in a clean file`, () => {
      const found = findPrivateDetails(samples, details)
      expect(details.length > 0, 'there is nothing to look for')
      // One detail can contain another (the home folder holds the user name), so a file may be named more than once.
      details.forEach((detail, index) => {
        for (const file of [`plain-${index}.bin`, `wide-${index}.bin`]) expect(found.includes(`${file}: ${detail.kind}`), `${detail.kind} was not found in ${file}`)
      })
      expect(!found.some((entry) => entry.startsWith('clean.txt')), 'a clean file was reported')
    })
    await check('finds a link that leaves a folder, a link to nothing and a thing that is no file', () => {
      const folder = path.join(samples, 'links')
      mkdirSync(path.join(folder, 'inside'), { recursive: true })
      writeFileSync(path.join(folder, 'inside', 'file.txt'), 'a file\n')
      expect(strangers(folder).length === 0, 'a folder of files was reported')
      spawnSync('ln', ['-s', 'inside/file.txt', path.join(folder, 'stays')])
      spawnSync('ln', ['-s', '../inside', path.join(folder, 'inside', 'around')])
      expect(strangers(folder).length === 0, `links that stay inside were reported: ${strangers(folder).join(', ')}`)
      spawnSync('ln', ['-s', '../clean.txt', path.join(folder, 'leaves')])
      spawnSync('ln', ['-s', path.join(samples, 'clean.txt'), path.join(folder, 'whole')])
      spawnSync('ln', ['-s', 'inside/missing.txt', path.join(folder, 'nowhere')])
      spawnSync('mkfifo', [path.join(folder, 'pipe')])
      const found = strangers(folder).sort()
      same(found.join(' | '), ['leaves: a link that leaves the folder', 'nowhere: a link to nothing', 'pipe: neither a file, a folder nor a link', 'whole: a link with a whole path'].join(' | '), 'what was found')
      // A link that is expected is named with where it leads, and only then it passes.
      same(strangers(folder, { whole: path.join(samples, 'clean.txt') }).length, 3, 'the number found when one link is expected')
      same(strangers(folder, { whole: '/somewhere/else' }).length, 4, 'the number found when the link leads elsewhere than expected')
    })
    await check('finds a line that looks like a key, and a home path', () => {
      // Put together here, so that this file never holds anything that looks like a secret.
      const key = ['sk', 'ant', 'api03', 'Aa1'.repeat(20)].join('-')
      const rules = scan('sample.js', `const key = '${key}'\nconst file = '${['', 'Users', 'somebody', 'project', 'file.ts'].join('/')}'\n`).map((finding) => finding.rule)
      expect(rules.includes('Anthropic API key'), 'the key was not found')
      expect(rules.includes('absolute home path'), 'the home path was not found')
      expect(scan('sample.js', 'const title = "Nothing private"\n').length === 0, 'a clean line was reported')
    })
  } finally {
    rmSync(samples, { recursive: true, force: true })
  }
}

function findPrivateDetails(directory, details) {
  const found = []
  for (const file of filesBelow(directory)) {
    const content = readFileSync(file)
    for (const detail of details) {
      if (content.includes(detail.bytes) || content.includes(detail.wide)) found.push(`${path.relative(directory, file)}: ${detail.kind}`)
    }
  }
  return found
}

/* ——— What it says it is ——— */

async function identity() {
  console.log('\nWhat it says it is')
  const info = JSON.parse(execFileSync('plutil', ['-convert', 'json', '-o', '-', path.join(application, 'Contents', 'Info.plist')], { encoding: 'utf8' }))
  await check('name, identifier and version', () => {
    same(info.CFBundleName, PRODUCT, 'the name')
    same(info.CFBundleDisplayName, PRODUCT, 'the display name')
    same(info.CFBundleIdentifier, IDENTIFIER, 'the identifier')
    same(info.CFBundleShortVersionString, manifest.version, 'the version')
    same(info.LSApplicationCategoryType, 'public.app-category.developer-tools', 'the category')
  })
  await check(`opens links that start with ${SCHEME}://`, () => {
    const schemes = (info.CFBundleURLTypes ?? []).flatMap((type) => type.CFBundleURLSchemes ?? [])
    expect(schemes.length === 1 && schemes[0] === SCHEME, `the schemes are ${JSON.stringify(schemes)}`)
  })
  await check('claims no permission it never asks for (camera, microphone, Bluetooth, audio capture)', () => {
    const claimed = Object.keys(info).filter((key) => key.endsWith('UsageDescription'))
    expect(claimed.length === 0, `claimed: ${claimed.join(', ')}`)
  })
  await check('claims no exception from the system’s rules for connections', () => {
    expect(info.NSAppTransportSecurity === undefined, `it claims ${JSON.stringify(info.NSAppTransportSecurity)}`)
  })
  await check('has its icon', () => {
    const icon = path.join(application, 'Contents', 'Resources', info.CFBundleIconFile ?? '')
    expect(info.CFBundleIconFile && existsSync(icon), 'the icon file is missing')
    same(sha256(readFileSync(icon)), sha256(readFileSync(path.join(root, 'desktop', 'resources', 'icon.icns'))), 'the icon')
  })
  return info
}

/* ——— Its signature and switches ——— */

async function hardening(info) {
  console.log('\nIts signature and switches')
  await check('the signature is valid', () => {
    const verified = run('codesign', ['--verify', '--deep', '--strict', application])
    expect(verified.status === 0, verified.stderr.trim())
  })
  await check('it is signed locally, in nobody’s name', () => {
    const described = run('codesign', ['-dvv', application]).stderr
    expect(/^Signature=adhoc$/m.test(described), 'the signature is not a local one')
    expect(/^TeamIdentifier=not set$/m.test(described), 'the signature names a team')
    expect(new RegExp(`^Identifier=${IDENTIFIER.replaceAll('.', '\\.')}$`, 'm').test(described), 'the signature is for another identifier')
    expect(!/^Authority=/m.test(described), 'the signature names a certificate')
  })
  const wire = await getCurrentFuseWire(application)
  const ENABLED = 49
  const DISABLED = 48
  const wanted = [
    [FuseV1Options.RunAsNode, DISABLED, 'it cannot be used as Node (ELECTRON_RUN_AS_NODE)'],
    [FuseV1Options.EnableNodeOptionsEnvironmentVariable, DISABLED, 'it ignores NODE_OPTIONS'],
    [FuseV1Options.EnableNodeCliInspectArguments, DISABLED, 'no debugger attaches to it (--inspect)'],
    [FuseV1Options.OnlyLoadAppFromAsar, ENABLED, 'it runs its own package and no other'],
    [FuseV1Options.EnableEmbeddedAsarIntegrityValidation, ENABLED, 'it checks that its package is unchanged'],
    [FuseV1Options.GrantFileProtocolExtraPrivileges, DISABLED, 'pages from file:// get nothing extra'],
  ]
  for (const [fuse, state, what] of wanted) await check(what, () => same(wire[fuse], state, `the switch ${FuseV1Options[fuse]}`))
  await check('the package is the one the application expects', () => {
    const integrity = info.ElectronAsarIntegrity?.['Resources/app.asar']
    expect(integrity?.algorithm === 'SHA256' && typeof integrity.hash === 'string', 'the application names no checksum for its package')
    same(integrity.hash, sha256(asar.getRawHeader(archive).headerString), 'the checksum of the package')
  })
}

/* ——— What is in it ——— */

async function contents(details) {
  console.log('\nWhat is in it')
  const entries = asar.listPackage(archive).map((entry) => entry.replaceAll('\\', '/'))
  await check('the two builds and nothing else', () => {
    const strange = entries.filter((entry) => !(entry === '/package.json' || entry === '/dist' || entry.startsWith('/dist/') || entry === '/dist-desktop' || entry.startsWith('/dist-desktop/')))
    expect(strange.length === 0, `unexpected: ${strange.slice(0, 8).join(', ')}`)
    // The programs of the application, and the parts of them that are loaded when they are needed.
    const programs = ['/dist-desktop/build.json', '/dist-desktop/main.cjs', '/dist-desktop/patterns.json', '/dist-desktop/preload.cjs']
    for (const program of programs) expect(entries.includes(program), `${program} is missing`)
    const others = entries.filter((entry) => entry.startsWith('/dist-desktop/') && !programs.includes(entry) && entry !== '/dist-desktop/assets' && !/^\/dist-desktop\/assets\/[\w.-]+\.cjs$/.test(entry))
    expect(others.length === 0, `unexpected programs: ${others.slice(0, 8).join(', ')}`)
    const unwanted = entries.filter((entry) => /node_modules|\.map$|(^|\/)\.env|\.rtf$|\.git(\/|$)|\.DS_Store$|test-entry/.test(entry))
    expect(unwanted.length === 0, `unwanted: ${unwanted.slice(0, 8).join(', ')}`)
    expect(entries.includes('/dist/index.html'), 'the page is missing')
  })
  const unpacked = temporary('package')
  try {
    asar.extractAll(archive, unpacked)
    await check('it starts with the application, not with the entry for the tests', () => same(JSON.parse(readFileSync(path.join(unpacked, 'package.json'), 'utf8')).main, 'dist-desktop/main.cjs', 'the entry'))
    await check('it is the build of this working copy', () => {
      let compared = 0
      for (const file of filesBelow(unpacked)) {
        const relative = path.relative(unpacked, file)
        // electron-builder writes its own package.json (without scripts and development dependencies).
        if (relative === 'package.json') continue
        expect(existsSync(path.join(root, relative)), `${relative} is in the package but not in the project: build and package again`)
        same(sha256(readFileSync(file)), sha256(readFileSync(path.join(root, relative))), relative)
        compared += 1
      }
      expect(compared > 100, `only ${compared} files were compared`)
    })
    await check('no key, no token and no home path in any file of the package', () => {
      const findings = []
      let files = 0
      for (const file of filesBelow(unpacked)) {
        files += 1
        const content = readFileSync(file)
        const relative = path.relative(unpacked, file)
        findings.push(...scan(relative, content.subarray(0, 8000).includes(0) ? null : content.toString('utf8')))
      }
      expect(files > 100, `only ${files} files were read`)
      expect(findings.length === 0, findings.slice(0, 12).map((finding) => `${finding.path}${finding.line ? `:${finding.line}` : ''}  ${finding.rule}${finding.excerpt ? `  [${finding.excerpt}]` : ''}`).join('\n'))
    })
    await check('nobody’s user name, computer name, e-mail address or folder in the package', () => {
      const found = findPrivateDetails(unpacked, details)
      expect(found.length === 0, found.slice(0, 12).join('\n'))
    })
  } finally {
    rmSync(unpacked, { recursive: true, force: true })
  }
  await check('…and in no other file of the application', () => {
    const found = findPrivateDetails(application, details)
    expect(found.length === 0, found.slice(0, 12).join('\n'))
  })
  await check('every link in the application leads to something inside it, and it holds nothing but files, folders and such links', () => {
    const found = strangers(application)
    expect(found.length === 0, found.slice(0, 12).join('\n'))
  })
  return entries
}

/* ——— The disk image ——— */

async function diskImage(details) {
  console.log('\nThe disk image')
  if (!existsSync(image)) return fail('the disk image exists', `${path.relative(root, image)} is missing`)
  ok(`${path.relative(root, image)} (${Math.round(statSync(image).size / 1024 / 1024)} MB)`)
  const mount = path.join(temporary('image'), 'volume')
  mkdirSync(mount)
  // Attached where nobody looks: not shown in the Finder, not opened, read only.
  const attached = run('hdiutil', ['attach', image, '-nobrowse', '-readonly', '-noautoopen', '-mountpoint', mount])
  if (attached.status !== 0) return fail('the disk image opens', attached.stderr.trim())
  try {
    const copy = path.join(mount, `${PRODUCT}.app`)
    await check('it holds the application, with a valid signature', () => {
      expect(existsSync(copy), 'the application is not in the image')
      const verified = run('codesign', ['--verify', '--deep', '--strict', copy])
      expect(verified.status === 0, verified.stderr.trim())
    })
    await check('the application in it is the one that was checked above', () => {
      for (const file of ['Contents/Resources/app.asar', 'Contents/Info.plist', `Contents/MacOS/${PRODUCT}`]) same(sha256(readFileSync(path.join(copy, file))), sha256(readFileSync(path.join(application, file))), file)
    })
    await check('the one link that leaves the image is the one to the Applications folder', () => {
      const found = strangers(mount, { Applications: '/Applications' })
      expect(found.length === 0, found.slice(0, 12).join('\n'))
    })
    await check('nobody’s user name, computer name, e-mail address or folder in the image', () => {
      const found = findPrivateDetails(mount, details)
      expect(found.length === 0, found.slice(0, 12).join('\n'))
      // What the image file says about itself, outside the files it holds.
      const raw = readFileSync(image)
      const named = details.filter((detail) => raw.includes(detail.bytes) || raw.includes(detail.wide)).map((detail) => detail.kind)
      expect(named.length === 0, `the image file itself names ${named.join(', ')}`)
    })
  } finally {
    // The folder the image was opened in is removed once the image is closed, and only then: nothing is ever
    // deleted in a place where the image still is.
    let detached = run('hdiutil', ['detach', mount])
    if (detached.status !== 0) detached = run('hdiutil', ['detach', mount, '-force'])
    if (detached.status === 0) rmSync(path.dirname(mount), { recursive: true, force: true })
    else fail('the disk image is closed again', `${(detached.stderr || detached.stdout || '').trim()}\nIt is still open at ${mount}. Close it with: hdiutil detach "${mount}"`)
  }
}

/* ——— Starting it ——— */

/**
 * Starts the application with a home of its own. `ready` resolves with the address at which its window can be
 * asked (remote debugging, which the application allows only when it has a test home).
 */
function start({ args = [], env = {} } = {}) {
  const home = temporary('home')
  // ULD_TEST_HOME is what the application goes by. HOME and --user-data-dir say the same once more, in the words
  // of the system and of the browser engine: should the application ever stop listening to the first, it still
  // would not find the folders of the person who runs this check.
  const child = spawn(executable, [...args, '--remote-debugging-port=0', `--user-data-dir=${path.join(home, 'profile')}`], {
    env: { PATH: process.env.PATH, TMPDIR: process.env.TMPDIR, LANG: process.env.LANG, ...env, HOME: home, ULD_TEST_HOME: home, ASSISTANT_MOCK: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let output = ''
  let exited = false
  const ready = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('the application did not start within 30 seconds')), 30_000)
    const read = (chunk) => {
      output += chunk
      const match = /DevTools listening on (ws:\/\/[^\s]+)/.exec(output)
      if (match) {
        clearTimeout(timer)
        resolve(new URL(match[1]).port)
      }
    }
    child.stdout.setEncoding('utf8').on('data', read)
    child.stderr.setEncoding('utf8').on('data', read)
    child.on('exit', (code, signal) => {
      exited = true
      clearTimeout(timer)
      reject(new Error(`the application ended before its window could be asked (${signal ?? `exit code ${code}`})`))
    })
  })
  // A start that is stopped on purpose is not a failure of `ready`.
  ready.catch(() => undefined)
  const stop = async () => {
    if (!exited) {
      const gone = new Promise((resolve) => child.once('exit', resolve))
      child.kill('SIGTERM')
      const timer = setTimeout(() => child.kill('SIGKILL'), 5000)
      await gone
      clearTimeout(timer)
    }
    rmSync(home, { recursive: true, force: true })
  }
  return { child, home, ready, stop, output: () => output, exited: () => exited }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** The page in the window, asked through the debugging port. */
async function windowOf(port) {
  let target
  for (let attempt = 0; attempt < 100 && !target; attempt += 1) {
    const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((response) => response.json(), () => [])
    target = targets.find((entry) => entry.type === 'page' && String(entry.url).startsWith(`${SCHEME}://app`))
    if (!target) await sleep(100)
  }
  expect(target, 'the application opened no window with its page')
  const socket = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true })
    socket.addEventListener('error', () => reject(new Error('the window could not be asked')), { once: true })
  })
  let sent = 0
  const waiting = new Map()
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data)
    const entry = waiting.get(message.id)
    if (!entry) return
    waiting.delete(message.id)
    if (message.error) entry.reject(new Error(message.error.message))
    else entry.resolve(message.result)
  })
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      sent += 1
      waiting.set(sent, { resolve, reject })
      socket.send(JSON.stringify({ id: sent, method, params }))
    })
  /** Evaluates an expression in the page; a promise is awaited. */
  const ask = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    return result.value
  }
  const until = async (expression, what, timeout = 20_000) => {
    const end = Date.now() + timeout
    for (;;) {
      const value = await ask(expression).catch(() => false)
      if (value) return value
      if (Date.now() > end) throw new Error(`waited in vain for ${what}`)
      await sleep(100)
    }
  }
  return { ask, until, close: () => socket.close() }
}

async function works(entries) {
  console.log('\nThat it works')
  const patterns = JSON.parse(asar.extractFile(archive, 'dist-desktop/patterns.json').toString('utf8'))
  const build = JSON.parse(asar.extractFile(archive, 'dist-desktop/build.json').toString('utf8'))
  expect(entries.length > 0 && patterns.length > 0, 'the package lists no patterns')
  const running = start()
  try {
    const port = await running.ready
    const page = await windowOf(port)
    await check(`it starts and shows the library with its ${patterns.length} patterns`, async () => {
      await page.until(`document.querySelectorAll('main a[href^="/patterns/"]').length > 0`, 'the library')
      same(await page.ask('location.origin'), `${SCHEME}://app`, 'the address of the page')
      same(await page.ask(`new Set([...document.querySelectorAll('main a[href^="/patterns/"]')].map((a) => a.getAttribute('href').split('?')[0])).size`), patterns.length, 'the number of patterns shown')
    })
    await check('the window knows the application around it, and nothing of the computer', async () => {
      same(await page.ask('document.documentElement.dataset.desktop'), 'mac', 'the mark of the desktop application')
      const told = JSON.parse(await page.ask('JSON.stringify(window.uldDesktop.build)'))
      for (const key of ['version', 'commit', 'built']) same(told?.[key], build[key], `the ${key} the window was told`)
      same(build.version, manifest.version, 'the version of the build')
      same(await page.ask('[typeof require, typeof process, typeof module, typeof Buffer].join()'), 'undefined,undefined,undefined,undefined', 'what the page can reach of Node')
    })
    await check('the assistant answers inside the application (scripted here), and only the application is answered', async () => {
      const status = JSON.parse(await page.ask(`fetch('/api/assistant/status', { headers: { 'x-assistant-client': 'ui-live-dictionary' } }).then((r) => r.text())`))
      expect(status.ok === true && status.mock === true, `the status is ${JSON.stringify(status)}`)
      const refused = await page.ask(`fetch('/api/assistant/status').then((r) => r.status)`)
      expect(refused === 403 || refused === 404, `a request without the application's mark got ${refused}`)
    })
    await check('it reaches nothing outside itself', async () => {
      same(await page.ask(`fetch('https://example.com/').then(() => 'reached', () => 'refused')`), 'refused', 'a request to the web')
    })
    await check('a demonstration plays', async () => {
      const slug = patterns.includes('tooltip') ? 'tooltip' : patterns[0]
      // Loads the page anew at the address of a pattern, as a link that opens the application does.
      await page.ask(`void (location.href = '${SCHEME}://app/patterns/${slug}')`).catch(() => undefined)
      await page.until(`!!document.querySelector('[data-stage-size="stage"] [data-demo-root]') && !!document.querySelector('[data-testid="primary-play"]')`, 'the stage of the pattern and its play button')
      // A demonstration at rest has done nothing yet and stands at 0: it runs once Play is pressed.
      same(await page.ask(`document.querySelector('[data-stage-size="stage"]').getAttribute('data-status')`), 'idle', 'the state of the demonstration before Play')
      await page.ask(`void document.querySelector('[data-testid="primary-play"]').click()`)
      await page.until(`document.querySelector('[data-stage-size="stage"]')?.getAttribute('data-status') === 'playing'`, 'the demonstration to start')
      await page.until(`Number(document.querySelector('[data-stage-size="stage"]')?.getAttribute('data-progress')) > 0`, 'the demonstration to move on')
    })
    await check('its profile is in the home it was given', () => {
      expect(existsSync(path.join(running.home, 'profile', 'Local Storage')), 'the profile is not in the home it was given')
    })
    page.close()
  } catch (error) {
    fail('it starts', `${error instanceof Error ? error.message : error}\n${running.output().split('\n').slice(-6).join('\n')}`)
  } finally {
    await running.stop()
  }
}

async function switchesHold() {
  console.log('\nThat the switches hold')
  await check('--inspect opens no door for a debugger, and neither does the signal for it', async () => {
    const running = start({ args: ['--inspect=0'] })
    try {
      await running.ready
      expect(!/Debugger listening/.test(running.output()), 'a debugger could attach')
      running.child.kill('SIGUSR1')
      await sleep(1500)
      expect(!/Debugger listening/.test(running.output()), 'a debugger could attach after the signal')
    } finally {
      await running.stop()
    }
  })
  await check('ELECTRON_RUN_AS_NODE does not turn it into Node', async () => {
    const work = temporary('node')
    const marker = path.join(work, 'ran-as-node')
    const running = start({ args: ['-e', `require('fs').writeFileSync(${JSON.stringify(marker)}, 'x')`], env: { ELECTRON_RUN_AS_NODE: '1' } })
    try {
      // As Node it would run the script and end; as the application it starts and can be asked.
      await running.ready
      expect(!existsSync(marker), 'it ran a script as Node')
    } finally {
      await running.stop()
      rmSync(work, { recursive: true, force: true })
    }
  })
  await check('NODE_OPTIONS loads nothing into it', async () => {
    const work = temporary('options')
    const marker = path.join(work, 'loaded')
    const script = path.join(work, 'load.cjs')
    writeFileSync(script, `require('fs').writeFileSync(${JSON.stringify(marker)}, 'x')\n`)
    const running = start({ env: { NODE_OPTIONS: `--require ${script}` } })
    try {
      await running.ready
      expect(!existsSync(marker), 'it loaded a script named in NODE_OPTIONS')
    } finally {
      await running.stop()
      rmSync(work, { recursive: true, force: true })
    }
  })
}

/**
 * The application as people start it: no home of a test, and so no way to drive it. Asked for a debugging port,
 * it does not start. Its HOME and its profile are temporary folders all the same (see the top of this file).
 */
async function refusesToBeDriven() {
  for (const asked of ['--remote-debugging-port=0', '--remote-debugging-pipe']) {
    await check(`it does not start when it is asked for a debugging port (${asked.split('=')[0]})`, async () => {
      const home = temporary('person')
      const profile = path.join(home, 'profile')
      const child = spawn(executable, [asked, `--user-data-dir=${profile}`], { env: { PATH: process.env.PATH, TMPDIR: process.env.TMPDIR, LANG: process.env.LANG, HOME: home }, stdio: ['ignore', 'pipe', 'pipe'] })
      let output = ''
      child.stdout.setEncoding('utf8').on('data', (chunk) => (output += chunk))
      child.stderr.setEncoding('utf8').on('data', (chunk) => (output += chunk))
      try {
        const ended = new Promise((resolve) => child.once('exit', (code, signal) => resolve(signal ?? code)))
        const outcome = await Promise.race([ended, sleep(20_000).then(() => 'still running')])
        if (outcome === 'still running') {
          child.kill('SIGKILL')
          await ended
        }
        expect(outcome === 1, `it ${outcome === 'still running' ? 'was still running after 20 seconds' : `ended with ${outcome}`}\n${output.split('\n').slice(-6).join('\n')}`)
        expect(/does not start with a debugging port/.test(output), 'it did not say why it ended')
        expect(!/DevTools listening/.test(output), 'it opened a debugging port')
        expect(!existsSync(path.join(profile, 'DevToolsActivePort')), 'it noted a debugging port in its profile')
        // It ended before the application in it began: nothing was stored, and no configuration folder was made.
        expect(!existsSync(path.join(profile, 'Local Storage')) && !existsSync(path.join(profile, 'window.json')), 'the application in it had started')
        expect(!existsSync(path.join(home, '.config')), 'it made a configuration folder')
      } finally {
        rmSync(home, { recursive: true, force: true })
      }
    })
  }
}

/* ——— What it left alone ——— */

function leftAlone(before) {
  console.log('\nWhat it left alone')
  const folders = personsFolders()
  const now = { configuration: lookOf(folders.configuration), profile: lookOf(folders.profile) }
  if (now.configuration === before.configuration) ok('the configuration folder of the person who runs this check is as it was (names, sizes and times; nothing in it was opened)')
  else fail('the configuration folder of the person who runs this check is as it was', 'It changed while this check ran. If you used the application or its assistant meanwhile, run the check again.')
  // A profile that is in use changes all the time: only one that did not exist says something.
  if (before.profile !== null) console.log('  note  the profile of the installed application exists and may be in use: it was not compared')
  else if (now.profile === null) ok('no profile of the installed application was made')
  else fail('no profile of the installed application was made', 'There was none before this check, and there is one now.')
}

/* ——— */

if (!existsSync(executable) || !existsSync(archive)) {
  console.error(`${path.relative(root, application)} is missing. Build it with "npm run app:build".`)
  process.exit(1)
}
console.log(`Checking ${path.relative(root, application)}`)
const before = { configuration: lookOf(personsFolders().configuration), profile: lookOf(personsFolders().profile) }
const details = privateDetails()
await searchesFind(details)
const info = await identity()
await hardening(info)
const entries = await contents(details)
await diskImage(details)
if (!staticOnly) {
  try {
    await works(entries)
    await switchesHold()
    await refusesToBeDriven()
  } finally {
    // Starting it put this copy on the system's list of applications; the copy that opens links is the installed one.
    spawnSync('/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister', ['-u', application], { stdio: 'ignore' })
  }
}
leftAlone(before)
console.log(failures ? `\n${failures} check(s) failed.` : '\nEverything holds.')
process.exit(failures ? 1 : 0)
