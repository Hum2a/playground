import { Link } from 'react-router-dom'
import Magnet from '../vendor/react-bits/Magnet/Magnet'
import TiltedCard from '../vendor/react-bits/TiltedCard/TiltedCard'
import { coverForThief, personaCatalogue } from '../data/assets'
import { PHANTOM_THIEVES } from '../data/thieves'
import { AssetMedia } from './AssetMedia'

export function ThiefSelect() {
  return (
    <section className="p5-thieves" aria-labelledby="p5-thieves-title">
      <header className="p5-section-head">
        <p className="p5-kicker">Phantom Thieves</p>
        <h2 id="p5-thieves-title">Character Select</h2>
        <p className="p5-lede">
          Tilt cards built from Humza’s licensed portraits
          {personaCatalogue.assetsReady ? '' : ' (placeholder frames until deploy pulls assets)'}.
        </p>
      </header>
      <ul className="p5-thieves__grid">
        {PHANTOM_THIEVES.map((thief) => {
          const cover = coverForThief(thief.id)
          return (
            <li key={thief.id}>
              <Magnet padding={28} magnetStrength={2.5} maxOffset={14} wrapperClassName="p5-thief-magnet">
                <Link
                  to={`/persona/thieves/${thief.id}`}
                  className="p5-thief-card"
                  data-p5-target
                  style={{ ['--thief-accent' as string]: thief.color }}
                >
                  <TiltedCard
                    containerHeight="280px"
                    containerWidth="100%"
                    imageHeight="280px"
                    imageWidth="100%"
                    imageSrc={cover?.localPath || undefined}
                    altText={`${thief.label} — licensed art`}
                    rotateAmplitude={12}
                    scaleOnHover={1.05}
                    showTooltip={false}
                    glare={0.4}
                    className="p5-thief-card__tilt"
                    overlayContent={
                      <div className="p5-thief-card__meta">
                        <span className="p5-thief-card__code">{thief.code}</span>
                        <span className="p5-thief-card__name">{thief.label}</span>
                        <span className="p5-thief-card__real">{thief.realName}</span>
                      </div>
                    }
                    displayOverlayContent
                  >
                    {cover?.localPath ? null : (
                      <AssetMedia
                        asset={cover}
                        alt={`${thief.label} — licensed art`}
                        label={thief.label}
                        className="p5-thief-card__media"
                      />
                    )}
                  </TiltedCard>
                </Link>
              </Magnet>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
