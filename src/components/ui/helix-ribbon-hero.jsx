import * as React from 'react'

/**
 * HelixRibbonHero (diadaptasi untuk The Unseen Library dari komponen helix-ribbon-hero).
 *
 * Judul dua baris mendarat huruf demi huruf di samping satu pelat kecil. Saat digulir,
 * dua baris judul bergeser berlawanan arah, lalu pita kartu yang dililitkan pada heliks
 * naik dan berputar melewati layar. Setelah pita lewat, enam kartu pertama turun jadi
 * kisi berketerangan.
 *
 * Perubahan dari aslinya:
 * - JavaScript biasa (tanpa TypeScript), tanpa "use client" (bukan Next.js).
 * - Tanpa Google Fonts: font dipasang app lewat @fontsource. Judul memakai Instrument Serif,
 *   label memakai IBM Plex Mono, teks isi memakai Inter. Metrik huruf diukur saat jalan,
 *   jadi tidak terikat ke Anton.
 * - Tanpa konten demo bawaan; semua teks dan gambar wajib dari pemanggil.
 * - `accent`: satu kata di judul yang diberi warna aksen.
 * - Kartu kisi boleh punya `href` + `onSelect`; kartu baru bisa diklik setelah mendarat.
 * - `onCta`: handler klik untuk tombol CTA (mis. gulir ke kolom pencarian).
 *
 * Section ini mem-pin panggungnya selama `screens` tinggi layar. `height` harus panjang pasti.
 */

// #region motion
export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)
/** 0 sebelum a, 1 setelah b, linear di antaranya. */
export const seg = (p, a, b) => clamp01((p - a) / (b - a))
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const easeOut = (t) => 1 - Math.pow(1 - t, 3)
export const easeSine = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t)

/** Jendela gulir cerita, 0 sampai 1 sepanjang pin. */
export const PHASE = {
  bio: [0, 0.06],
  split: [0.08, 0.36],
  helix: [0.02, 0.62],
  grid: [0.53, 0.63],
  gridStagger: 0.026,
  gridScroll: [0.8, 1],
  /** reduced motion: memudar di tempat */
  calmOut: [0.04, 0.2],
  calmIn: [0.42, 0.58],
}

/** Kartu per putaran heliks, dan kenaikan per putaran dalam tinggi kartu. */
export const HELIX = { perTurn: 7, slices: 4, pitch: 1.34, tiltZ: -17, tiltX: -9 }

export function headline(p) {
  const t = easeInOut(seg(p, PHASE.split[0], PHASE.split[1]))
  return { l1: t, l2: -t, gone: t >= 1 }
}

export function helix(p) {
  const t = seg(p, PHASE.helix[0], PHASE.helix[1])
  return { rise: easeSine(t) * 0.35 + t * 0.65, spin: -0.85 * Math.PI + t * 2.1 * Math.PI, t }
}

export function gridCard(p, i) {
  const a = PHASE.grid[0] + i * PHASE.gridStagger
  return easeOut(seg(p, a, a + (PHASE.grid[1] - PHASE.grid[0])))
}

export function gridScroll(p) {
  return easeInOut(seg(p, PHASE.gridScroll[0], PHASE.gridScroll[1]))
}

export const AUTO = { play: 10000, hold: 2400, rewind: 3400, rest: 1600 }
export function autoProgress(ms) {
  const cycle = AUTO.play + AUTO.hold + AUTO.rewind + AUTO.rest
  const m = ((ms % cycle) + cycle) % cycle
  if (m < AUTO.play) return easeSine(m / AUTO.play)
  if (m < AUTO.play + AUTO.hold) return 1
  if (m < AUTO.play + AUTO.hold + AUTO.rewind) return 1 - easeSine((m - AUTO.play - AUTO.hold) / AUTO.rewind)
  return 0
}
// #endregion

const DISPLAY = "'Instrument Serif','Times New Roman',serif"
const BODY = "'Inter Variable',Inter,ui-sans-serif,system-ui,sans-serif"
const LABEL = "'IBM Plex Mono',ui-monospace,monospace"

