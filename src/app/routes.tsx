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
    </div>
  )
}

export function AppRoutes() {
  return (
    <Routes>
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
