#!/usr/bin/env node
/**
 * Keeps secrets and private details out of the repository.
 *
 *   node scripts/check-secrets.mjs              every file git tracks or would add (ignored files are skipped)
 *   node scripts/check-secrets.mjs --staged     only what is staged for the next commit (used by .githooks/pre-commit)
 *   node scripts/check-secrets.mjs --self-test  checks the rules themselves against generated samples
 *
 * It looks for API keys and tokens, private key blocks, environment files, values assigned to secret-looking
 * names, and absolute home paths. A finding is reported by file and line with the secret masked; the exit
 * code is 1 when anything was found. It reads files only and changes nothing.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

/** Files that must never be committed, whatever they contain. */
const FORBIDDEN_FILES = [
  { test: /(^|\/)\.env(\.(?!example$)[^/]*)?$/, why: 'an environment file (only .env.example may be committed)' },
  { test: /(^|\/)(id_rsa|id_dsa|id_ecdsa|id_ed25519)$/, why: 'a private SSH key' },
  { test: /\.(pem|p12|pfx|keystore|jks)$/i, why: 'a key or certificate store' },
  { test: /(^|\/)assistant\.json$/, why: 'the name of the assistant’s key file' },
  { test: /(^|\/)(credentials|secrets)\.(json|ya?ml|toml)$/i, why: 'a credentials file' },
]

