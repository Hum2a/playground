import type { ReactNode } from 'react'

interface StatusPanelProps {
  kicker: string
  title: string
  heading?: 'h1' | 'p'
  tone?: 'status' | 'alert'
  children: ReactNode
}

/** Shared empty, missing, and error plate for chrome routes. */
export function StatusPanel({
  kicker,
  title,
  heading = 'h1',
  tone = 'status',
  children,
}: StatusPanelProps) {
  const Title = heading
  return (
    <section
      className="status-panel"
      role={tone === 'alert' ? 'alert' : 'status'}
    >
      <p className="mono-label status-panel__kicker">{kicker}</p>
      <Title className={heading === 'h1' ? 'display status-panel__title' : 'status-panel__title'}>
        {title}
      </Title>
      <div className="status-panel__body">{children}</div>
    </section>
  )
}
