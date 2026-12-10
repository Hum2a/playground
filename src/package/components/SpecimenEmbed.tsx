import { useEffect, useState } from 'react'
import { cx } from './cx'
import { usePlaygroundReducedMotion } from './reducedMotion'
import { getSpecimenFrameProps, type SpecimenFrameProps } from '../data'

export type SpecimenEmbedProps = {
  /** Specimen slug or SPX reference. */
  id: string
  forceReducedMotion?: boolean
  className?: string
}

export function SpecimenEmbed({ id, forceReducedMotion = false, className }: SpecimenEmbedProps) {
  const inheritedMotion = usePlaygroundReducedMotion()
  const motion = forceReducedMotion || inheritedMotion
  const [result, setResult] = useState<{ id: string; motion: boolean; frame?: SpecimenFrameProps } | null>(null)

  useEffect(() => {
    let active = true
    void getSpecimenFrameProps(id, { forceReducedMotion: motion }).then(
      (frame) => {
        if (active) setResult({ id, motion, frame })
      },
      () => {
        if (active) setResult({ id, motion })
      },
    )
    return () => {
      active = false
    }
  }, [id, motion])

  const ready = result?.id === id && result.motion === motion ? result : null
  if (!ready) {
    return (
      <p className={cx('pg', 'pg-embed__status', className)} role="status">
        Loading specimen.
      </p>
    )
  }
  if (!ready.frame) {
    return (
      <p className={cx('pg', 'pg-embed__status', className)} role="status">
        Specimen unavailable.
      </p>
    )
  }
  return (
    <div
      className={cx('pg', 'pg-embed', className)}
      data-force-reduced-motion={motion ? 'true' : undefined}
    >
      <iframe {...ready.frame} loading="lazy" />
    </div>
  )
}
