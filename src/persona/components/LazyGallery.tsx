import { useEffect, useMemo, useRef, useState } from 'react'
import AnimatedContent from '../vendor/react-bits/AnimatedContent/AnimatedContent'
import SpotlightCard from '../vendor/react-bits/SpotlightCard/SpotlightCard'
import type { PersonaAsset } from '../data/assets'
import { AssetLightbox } from './AssetLightbox'
import { AssetMedia } from './AssetMedia'

const PAGE = 24

type Props = {
  assets: PersonaAsset[]
}

export function LazyGallery({ assets }: Props) {
  const [visible, setVisible] = useState(PAGE)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const sentinel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setVisible(PAGE)
    setOpenIndex(null)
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

  useEffect(() => {
    if (openIndex == null) return
    if (openIndex >= visible) {
      setVisible((v) => Math.min(assets.length, Math.max(v, openIndex + 1)))
    }
  }, [openIndex, visible, assets.length])

  if (assets.length === 0) {
    return <p className="p5-empty">No assets match these filters.</p>
  }

  return (
    <div className="p5-gallery">
      <ul className="p5-gallery__grid">
        {slice.map((asset, i) => {
          const ratio =
            asset.width && asset.height && asset.height > 0
              ? `${asset.width} / ${asset.height}`
              : '1 / 1'
          const label = asset.character || asset.category
          return (
            <li key={asset.id}>
              <AnimatedContent
                distance={28}
                duration={0.55}
                delay={Math.min(i % PAGE, 8) * 0.03}
                threshold={0.05}
              >
                <SpotlightCard
                  className="p5-gallery__card"
                  spotlightColor="rgba(230, 0, 18, 0.35)"
                  intensity={0.7}
                >
                  <button
                    type="button"
                    className="p5-gallery__hit"
                    onClick={() => setOpenIndex(i)}
                    aria-label={`Open ${label}: ${asset.filename}`}
                    data-p5-target
                  >
                    <span
                      className="p5-gallery__media-frame"
                      style={{ aspectRatio: ratio }}
                    >
                      <AssetMedia
                        asset={asset}
                        alt={`${label}: ${asset.filename}`}
                        className="p5-gallery__media"
                        label={label}
                      />
                    </span>
                    <span className="p5-gallery__caption">
                      <strong>{label}</strong>
                      <span>{asset.game}</span>
                      <span className="p5-gallery__cat">{asset.category}</span>
                    </span>
                  </button>
                </SpotlightCard>
              </AnimatedContent>
            </li>
          )
        })}
      </ul>
      {visible < assets.length ? (
        <div ref={sentinel} className="p5-gallery__more" aria-hidden="true" />
      ) : (
        <p className="p5-gallery__end mono-label">
          Showing {assets.length} / {assets.length}
        </p>
      )}
      {openIndex != null ? (
        <AssetLightbox
          assets={assets}
          index={openIndex}
          onClose={() => setOpenIndex(null)}
          onIndexChange={setOpenIndex}
        />
      ) : null}
    </div>
  )
}
