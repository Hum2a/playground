import {
  lazy,
  Suspense,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../app/useDocumentTitle'
import { CopyButton } from '../prompt/CopyButton'
import { specimenOrder } from '../specimens/registry/order'
import { CodeBlock } from './CodeBlock'
import {
  ALL_IMPORT_INDEX,
  PACKAGE_MANAGERS,
  PACKAGE_NAME,
  PACKAGE_VERSION,
  RECIPE_TABS,
  RUNTIME_EXPORTS,
  TYPE_EXPORTS,
  TYPE_GROUPS,
  type ImportCategory,
} from './packageApiData'
import './package-docs.css'

type FilterCategory = 'all' | ImportCategory

interface TocGroup {
  label: string
  items: { id: string; label: string; mono?: boolean }[]
}

const TOC_GROUPS: readonly TocGroup[] = [
  {
    label: 'Getting started',
    items: [
      { id: 'overview', label: 'Overview' },
      { id: 'import-map', label: 'Every import at a glance' },
      { id: 'entry-points', label: 'Package entry points' },
    ],
  },
  {
    label: 'Runtime exports',
    items: RUNTIME_EXPORTS.map((item) => ({
      id: item.id,
      label: item.symbol,
      mono: true,
    })),
  },
  {
    label: 'Subpath exports',
    items: [{ id: 'subpath-imports', label: './specimens/<slug>', mono: true }],
  },
  {
    label: 'TypeScript types',
    items: TYPE_GROUPS.map((group) => ({
      id: `types-${group.id}`,
      label: group.label,
    })),
  },
  {
    label: 'Guides',
    items: [
      { id: 'recipes', label: 'Integration recipes' },
      { id: 'safety-files', label: 'Sandbox, CSP & files' },
    ],
  },
]

const ALL_SECTION_IDS = TOC_GROUPS.flatMap((g) => g.items.map((item) => item.id))


/**
 * The subpath explorer is the only docs widget that needs the full
 * specimen registry (~103 KiB gzip). Load it when its section nears
 * the viewport so the docs hero (LCP) does not wait on registry data
 * it never shows (issue #40).
 */
const SubpathExplorer = lazy(() =>
  import('./SubpathExplorer').then((m) => ({ default: m.SubpathExplorer })),
)

function LazySubpathExplorer() {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true)
          observer.disconnect()
        }
      },
      { rootMargin: '600px 0px' },
    )
    observer.observe(el)
    // Idle fallback: the explorer should exist in the DOM even if
    // the reader never scrolls (find-in-page, deep links, tests).
    const idle =
      typeof window.requestIdleCallback === 'function'
        ? window.requestIdleCallback(() => setNear(true), { timeout: 3000 })
        : window.setTimeout(() => setNear(true), 3000)
    return () => {
      observer.disconnect()
      if (typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idle)
      } else {
        window.clearTimeout(idle)
      }
    }
  }, [])
  return (
    <div ref={ref}>
      {near ? (
        <Suspense
          fallback={
            <p className="mono-label" role="status">
              Loading slug explorer…
            </p>
          }
        >
          <SubpathExplorer />
        </Suspense>
      ) : (
        <p className="mono-label" aria-hidden="true">
          Slug explorer loads as you scroll.
        </p>
      )}
    </div>
  )
}

