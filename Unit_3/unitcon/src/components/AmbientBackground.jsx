// Fixed, decorative background shown on every page and every scroll position:
// glowing blobs, wind streaks, drifting unit symbols and large slow orbits.
// It sits behind all content, ignores the pointer and is hidden from assistive technology.

const WINDS = [
  { y: '8%', w: 220, dur: 9, delay: 0 }, { y: '20%', w: 140, dur: 11, delay: 2 }, { y: '32%', w: 260, dur: 10, delay: 4 },
  { y: '44%', w: 120, dur: 8.5, delay: 1 }, { y: '56%', w: 200, dur: 11.5, delay: 3 }, { y: '67%', w: 280, dur: 9.5, delay: 5 },
  { y: '78%', w: 150, dur: 10.5, delay: 0.5 }, { y: '90%', w: 230, dur: 12, delay: 2.5 },
]
const FLOATERS = [
  { t: 'km', x: '5%', y: '14%', d: 11, s: 1.5 }, { t: 'kg', x: '46%', y: '6%', d: 13, s: 1.2 },
  { t: '°C', x: '91%', y: '16%', d: 10, s: 1.7 }, { t: 'psi', x: '8%', y: '62%', d: 14, s: 1.3 },
  { t: 'GB', x: '52%', y: '86%', d: 12, s: 1.6 }, { t: 'kWh', x: '94%', y: '70%', d: 15, s: 1.2 },
  { t: 'mph', x: '28%', y: '40%', d: 12, s: 1 }, { t: 'L', x: '72%', y: '48%', d: 10, s: 1.8 },
  { t: 'ft', x: '18%', y: '88%', d: 13, s: 1.4 }, { t: 'Pa', x: '82%', y: '30%', d: 11, s: 1.1 },
]
const ORBITS = [
  { cls: 'o1', chips: [{ t: 'm', a: 0 }, { t: 'V', a: 120 }, { t: 'Ω', a: 240 }], dur: 60 },
  { cls: 'o2', chips: [{ t: 'N', a: 60 }, { t: 'J', a: 180 }, { t: 'lx', a: 300 }], dur: 48 },
]

export default function AmbientBackground() {
  return (
    <div className="ambient" aria-hidden="true">
      <span className="amb-blob a" />
      <span className="amb-blob b" />
      <span className="amb-blob c" />
      <span className="amb-grid" />
      <div className="amb-layer">
        {WINDS.map((w, i) => (
          <span key={i} className="wind" style={{ '--y': w.y, '--w': `${w.w}px`, '--dur': `${w.dur}s`, '--delay': `${w.delay}s` }} />
        ))}
        {FLOATERS.map((f) => (
          <span key={f.t} className="floater" style={{ '--x': f.x, '--y': f.y, '--dur': `${f.d}s`, '--sc': f.s }}>{f.t}</span>
        ))}
      </div>
      {ORBITS.map((o) => (
        <div key={o.cls} className={`amb-orbit ${o.cls}`}>
          <span className="orbit-ring r1" style={{ '--dur': `${o.dur}s` }}>
            {o.chips.map((c) => (
              <span key={c.t} className="orbit-arm" style={{ '--a': `${c.a}deg` }}>
                <span className="orbit-chip"><span>{c.t}</span></span>
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  )
}
