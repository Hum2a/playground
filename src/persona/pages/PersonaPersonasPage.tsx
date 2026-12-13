import GridMotion from '../vendor/react-bits/GridMotion/GridMotion'
import Ribbons from '../vendor/react-bits/Ribbons/Ribbons'
import { filterAssets } from '../data/assets'
import { AssetMedia } from '../components/AssetMedia'
import { LazyGallery } from '../components/LazyGallery'
import { useDocumentTitle } from '../../app/useDocumentTitle'

export function PersonaPersonasPage() {
  useDocumentTitle('Persona 5 — Personas & Shadows')

  const personas = filterAssets({}).filter(
    (a) =>
      /Persona/i.test(a.category) ||
      /Shadow/i.test(a.category) ||
      a.selectReason === 'persona' ||
      a.selectReason === 'shadow',
  )

  const gridItems = personas.slice(0, 28).map((a) => (
    <AssetMedia
      key={a.id}
      asset={a}
      alt={a.filename}
      label={a.character || a.category}
      className="p5-grid-cell"
    />
  ))

  return (
    <div className="p5-page">
      <div className="p5-page__ribbons" aria-hidden="true">
        <Ribbons colors={['#E60012', '#ffffff', '#111111']} thickness={28} />
      </div>
      <header className="p5-section-head">
        <p className="p5-kicker">Other Side</p>
        <h1>Personas &amp; Shadows</h1>
        <p className="p5-lede">
          Abstract grid motion over licensed persona/shadow art — never redrawn, only framed.
        </p>
      </header>
      {gridItems.length > 0 && (
        <div className="p5-gridmotion-wrap">
          <GridMotion items={gridItems} rows={4} />
        </div>
      )}
      <LazyGallery assets={personas} />
    </div>
  )
}
