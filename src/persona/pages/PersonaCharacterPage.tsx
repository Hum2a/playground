import { Link, Navigate, useParams } from 'react-router-dom'
import BounceCards from '../vendor/react-bits/BounceCards/BounceCards'
import ChromaGrid from '../vendor/react-bits/ChromaGrid/ChromaGrid'
import ElectricBorder from '../vendor/react-bits/ElectricBorder/ElectricBorder'
import PixelCard from '../vendor/react-bits/PixelCard/PixelCard'
import PixelTransition from '../vendor/react-bits/PixelTransition/PixelTransition'
import { assetsForThief, coverForThief, personaCatalogue } from '../data/assets'
import { PHANTOM_THIEVES } from '../data/thieves'
import { AssetMedia } from '../components/AssetMedia'
import { LazyGallery } from '../components/LazyGallery'
import { useDocumentTitle } from '../../app/useDocumentTitle'

export function PersonaCharacterPage() {
  const { id = '' } = useParams()
  const thief = PHANTOM_THIEVES.find((t) => t.id === id)
  useDocumentTitle(thief ? `Persona 5 — ${thief.label}` : 'Persona 5')

  if (!thief) return <Navigate to="/persona/thieves" replace />

  const assets = assetsForThief(thief.id)
  const cover = coverForThief(thief.id)
  const bounceImages = assets
    .filter((a) => a.localPath)
    .slice(0, 5)
    .map((a) => a.localPath!)

  const chromaItems = assets.slice(0, 12).map((a) => ({
    image: a.localPath || '',
    title: a.character || thief.label,
    subtitle: a.category,
    accent: thief.color,
    alt: a.filename,
  }))

  return (
    <div className="p5-page p5-char" style={{ ['--thief-accent' as string]: thief.color }}>
      <nav className="p5-char__crumbs" aria-label="Breadcrumb">
        <Link to="/persona/thieves">Thieves</Link>
        <span aria-hidden="true">/</span>
        <span>{thief.label}</span>
      </nav>

      <header className="p5-char__hero">
        <ElectricBorder color={thief.color} speed={0.75} chaos={0.4} borderRadius={16} className="p5-char__border">
          <PixelCard variant="default" colors={['#E60012', thief.color, '#111']} className="p5-char__pixel">
            <PixelTransition
              firstContent={
                <AssetMedia
                  asset={cover}
                  alt={`${thief.label} cover`}
                  label={thief.label}
                  className="p5-char__cover"
                />
              }
              secondContent={
                <div className="p5-char__flip">
                  <p className="p5-char__code">{thief.code}</p>
                  <p>{thief.blurb}</p>
                  <p className="p5-char__arcana">Arcana · {thief.arcana}</p>
                </div>
              }
              gridSize={12}
              pixelColor="#E60012"
              trigger="hover"
            />
          </PixelCard>
        </ElectricBorder>

        <div className="p5-char__intro">
          <p className="p5-kicker">{thief.realName}</p>
          <h1>{thief.label}</h1>
          <p className="p5-lede">{thief.blurb}</p>
          <p className="p5-char__count">
            {assets.length} licensed frames
            {!personaCatalogue.assetsReady ? ' (metadata placeholders)' : ''}
          </p>
        </div>
      </header>

      {bounceImages.length >= 2 && (
        <div className="p5-char__bounce">
          <BounceCards images={bounceImages} containerWidth={520} containerHeight={280} />
        </div>
      )}

      {chromaItems.some((i) => i.image) ? (
        <ChromaGrid items={chromaItems.filter((i) => i.image)} columns={3} className="p5-char__chroma" />
      ) : null}

      <h2 className="p5-subhead">Full set</h2>
      <LazyGallery assets={assets} />
    </div>
  )
}
