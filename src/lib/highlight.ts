import type { CodeLanguage } from '@/registry/types'

/**
 * Small, dependency-free syntax highlighter for the languages used in implementation examples
 * (TypeScript/TSX/JavaScript, CSS, HTML, JSON, shell). It tokenises with ordered sticky regular
 * expressions — accurate enough for documentation snippets, and a few kilobytes instead of a
 * full grammar engine.
 */

export type TokenType =
  | 'plain'
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'function'
  | 'type'
  | 'tag'
  | 'attr'
  | 'property'
  | 'variable'
  | 'selector'
  | 'punctuation'

export interface Token {
  type: TokenType
  value: string
}

type Rule = [RegExp, TokenType | ((match: string, source: string, index: number, tokens: Token[]) => TokenType)]

const JS_KEYWORDS =
  'const|let|var|function|return|if|else|for|while|do|import|from|export|default|type|interface|extends|implements|new|class|async|await|try|catch|finally|throw|of|in|as|typeof|keyof|instanceof|null|undefined|true|false|this|switch|case|break|continue|void|readonly|public|private|protected|enum|satisfies|delete|yield|static|get|set'

const jsRules = (jsx: boolean): Rule[] => [
  [/\/\/[^\n]*/y, 'comment'],
  [/\/\*[\s\S]*?\*\//y, 'comment'],
  [/`(?:\\[\s\S]|[^\\`])*`/y, 'string'],
  [/"(?:\\.|[^"\\\n])*"/y, 'string'],
  [/'(?:\\.|[^'\\\n])*'/y, 'string'],
  ...(jsx
    ? ([
        [
          /<\/?[A-Za-z][\w.:-]*/y,
          (_match: string, source: string, index: number) => {
            // Generic type arguments (useState<number>) follow an identifier; JSX does not.
            const before = source.slice(0, index).trimEnd().slice(-1)
            return /[\w$)\]]/.test(before) ? 'punctuation' : 'tag'
          },
        ],
        [/\/?>/y, 'punctuation'],
        [/[A-Za-z][\w-]*(?==[{"'])/y, 'attr'],
      ] as Rule[])
    : []),
  [/\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?\b/y, 'number'],
  [new RegExp(`\\b(?:${JS_KEYWORDS})\\b`, 'y'), 'keyword'],
  [/[A-Za-z_$][\w$]*(?=\s*\()/y, 'function'],
  [/\b[A-Z][\w$]*\b/y, 'type'],
  [/[A-Za-z_$][\w$]*(?=\s*:(?!:))/y, 'property'],
  [/[A-Za-z_$][\w$]*/y, 'plain'],
  [/[{}()[\];,.<>=+\-*/%!&|?:^~@]+/y, 'punctuation'],
  [/\s+/y, 'plain'],
]

const cssRules: Rule[] = [
  [/\/\*[\s\S]*?\*\//y, 'comment'],
  [/"(?:\\.|[^"\\\n])*"/y, 'string'],
  [/'(?:\\.|[^'\\\n])*'/y, 'string'],
  [/@[\w-]+/y, 'keyword'],
  [/--[\w-]+/y, 'variable'],
  [/[\w-]+(?=\s*:\s*[^{};]*[;}\n])/y, 'property'],
  [/#[0-9a-fA-F]{3,8}\b(?=[^{]*[;}])/y, 'number'],
  [/[.#][A-Za-z_-][\w-]*/y, 'selector'],
  [/::?[\w-]+/y, 'keyword'],
  [/-?(?:\d+\.?\d*|\.\d+)(?:px|ms|s|deg|turn|%|rem|em|vh|vw|svh|fr|ch)?\b%?/y, 'number'],
  [/[\w-]+(?=\()/y, 'function'],
  [/[\w-]+/y, 'plain'],
  [/[{}():;,>+~*=[\]/]/y, 'punctuation'],
  [/\s+/y, 'plain'],
]

const htmlRules: Rule[] = [
  [/<!--[\s\S]*?-->/y, 'comment'],
  [/<\/?[A-Za-z][\w-]*/y, 'tag'],
  [/\/?>/y, 'tag'],
  [/[A-Za-z_:][\w:.-]*(?==)/y, 'attr'],
  [/"[^"]*"/y, 'string'],
  [/'[^']*'/y, 'string'],
  [/[^<>"'=\s]+/y, 'plain'],
  [/=/y, 'punctuation'],
  [/\s+/y, 'plain'],
]

const jsonRules: Rule[] = [
  [/"(?:\\.|[^"\\])*"(?=\s*:)/y, 'property'],
  [/"(?:\\.|[^"\\])*"/y, 'string'],
  [/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/y, 'number'],
  [/\b(?:true|false|null)\b/y, 'keyword'],
  [/[{}[\],:]/y, 'punctuation'],
  [/\s+/y, 'plain'],
]

const bashRules: Rule[] = [
  [/#[^\n]*/y, 'comment'],
  [/"(?:\\.|[^"\\])*"/y, 'string'],
  [/'[^']*'/y, 'string'],
  [/--?[\w-]+/y, 'keyword'],
  [/\b(?:npm|npx|pnpm|bun|yarn|node|cd|git)\b/y, 'function'],
  [/[^\s"'#]+/y, 'plain'],
  [/\s+/y, 'plain'],
]

const RULES: Record<CodeLanguage, Rule[]> = {
  ts: jsRules(false),
  js: jsRules(false),
  tsx: jsRules(true),
  jsx: jsRules(true),
  css: cssRules,
  html: htmlRules,
  json: jsonRules,
  bash: bashRules,
}

export function tokenize(source: string, language: CodeLanguage): Token[] {
  const rules = RULES[language] ?? []
  const tokens: Token[] = []
  let index = 0
  outer: while (index < source.length) {
    for (const [regex, type] of rules) {
      regex.lastIndex = index
      const match = regex.exec(source)
      if (match && match[0].length > 0) {
        const value = match[0]
        const resolved = typeof type === 'function' ? type(value, source, index, tokens) : type
        const last = tokens[tokens.length - 1]
        if (last && last.type === resolved) last.value += value
        else tokens.push({ type: resolved, value })
        index += value.length
        continue outer
      }
    }
    const last = tokens[tokens.length - 1]
    if (last && last.type === 'plain') last.value += source[index]
    else tokens.push({ type: 'plain', value: source[index] })
    index++
  }
  return tokens
}
