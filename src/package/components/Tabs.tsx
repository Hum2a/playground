import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { cx } from './cx'
import { PixelVeil } from './PixelVeil'
import { prefersReducedMotion, usePlaygroundReducedMotion } from './reducedMotion'
import type { TabsTransition } from './variants'

const GOOEY_PARTICLES = [
  { x: -18, y: -12, delay: 0 },
  { x: -10, y: -16, delay: 25 },
  { x: 0, y: -18, delay: 40 },
  { x: 12, y: -15, delay: 15 },
  { x: 20, y: -10, delay: 35 },
  { x: -14, y: 12, delay: 20 },
  { x: 4, y: 15, delay: 45 },
  { x: 16, y: 11, delay: 10 },
] as const

const GOOEY_DURATION_MS = 460

type IndicatorBox = {
  x: number
  y: number
  w: number
  h: number
}

export type TabItem = {
  id: string
  label: string
  panel: ReactNode
}

export type TabsProps = {
  label: string
  items: readonly TabItem[]
  value?: string
  onValueChange?: (id: string) => void
  /** Tab-swapping animation style. Defaults to `slide`. */
  transition?: TabsTransition
  className?: string
}

export function Tabs({
  label,
  items,
  value,
  onValueChange,
  transition = 'slide',
  className,
}: TabsProps) {
  const base = useId()
  const forcedReduced = usePlaygroundReducedMotion()
  const [internal, setInternal] = useState(items[0]?.id ?? '')
  const selected = value ?? (items.some((item) => item.id === internal) ? internal : (items[0]?.id ?? ''))
  const selectedIndex = Math.max(0, items.findIndex((item) => item.id === selected))

  const [navState, setNavState] = useState<{
    index: number
    direction: 'forward' | 'backward'
    swapCount: number
  }>({ index: selectedIndex, direction: 'forward', swapCount: 0 })

  if (selectedIndex !== navState.index) {
    setNavState({
      index: selectedIndex,
      direction: selectedIndex > navState.index ? 'forward' : 'backward',
      swapCount: navState.swapCount + 1,
    })
  }

  const [gooeyBurst, setGooeyBurst] = useState<number | null>(null)
  const [prevSwapForGooey, setPrevSwapForGooey] = useState(navState.swapCount)
  if (navState.swapCount !== prevSwapForGooey) {
    setPrevSwapForGooey(navState.swapCount)
    if (transition === 'gooey' && !prefersReducedMotion(forcedReduced)) {
      setGooeyBurst(navState.swapCount)
    }
  }

  useEffect(() => {
    if (gooeyBurst === null) return
    const timer = window.setTimeout(() => {
      setGooeyBurst((current) => (current === gooeyBurst ? null : current))
    }, GOOEY_DURATION_MS)
    return () => window.clearTimeout(timer)
  }, [gooeyBurst])

  const listRef = useRef<HTMLDivElement>(null)
  const [indicator, setIndicator] = useState<IndicatorBox | null>(null)

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      const tab = list.querySelectorAll<HTMLButtonElement>('[role="tab"]')[selectedIndex]
      if (!tab) return
      const next = {
        x: tab.offsetLeft,
        y: tab.offsetTop,
        w: tab.offsetWidth,
        h: tab.offsetHeight,
      }
      setIndicator((prev) =>
        prev && prev.x === next.x && prev.y === next.y && prev.w === next.w && prev.h === next.h
          ? prev
          : next,
      )
    }
    measure()
    if (typeof ResizeObserver !== 'function') return
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [selectedIndex, items.length])

  const select = (id: string) => {
    setInternal(id)
    onValueChange?.(id)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (items.length === 0) return
    const index = Math.max(0, items.findIndex((item) => item.id === selected))
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % items.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + items.length) % items.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = items.length - 1
    else return
    event.preventDefault()
    const item = items[next]
    if (item) {
      select(item.id)
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
    }
  }

  const indicatorStyle: CSSProperties | undefined = indicator
    ? ({
        '--pg-tab-x': `${indicator.x}px`,
        '--pg-tab-y': `${indicator.y}px`,
        '--pg-tab-w': `${indicator.w}px`,
        '--pg-tab-h': `${indicator.h}px`,
      } as CSSProperties)
    : undefined

  return (
    <div
      className={cx('pg', 'pg-tabs', `pg-tabs--${transition}`, className)}
      data-transition={transition}
      data-direction={navState.direction}
    >
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        className="pg-tabs__list"
        onKeyDown={onKeyDown}
      >
        {indicator ? (
          <span
            className="pg-tabs__indicator"
            style={indicatorStyle}
            data-swap={navState.swapCount}
            aria-hidden="true"
          >
            {gooeyBurst !== null ? (
              <span key={gooeyBurst} className="pg-tabs__gooey">
                {GOOEY_PARTICLES.map((particle, index) => (
                  <span
                    key={index}
                    className="pg-tabs__particle"
                    style={
                      {
                        '--pg-gx': `${particle.x}px`,
                        '--pg-gy': `${particle.y}px`,
                        '--pg-gd': `${particle.delay}ms`,
                      } as CSSProperties
                    }
                  />
                ))}
              </span>
            ) : null}
          </span>
        ) : null}
        {items.map((item, index) => {
          const on = item.id === selected
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${base}-tab-${index}`}
              aria-selected={on}
              aria-controls={`${base}-panel-${index}`}
              tabIndex={on ? 0 : -1}
              className={cx('pg-tabs__tab', on && 'pg-tabs__tab--on')}
              onClick={() => select(item.id)}
            >
              <span className="pg-tabs__label">{item.label}</span>
            </button>
          )
        })}
      </div>
      {items.map((item, index) => {
        const on = item.id === selected
        return (
          <div
            key={item.id}
            role="tabpanel"
            id={`${base}-panel-${index}`}
            aria-labelledby={`${base}-tab-${index}`}
            hidden={!on}
            tabIndex={0}
            className="pg-tabs__panel"
          >
            {on ? (
              <>
                <div key={`${item.id}-${navState.swapCount}`} className="pg-tabs__panel-inner">
                  {item.panel}
                </div>
                {transition === 'pixel' ? (
                  <PixelVeil
                    triggerKey={`${item.id}-${navState.swapCount}`}
                    playOnMount={navState.swapCount > 0}
                    reducedMotion={prefersReducedMotion(forcedReduced)}
                    className="pg-pixel-veil--tabs"
                  />
                ) : null}
              </>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
