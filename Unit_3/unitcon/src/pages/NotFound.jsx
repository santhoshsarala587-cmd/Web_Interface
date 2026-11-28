import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <div className="page-wrap">
      <EmptyState title="That page doesn’t exist" action={<Link to="/" className="btn btn-primary btn-sm">Go to the homepage</Link>}>
        The link may be out of date. Use search (Ctrl or ⌘ + K) to find a converter.
      </EmptyState>
    </div>
  )
}