const CSS = [
  '.hrh-root{position:relative;width:100%;isolation:isolate}',
  '.hrh-root img{max-width:none;display:block}',
  // Inline style diubah tiap frame dan diukur langsung; transisi global (mis. aturan reduced motion app) merusak pengukuran.
  '.hrh-root,.hrh-root *{transition:none !important}',
  `.hrh-stage{position:sticky;top:0;overflow:hidden;color:var(--hrh-fg);background:var(--hrh-bg);--hrh-g:clamp(16px,2.2vw,32px);font-family:${BODY}}`,
  '.hrh-view{position:absolute;inset:0;perspective-origin:50% 50%}',
  '.hrh-scene{position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d}',
  '.hrh-screw,.hrh-group{position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d}',
  '.hrh-slice{position:absolute;left:0;top:0;transform-origin:0 0;background-repeat:no-repeat;backface-visibility:hidden}',
  `.hrh-line{position:absolute;left:0;top:0;white-space:nowrap;font-family:${DISPLAY};font-weight:400;line-height:1;letter-spacing:-0.015em}`,
  '.hrh-ch{display:inline-block}',
  '.hrh-accent{color:var(--hrh-accent)}',
  '.hrh-port{position:absolute;left:0;top:0;overflow:hidden;background:#1f201d}',
  '.hrh-root:not([data-ready=true]) .hrh-view,.hrh-root:not([data-ready=true]) .hrh-count,.hrh-root:not([data-ready=true]) .hrh-fade{visibility:hidden}',
  '.hrh-root[data-ready=true] .hrh-ch{animation:hrh-rise .7s cubic-bezier(.2,.75,.2,1) both}',
  '.hrh-root[data-ready=true] .hrh-port{animation:hrh-port .8s cubic-bezier(.2,.75,.2,1) .32s both}',
  '.hrh-port img{width:100%;height:100%;object-fit:cover}',
  '.hrh-root[data-ready=true] .hrh-fade{animation:hrh-fade .7s ease-out .55s both}',
  `.hrh-nav{position:absolute;left:0;right:0;top:0;z-index:6;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:var(--hrh-g);padding-top:calc(var(--hrh-g) * .55);padding-bottom:calc(var(--hrh-g) * .55);background:var(--hrh-bg);font-family:${LABEL};font-size:13px;font-weight:500;letter-spacing:.04em;text-transform:uppercase;line-height:1}`,
  '.hrh-nav a{color:inherit;text-decoration:none;display:inline-flex;align-items:center;min-height:44px}',
  '.hrh-nav a:hover{opacity:.7}',
  '.hrh-nav a:focus-visible,.hrh-card a:focus-visible{outline:2px solid var(--hrh-accent);outline-offset:4px}',
  '.hrh-brand{display:inline-flex;align-items:center;gap:.6em}',
  '.hrh-brand::before{content:"";width:.6em;height:.6em;border-radius:50%;background:var(--hrh-accent)}',
  '.hrh-links{position:absolute;left:50%;transform:translateX(-50%);display:flex;gap:.9em;align-items:center;white-space:nowrap}',
  '.hrh-links span{opacity:.55}',
  '.hrh-cta{border:1px solid currentColor;padding:0 1.1em;border-radius:999px}',
  '.hrh-foot{position:absolute;left:0;right:0;bottom:0;z-index:4;display:flex;align-items:flex-end;justify-content:space-between;gap:24px;padding:var(--hrh-g)}',
  '.hrh-bio{margin:0;max-width:26em;font-size:clamp(15px,1.25vw,19px);font-weight:450;line-height:1.35;letter-spacing:-0.005em;color:var(--hrh-soft)}',
  `.hrh-hint{font-family:${LABEL};font-size:12px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;line-height:1;white-space:nowrap;color:var(--hrh-muted)}`,
  `.hrh-count{position:absolute;left:0;top:0;z-index:3;font-family:${LABEL};font-size:12px;font-weight:500;letter-spacing:.06em;text-transform:uppercase;line-height:1;white-space:nowrap;color:var(--hrh-muted)}`,
  '.hrh-grid{position:absolute;inset:0;z-index:5;pointer-events:none}',
  '.hrh-card{position:absolute;left:0;top:0;opacity:0;visibility:hidden}',
  '.hrh-card a{color:inherit;text-decoration:none;display:block}',
  '.hrh-card a:hover .hrh-card-img{outline:1px solid var(--hrh-accent);outline-offset:3px}',
  '.hrh-card-img{position:relative;overflow:hidden;background:#1f201d}',
  '.hrh-card-img img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover}',
  `.hrh-cap{display:flex;justify-content:space-between;gap:12px;padding-top:10px;font-family:${LABEL};font-size:12px;font-weight:500;letter-spacing:.04em;text-transform:uppercase;line-height:1.2}`,
  '.hrh-cap span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '.hrh-cap span:last-child{color:var(--hrh-muted);flex:none}',
  '@keyframes hrh-rise{from{transform:translateY(60%);filter:blur(12px);opacity:0}60%{opacity:1}to{transform:none;filter:blur(0);opacity:1}}',
  '@keyframes hrh-port{from{clip-path:inset(0 0 100% 0);filter:blur(8px)}to{clip-path:inset(0 0 0 0);filter:blur(0)}}',
  '@keyframes hrh-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
  '@media (max-width:719px){.hrh-links{display:none}.hrh-hint{display:none}}',
  '@media (prefers-reduced-motion:reduce){.hrh-root[data-ready=true] .hrh-ch,.hrh-root[data-ready=true] .hrh-port,.hrh-root[data-ready=true] .hrh-fade{animation:none}}',
].join('\n')

