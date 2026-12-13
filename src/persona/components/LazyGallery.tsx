import { useEffect, useMemo, useRef, useState } from 'react'
import AnimatedContent from '../vendor/react-bits/AnimatedContent/AnimatedContent'
import SpotlightCard from '../vendor/react-bits/SpotlightCard/SpotlightCard'
import type { PersonaAsset } from '../data/assets'
import { AssetMedia } from './AssetMedia'

const PAGE = 24

type Props = {
  assets: PersonaAsset[]
}

export function LazyGallery({ assets }: Props) {
  const [visible, setVisible] = useState(PAGE)
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setVisible(PAGE)
  }, [assets])

  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible((v) => Math.min(assets.length, v + PAGE))
        }
      },
      { rootMargin: '400px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [assets.length])

  const slice = useMemo(() => assets.slice(0, visible), [assets, visible])

  if (assets.length === 0) {
    return <p className="p5-empty">No assets match these filters.</p>
  }

  return (
    <div className="p5-gallery">
      <ul className="p5-gallery__grid">
        {slice.map((asset, i) => (
          <li key={asset.id}>
            <AnimatedContent distance={28} duration={0.55} delay={Math.min(i % PAGE, 8) * 0.03} threshold={0.05}>
              <SpotlightCard
                className="p5-gallery__card"
                spotlightColor="rgba(230, 0, 18, 0.35)"
                intensity={0.7}
              >
                <AssetMedia
                  asset={asset}
                  alt={`${asset.character || asset.category}: ${asset.filename}`}
                  className="p5-gallery__media"
                  label={asset.character || asset.category}
                />
                <div className="p5-gallery__caption">
                  <strong>{asset.character || asset.category}</strong>
                  <span>{asset.game}</span>
                  <span className="p5-gallery__cat">{asset.category}</span>
                </div>
              </SpotlightCard>
            </AnimatedContent>
          </li>
        ))}
      </ul>
      {visible < assets.length ? (
        <div ref={sentinel} className="p5-gallery__more" aria-hidden="true" />
      ) : (
        <p className="p5-gallery__end mono-label">
          Showing {assets.length} / {assets.length}
        </p>
      )}
    </div>
  )
}
