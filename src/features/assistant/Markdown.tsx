import { Children, isValidElement, memo, useDeferredValue, type ReactNode } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { CodeLanguage } from '@/registry/types'
import { CodeBlock } from '@/components/ui/code-block'
import { CopyButton } from '@/components/ui/misc'
import { ownValue } from '@/lib/storage'
import { cn } from '@/lib/utils'
import { useT } from '@/i18n'
import { WORD_JOINER } from './runner'

/**
 * The model's text. Markdown only: raw HTML is shown as text, and pictures become links, so an answer can
 * never make the browser load something from another server.
 */
const LANGUAGES: Record<string, CodeLanguage> = {
  ts: 'ts',
  typescript: 'ts',
  tsx: 'tsx',
  js: 'js',
  javascript: 'js',
  jsx: 'jsx',
  css: 'css',
  scss: 'css',
  html: 'html',
  xml: 'html',
  svg: 'html',
  json: 'json',
  bash: 'bash',
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
}

function textOf(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children)
  return ''
}

interface MarkdownNode {
  type: string
  value?: string
  children?: MarkdownNode[]
  data?: { hProperties?: Record<string, unknown> }
}

/**
 * Tells the citations of the application from the links of the model: `citationMark` (runner.ts) writes a word joiner
 * in front of its link, and the text of the model holds none. Without it a model, or a web page it has read, could
 * write a link that looks like a source.
 */
function citations() {
  const mark = (node: MarkdownNode) =>
    node.children?.forEach((child, index, siblings) => {
      const before = siblings[index - 1]
      if (child.type === 'link' && before?.type === 'text' && before.value?.endsWith(WORD_JOINER)) child.data = { ...child.data, hProperties: { ...child.data?.hProperties, dataCitation: 'true' } }
      mark(child)
    })
  return mark
}

/** A citation is a small raised number that opens the source and matches its number in the list under the text. */
function Anchor({ href, children, ...props }: { href?: string; children?: ReactNode; 'data-citation'?: string }) {
  const t = useT()
  const label = textOf(children)
  if (props['data-citation'] && /^\d{1,3}$/.test(label)) {
    return (
      <sup className="md-cite">
        <a href={href} target="_blank" rel="noopener noreferrer" aria-label={t('Source {number}', { number: label })}>
          {label}
        </a>
      </sup>
    )
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

const components: Components = {
  a: Anchor,
  img: ({ src, alt }) =>
    typeof src === 'string' && src ? (
      <a href={src} target="_blank" rel="noopener noreferrer">
        {alt || src}
      </a>
    ) : (
      <>{alt}</>
    ),
  table: ({ children }) => (
    <div className="md-table">
      <table>{children}</table>
    </div>
  ),
  pre: ({ children }) => {
    const child = Children.toArray(children)[0]
    const props = isValidElement<{ className?: string; children?: ReactNode }>(child) ? child.props : {}
    const code = textOf(props.children).replace(/\n$/, '')
    const name = /language-([\w-]+)/.exec(props.className ?? '')?.[1]?.toLowerCase()
    // The name is the model's (or a file's): `constructor` is a name every object has, and no language.
    const language = ownValue(LANGUAGES, name)
    if (language) return <CodeBlock code={code} language={language} className="my-3" maxHeight={480} />
    // Text without a known language (a prompt, a file tree, another language): wrapped, since it is read, not run.
    return (
      <div className="code-theme my-3 overflow-hidden rounded-xl border bg-[var(--code-bg)]">
        <div className="flex h-9 items-center justify-between gap-2 border-b bg-[color-mix(in_oklch,var(--code-bg),var(--foreground)_3%)] pr-1.5 pl-3">
          <span className="truncate text-xs font-medium text-muted-foreground">{name && name !== 'text' ? name : ''}</span>
          <CopyButton text={code} variant="ghost" size="xs" />
        </div>
        <pre className="max-h-[480px] overflow-y-auto px-3.5 py-3 font-mono text-[12.5px] leading-[1.65] [overflow-wrap:anywhere] whitespace-pre-wrap text-[var(--code-plain)]" tabIndex={0}>
          {code}
        </pre>
      </div>
    )
  },
}

const plugins = [remarkGfm, citations]

export const Markdown = memo(function Markdown({ text, className }: { text: string; className?: string }) {
  // While an answer streams in, the text changes many times a second: let typing and scrolling go first.
  const deferred = useDeferredValue(text)
  return (
    <div className={cn('md-content', className)}>
      <ReactMarkdown remarkPlugins={plugins} components={components}>
        {deferred}
      </ReactMarkdown>
    </div>
  )
})
