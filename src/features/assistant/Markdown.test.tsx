import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Markdown } from './Markdown'
import { citationMark } from './runner'

afterEach(cleanup)

const show = (text: string) =>
  render(
    <TooltipProvider>
      <Markdown text={text} />
    </TooltipProvider>,
  )

const fence = (language: string, code: string) => `\`\`\`${language}\n${code}\n\`\`\``

describe('a code block of an answer', () => {
  it('is highlighted in a language the application knows, under any of its names', () => {
    for (const [name, label] of [['ts', 'TypeScript'], ['typescript', 'TypeScript'], ['TSX', 'TSX'], ['sh', 'Shell'], ['json', 'JSON']] as const) {
      const { unmount } = show(fence(name, 'const answer = 42'))
      expect(screen.getByRole('region', { name: `${label} code` }), name).toHaveTextContent('const answer = 42')
      unmount()
    }
  })

  it('is shown as text under its own name in any other language, and without a name when it has none', () => {
    const { container, unmount } = show(fence('python', 'print(42)'))
    expect(container.querySelector('pre')).toHaveTextContent('print(42)')
    expect(container.querySelector('pre')).not.toHaveAttribute('role')
    expect(screen.getByText('python')).toBeInTheDocument()
    unmount()
    const plain = show(fence('', 'a file tree'))
    expect(plain.container.querySelector('pre')).toHaveTextContent('a file tree')
    expect(plain.container.querySelector('.code-theme span')).toHaveTextContent('')
  })

  it('takes no name that every object has for a language', () => {
    // The name is written by the model, or comes with a conversation of a file: `constructor` is a name of every
    // object, and looking it up in the table of languages would find a function instead of nothing. (A name is
    // read in lower case, so of those names only the ones without a capital could be found: the first two.)
    for (const name of ['constructor', '__proto__', 'toString', 'valueOf', 'hasOwnProperty']) {
      const { container, unmount } = show(fence(name, 'some text'))
      expect(screen.queryByRole('region'), name).toBeNull()
      expect(container.querySelector('pre'), name).toHaveTextContent('some text')
      expect(screen.getByText(name.toLowerCase()), name).toBeInTheDocument()
      expect(container.textContent, name).not.toContain('undefined')
      unmount()
    }
  })
})

describe('what an answer cannot do', () => {
  it('shows raw HTML as text and a picture as a link: nothing is loaded from elsewhere', () => {
    const { container } = show('<img src="https://outside.invalid/a.png"> and ![a picture](https://outside.invalid/b.png) <script>window.x = 1</script>')
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('script')).toBeNull()
    expect(screen.getByRole('link', { name: 'a picture' })).toHaveAttribute('href', 'https://outside.invalid/b.png')
    expect(container.textContent).toContain('<img src="https://outside.invalid/a.png">')
  })
})

describe('a link whose text is a number', () => {
  it('is a source only when the application wrote it behind a cited passage', () => {
    show(`A passage.${citationMark(1, 'https://example.com/real')}${citationMark(2, 'https://example.com/second')} Then [3](https://example.org/fake) by the model.`)
    expect(screen.getAllByRole('link').map((link) => [link.getAttribute('aria-label'), link.textContent, !!link.closest('.md-cite')])).toEqual([
      ['Source 1', '1', true],
      ['Source 2', '2', true],
      [null, '3', false],
    ])
  })
})
