import { useEffect, useState } from 'react'
import { cx } from './cx'
import { getSpecimenFrameProps, type SpecimenFrameProps } from '../data'

export type SpecimenEmbedProps = {
  /** Specimen slug or SPX reference. */
  id: string
  forceReducedMotion?: boolean
  className?: string
}

export function SpecimenEmbed({ id, forceReducedMotion = false, className }: SpecimenEmbedProps) {
  const [result, setResult] = useState<{ id: string; frame?: SpecimenFrameProps } | null>(null)

  useEffect(() => {
    let active = true
    void getSpecimenFrameProps(id, { forceReducedMotion }).then((frame) => {
      if (active) setResult({ id, frame })
    })
    return () => {
      active = false
    }
  }, [id, forceReducedMotion])

  const ready = result?.id === id ? result : null
  if (!ready) {
    return (
      <p className={cx('pg', 'pg-embed__status', className)} role="status">
        Loading specimen.
      </p>
    )
  }
  if (!ready.frame) {
    return <p className={cx('pg', 'pg-embed__status', className)}>Specimen unavailable.</p>
  }
  return (
    <div
      className={cx('pg', 'pg-embed', className)}
      data-force-reduced-motion={forceReducedMotion ? 'true' : undefined}
    >
      <iframe {...ready.frame} loading="lazy" />
    </div>
  )
}
