import { useMemo } from 'react'
import { useMedia } from './useMedia.js'
import { num, shorten } from './format.js'

/*
 * Animasi "jaringan menyebar". Dekoratif: indeks bernomor di sebelahnya
 * adalah versi teks yang lengkap, jadi SVG ini disembunyikan dari pembaca layar.
 * Desktop: lingkar dalam = terhubung langsung, lingkar luar = lebih jauh, ~1,6 dtk.
 * Mobile: kipas ke bawah, maks 6 node, ~1 dtk.
 * prefers-reduced-motion: fade statis (diatur di CSS).
 */
export default function NetworkReveal({ topic, rows, onPick }) {
  const mobile = useMedia('(max-width: 719px)')
  const layout = useMemo(() => (mobile ? fan(rows) : rings(rows)), [rows, mobile])

  return (
    <figure className={`network ${mobile ? 'network--fan' : ''}`} aria-hidden="true">
      <svg viewBox={layout.viewBox} className="network__svg" focusable="false">
        <g className="network__lines">
          {layout.nodes.map((n) => (
            <line
              key={`l-${n.id}`}
              x1={n.from.x}
              y1={n.from.y}
              x2={n.x}
              y2={n.y}
              pathLength="1"
              className={`net-line ${n.unexpected ? 'net-line--lime' : ''} ${n.distance > 1 ? 'net-line--far' : ''}`}
              style={{ '--d': n.delay }}
            />
          ))}
        </g>
        <g className="net-node net-node--topic" style={{ '--d': 0 }}>
          <circle cx={layout.center.x} cy={layout.center.y} r={mobile ? 9 : 11} />
          {!mobile && (
            <text x={layout.center.x} y={layout.center.y + 34} textAnchor="middle" className="net-label net-label--topic">
              {shorten(topic.title, 30)}
            </text>
          )}
        </g>
        {layout.nodes.map((n) => (
          <g
            key={n.id}
            className={`net-node ${n.unexpected ? 'net-node--lime' : ''}`}
            style={{ '--d': n.delay + 0.25 }}
            onClick={() => onPick(n.id)}
          >
            <circle cx={n.x} cy={n.y} r={n.unexpected ? 8 : 6} />
            <text
              x={n.x + (mobile ? 0 : n.side * 14)}
              y={mobile ? n.y + 22 : n.y + 4}
              textAnchor={mobile ? 'middle' : n.side > 0 ? 'start' : 'end'}
              className="net-label"
            >
              <tspan className="net-label__no">{num(n.n)}</tspan>
              {!mobile && <tspan dx="6">{shorten(n.title, 17)}</tspan>}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="network__key mono">
        <span><i className="key key--near" /> dekat</span>
        <span><i className="key key--far" /> lebih jauh</span>
        <span><i className="key key--lime" /> unexpected</span>
      </figcaption>
    </figure>
  )
}

function base(rows) {
  return rows.map((r, i) => ({
    id: r.id,
    n: i + 1,
    title: r.item.title,
    distance: r.distance,
    via: r.via,
    unexpected: i === 0 && r.conn.kind === 'unexpected',
  }))
}

function rings(rows) {
  const W = 600
  const H = 400
  const c = { x: W / 2, y: H / 2 }
  const SX = 1.05 // lingkaran sedikit direntangkan ke samping supaya label muat
  const nodes = base(rows)
  const pos = new Map(nodes.map((n) => [n.id, n]))

  // Urutkan keliling lingkaran: tiap ide langsung diikuti ide yang lewat dia,
  // lalu bagi sudut rata supaya label tidak bertumpuk.
  const order = []
  const add = (n) => {
    if (order.includes(n)) return
    order.push(n)
    nodes.filter((m) => m.via === n.id).forEach(add)
  }
  nodes.filter((n) => n.distance === 1).forEach(add)
  nodes.forEach(add)
  const step = (Math.PI * 2) / Math.max(order.length, 1)
  order.forEach((n, i) => {
    const angle = -Math.PI / 2 + step / 2 + i * step
    const r = n.unexpected ? 140 : [0, 85, 125, 150][Math.min(n.distance, 3)]
    n.x = c.x + Math.cos(angle) * r * SX
    n.y = c.y + Math.sin(angle) * r
    n.side = Math.cos(angle) >= 0 ? 1 : -1
    const parent = n.via && pos.get(n.via)
    n.from = parent && parent.distance < n.distance ? parent : c
  })

  let t = 0
  nodes.forEach((n) => {
    n.delay = n.unexpected ? 1.1 : n.distance === 1 ? 0.15 + t++ * 0.12 : 0.6 + (t++ - 1) * 0.1
  })
  return { viewBox: `0 0 ${W} ${H}`, center: c, nodes }
}

function fan(rows) {
  const W = 360
  const H = 230
  const c = { x: W / 2, y: 26 }
  const nodes = base(rows).slice(0, 6)
  const k = nodes.length
  nodes.forEach((n, i) => {
    const t = k > 1 ? i / (k - 1) : 0.5
    const a = Math.PI * (0.92 - t * 0.84) // dari kiri bawah ke kanan bawah
    const r = n.distance > 1 || n.unexpected ? 165 : 130
    n.x = c.x + Math.cos(a) * r
    n.y = c.y + Math.sin(a) * r * 0.95
    n.from = c
    n.side = 1
    n.delay = n.unexpected ? 0.6 : 0.08 + i * 0.08
  })
  return { viewBox: `0 0 ${W} ${H}`, center: c, nodes }
}