export function PackageDocs() {
  useDocumentTitle(
    `Package Docs · ${PACKAGE_NAME} — Specimen Archive`,
    `Complete developer documentation and import reference for ${PACKAGE_NAME}: runtime exports, per-slug subpath imports, TypeScript types, and sandboxed iframe recipes.`,
  )

  const [pmId, setPmId] = useState<(typeof PACKAGE_MANAGERS)[number]['id']>('npm')
  const [filterCategory, setFilterCategory] = useState<FilterCategory>('all')
  const [importQuery, setImportQuery] = useState('')
  const [recipeId, setRecipeId] = useState<string>(RECIPE_TABS[0].id)
  const [activeSection, setActiveSection] = useState<string>('overview')
  const searchId = useId()
  const recipeBaseId = useId()

  const activePm =
    PACKAGE_MANAGERS.find((pm) => pm.id === pmId) ?? PACKAGE_MANAGERS[0]
  const activeRecipe =
    RECIPE_TABS.find((tab) => tab.id === recipeId) ?? RECIPE_TABS[0]

  const counts = useMemo(() => {
    let runtime = 0
    let subpath = 0
    let type = 0
    for (const item of ALL_IMPORT_INDEX) {
      if (item.category === 'runtime') runtime += 1
      else if (item.category === 'subpath') subpath += 1
      else type += 1
    }
    return { all: ALL_IMPORT_INDEX.length, runtime, subpath, type }
  }, [])

  const filteredImports = useMemo(() => {
    const q = importQuery.trim().toLowerCase()
    return ALL_IMPORT_INDEX.filter((item) => {
      if (filterCategory !== 'all' && item.category !== filterCategory) {
        return false
      }
      if (!q) return true
      return (
        item.symbol.toLowerCase().includes(q) ||
        item.from.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      )
    })
  }, [filterCategory, importQuery])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const elements = ALL_SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    )
    if (elements.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      {
        rootMargin: '-88px 0px -65% 0px',
        threshold: 0,
      },
    )

    for (const el of elements) observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const onRecipeKeyDown = (event: KeyboardEvent) => {
    if (
      event.key !== 'ArrowRight' &&
      event.key !== 'ArrowLeft' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return
    }
    event.preventDefault()
    const current = RECIPE_TABS.findIndex((t) => t.id === recipeId)
    let next = current
    if (event.key === 'ArrowRight') next = (current + 1) % RECIPE_TABS.length
    if (event.key === 'ArrowLeft')
      next = (current - 1 + RECIPE_TABS.length) % RECIPE_TABS.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = RECIPE_TABS.length - 1
    setRecipeId(RECIPE_TABS[next].id)
    document.getElementById(`${recipeBaseId}-tab-${RECIPE_TABS[next].id}`)?.focus()
  }

  return (
    <div className="docs-layout">
      <aside className="docs-rail" aria-label="Package documentation sections">
        <div className="docs-rail__header">
          <p className="mono-label">{PACKAGE_NAME}</p>
          <span className="docs-pill">v{PACKAGE_VERSION}</span>
        </div>
        <nav className="docs-rail__nav">
          {TOC_GROUPS.map((group) => (
            <div key={group.label} className="docs-rail__group">
              <p className="mono-label docs-rail__group-title">{group.label}</p>
              <ul className="docs-rail__list">
                {group.items.map((item) => {
                  const isActive = activeSection === item.id
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className={[
                          'docs-rail__link',
                          item.mono ? 'docs-rail__link--mono' : '',
                          isActive ? 'docs-rail__link--active' : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        aria-current={isActive ? 'location' : undefined}
                        onClick={() => setActiveSection(item.id)}
                      >
                        {item.label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      <article className="docs-main">
        {/* Mobile collapsible jump bar */}
        <details className="docs-mobile-toc">
          <summary className="docs-mobile-toc__summary">
            <span className="mono-label">On this page</span>
            <span className="docs-mobile-toc__hint">{ALL_IMPORT_INDEX.length} exports</span>
          </summary>
          <nav className="docs-mobile-toc__nav" aria-label="Jump to section">
            {TOC_GROUPS.map((group) => (
              <div key={group.label} className="docs-mobile-toc__group">
                <p className="mono-label">{group.label}</p>
                <div className="docs-mobile-toc__links">
                  {group.items.map((item) => (
                    <a key={item.id} href={`#${item.id}`} className="docs-mobile-toc__link">
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </details>

        {/* Hero / Masthead */}
        <header id="overview" className="docs-hero">
          <div className="docs-hero__eyebrow">
            <span className="mono-label">Package reference</span>
            <span className="docs-hero__sep" aria-hidden="true">/</span>
            <code className="docs-hero__pkg">{PACKAGE_NAME}</code>
            <span className="docs-pill">ESM</span>
            <span className="docs-pill">TS</span>
          </div>

          <h1 className="display docs-hero__title">
            Every import for <span className="docs-hero__nowrap">{PACKAGE_NAME}</span>
          </h1>

          <p className="docs-hero__lead">
            Portable UI specimens and a React component kit from the Specimen Archive.
            Import components from the package root and the stylesheet once.
            Catalogue lookup and sandboxed iframe props stay on the root and on the
            specimens entry, which does not import React.
          </p>

          {/* Package manager install bar */}
          <div className="docs-install" role="region" aria-label="Install command">
            <div className="docs-install__tabs" role="tablist" aria-label="Package manager">
              {PACKAGE_MANAGERS.map((pm) => {
                const selected = pm.id === activePm.id
                return (
                  <button
                    key={pm.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={[
                      'docs-install__tab',
                      selected ? 'docs-install__tab--active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => setPmId(pm.id)}
                  >
                    {pm.label}
                  </button>
                )
              })}
            </div>
            <div className="docs-install__cmd-row">
              <pre className="docs-install__pre">
                <code>{activePm.command}</code>
              </pre>
              <CopyButton text={activePm.command} mode="text" label="Copy" />
            </div>
          </div>

          {/* Spec strip */}
          <dl className="docs-facts">
            <div className="docs-facts__item">
              <dt className="mono-label">Specimens</dt>
              <dd>{specimenOrder.length} registered</dd>
            </div>
            <div className="docs-facts__item">
              <dt className="mono-label">Public exports</dt>
              <dd>{counts.runtime} runtime · {counts.subpath} subpath · {counts.type} types</dd>
            </div>
            <div className="docs-facts__item">
              <dt className="mono-label">Runtime deps</dt>
              <dd>React peers for components</dd>
            </div>
            <div className="docs-facts__item">
              <dt className="mono-label">Module format</dt>
              <dd>ESM · Node &gt;= 22.12</dd>
            </div>
          </dl>

          <div className="docs-hero__links">
            <a href="/llms.txt" className="docs-inline-link">llms.txt (Agent guide)</a>
            <span className="docs-hero__sep" aria-hidden="true">·</span>
            <a href="/docs/package/docs/api.md" className="docs-inline-link">Raw API Markdown</a>
            <span className="docs-hero__sep" aria-hidden="true">·</span>
            <a href="/docs/package/docs/recipes.md" className="docs-inline-link">Raw Recipes Markdown</a>
            <span className="docs-hero__sep" aria-hidden="true">·</span>
            <Link to="/" className="docs-inline-link">Browse Catalogue</Link>
          </div>
        </header>

        {/* Section 1: Every Import at a Glance */}
        <section id="import-map" className="docs-section">
          <div className="docs-section__head">
            <p className="mono-label">Complete surface</p>
            <h2 className="display docs-section__title">Every import at a glance</h2>
            <p className="docs-section__desc">
              Every runtime value, per-specimen subpath, and TypeScript type exported by{' '}
              <code>{PACKAGE_NAME}</code>. Filter by kind or search by name, then copy any
              import line directly.
            </p>
          </div>

          <div className="docs-index-controls">
            <div className="docs-filter-pills" role="group" aria-label="Filter exports by kind">
              {(
                [
                  { id: 'all', label: `All (${counts.all})` },
                  { id: 'runtime', label: `Runtime (${counts.runtime})` },
                  { id: 'subpath', label: `Subpath (${counts.subpath})` },
                  { id: 'type', label: `Types (${counts.type})` },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  aria-pressed={filterCategory === pill.id}
                  className={[
                    'docs-filter-pill',
                    filterCategory === pill.id ? 'docs-filter-pill--active' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => setFilterCategory(pill.id)}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            <div className="docs-index-search">
              <label htmlFor={searchId} className="visually-hidden">
                Filter package imports
              </label>
              <input
                id={searchId}
                type="search"
                className="docs-index-search__input"
                value={importQuery}
                onChange={(e) => setImportQuery(e.target.value)}
                placeholder="Filter exports (e.g. getSpecimen, Frame, Facet)…"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
          </div>

          <div className="docs-index-list">
            {filteredImports.length === 0 ? (
              <div className="docs-index-empty">
                <p>No exports match “{importQuery.trim()}”.</p>
                <button
                  type="button"
                  className="docs-filter-pill"
                  onClick={() => {
                    setFilterCategory('all')
                    setImportQuery('')
                  }}
                >
                  Reset filter
                </button>
              </div>
            ) : (
              filteredImports.map((entry) => (
                <div key={`${entry.category}-${entry.symbol}`} className="docs-index-row">
                  <div className="docs-index-row__main">
                    <div className="docs-index-row__top">
                      <a href={`#${entry.id}`} className="docs-index-row__symbol">
                        {entry.symbol}
                      </a>
                      <span className="docs-badge">{entry.badge}</span>
                      <code className="docs-index-row__from">{entry.from}</code>
                    </div>
                    <p className="docs-index-row__summary">{entry.summary}</p>
                  </div>
                  <div className="docs-index-row__actions">
                    <CopyButton
                      text={entry.importStatement}
                      mode="text"
                      label={entry.copyLabel ?? 'Copy import'}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Section 2: Package Entry Points */}
        <section id="entry-points" className="docs-section">
          <div className="docs-section__head">
            <p className="mono-label">Module resolution</p>
            <h2 className="display docs-section__title">Package entry points</h2>
            <p className="docs-section__desc">
              <code>package.json</code> exports the root, <code>./specimens</code>,{' '}
              <code>./specimens/&lt;slug&gt;</code>, <code>./styles.css</code>, <code>./catalog</code>,
              and the catalogue files. Do not import internal files from <code>dist/</code> directly.
            </p>
          </div>

          <div className="docs-entrypoints">
            <div className="docs-card">
              <div className="docs-card__top">
                <code className="docs-card__symbol">{PACKAGE_NAME}</code>
                <span className="docs-badge">Root entry</span>
              </div>
              <p className="docs-card__desc">
                Exports {RUNTIME_EXPORTS.length} runtime values and {TYPE_EXPORTS.length} TypeScript
                types, including the UI kit and the catalogue helpers. Specimen HTML, CSS, and JS
                payloads stay in on-demand chunks.
              </p>
              <CodeBlock
                compact
                label="Root imports"
                language="ts"
                code={`import {
  specimens,
  getSpecimen,
  resolvePayload,
  resolveSpecimen,
  getSpecimenFrameProps,
} from '${PACKAGE_NAME}'`}
              />
            </div>

            <div className="docs-card">
              <div className="docs-card__top">
                <code className="docs-card__symbol">{PACKAGE_NAME}/specimens/&lt;slug&gt;</code>
                <span className="docs-badge">Subpath entry</span>
              </div>
              <p className="docs-card__desc">
                Exports a single <code>default</code> <code>Specimen</code> metadata object for a
                known slug. Ideal when you already know which specimen you want and want to avoid
                bundling the full catalogue metadata array.
              </p>
              <CodeBlock
                compact
                label="Single-specimen import"
                language="ts"
                code={`import blink from '${PACKAGE_NAME}/specimens/blink-selection'

const payload = await blink.loadPayload()`}
              />
            </div>
          </div>
        </section>

        {/* Section 3: Runtime Exports */}
        <section className="docs-section" aria-labelledby="runtime-exports-heading">
          <div className="docs-section__head">
            <p className="mono-label">Runtime API · {PACKAGE_NAME}</p>
            <h2 id="runtime-exports-heading" className="display docs-section__title">
              Runtime exports
            </h2>
            <p className="docs-section__desc">
              All {RUNTIME_EXPORTS.length} runtime symbols exported from the package root. Catalogue lookup misses return{' '}
              <code>undefined</code>; dynamic payload import failures reject and should be handled
              at your loading boundary.
            </p>
          </div>

          <div className="docs-stack">
            {RUNTIME_EXPORTS.map((item) => (
              <section key={item.id} id={item.id} className="docs-api-card">
                <div className="docs-api-card__header">
                  <div className="docs-api-card__title-row">
                    <h3 className="docs-api-card__symbol">
                      <code>{item.symbol}</code>
                    </h3>
                    <span className="docs-badge">{item.badge}</span>
                  </div>
                  <CopyButton
                    text={item.importStatement}
                    mode="text"
                    label="Copy import"
                  />
                </div>

                <div className="docs-signature">
                  <pre>
                    <code>{item.signature}</code>
                  </pre>
                </div>

                <p className="docs-api-card__summary">{item.summary}</p>

                {item.params && item.params.length > 0 ? (
                  <div className="docs-table-wrap">
                    <table className="docs-table">
                      <thead>
                        <tr>
                          <th scope="col">Parameter</th>
                          <th scope="col">Type</th>
                          <th scope="col">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {item.params.map((param) => (
                          <tr key={param.name}>
                            <td>
                              <code>{param.name}</code>
                              {param.required ? null : (
                                <span className="docs-opt">optional</span>
                              )}
                            </td>
                            <td>
                              <code>{param.type}</code>
                            </td>
                            <td>{param.description}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}

                <div className="docs-return-line">
                  <span className="mono-label">Returns</span>
                  <code>{item.returns}</code>
                </div>

                <ul className="docs-notes">
                  {item.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>

                <CodeBlock
                  label={item.exampleLabel}
                  language="ts"
                  code={item.example}
                />
              </section>
            ))}
          </div>
        </section>

        <section className="docs-section">
          <div className="docs-section__head">
            <p className="mono-label">Files and a Node API</p>
            <h2 id="subpath-catalog" className="display docs-section__title">
              Catalogue prompts
            </h2>
            <p className="docs-section__desc">
              <code>{PACKAGE_NAME}/catalog</code> is React-free. <code>searchSpecimens</code>,{' '}
              <code>getSpecimenPrompt</code>, and <code>getSpecimenSource</code> read the search
              index and, for one specimen, that specimen’s JSON. They do not load the other records.
            </p>
          </div>
          <h3 id="subpath-catalog-index" className="docs-api-card__symbol">
            <code>catalog/index.json</code>
          </h3>
          <p className="docs-section__desc">
            Search rows only: id, ref, title, blurb, tags, facets, inspiredBy, deps, and motion.
            Path: <code>node_modules/{PACKAGE_NAME}/catalog/index.json</code>.
          </p>
          <h3 id="subpath-catalog-specimen" className="docs-api-card__symbol">
            <code>catalog/specimens/&lt;slug&gt;</code>
          </h3>
          <p className="docs-section__desc">
            <code>&lt;slug&gt;.json</code> is the full record. <code>&lt;slug&gt;.md</code> is the
            adapt prompt followed by the recreate prompt. Example:{' '}
            <code>node_modules/{PACKAGE_NAME}/catalog/specimens/ki-charge-meter.md</code>.
          </p>
        </section>

        {/* Section 4: Subpath Imports */}
        <section id="subpath-imports" className="docs-section">
          <div className="docs-section__head">
            <p className="mono-label">Tree-shakeable single imports</p>
            <h2 className="display docs-section__title">Per-slug subpath imports</h2>
            <p className="docs-section__desc">
              Every registered specimen is published as its own ESM subpath under{' '}
              <code>{PACKAGE_NAME}/specimens/&lt;slug&gt;</code> with a single{' '}
              <code>default</code> export of type <code>Specimen</code>. Use a static literal
              import path so bundlers can resolve it at build time.
            </p>
          </div>

          <div className="docs-callout">
            <p className="mono-label">TypeScript wildcard note</p>
            <p>
              Because <code>exports[&quot;./specimens/*&quot;]</code> uses a wildcard declaration,
              TypeScript will type-check any syntactically valid subpath string even if that slug
              does not exist. Confirm the exact slug below — subpaths do not accept SPX references.
            </p>
          </div>

          <LazySubpathExplorer />
        </section>

        {/* Section 5: TypeScript Types */}
        <section className="docs-section" aria-labelledby="types-heading">
          <div className="docs-section__head">
            <p className="mono-label">Type-only exports · {PACKAGE_NAME}</p>
            <h2 id="types-heading" className="display docs-section__title">
              TypeScript types
            </h2>
            <p className="docs-section__desc">
              All {TYPE_EXPORTS.length} type exports shipped from the package root. These are
              erased at compile time and have zero runtime footprint. Use{' '}
              <code>import type</code> when importing them.
            </p>
          </div>

          <CodeBlock
            compact
            label="Import all types from root"
            language="ts"
            code={`import type {\n${TYPE_EXPORTS.map((typeDoc) => `  ${typeDoc.symbol},`).join('\n')}\n} from '${PACKAGE_NAME}'`}
          />

          {TYPE_GROUPS.map((group) => {
            const items = TYPE_EXPORTS.filter((t) => t.group === group.id)
            return (
              <div key={group.id} id={`types-${group.id}`} className="docs-type-group">
                <div className="docs-type-group__head">
                  <h3 className="display docs-type-group__title">{group.label}</h3>
                  <p className="docs-type-group__desc">{group.description}</p>
                </div>

                <div className="docs-stack">
                  {items.map((typeDoc) => (
                    <section key={typeDoc.id} id={typeDoc.id} className="docs-api-card">
                      <div className="docs-api-card__header">
                        <div className="docs-api-card__title-row">
                          <h4 className="docs-api-card__symbol">
                            <code>{typeDoc.symbol}</code>
                          </h4>
                          <span className="docs-badge">{typeDoc.badge}</span>
                        </div>
                        <CopyButton
                          text={typeDoc.importStatement}
                          mode="text"
                          label="Copy type import"
                        />
                      </div>

                      <p className="docs-api-card__summary">{typeDoc.summary}</p>

                      <CodeBlock
                        compact
                        label={typeDoc.symbol}
                        language="ts"
                        code={typeDoc.definition}
                      />

                      {typeDoc.values && typeDoc.values.length > 0 ? (
                        <div className="docs-value-pills" aria-label={`Allowed ${typeDoc.symbol} values`}>
                          {typeDoc.values.map((val) => (
                            <code key={val} className="docs-value-pill">
                              &apos;{val}&apos;
                            </code>
                          ))}
                        </div>
                      ) : null}

                      {typeDoc.fields && typeDoc.fields.length > 0 ? (
                        <div className="docs-table-wrap">
                          <table className="docs-table">
                            <thead>
                              <tr>
                                <th scope="col">Field</th>
                                <th scope="col">Type</th>
                                <th scope="col">Notes</th>
                              </tr>
                            </thead>
                            <tbody>
                              {typeDoc.fields.map((field) => (
                                <tr key={field.name}>
                                  <td>
                                    <code>{field.name}</code>
                                    {field.optional ? (
                                      <span className="docs-opt">optional</span>
                                    ) : null}
                                  </td>
                                  <td>
                                    <code>{field.type}</code>
                                  </td>
                                  <td>{field.description}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : null}
                    </section>
                  ))}
                </div>
              </div>
            )
          })}
        </section>

        {/* Section 6: Integration Recipes */}
        <section id="recipes" className="docs-section">
          <div className="docs-section__head">
            <p className="mono-label">Copyable patterns</p>
            <h2 className="display docs-section__title">Integration recipes</h2>
            <p className="docs-section__desc">
              Tested against the packed npm tarball in Node and Chromium. Pick your runtime or
              workflow below.
            </p>
          </div>

          <div className="docs-recipes">
            <div
              className="docs-recipes__tabs"
              role="tablist"
              aria-label="Integration recipe examples"
              onKeyDown={onRecipeKeyDown}
            >
              {RECIPE_TABS.map((tab) => {
                const selected = tab.id === activeRecipe.id
                return (
                  <button
                    key={tab.id}
                    id={`${recipeBaseId}-tab-${tab.id}`}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`${recipeBaseId}-panel-${tab.id}`}
                    tabIndex={selected ? 0 : -1}
                    className={[
                      'docs-recipes__tab',
                      selected ? 'docs-recipes__tab--active' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={() => setRecipeId(tab.id)}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <div
              id={`${recipeBaseId}-panel-${activeRecipe.id}`}
              role="tabpanel"
              aria-labelledby={`${recipeBaseId}-tab-${activeRecipe.id}`}
              className="docs-recipes__panel"
            >
              <p className="docs-recipes__summary">{activeRecipe.summary}</p>
              <CodeBlock
                label={activeRecipe.filename}
                code={activeRecipe.code}
                copyLabel="Copy recipe"
              />
              <p className="docs-recipes__note">{activeRecipe.note}</p>
            </div>
          </div>
        </section>

        {/* Section 7: Safety, CSP & Tarball Contents */}
        <section id="safety-files" className="docs-section">
          <div className="docs-section__head">
            <p className="mono-label">Invariants &amp; distribution</p>
            <h2 className="display docs-section__title">Sandbox, CSP &amp; package files</h2>
          </div>

          <div className="docs-entrypoints">
            <div className="docs-card">
              <p className="mono-label">Iframe isolation</p>
              <h3 className="display docs-card__heading">Keep sandbox at allow-scripts</h3>
              <p className="docs-card__desc">
                <code>getSpecimenFrameProps()</code> always sets <code>sandbox=&quot;allow-scripts&quot;</code>.
                Never add <code>allow-same-origin</code> alongside it — that combination removes
                frame isolation. Only embed trusted specimens, and adapt a specimen natively rather
                than loosening your app’s CSP or Trusted Types policy.
              </p>
            </div>

            <div className="docs-card">
              <p className="mono-label">What ships in the tarball</p>
              <h3 className="display docs-card__heading">Clean library footprint</h3>
              <p className="docs-card__desc">
                The published package contains only compiled ESM modules (<code>dist/</code>),
                TypeScript declarations, <code>README.md</code>, <code>llms.txt</code>,{' '}
                <code>docs/api.md</code>, and <code>docs/recipes.md</code>. It never bundles
                React, CodeMirror, the archive website, or global CSS.
              </p>
            </div>
          </div>
        </section>
      </article>
    </div>
  )
}
