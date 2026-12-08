import { Component, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { StatusPanel } from './StatusPanel'

interface BoundaryProps {
  children: ReactNode
}

interface BoundaryState {
  error: Error | null
}

class Boundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error }
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <StatusPanel kicker="Error" title="This view failed to render" tone="alert">
        <p>{error.message || 'Something in this view threw before it could finish.'}</p>
        <p className="status-panel__actions">
          <button type="button" onClick={() => this.setState({ error: null })}>
            Try again
          </button>
          <Link to="/">Open the catalogue</Link>
        </p>
      </StatusPanel>
    )
  }
}

export function RouteErrorBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  return <Boundary key={pathname}>{children}</Boundary>
}
