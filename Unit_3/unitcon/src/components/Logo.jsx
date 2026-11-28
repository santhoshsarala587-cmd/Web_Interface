import { Link } from 'react-router-dom'

/** UnitCon mark: two opposing arrows (conversion) over a ruler scale (precision). */
export function LogoMark({ size = 32 }) {
  return (
    <span className="logo-mark" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 32 32" width={size * 0.66} height={size * 0.66} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 11h18" />
        <path d="m20 7 4 4-4 4" />
        <path d="M26 21H8" />
        <path d="m12 17-4 4 4 4" />
      </svg>
    </span>
  )
}

export default function Logo({ to = '/', size = 32, onClick }) {
  return (
    <Link to={to} className="brand" aria-label="UnitCon home" onClick={onClick}>
      <LogoMark size={size} />
      <span className="brand-name">UnitCon</span>
    </Link>
  )
}
