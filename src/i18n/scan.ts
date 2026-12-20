/**
 * Static analysis for the translation tests (never imported by the application): finds the texts a source
 * file passes to the translator and the texts it shows without translating them.
 */
import ts from 'typescript'

export interface Finding {
  line: number
  text: string
}

export interface ScanResult {
  /** Dictionary keys used: `t('…')`, `t.n`, `t.c` (as `context|Text`), `t.rich`, `translate…`, `msg('…')`. */
  keys: Finding[]
  /** Script texts the stage translates: `b.caption`, `b.notice`, `b.mark` and Step Through titles/descriptions. */
  scriptKeys: Finding[]
  /** Text written directly into JSX or into a text attribute: must go through the translator. */
  raw: Finding[]
  /**
   * Text chosen inside a JSX expression without the translator: `{open ? 'Close' : 'Open'}`, `{count > 0 && 'Done'}`,
   * `aria-label={on ? 'On' : 'Off'}`. A bare `{'…'}` is the way to write text that must not be translated and is not reported.
   */
  expressions: Finding[]
  /**
   * String literals that read like text for people (see `isProse`) wherever they stand: in data arrays,
   * constants, arguments. A demonstration translates them where they are shown (`t(item.label)`), so each has to
   * be a catalogue key or be declared as kept.
   */
  prose: Finding[]
  /** Every string literal of the file (to find unused catalogue entries). */
  literals: Set<string>
}

/** Attributes whose value is read by people. */
const TEXT_ATTRIBUTES = new Set([
  'aria-label', 'aria-description', 'aria-roledescription', 'aria-valuetext', 'aria-placeholder', 'title', 'placeholder', 'alt',
  'label', 'description', 'tooltip', 'caption', 'hint', 'heading', 'subtitle', 'emptyLabel', 'text', 'summary', 'abbr',
])

const WORD = /[A-Za-zÀ-ÖØ-öø-ÿ]{2,}/

/** A text needs a translation when it contains a word: three letters or more, not all capitals (PDF, UTC, INV). */
export const hasWord = (text: string) => (text.match(/[A-Za-zÀ-ÖØ-öø-ÿ]{3,}/g) ?? []).some((word) => word !== word.toUpperCase())

/** `KeyboardEvent.key` values: key caps keep their short form in both languages. */
const KEY_NAMES = new Set(['Enter', 'Escape', 'Tab', 'Home', 'End', 'Delete', 'Backspace', 'Shift', 'Control', 'Meta', 'Alt', 'Insert', 'Space'])

/**
 * Reads like text for people and not like an identifier: one capitalised word ("Today") or several words that
 * start with a capital ("Last 7 days", "Version 2.4"). Class lists, CSS values, ids and camel-cased API names
 * ("ArrowDown") do not match.
 */
export function isProse(text: string): boolean {
  const trimmed = text.trim()
  if (!/^[A-ZÄÖÜ]/.test(trimmed)) return false
  if (/^[A-ZÄÖÜ][a-zäöüß]{2,}$/.test(trimmed)) return !KEY_NAMES.has(trimmed)
  return /\s/.test(trimmed) && hasWord(trimmed)
}

const EQUALITY = new Set([ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken])
const CHOICE = new Set([ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken])

/** Positions where a string is an identifier, never text: types, comparisons, `case`, property names, imports, plain attributes. */
function isIdentifierPosition(node: ts.Node): boolean {
  const parent = node.parent
  if (!parent) return false
  if (ts.isLiteralTypeNode(parent) || ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isCaseClause(parent) || ts.isJsxAttribute(parent)) return true
  if (ts.isBinaryExpression(parent) && EQUALITY.has(parent.operatorToken.kind)) return true
  if ((ts.isPropertyAssignment(parent) || ts.isPropertySignature(parent) || ts.isPropertyDeclaration(parent)) && parent.name === node) return true
  return ts.isElementAccessExpression(parent) && parent.argumentExpression === node
}

/** CSS and code shown as a value (`filter: blur(4px)`, `scale(1.2)`, `transform → none`) is not text to translate. */
const CODE = /[(){};=<>→]|^[a-z-]+:\s/

/**
 * Whether a string picked inside a JSX expression is text for people: capitalised text, or several lower-case
 * words. Single lower-case words (`open`, `ease-out`, `none`) are usually values and are left to the render check.
 */
const isShownText = (text: string) => !CODE.test(text) && (isProse(text) || (/\S\s+\S/.test(text.trim()) && hasWord(text)))

/** The literal parts of a template with `{…}` where it interpolates: `Showing ${n} results` → "Showing {…} results". */
const templateText = (node: ts.TemplateExpression) => node.head.text + node.templateSpans.map((span) => `{…}${span.literal.text}`).join('')