const px = (v) => v.toFixed(2) + 'px'

function prefersReduced() {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Tinggi huruf kapital dan posisi baseline font judul dalam kotak line-height: 1, sebagai pecahan ukuran font. */
function measureFace(family) {
  try {
    const ctx = document.createElement('canvas').getContext('2d')
    ctx.font = '400 100px ' + family
    const m = ctx.measureText('H')
    const A = m.fontBoundingBoxAscent
    const D = m.fontBoundingBoxDescent
    const cap = m.actualBoundingBoxAscent
    if (!A || !cap) throw new Error('no metrics')
    return { cap: cap / 100, base: (1 - (A + D) / 100) / 2 + A / 100 }
  } catch {
    return { cap: 0.68, base: 0.83 }
  }
}

export default function HelixRibbonHero({
  height = '100svh',
  screens = 4,
  greeting = '',
  name = '',
  accent = '',
  portrait,
  portraitAlt = '',
  projects = [],
  brand = '',
  brandHref = '#/',
  links = [],
  cta,
  onCta,
  count = '',
  bio = '',
  scrollHint = '',
  background = '#171816',
  foreground = '#f1eee6',
  accentColor = '#c6e36a',
  muted = '#a6a49c',
  soft = '#d2cfc6',
  autoPlay = false,
  className,
}) {
  const rootRef = React.useRef(null)
  const stageRef = React.useRef(null)
  const viewRef = React.useRef(null)
  const groupRef = React.useRef(null)
  const screwRef = React.useRef(null)
  const l1Ref = React.useRef(null)
  const l2Ref = React.useRef(null)
  const portRef = React.useRef(null)
  const countRef = React.useRef(null)
  const footRef = React.useRef(null)
  const gridRef = React.useRef(null)
  // Ujung bawah pita keluar layar paling akhir, saat kisi mendarat, jadi enam kartu kisi
  // ada di ujung atas pita dan sudah lewat sebelum ubinnya tiba.
  const ribbon = projects.slice(0, 12).reverse()
  const tiles = projects.slice(0, 6)
  const [ready, setReady] = React.useState(false)
  const [reduced, setReduced] = React.useState(false)

  React.useEffect(() => {
    setReduced(prefersReduced())
    let live = true
    const go = () => live && setReady(true)
    const fonts = typeof document !== 'undefined' ? document.fonts : undefined
    const t = window.setTimeout(go, 2500)
    if (fonts) {
      Promise.all([fonts.load("400 100px 'Instrument Serif'"), fonts.load("500 13px 'IBM Plex Mono'"), fonts.load("450 16px 'Inter Variable'")])
        .catch(() => undefined)
        .then(go)
    } else go()
    return () => {
      live = false
      window.clearTimeout(t)
    }
  }, [])

  React.useEffect(() => {
    const root = rootRef.current
    const stage = stageRef.current
    const view = viewRef.current
    const group = groupRef.current
    const screw = screwRef.current
    const l1 = l1Ref.current
    const l2 = l2Ref.current
    const port = portRef.current
    const countEl = countRef.current
    const foot = footRef.current
    const grid = gridRef.current
    if (!ready || !root || !stage || !view || !group || !screw || !l1 || !l2 || !port || !countEl || !foot || !grid) return
    const slices = Array.from(screw.children)
    const cards = Array.from(grid.children)
    const n = ribbon.length
    const S = HELIX.slices
    const face = measureFace(DISPLAY)

    const L = { W: 0, H: 0, R: 0, cw: 0, ch: 0, pitch: 0, dTheta: 0, persp: 0, zHead: 0, cols: 3, slot: [], tw: 0, th: 0, gridH: 0, top: 0, g: 0 }
    const layout = () => {
      const W = stage.clientWidth
      const H = stage.clientHeight
      if (!W || !H) return
      L.W = W
      L.H = H
      const mobile = W < 720
      const g = parseFloat(getComputedStyle(foot).paddingLeft) || 24
      L.g = g

      // heliks
      const U = Math.max(Math.min(W, H * 1.6), H * 0.62)
      L.cw = U * 0.4
      L.ch = L.cw / 1.5
      L.dTheta = (Math.PI * 2) / HELIX.perTurn
      L.R = L.cw / L.dTheta
      L.pitch = L.ch * HELIX.pitch
      L.persp = U * 1.05
      view.style.perspective = px(L.persp)
      const sw = 2 * L.R * Math.sin(L.dTheta / S / 2)
      const dy = (L.pitch * (L.dTheta / S)) / (Math.PI * 2)
      const skew = (Math.atan2(dy, sw) * 180) / Math.PI
      for (let k = 0; k < slices.length; k++) {
        const back = k % 2
        const i = Math.floor(k / (2 * S))
        const j = Math.floor(k / 2) % S
        const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S)
        const y = -(L.pitch * a) / (Math.PI * 2)
        const el = slices[k]
        el.style.width = px(sw + 2)
        el.style.height = px(L.ch)
        el.style.backgroundSize = px(sw * S) + ' ' + px(L.ch)
        el.style.backgroundPosition = px(1 - (back ? S - 1 - j : j) * sw) + ' 0px'
        el.style.transform =
          'rotateY(' + ((a * 180) / Math.PI).toFixed(3) + 'deg) translate3d(' + px(-sw / 2 - 1) + ',' + px(y - L.ch / 2 + dy / 2) + ',' + px(L.R) + ') skewY(' + (-skew).toFixed(3) + 'deg)' + (back ? ' translateX(' + px(sw + 2) + ') rotateY(180deg)' : '')
      }

      // judul: diukur di 100px lalu dipaskan. Sedikit di belakang muka pita supaya kartu
      // terdekat lewat di depannya; ukurannya dibesarkan sebesar yang diambil perspektif.
      L.zHead = -L.R * 0.45
      const s = L.persp / (L.persp - L.zHead)
      l1.style.fontSize = '100px'
      l2.style.fontSize = '100px'
      const w1 = l1.offsetWidth
      const w2 = l2.offsetWidth
      const { cap, base } = face
      const lead1 = l1.querySelector('[data-lead]')
      const o2 = lead1 ? lead1.offsetWidth / 100 : 0.5
      const pw = cap * 0.8
      const gap = 0.08
      const lg = cap * 0.16
      const bw = Math.max(w1 / 100 + gap + pw, o2 + w2 / 100)
      const bh = cap * 2 + lg
      const f = Math.min(((mobile ? 0.9 : 0.8) * W) / bw, ((mobile ? 0.36 : 0.47) * H) / bh)
      const capH = cap * f
      const left = -(bw * f) / 2 + (mobile ? 0 : W * 0.015)
      const topY = H * (mobile ? -0.08 : -0.06) - (bh * f) / 2
      const place = (el, x, capTop) => {
        el.style.fontSize = px(f / s)
        el.dataset.x = String(x / s)
        el.dataset.y = String((capTop - base * f + capH) / s)
      }
      place(l1, left, topY)
      place(l2, left + o2 * f, topY + capH + lg * f)
      port.style.width = px((pw * f) / s)
      port.style.height = px(capH / s)
      port.dataset.x = String((left + (w1 / 100 + gap) * f) / s)
      port.dataset.y = String(topY / s)
      // hitungan: di bawah baris kedua, rata kiri dengan judul
      const baseline2 = topY + capH * 2 + lg * f
      countEl.style.left = px(W / 2 + left)
      countEl.style.top = px(H / 2 + baseline2 + (mobile ? 22 : Math.max(22, f * 0.18)))

      // kisi
      const cols = mobile ? 2 : 3
      const gx = mobile ? 12 : Math.round(g * 0.9)
      const gy = mobile ? 22 : Math.round(g * 1.2)
      const navH = stage.querySelector('.hrh-nav').offsetHeight
      L.cols = cols
      L.tw = (W - 2 * g - (cols - 1) * gx) / cols
      L.th = L.tw / 1.5
      const capRow = 26
      const rows = Math.ceil(tiles.length / cols)
      L.gridH = rows * (L.th + capRow) + (rows - 1) * gy
      L.top = navH + (mobile ? 12 : g * 0.6)
      L.slot = tiles.map((_, i) => ({ x: g + (i % cols) * (L.tw + gx), y: Math.floor(i / cols) * (L.th + capRow + gy) }))
      cards.forEach((c) => {
        const img = c.querySelector('.hrh-card-img')
        img.style.width = px(L.tw)
        img.style.height = px(L.th)
        c.style.width = px(L.tw)
      })
      draw(true)
    }

    let cur = 0
    let goal = 0
    const shade = new Float32Array(slices.length).fill(-1)
    const draw = (force) => {
      const p = cur
      const { W, H } = L
      if (!W) return
      const calm = reduced

      const hd = headline(p)
      const out = calm ? 1 - seg(p, PHASE.calmOut[0], PHASE.calmOut[1]) : 1
      const shift = W * 0.95
      const z = L.zHead
      const s = L.persp / (L.persp - z)
      const setHead = (el, dx) => {
        const x = Number(el.dataset.x) + dx / s
        const y = Number(el.dataset.y)
        el.style.transform = 'translate3d(' + px(x) + ',' + px(y) + ',' + px(z) + ')'
        el.style.opacity = calm ? String(out) : hd.gone ? '0' : '1'
      }
      setHead(l1, calm ? 0 : hd.l1 * shift)
      setHead(port, calm ? 0 : hd.l1 * shift)
      setHead(l2, calm ? 0 : hd.l2 * shift)
      const bioT = calm ? 1 - out : seg(p, PHASE.bio[0], PHASE.bio[1])
      foot.style.opacity = String(1 - bioT)
      foot.style.transform = 'translateY(' + px(bioT * 40) + ')'
      foot.style.visibility = bioT >= 1 ? 'hidden' : ''
      const cT = calm ? 1 - out : seg(p, PHASE.split[0], PHASE.split[0] + 0.08)
      countEl.style.opacity = String(1 - cT)
      countEl.style.transform = 'translateX(' + px(-cT * 30) + ')'

      const hx = helix(p)
      if (calm || hx.t <= 0 || hx.t >= 1) {
        group.style.visibility = 'hidden'
      } else {
        group.style.visibility = 'visible'
        const span = (L.pitch * ((n - 1) * L.dTheta)) / (Math.PI * 2)
        const reach = H / 2 + span / 2 + L.ch * 1.6
        const rise = reach - hx.rise * 2 * reach
        const phi = hx.spin
        const screwY = -(L.pitch * phi) / (Math.PI * 2)
        const centre = -(span / 2) + screwY
        group.style.transform =
          'translate3d(' + px(-W * 0.04) + ',' + px(rise - centre) + ',' + px(-L.R) + ') rotateZ(' + HELIX.tiltZ + 'deg) rotateX(' + HELIX.tiltX + 'deg)'
        screw.style.transform = 'rotateY(' + ((phi * 180) / Math.PI).toFixed(3) + 'deg) translateY(' + px(screwY) + ')'
        for (let k = 0; k < slices.length; k++) {
          const i = Math.floor(k / (2 * S))
          const j = Math.floor(k / 2) % S
          const a = i * L.dTheta + (j + 0.5) * (L.dTheta / S) + phi
          const c = k % 2 ? -Math.cos(a) : Math.cos(a)
          if (c < -0.05) continue
          const b = 0.62 + 0.38 * Math.max(0, c)
          if (force || Math.abs(b - shade[k]) > 0.015) {
            shade[k] = b
            slices[k].style.filter = 'brightness(' + b.toFixed(3) + ')'
          }
        }
      }

      const scrollY = gridScroll(p)
      const avail = H - L.top - L.g
      const landY = H * 0.4
      const endY = L.gridH <= avail ? L.top + (avail - L.gridH) / 2 : H - L.g - L.gridH
      const baseY = landY + (endY - landY) * scrollY
      for (let i = 0; i < cards.length; i++) {
        const el = cards[i]
        const slot = L.slot[i]
        const t = calm ? seg(p, PHASE.calmIn[0], PHASE.calmIn[1]) : gridCard(p, i)
        if (t <= 0) {
          el.style.opacity = '0'
          el.style.visibility = 'hidden'
          continue
        }
        el.style.visibility = 'visible'
        // bisa diklik hanya setelah mendarat
        el.style.pointerEvents = t > 0.98 ? 'auto' : 'none'
        const img = el.querySelector('.hrh-card-img')
        const cap = el.querySelector('.hrh-cap')
        if (calm) {
          el.style.opacity = String(t)
          el.style.transform = 'translate(' + px(slot.x) + ',' + px(baseY + slot.y) + ')'
          img.style.width = px(L.tw)
          img.style.height = px(L.th)
          cap.style.opacity = '1'
          continue
        }
        const k = 1 - t
        const grow = 1 + 0.4 * k
        const w = L.tw * grow
        const h = L.th * grow
        const row = Math.floor(i / L.cols)
        const col = i % L.cols
        const sx = slot.x - (w - L.tw) / 2
        const sy = baseY + slot.y
        let fromX = sx
        let fromY = sy
        if (row > 0) fromY = H + h * 0.1
        else if (col === 0) fromX = -w * 1.05
        else if (col === L.cols - 1) fromX = W + w * 0.05
        else fromY = -h * 1.05
        const x = sx + (fromX - sx) * k
        const y = sy + (fromY - sy) * k
        img.style.width = px(w)
        img.style.height = px(h)
        el.style.width = px(w)
        el.style.opacity = String(Math.min(1, t * 3))
        img.style.filter = k > 0.01 ? 'blur(' + (k * 7).toFixed(2) + 'px)' : ''
        el.style.transform = 'translate(' + px(x) + ',' + px(y) + ') perspective(' + px(L.persp) + ') rotateX(' + (k * 16).toFixed(2) + 'deg)'
        cap.style.opacity = String(seg(t, 0.8, 1))
      }
    }

    const target = () => {
      const r = root.getBoundingClientRect()
      const run = r.height - stage.offsetHeight
      return run > 0 ? clamp01(-r.top / run) : 0
    }
    let auto = autoPlay && !reduced && target() < 0.002
    let autoT0 = -1
    const INTRO = 1400
    const stop = () => {
      if (!auto) return
      auto = false
      goal = target()
    }
    let raf = 0
    let last = performance.now()
    const start = last
    let visible = true
    const tick = (now) => {
      const dt = Math.min(64, now - last)
      last = now
      if (auto) {
        if (now - start > INTRO) {
          if (autoT0 < 0) autoT0 = now
          goal = autoProgress(now - autoT0)
        } else goal = 0
      } else goal = target()
      if (reduced) cur = goal
      else {
        const k = 1 - Math.exp(-dt / (auto ? 40 : 110))
        cur += (goal - cur) * k
        if (Math.abs(goal - cur) < 0.00005) cur = goal
      }
      draw()
      raf = visible ? requestAnimationFrame(tick) : 0
    }
    // loop tidur saat section di luar layar
    const io = new IntersectionObserver((es) => {
      visible = es[es.length - 1].isIntersecting
      if (visible && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      }
    })
    io.observe(root)
    const onUser = () => stop()
    const onScroll = () => {
      if (auto && target() > 0.002) stop()
    }
    window.addEventListener('wheel', onUser, { passive: true })
    window.addEventListener('touchstart', onUser, { passive: true })
    window.addEventListener('keydown', onUser)
    window.addEventListener('scroll', onScroll, { passive: true })
    const ro = new ResizeObserver(() => layout())
    ro.observe(stage)
    layout()
    cur = auto ? 0 : target()
    draw(true)
    root.setAttribute('data-ready', 'true')
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('wheel', onUser)
      window.removeEventListener('touchstart', onUser)
      window.removeEventListener('keydown', onUser)
      window.removeEventListener('scroll', onScroll)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, reduced, autoPlay, greeting, name, ribbon.length, tiles.length])

  // Huruf demi huruf; kata yang sama dengan `accent` diberi warna aksen.
  const letters = (text, delay0) => {
    const words = text.split(/(\s+)/)
    let idx = 0
    return words.map((w, wi) => {
      const chars = Array.from(w).map((c) => {
        const i = idx++
        return (
          <span key={i} className="hrh-ch" style={{ animationDelay: delay0 + i * 0.045 + 's' }}>
            {c === ' ' ? <span style={{ display: 'inline-block', width: '0.18em' }} /> : c}
          </span>
        )
      })
      const isAccent = accent && w.replace(/[^\p{L}\p{N}]/gu, '') === accent
      return isAccent ? (
        <span key={'w' + wi} className="hrh-accent">
          {chars}
        </span>
      ) : (
        <React.Fragment key={'w' + wi}>{chars}</React.Fragment>
      )
    })
  }
  const firstWord = greeting.split(' ')[0]
  const restWords = greeting.slice(firstWord.length)
  const title = (greeting + ' ' + name).trim()

  return (
    <section
      ref={rootRef}
      className={'hrh-root' + (className ? ' ' + className : '')}
      style={{
        height: 'calc(' + height + ' * ' + (screens + 1) + ')',
        '--hrh-bg': background,
        '--hrh-fg': foreground,
        '--hrh-accent': accentColor,
        '--hrh-muted': muted,
        '--hrh-soft': soft,
      }}
      aria-labelledby="hrh-title"
    >
      <style>{CSS}</style>
      <div ref={stageRef} className="hrh-stage" style={{ height, width: '100%' }}>
        <div ref={viewRef} className="hrh-view">
          <div className="hrh-scene">
            <h1 id="hrh-title" ref={l1Ref} className="hrh-line" style={{ margin: 0 }} aria-label={title}>
              <span data-lead="" style={{ display: 'inline-block' }} aria-hidden="true">
                {letters(firstWord + ' ', 0.08)}
              </span>
              <span aria-hidden="true">{letters(restWords.trimStart(), 0.08 + (firstWord.length + 1) * 0.045)}</span>
            </h1>
            <div ref={portRef} className="hrh-port">
              {portrait && <img src={portrait} alt={portraitAlt} width={480} height={600} draggable={false} />}
            </div>
            <div ref={l2Ref} className="hrh-line" aria-hidden="true">
              {letters(name, 0.3)}
            </div>
            <div ref={groupRef} className="hrh-group" aria-hidden="true" style={{ visibility: 'hidden' }}>
              <div ref={screwRef} className="hrh-screw">
                {ribbon.flatMap((pr, i) =>
                  Array.from({ length: HELIX.slices * 2 }, (_, j) => (
                    <div key={i + '-' + j} className="hrh-slice" style={{ backgroundImage: 'url(' + JSON.stringify(pr.src) + ')' }} />
                  )),
                )}
              </div>
            </div>
          </div>
        </div>

        <div ref={countRef} className="hrh-count">
          <span className="hrh-fade" style={{ display: 'block' }}>
            {count}
          </span>
        </div>

        <div ref={gridRef} className="hrh-grid">
          {tiles.map((pr, i) => {
            const inner = (
              <>
                <div className="hrh-card-img">
                  <img src={pr.src} alt="" width={720} height={480} loading="lazy" draggable={false} />
                </div>
                <div className="hrh-cap" style={{ opacity: 0 }}>
                  <span>{pr.caption ?? pr.title}</span>
                  <span>{pr.meta ?? i + 1 + '/' + tiles.length}</span>
                </div>
              </>
            )
            return (
              <div key={i} className="hrh-card">
                {pr.href ? (
                  <a href={pr.href} aria-label={pr.caption ? pr.title : undefined} onClick={pr.onSelect ? (e) => pr.onSelect(e) : undefined}>
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </div>
            )
          })}
        </div>

        <div ref={footRef} className="hrh-foot">
          <p className="hrh-bio hrh-fade">{bio}</p>
          <span className="hrh-hint hrh-fade" aria-hidden="true">
            {scrollHint}
          </span>
        </div>

        <nav className="hrh-nav hrh-fade" aria-label="Navigasi utama">
          <a className="hrh-brand" href={brandHref}>
            {brand}
          </a>
          <div className="hrh-links">
            {links.map((l, i) => (
              <React.Fragment key={l.label}>
                {i > 0 && <span aria-hidden="true">/</span>}
                <a href={l.href}>{l.label}</a>
              </React.Fragment>
            ))}
          </div>
          {cta && (
            <a className="hrh-cta" href={cta.href} onClick={onCta}>
              {cta.label}
            </a>
          )}
        </nav>
      </div>
    </section>
  )
}
