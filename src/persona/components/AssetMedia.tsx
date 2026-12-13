import type { CSSProperties } from 'react'
import type { PersonaAsset } from '../data/assets'

type Props = {
  asset: PersonaAsset | null | undefined
  alt: string
  className?: string
  style?: CSSProperties
  label?: string
}

/** Renders a licensed asset image, or a tasteful aspect-ratio placeholder. */
export function AssetMedia({ asset, alt, className, style, label }: Props) {
  const w = asset?.width || 3
  const h = asset?.height || 4
  const path = asset?.localPath

  if (path) {
    return (
      <img
        className={className}
        style={style}
        src={path}
        alt={alt}
        loading="lazy"
        decoding="async"
        width={asset?.width}
        height={asset?.height}
      />
    )
  }

  return (
    <span
      className={`p5-placeholder ${className ?? ''}`}
      style={{
        ...style,
        aspectRatio: `${w} / ${h}`,
      }}
      role="img"
      aria-label={`${alt} (placeholder — assets load at deploy)`}
    >
      <span className="p5-placeholder__rule" aria-hidden="true" />
      <span className="p5-placeholder__meta">
        <span className="p5-placeholder__title">{label || asset?.filename || 'Asset'}</span>
        {asset ? (
          <span className="p5-placeholder__dims">
            {asset.width}×{asset.height}
            {asset.bytes ? ` · ${(asset.bytes / 1024).toFixed(0)} KB` : ''}
          </span>
        ) : null}
      </span>
    </span>
  )
}
