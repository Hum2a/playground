import { CopyButton } from '../prompt/CopyButton'

interface CodeBlockProps {
  code: string
  label?: string
  language?: string
  copyLabel?: string
  compact?: boolean
}

export function CodeBlock({
  code,
  label,
  language,
  copyLabel = 'Copy',
  compact = false,
}: CodeBlockProps) {
  return (
    <div className={['docs-code', compact ? 'docs-code--compact' : ''].filter(Boolean).join(' ')}>
      <div className="docs-code__bar">
        <div className="docs-code__meta">
          {label ? <span className="docs-code__label">{label}</span> : null}
          {language ? <span className="docs-code__lang">{language}</span> : null}
        </div>
        <CopyButton text={code} mode="text" label={copyLabel} className="docs-code__copy" />
      </div>
      <pre className="docs-code__pre">
        <code>{code}</code>
      </pre>
    </div>
  )
}
