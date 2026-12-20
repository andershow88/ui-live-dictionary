import * as React from 'react'
import type { CodeLanguage } from '@/registry/types'
import { tokenize } from '@/lib/highlight'
import type { TokenType } from '@/lib/highlight'
import { cn } from '@/lib/utils'
import { CopyButton } from './misc'
import { useT } from '@/i18n'

const TOKEN_CLASS: Record<TokenType, string> = {
  plain: '',
  comment: 'text-[var(--code-comment)] italic',
  string: 'text-[var(--code-string)]',
  number: 'text-[var(--code-number)]',
  keyword: 'text-[var(--code-keyword)]',
  function: 'text-[var(--code-function)]',
  type: 'text-[var(--code-type)]',
  tag: 'text-[var(--code-tag)]',
  attr: 'text-[var(--code-attr)]',
  property: 'text-[var(--code-property)]',
  variable: 'text-[var(--code-variable)]',
  selector: 'text-[var(--code-function)]',
  punctuation: 'text-[var(--code-punctuation)]',
}

export const LANGUAGE_LABELS: Record<CodeLanguage, string> = {
  ts: 'TypeScript',
  tsx: 'TSX',
  js: 'JavaScript',
  jsx: 'JSX',
  css: 'CSS',
  html: 'HTML',
  json: 'JSON',
  bash: 'Shell',
}

export function HighlightedCode({ code, language }: { code: string; language: CodeLanguage }) {
  const tokens = React.useMemo(() => tokenize(code, language), [code, language])
  return (
    <code className="font-mono">
      {tokens.map((token, index) =>
        token.type === 'plain' ? (
          <React.Fragment key={index}>{token.value}</React.Fragment>
        ) : (
          <span key={index} className={TOKEN_CLASS[token.type]}>
            {token.value}
          </span>
        ),
      )}
    </code>
  )
}

/** Code block with syntax highlighting, language label and copy action. */
export function CodeBlock({
  code,
  language,
  title,
  className,
  maxHeight = 420,
  actions,
}: {
  code: string
  language: CodeLanguage
  title?: string
  className?: string
  maxHeight?: number
  actions?: React.ReactNode
}) {
  const t = useT()
  return (
    <div className={cn('code-theme overflow-hidden rounded-xl border bg-[var(--code-bg)]', className)}>
      <div className="flex h-9 items-center gap-2 border-b bg-[color-mix(in_oklch,var(--code-bg),var(--foreground)_3%)] pr-1.5 pl-3">
        <span className="text-xs font-medium text-muted-foreground">{title ?? LANGUAGE_LABELS[language]}</span>
        <div className="ml-auto flex items-center gap-1">
          {actions}
          <CopyButton text={code} variant="ghost" size="xs" label={t('Copy')} />
        </div>
      </div>
      <pre className="overflow-auto px-3.5 py-3 text-[12.5px] leading-[1.65] text-[var(--code-plain)]" style={{ maxHeight }} tabIndex={0} role="region" aria-label={t('{language} code', { language: LANGUAGE_LABELS[language] })}>
        <HighlightedCode code={code} language={language} />
      </pre>
    </div>
  )
}
