import { converters } from '../data/converters.js'

// One symbol per converter, taken from the data so it always matches what the app supports.
const ITEMS = Object.values(converters).map((c) => ({ label: c.label, symbol: c.units[c.base].symbol }))
const REVERSED = [...ITEMS].reverse()

function Row({ items, reverse }) {
  const group = items.map((i) => (
    <span className="marquee-item" key={i.label}>
      <b>{i.symbol}</b>
      <small>{i.label}</small>
    </span>
  ))
  return (
    <div className={`marquee-track ${reverse ? 'reverse' : ''}`}>
      <div className="marquee-group">{group}</div>
      <div className="marquee-group">{group}</div>
    </div>
  )
}

/** Decorative, slowly scrolling strips of unit symbols (two rows, opposite directions). Hidden from assistive technology. */
export default function UnitMarquee() {
  return (
    <div className="marquee" aria-hidden="true">
      <Row items={ITEMS} />
      <Row items={REVERSED} reverse />
    </div>
  )
}
