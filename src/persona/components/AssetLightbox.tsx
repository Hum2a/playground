import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { PersonaAsset } from '../data/assets'
import { AssetMedia } from './AssetMedia'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

type Props = {
  assets: PersonaAsset[]
  index: number
  onClose: () => void
  onIndexChange: (index: number) => void
}

function enabledFocusable(panel: HTMLElement): HTMLElement[] {
  return [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true',
  )
}

export function AssetLightbox({ assets, index, onClose, onIndexChange }: Props) {
  const titleId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  const indexRef = useRef(onIndexChange)
  const assetsRef = useRef(assets)
  const currentRef = useRef(index)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])
  useEffect(() => {
    indexRef.current = onIndexChange
  }, [onIndexChange])
  useEffect(() => {
    assetsRef.current = assets
  }, [assets])
  useEffect(() => {
    currentRef.current = index
  }, [index])

  const asset = assets[index]
  const count = assets.length
  const canNav = count > 1

  // Open once: trap focus, lock scroll, restore on close. Do not re-run when
  // the viewed asset changes (that would steal focus from Next/Prev).
  useEffect(() => {
    const previous = document.activeElement
    const panel = panelRef.current
    const first = panel ? enabledFocusable(panel)[0] : undefined
    ;(first ?? panel)?.focus()

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const go = (delta: number) => {
      const list = assetsRef.current
      if (list.length === 0) return
      const next = (currentRef.current + delta + list.length) % list.length
      indexRef.current(next)
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        go(-1)
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        go(1)
        return
      }
      if (event.key !== 'Tab' || !panel) return
      const items = enabledFocusable(panel)
      if (items.length === 0) {
        event.preventDefault()
        panel.focus()
        return
      }
      const firstItem = items[0]
      const lastItem = items[items.length - 1]
      const active = document.activeElement
      const inside = active instanceof Node && panel.contains(active)
      const onPanel = active === panel
      if (event.shiftKey && (!inside || active === firstItem || onPanel)) {
        event.preventDefault()
        lastItem.focus()
      } else if (!event.shiftKey && (!inside || active === lastItem || onPanel)) {
        event.preventDefault()
        firstItem.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      if (previous instanceof HTMLElement) previous.focus()
    }
    // Mount/unmount only — parent unmounts this component when closed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!asset) return null

  const title = asset.character || asset.category || 'Asset'

  return createPortal(
    <div className="p5-lightbox">
      <button
        type="button"
        className="p5-lightbox__backdrop"
        aria-label="Close lightbox"
        onClick={() => closeRef.current()}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="p5-lightbox__panel"
      >
        <header className="p5-lightbox__head">
          <div>
            <p className="p5-lightbox__kicker mono-label">
              {index + 1} / {count}
            </p>
            <h2 id={titleId} className="p5-lightbox__title">
              {title}
            </h2>
          </div>
          <button type="button" className="p5-lightbox__close" onClick={() => closeRef.current()} data-p5-target>
            Close
          </button>
        </header>

        <div className="p5-lightbox__stage">
          <button
            type="button"
            className="p5-lightbox__nav p5-lightbox__nav--prev"
            aria-label="Previous asset"
            disabled={!canNav}
            onClick={() => onIndexChange((index - 1 + count) % count)}
            data-p5-target
          >
            ‹
          </button>
          <div className="p5-lightbox__frame">
            <AssetMedia
              asset={asset}
              alt={`${title}: ${asset.filename}`}
              label={title}
              className="p5-lightbox__media"
            />
          </div>
          <button
            type="button"
            className="p5-lightbox__nav p5-lightbox__nav--next"
            aria-label="Next asset"
            disabled={!canNav}
            onClick={() => onIndexChange((index + 1) % count)}
            data-p5-target
          >
            ›
          </button>
        </div>

        <dl className="p5-lightbox__meta">
          <div>
            <dt>Game</dt>
            <dd>{asset.game}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>{asset.category}</dd>
          </div>
          <div>
            <dt>Character</dt>
            <dd>{asset.character || '—'}</dd>
          </div>
          <div>
            <dt>Filename</dt>
            <dd className="p5-lightbox__filename">{asset.filename}</dd>
          </div>
          {asset.width && asset.height ? (
            <div>
              <dt>Size</dt>
              <dd>
                {asset.width}×{asset.height}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
    </div>,
    document.body,
  )
}