/** String literals an expression can evaluate to through `?:`, `&&`, `||` and `??`; a bare literal is left out. */
function chosenLiterals(node: ts.Expression, bare: boolean, found: Array<{ node: ts.Node; text: string }>) {
  if (ts.isParenthesizedExpression(node)) chosenLiterals(node.expression, bare, found)
  else if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    if (!bare) found.push({ node, text: node.text })
  } else if (ts.isTemplateExpression(node)) found.push({ node, text: templateText(node) })
  else if (ts.isConditionalExpression(node)) {
    chosenLiterals(node.whenTrue, false, found)
    chosenLiterals(node.whenFalse, false, found)
  } else if (ts.isBinaryExpression(node) && CHOICE.has(node.operatorToken.kind)) {
    if (node.operatorToken.kind !== ts.SyntaxKind.AmpersandAmpersandToken) chosenLiterals(node.left, false, found)
    chosenLiterals(node.right, false, found)
  }
}

function literalTexts(node: ts.Expression | undefined): string[] | null {
  if (!node) return null
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return [node.text]
  if (ts.isParenthesizedExpression(node)) return literalTexts(node.expression)
  if (ts.isConditionalExpression(node)) {
    const a = literalTexts(node.whenTrue)
    const b = literalTexts(node.whenFalse)
    return a && b ? [...a, ...b] : null
  }
  return null
}

export function scanSource(fileName: string, source: string): ScanResult {
  const file = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, fileName.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const result: ScanResult = { keys: [], scriptKeys: [], raw: [], expressions: [], prose: [], literals: new Set() }
  const lineOf = (node: ts.Node) => file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1
  const add = (list: Finding[], node: ts.Node, texts: string[] | null, prefix = '') => {
    for (const text of texts ?? []) list.push({ line: lineOf(node), text: prefix + text })
  }

  const visit = (node: ts.Node) => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      result.literals.add(node.text)
      if (isProse(node.text) && !isIdentifierPosition(node)) result.prose.push({ line: lineOf(node), text: node.text })
    } else if (ts.isTemplateExpression(node) && !ts.isTaggedTemplateExpression(node.parent) && isProse(templateText(node))) {
      result.prose.push({ line: lineOf(node), text: templateText(node) })
    }

    // Text picked inside a JSX expression: as a child, or as the value of a text attribute.
    const shown =
      ts.isJsxExpression(node) && node.expression
        ? ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent) || (ts.isJsxAttribute(node.parent) && ts.isIdentifier(node.parent.name) && TEXT_ATTRIBUTES.has(node.parent.name.text))
        : false
    if (shown) {
      const found: Array<{ node: ts.Node; text: string }> = []
      chosenLiterals((node as ts.JsxExpression).expression!, true, found)
      for (const literal of found) if (isShownText(literal.text.replaceAll('{…}', ' '))) result.expressions.push({ line: lineOf(literal.node), text: literal.text })
    }

    if (ts.isCallExpression(node)) {
      const callee = node.expression
      const [first, second, third] = node.arguments
      if (ts.isIdentifier(callee) && (callee.text === 't' || callee.text === 'translate' || callee.text === 'msg')) {
        add(result.keys, node, literalTexts(first))
      } else if (ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression)) {
        const owner = callee.expression.text
        const method = callee.name.text
        if (owner === 't' || owner === 'translate') {
          if (method === 'n') {
            add(result.keys, node, literalTexts(second))
            add(result.keys, node, literalTexts(third))
          } else if (method === 'c') {
            const context = literalTexts(first)
            if (context?.length === 1) add(result.keys, node, literalTexts(second), `${context[0]}|`)
          } else if (method === 'rich') {
            add(result.keys, node, literalTexts(first))
          }
        } else if (owner === 'b' && (method === 'caption' || method === 'notice' || method === 'mark')) {
          add(result.scriptKeys, node, literalTexts(first))
        }
      }
    }

    // Step Through definitions: { title: '…', description: '…' } inside `export const steps`.
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === 'steps' && node.initializer) {
      const collect = (inner: ts.Node) => {
        if (ts.isPropertyAssignment(inner) && ts.isIdentifier(inner.name) && (inner.name.text === 'title' || inner.name.text === 'description')) {
          add(result.scriptKeys, inner, literalTexts(inner.initializer))
        }
        ts.forEachChild(inner, collect)
      }
      collect(node.initializer)
    }

    if (ts.isJsxText(node) && WORD.test(node.text)) {
      result.raw.push({ line: lineOf(node), text: node.text.trim().replace(/\s+/g, ' ') })
    }
    if (ts.isJsxAttribute(node) && ts.isIdentifier(node.name) && TEXT_ATTRIBUTES.has(node.name.text) && node.initializer && ts.isStringLiteral(node.initializer)) {
      if (WORD.test(node.initializer.text)) result.raw.push({ line: lineOf(node), text: `${node.name.text}="${node.initializer.text}"` })
    }
    // "aria-label" and friends are JsxNamespacedName-free identifiers with a dash: TypeScript parses them as identifiers.
    ts.forEachChild(node, visit)
  }
  visit(file)
  return result
}

/** `{name}` placeholders and `<tag>` markup of a text, sorted: source and translation must agree. */
export function markers(text: string): string {
  return [...text.matchAll(/\{\w+\}|<\/?\w+\/?>/g)].map((match) => match[0]).sort().join(' ')
}
