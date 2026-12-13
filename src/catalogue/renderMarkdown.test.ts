import { describe, expect, it } from 'vitest'
import { renderMarkdown } from './renderMarkdown'

describe('renderMarkdown', () => {
  it('renders a fenced block without wrapping it as a paragraph', () => {
    const html = renderMarkdown('```js\nconst x = 1\n```')
    expect(html).toContain(
      '<pre class="md-pre"><code class="language-js">const x = 1</code></pre>',
    )
    expect(html).not.toContain('<p>')
    expect(html).not.toContain('\uE000')
  })

  it('keeps a literal fence marker in the source', () => {
    const literal = 'See \uE000FENCE0\uE000FENCE in the spec.'
    const html = renderMarkdown(`Intro\n\n${literal}\n\n\`\`\`\nkept\n\`\`\``)
    expect(html).toContain(literal)
    expect(html).toContain('<pre class="md-pre"><code class="language-text">kept</code></pre>')
  })
  it('keeps list continuations inside li, no p inside ul', () => {
    const html = renderMarkdown('- one\n  continued here\n  - nested\n- two')
    expect(html).toContain('<li>one continued here</li>')
    expect(html).toContain('<li>nested</li>')
    expect(html).not.toMatch(/<ul>[\s\S]*?<p>/)
  })
})
