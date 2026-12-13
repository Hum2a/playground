import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { NotFound } from './NotFound'
import { Shell } from './Shell'

/** Route bodies are lazy so Shell (LCP wordmark) paints before specimen meta. */
const Catalogue = lazy(() =>
  import('../catalogue/Catalogue').then((m) => ({ default: m.Catalogue })),
)
const SpecimenDetail = lazy(() =>
  import('../catalogue/SpecimenDetail').then((m) => ({
    default: m.SpecimenDetail,
  })),
)
const Playground = lazy(() =>
  import('../playground/Playground').then((m) => ({ default: m.Playground })),
)
const PackageDocs = lazy(() =>
  import('../docs/PackageDocs').then((m) => ({ default: m.PackageDocs })),
)
const About = lazy(() => import('./About').then((m) => ({ default: m.About })))
const PersonaLayout = lazy(() =>
  import('../persona/PersonaLayout').then((m) => ({ default: m.PersonaLayout })),
)
const PersonaHome = lazy(() =>
  import('../persona/pages/PersonaHome').then((m) => ({ default: m.PersonaHome })),
)
const PersonaThieves = lazy(() =>
  import('../persona/pages/PersonaThieves').then((m) => ({ default: m.PersonaThieves })),
)
const PersonaGalleryPage = lazy(() =>
  import('../persona/pages/PersonaGalleryPage').then((m) => ({
    default: m.PersonaGalleryPage,
  })),
)
const PersonaCharacterPage = lazy(() =>
  import('../persona/pages/PersonaCharacterPage').then((m) => ({
    default: m.PersonaCharacterPage,
  })),
)
const PersonaPersonasPage = lazy(() =>
  import('../persona/pages/PersonaPersonasPage').then((m) => ({
    default: m.PersonaPersonasPage,
  })),
)

function RouteFallback() {
  return (
    <div
      className="route-fallback"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="route-fallback__label">Loading</span>
      <span className="route-fallback__bar" aria-hidden="true" />
      <div className="route-fallback__skeleton" aria-hidden="true">
        <span /><span /><span /><span /><span /><span />
      </div>
    </div>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route
        path="persona"
        element={
          <Suspense fallback={<RouteFallback />}>
            <PersonaLayout />
          </Suspense>
        }
      >
        <Route
          index
          element={
            <Suspense fallback={<RouteFallback />}>
              <PersonaHome />
            </Suspense>
          }
        />
        <Route
          path="thieves"
          element={
            <Suspense fallback={<RouteFallback />}>
              <PersonaThieves />
            </Suspense>
          }
        />
        <Route
          path="thieves/:id"
          element={
            <Suspense fallback={<RouteFallback />}>
              <PersonaCharacterPage />
            </Suspense>
          }
        />
        <Route
          path="gallery"
          element={
            <Suspense fallback={<RouteFallback />}>
              <PersonaGalleryPage />
            </Suspense>
          }
        />
        <Route
          path="personas"
          element={
            <Suspense fallback={<RouteFallback />}>
              <PersonaPersonasPage />
            </Suspense>
          }
        />
      </Route>
      <Route element={<Shell />}>
        <Route
          index
          element={
            <Suspense fallback={<RouteFallback />}>
              <Catalogue />
            </Suspense>
          }
        />
        <Route
          path="s/:id"
          element={
            <Suspense fallback={<RouteFallback />}>
              <SpecimenDetail />
            </Suspense>
          }
        />
        <Route
          path="playground"
          element={
            <Suspense fallback={<RouteFallback />}>
              <Playground />
            </Suspense>
          }
        />
        <Route
          path="docs"
          element={
            <Suspense fallback={<RouteFallback />}>
              <PackageDocs />
            </Suspense>
          }
        />
        <Route
          path="about"
          element={
            <Suspense fallback={<RouteFallback />}>
              <About />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