/** Text that is a secret or a private detail wherever it stands. */
const RULES = [
  { name: 'Anthropic API key', test: /sk-ant-[A-Za-z0-9_-]{16,}/g },
  { name: 'OpenAI-style API key', test: /\bsk-(?:proj|svcacct|admin)-[A-Za-z0-9_-]{32,}|\bsk-[A-Za-z0-9]{32,}\b/g },
  { name: 'GitHub token', test: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{30,}\b/g },
  { name: 'AWS access key id', test: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g },
  { name: 'Google API key', test: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { name: 'Google OAuth client secret', test: /\bGOCSPX-[A-Za-z0-9_-]{20,}/g },
  { name: 'Slack token', test: /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/g },
  { name: 'Slack webhook address', test: /\bhooks\.slack\.com\/services\/T[A-Z0-9]+\/B[A-Z0-9]+\/[A-Za-z0-9]{16,}/g },
  { name: 'npm token', test: /\bnpm_[A-Za-z0-9]{36}\b/g },
  { name: 'SendGrid API key', test: /\bSG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}(?![A-Za-z0-9_-])/g },
  { name: 'Stripe secret key', test: /\b[sr]k_live_[A-Za-z0-9]{16,}\b/g },
  { name: 'JSON Web Token', test: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g },
  { name: 'private key block', test: /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY(?: BLOCK)?-----/g },
  { name: 'credentials in a request header', test: /\b(?:Bearer|Basic)\s+([A-Za-z0-9._~+/-]{20,}=*)/g, accept: (match) => /[0-9]/.test(match[1]) && /[A-Za-z]/.test(match[1]) },
  { name: 'credentials inside a URL', test: /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"`]+:[^\s/@'"`]{3,}@[^\s'"`]+/gi },
  // A value assigned to a name that says it is secret: API_KEY=…, "token": "…", password: '…'.
  {
    name: 'value assigned to a secret-looking name',
    test: /\b[A-Za-z0-9_]*(?:API[_-]?KEY|SECRET|PASSWORD|PASSWD|TOKEN|PRIVATE[_-]?KEY)[A-Za-z0-9_]*["']?\s*[:=]\s*["']?([A-Za-z0-9+/_=.-]{20,})/gi,
    // A long word is not yet a secret: random-looking values mix letters and digits.
    accept: (match) => /[0-9]/.test(match[1]) && /[A-Za-z]/.test(match[1]) && !/^(?:process|import|env|options|config|context|settings|undefined|null|true|false)\b/i.test(match[1]),
  },
  { name: 'absolute home path', test: /(?:\/Users\/|\/home\/)[A-Za-z][A-Za-z0-9._-]+\/|[A-Za-z]:\\Users\\[A-Za-z][A-Za-z0-9._-]+\\/g, accept: (match) => !/\/(?:Users|home)\/(?:you|me|name|user|username|example|runner|node|shared)\//i.test(match[0]) },
]

const mask = (text) => (text.length <= 12 ? `${text.slice(0, 3)}…` : `${text.slice(0, 7)}…${text.slice(-2)} (${text.length} characters)`)

/** A very long line (a file without line breaks) in overlapping pieces: some rules take far too long for it as a whole. */
function* pieces(line, size = 4000, overlap = 600) {
  for (let start = 0; start === 0 || start + overlap < line.length; start += size) yield line.slice(start, start + size + overlap)
}

/** Findings in one text. `path` only decides the file-name rules. */
export function scan(path, text) {
  const findings = []
  for (const rule of FORBIDDEN_FILES) if (rule.test.test(path)) findings.push({ path, line: 0, rule: `forbidden file: ${rule.why}`, excerpt: '' })
  if (text === null) return findings
  const lines = text.split('\n')
  lines.forEach((line, index) => {
    const seen = new Set()
    for (const piece of pieces(line)) {
      for (const rule of RULES) {
        rule.test.lastIndex = 0
        for (const match of piece.matchAll(rule.test)) {
          if (rule.accept && !rule.accept(match)) continue
          const excerpt = mask(match[1] ?? match[0])
          // A secret where two pieces overlap is found in both.
          if (seen.has(`${rule.name} ${excerpt}`)) continue
          seen.add(`${rule.name} ${excerpt}`)
          findings.push({ path, line: index + 1, rule: rule.name, excerpt })
        }
      }
    }
  })
  return findings
}

const git = (args) => execFileSync('git', args, { encoding: 'buffer', maxBuffer: 256 * 1024 * 1024 })
const list = (args) => git(args).toString('utf8').split('\0').filter(Boolean)
const isBinary = (buffer) => buffer.subarray(0, 8000).includes(0)

function selfTest() {
  // Samples are assembled here so that this file never contains anything that looks like a real secret.
  const random = (length, alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789') => Array.from({ length }, (_, i) => alphabet[(i * 7 + 3) % alphabet.length]).join('')
  const must = [
    ['Anthropic API key', `const key = '${'sk-' + 'ant-api03-' + random(60)}'`],
    ['Anthropic API key', `ANTHROPIC_API_KEY=${'sk-' + 'ant-' + random(40)}`],
    ['OpenAI-style API key', `${'sk-' + random(48)}`],
    ['GitHub token', `${'gh' + 'p_' + random(36)}`],
    ['GitHub token', `${'github' + '_pat_' + random(40)}`],
    ['AWS access key id', `${'AK' + 'IA' + random(16, 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567')}`],
    ['Google API key', `${'AI' + 'za' + random(35)}`],
    ['Slack token', `${'xo' + 'xb-' + random(24, '0123456789')}`],
    ['OpenAI-style API key', `const key = "${'sk-' + 'proj-' + random(20)}-${random(24)}_${random(30)}"`],
    ['Google OAuth client secret', `${'GOC' + 'SPX-' + random(28)}`],
    ['Slack webhook address', `https://${'hooks.' + 'slack.com/services/'}T0${random(8, 'ABCDEFGH123')}/B0${random(8, 'ABCDEFGH123')}/${random(24)}`],
    ['npm token', `//registry.npmjs.org/:_authToken=${'np' + 'm_' + random(36)}`],
    ['SendGrid API key', `${'S' + 'G.' + random(22)}.${random(43)}`],
    ['private key block', `${'-----BEGIN ' + 'PGP PRIVATE KEY BLOCK-----'}`],
    ['private key block', `${'-----BEGIN ' + 'OPENSSH PRIVATE KEY-----'}`],
    ['credentials in a request header', `Authorization: ${'Bea' + 'rer '}${random(40)}`],
    ['value assigned to a secret-looking name', `TOKEN=${random(40)}`],
    // At the seam of two pieces of a line without breaks.
    ['Anthropic API key', `${'x '.repeat(1990)}${'sk-' + 'ant-api03-' + random(60)}${' x'.repeat(3000)}`],
    ['private key block', `${'-----BEGIN ' + 'RSA PRIVATE KEY-----'}`],
    ['private key block', `${'-----BEGIN ' + 'PRIVATE KEY-----'}`],
    ['credentials inside a URL', `https://${'someone'}:${'pass' + 'word1'}@github.com/owner/repo.git`],
    ['value assigned to a secret-looking name', `MY_SERVICE_API_KEY=${random(32)}`],
    ['value assigned to a secret-looking name', `"client_secret": "${random(40)}"`],
    ['absolute home path', `const file = '${'/Us' + 'ers/'}${'jane'}/projects/app/src/index.ts'`],
    ['absolute home path', `${'/ho' + 'me/'}${'jane'}/.config/app.json`],
  ]
  const mustNot = [
    "placeholder={'sk-ant-…'}",
    "data: { key: 'sk-ant-test' }",
    'ANTHROPIC_API_KEY=…',
    'const apiKey = process.env.ANTHROPIC_API_KEY',
    'apiKey: resolved.key,',
    'const API_KEY_PATTERN = /^sk-ant-/',
    'password: string',
    'https://github.com/owner/repo.git',
    'https://developer.mozilla.org/en-US/docs/Web/API/Popover_API',
    'the key file ~/.config/ui-live-dictionary/assistant.json',
    'cd /Users/you/projects/app',
    'transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1)',
    'aria-label="Secret key input"',
    'secret: boolean = false',
    "token: 'tooltip'",
    'maxTokens: 64000, thinkingTokens: record.thinking',
    'The bearer of a token is trusted.',
    'authToken: null, baseURL: address',
  ]
  let failed = 0
  for (const [rule, sample] of must) {
    const found = scan('sample.ts', sample).map((finding) => finding.rule)
    if (!found.includes(rule)) { failed += 1; console.error(`self-test: rule "${rule}" missed its sample`) }
  }
  for (const sample of mustNot) {
    const found = scan('sample.ts', sample)
    if (found.length) { failed += 1; console.error(`self-test: false alarm (${found.map((finding) => finding.rule).join(', ')}) for: ${sample}`) }
  }
  for (const [path, forbidden] of [['.env', true], ['.env.local', true], ['config/.env.production', true], ['.env.example', false], ['keys/server.pem', true], ['src/env.ts', false], ['docs/environment.md', false], ['id_rsa', true], ['src/features/assistant/store.ts', false]]) {
    const hit = scan(path, null).length > 0
    if (hit !== forbidden) { failed += 1; console.error(`self-test: ${path} should ${forbidden ? '' : 'not '}be a forbidden file`) }
  }
  console.log(failed ? `self-test: ${failed} failure(s)` : `self-test: ${must.length + mustNot.length + 9} samples behave as expected`)
  return failed === 0
}

function main() {
  const args = process.argv.slice(2)
  if (args.includes('--self-test')) process.exit(selfTest() ? 0 : 1)
  const staged = args.includes('--staged')
  const paths = staged ? list(['diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z']) : list(['ls-files', '--cached', '--others', '--exclude-standard', '-z'])
  const findings = []
  for (const path of paths) {
    let buffer
    try {
      // Staged: the content that would be committed, not the working copy.
      buffer = staged ? git(['show', `:${path}`]) : readFileSync(path)
    } catch {
      continue // deleted in the working copy, or a directory entry
    }
    findings.push(...scan(path, isBinary(buffer) ? null : buffer.toString('utf8')))
  }
  const scope = staged ? 'staged file(s)' : 'file(s) git tracks or would add'
  if (!findings.length) {
    console.log(`check-secrets: ${paths.length} ${scope} checked, nothing found.`)
    return
  }
  console.error(`check-secrets: ${findings.length} finding(s) in ${paths.length} ${scope}:\n`)
  for (const finding of findings) console.error(`  ${finding.path}${finding.line ? `:${finding.line}` : ''}  ${finding.rule}${finding.excerpt ? `  [${finding.excerpt}]` : ''}`)
  console.error('\nRemove the value (keep secrets in an ignored file such as .env.local, or outside the project) and try again.')
  console.error('If a key was ever committed or pushed, revoke it: removing it from the files does not make it secret again.')
  process.exit(1)
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('check-secrets.mjs')) main()
