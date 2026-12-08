import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { specimens, type Specimen } from '../specimens'
import { CodeBlock } from './CodeBlock'
import { PACKAGE_NAME } from './packageApiData'

function slugToIdentifier(slug: string): string {
  const camel = slug
    .replace(/[^a-zA-Z0-9]+([a-zA-Z0-9])/g, (_, ch: string) => ch.toUpperCase())
    .replace(/[^a-zA-Z0-9]/g, '')
  if (!camel) return 'specimen'
  return /^[0-9]/.test(camel) ? `s${camel}` : camel
}

const DEFAULT_SLUG = 'blink-selection'
const MAX_VISIBLE = 8

export function SubpathExplorer() {
  const inputId = useId()
  const [query, setQuery] = useState('')
  const defaultSpecimen = useMemo(
    () => specimens.find((s) => s.id === DEFAULT_SLUG) ?? specimens[0],
    [],
  )
  const [selectedId, setSelectedId] = useState<string>(defaultSpecimen?.id ?? '')

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return specimens.slice(0, MAX_VISIBLE)
    return specimens
      .filter(
        (s) =>
          s.id.toLowerCase().includes(q) ||
          s.ref.toLowerCase().includes(q) ||
          s.title.toLowerCase().includes(q) ||
          s.tags.some((tag) => tag.toLowerCase().includes(q)),
      )
      .slice(0, MAX_VISIBLE)
  }, [query])

  const selected: Specimen | undefined = useMemo(
    () => specimens.find((s) => s.id === selectedId) ?? defaultSpecimen,
    [selectedId, defaultSpecimen],
  )

  if (!selected) return null

  const ident = slugToIdentifier(selected.id)
  const subpathImport = `import ${ident} from '${PACKAGE_NAME}/specimens/${selected.id}'`
  const subpathSnippet = `${subpathImport}

const { files, spec, contract } = await ${ident}.loadPayload()
console.log(${ident}.ref, ${ident}.title, files.html.length)`

  return (
    <div className="subpath-explorer">
      <div className="subpath-explorer__controls">
        <div className="subpath-explorer__search-wrap">
          <label className="mono-label" htmlFor={inputId}>
            Find any of {specimens.length} registered slugs
          </label>
          <input
            id={inputId}
            type="search"
            className="subpath-explorer__input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by slug, SPX ref, title, or tag (e.g. blink-selection, SPX-2950)…"
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        <div className="subpath-explorer__list" role="listbox" aria-label="Matching specimen slugs">
          {matches.length === 0 ? (
            <p className="subpath-explorer__empty">
              No registered slug matches “{query.trim()}”.
            </p>
          ) : (
            matches.map((item) => {
              const active = item.id === selected.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={[
                    'subpath-explorer__option',
                    active ? 'subpath-explorer__option--active' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className="subpath-explorer__opt-ref">{item.ref}</span>
                  <span className="subpath-explorer__opt-slug">{item.id}</span>
                  <span className="subpath-explorer__opt-title">{item.title}</span>
                </button>
              )
            })
          )}
        </div>
      </div>

      <div className="subpath-explorer__output">
        <div className="subpath-explorer__selected-head">
          <div>
            <p className="mono-label">{selected.ref} · {selected.facets.kind} · {selected.facets.tech}</p>
            <h4 className="subpath-explorer__selected-title">{selected.title}</h4>
          </div>
          <Link to={`/s/${selected.id}`} className="docs-inline-link">
            Open live plate →
          </Link>
        </div>

        <CodeBlock
          label={`${PACKAGE_NAME}/specimens/${selected.id}`}
          language="ts"
          code={subpathSnippet}
          copyLabel="Copy import"
        />

        <p className="subpath-explorer__hint">
          Default export type: <code>Specimen</code>. Use a static string literal so your bundler
          can tree-shake the rest of the catalogue. For runtime IDs, use{' '}
          <a href="#export-getSpecimen" className="docs-inline-link">
            <code>getSpecimen(idOrRef)</code>
          </a>{' '}
          instead.
        </p>
      </div>
    </div>
  )
}
