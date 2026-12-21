#!/usr/bin/env node
/**
 * Packages the desktop application for this Mac (macOS, Apple Silicon) from what `npm run build` and
 * `npm run app:compile` produced:
 *
 *   release/mac-arm64/UI Live Dictionary.app          the application
 *   release/UI Live Dictionary-<version>-arm64.dmg    the same as a disk image
 *
 * With --test it packages the variant the automated tests drive:
 *
 *   release/test/mac-arm64/UI Live Dictionary Test.app
 *
 * It is the same application with one switch set the other way: a debugger may attach to it, which is how the
 * tests reach it. So that it can never be mistaken for the application or run as it, it has a name and an
 * identifier of its own, opens no links, and starts only with a home of its own (desktop/test-entry.cjs).
 *
 * The application is signed locally ("ad hoc"): it runs on this Mac without an Apple account. It is not signed
 * for distribution and not notarised, so another Mac would refuse to open it.
 */
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { Arch, Platform, build } from 'electron-builder'

const root = path.resolve(import.meta.dirname, '..')
const test = process.argv.includes('--test')
const product = test ? 'UI Live Dictionary Test' : 'UI Live Dictionary'
const output = test ? 'release/test' : 'release'

if (process.platform !== 'darwin' || process.arch !== 'arm64') {
  console.error('The desktop application is packaged on a Mac with Apple Silicon.')
  process.exit(1)
}
for (const file of ['dist/index.html', 'dist-desktop/main.cjs', 'dist-desktop/preload.cjs', 'dist-desktop/test-entry.cjs', 'dist-desktop/patterns.json', 'dist-desktop/build.json']) {
  if (!existsSync(path.join(root, file))) {
    console.error(`${file} is missing. Run "npm run app:build", which builds the application first.`)
    process.exit(1)
  }
}

// Never a certificate from the keychain: the signature is local, and no name goes into the application.
process.env.CSC_IDENTITY_AUTO_DISCOVERY = 'false'

/**
 * What the description of an Electron application says by default that it may ask for, and the exceptions from the
 * system's rules for connections it claims. This application asks for none of it (desktop/security.ts grants a page
 * nothing of the kind, and its window reaches no network), so it does not claim it either.
 */
const UNUSED_CLAIMS = ['NSCameraUsageDescription', 'NSMicrophoneUsageDescription', 'NSAudioCaptureUsageDescription', 'NSBluetoothAlwaysUsageDescription', 'NSBluetoothPeripheralUsageDescription', 'NSAppTransportSecurity']

/** @type {import('electron-builder').Configuration} */
const config = {
  appId: test ? 'local.ui-live-dictionary.test' : 'local.ui-live-dictionary',
  productName: product,
  copyright: 'UI Live Dictionary',
  directories: { output, buildResources: 'desktop/resources' },
  // The two builds and nothing else: both programs are bundled, so no package of node_modules is needed at run time.
  files: ['dist/**/*', 'dist-desktop/**/*', 'package.json', '!**/node_modules/**', ...(test ? [] : ['!dist-desktop/test-entry.cjs'])],
  // The variant for the tests starts through its own entry, which refuses to run without a test home.
  extraMetadata: test ? { main: 'dist-desktop/test-entry.cjs' } : undefined,
  asar: true,
  npmRebuild: false,
  nodeGypRebuild: false,
  publish: null,
  electronLanguages: ['en', 'de'],
  // A copied link (ui-live-dictionary://app/…) opens the application. The variant for the tests claims no links.
  protocols: test ? undefined : [{ name: 'UI Live Dictionary', schemes: ['ui-live-dictionary'], role: 'Viewer' }],
  mac: {
    target: test ? [{ target: 'dir', arch: ['arm64'] }] : [{ target: 'dir', arch: ['arm64'] }, { target: 'dmg', arch: ['arm64'] }],
    category: 'public.app-category.developer-tools',
    icon: 'desktop/resources/icon.icns',
    identity: '-',
    // The hardened runtime is for applications that Apple notarises; with a local signature it would refuse the frameworks.
    hardenedRuntime: false,
    gatekeeperAssess: false,
    darkModeSupport: true,
  },
  // No file for automatic updates beside the disk image: the application is updated by building it again.
  dmg: { sign: false, writeUpdateInfo: false },
  // Runs when the application is put together and before it is signed.
  afterPack: (context) => {
    const description = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.app`, 'Contents', 'Info.plist')
    for (const claim of UNUSED_CLAIMS) {
      try {
        execFileSync('plutil', ['-remove', claim, description], { stdio: 'ignore' })
      } catch {
        // This version of Electron does not claim it.
      }
    }
  },
  // What the packaged application refuses to be used for (https://github.com/electron/fuses).
  electronFuses: {
    // It is not a general-purpose Node: ELECTRON_RUN_AS_NODE and NODE_OPTIONS are ignored…
    runAsNode: false,
    enableNodeOptionsEnvironmentVariable: false,
    // …and no debugger attaches to it, except to the variant for the tests.
    enableNodeCliInspectArguments: test,
    // It runs its own, unchanged package and nothing else.
    onlyLoadAppFromAsar: true,
    enableEmbeddedAsarIntegrityValidation: true,
    // Pages from file:// get nothing extra: the application serves itself from its own protocol.
    grantFileProtocolExtraPrivileges: false,
  },
}

const targets = Platform.MAC.createTarget(test ? ['dir'] : ['dir', 'dmg'], Arch.arm64)
const artifacts = await build({ targets, config, projectDir: root, publish: 'never' })

const application = path.join(root, output, 'mac-arm64', `${product}.app`)
// The system notes every application it comes across and would open links with this copy in the build folder.
// The copy that opens links is the installed one, so this one is taken off the system's list again.
try {
  execFileSync('/System/Library/Frameworks/CoreServices.framework/Frameworks/LaunchServices.framework/Support/lsregister', ['-u', application], { stdio: 'ignore' })
} catch {
  // Not on the list, or the tool is not where it used to be: nothing to take off.
}

console.log(`\nPackaged${test ? ' (variant for the tests)' : ''}: ${path.relative(root, application)}`)
for (const artifact of artifacts) console.log(`  ${path.relative(root, artifact)}`)
