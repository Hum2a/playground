import { Link } from 'react-router-dom'
import { useDocumentTitle } from './useDocumentTitle'
import { StatusPanel } from './StatusPanel'

export function NotFound() {
  useDocumentTitle(
    'Not found — Specimen Archive',
    'That address is not a catalogue plate, the playground, or an archive page.',
  )

  return (
    <StatusPanel kicker="SPX-404" title="That plate is not in the archive">
      <p>The address does not match a catalogue route. Check the reference, or start from the index.</p>
      <p className="status-panel__actions">
        <Link to="/">Open the catalogue</Link>
        <Link to="/playground">Open the playground</Link>
      </p>
    </StatusPanel>
  )
}
