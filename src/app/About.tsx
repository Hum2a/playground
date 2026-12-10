import { Link } from 'react-router-dom'
import { useDocumentTitle } from './useDocumentTitle'
import './about.css'

export function About() {
  useDocumentTitle(
    'About — Specimen Archive',
    'What the Specimen Archive is: portable motion plates, a sandbox playground, and the @hum2a/playground package.',
  )

  return (
    <article className="about">
      <p className="mono-label">Colophon</p>
      <h1 className="display about__title">A parts catalogue for motion.</h1>
      <p className="about__lead">
        Specimen Archive is a static index of portable HTML, CSS, and JavaScript
        motion artifacts. Each plate runs in a sandboxed preview and can be
        copied out as a recreation prompt. Colour on the page belongs to the
        specimens. The frame stays monochrome.
      </p>

      <section className="about__section">
        <h2 className="display about__heading">Browse</h2>
        <p>
          The <Link to="/">catalogue</Link> filters by kind, technique, scope,
          intensity, and inspiration. Search matches titles, refs, slugs, and
          tags. The view control changes plate density without clearing those
          filters. On a narrow screen the facet list starts closed so the
          plates are on the first screen. Search stays available.
        </p>
      </section>

      <section className="about__section">
        <h2 className="display about__heading">Playground</h2>
        <p>
          The <Link to="/playground">playground</Link> edits HTML, CSS, and JS
          against the same preview harness. Drafts stay in this browser.
          Share copies a compressed link. Export downloads a specimen folder.
          Nothing is uploaded.
        </p>
      </section>

      <section className="about__section">
        <h2 className="display about__heading">Package</h2>
        <p>
          The same registry ships as <code>@hum2a/playground</code>. It exposes
          React components, catalogue metadata, payload loaders, and sandboxed
          iframe props. It does not include this site or the editor. Component
          styles are a separate stylesheet. This page stays monochrome.
        </p>
        <pre className="about__code">
          <code>npm install @hum2a/playground</code>
        </pre>
        <p>
          <Link to="/docs">Package docs</Link>
          {' · '}
          <a href="/llms.txt">Agent guide</a>
          {' · '}
          <a href="https://github.com/Hum2a/playground">Source</a>
        </p>
      </section>

      <section className="about__section">
        <h2 className="display about__heading">Motion and themes</h2>
        <p>
          When the system asks for reduced motion, catalogue previews stay
          still until you press Play on a plate. The chrome uses the same
          preference and drops its transitions. Light and dark are both
          monochrome. The choice is stored on this device as{' '}
          <code>archive-theme</code>.
        </p>
      </section>

      <section className="about__section">
        <h2 className="display about__heading">What this site is not</h2>
        <p>
          There are no accounts, no database, and no editor on the server. If
          a specimen is not in the repository, it is not in the archive.
        </p>
      </section>
    </article>
  )
}
