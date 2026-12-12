import { useEffect, useRef } from 'react'

// Efek dither bergaya "ASCII" untuk The Unseen Library, ditulis ulang dengan Canvas2D tanpa library.
// Hanya bagian yang dipakai preset: renderMode dither, bgMode none, contrast 158, density 20,
// animasi pulse (speed 100, intensity 60). Efek pasca (pfx), lights, mask, dan tint dimatikan di preset,
// jadi tidak dibuat.
//
// Pipa:
// 1. Gambar sumber (fungsi gambar atau URL gambar) ke kanvas tersembunyi seukuran target.
// 2. Perkecil ke kisi cols x rows: tiap piksel hasil = rata-rata satu sel cellSize px.
// 3. Terapkan brightness dan contrast ke luminans tiap sel.
// 4. Dither berurutan (matriks Bayer 4x4 antarsel): sel menyala kalau luminans > ambang.
//    Sel menyala digambar sebagai kotak Ivory, atau Lime kalau warna sumbernya Lime.
// 5. Pulse: luminans dinaikkan oleh napas global + gelombang cincin dari titik Lime.

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

// Konstanta di luar komponen supaya objek default tidak memicu efek ulang tiap render.
const CENTER = { x: 0.5, y: 0.5 }

export const INK = '#171816'
export const IVORY = '#f1eee6'
export const STONE = '#a6a49c'
export const LIME = '#c6e36a'

function prefersReduced() {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

// Contoh luminans + penanda Lime per sel dari kanvas sumber.
function sample(srcCanvas, cols, rows) {
  const small = document.createElement('canvas')
  small.width = cols
  small.height = rows
  const sctx = small.getContext('2d', { willReadFrequently: true })
  sctx.imageSmoothingEnabled = true
  sctx.imageSmoothingQuality = 'high'
  sctx.drawImage(srcCanvas, 0, 0, cols, rows)
  const { data } = sctx.getImageData(0, 0, cols, rows)
  const lum = new Float32Array(cols * rows)
  const lime = new Uint8Array(cols * rows)
  const rgb = new Uint8ClampedArray(cols * rows * 3)
  for (let i = 0; i < cols * rows; i++) {
    const r = data[i * 4] / 255
    const g = data[i * 4 + 1] / 255
    const b = data[i * 4 + 2] / 255
    lum[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b
    // Lime #C6E36A: hijau tinggi, biru jauh lebih rendah.
    lime[i] = g > 0.55 && g - b > 0.3 && r > 0.45 ? 1 : 0
    rgb[i * 3] = data[i * 4]
    rgb[i * 3 + 1] = data[i * 4 + 1]
    rgb[i * 3 + 2] = data[i * 4 + 2]
  }
  return { lum, lime, rgb }
}

export default function AsciiDither({
  source, // (ctx, w, h) => { point?: {x, y} }  atau URL gambar
  fallback, // fungsi gambar cadangan kalau URL gagal dimuat
  point: pointProp, // pusat denyut untuk sumber URL, {x, y} 0..1
  fit = 'cover', // cara gambar URL mengisi kanvas
  focus = CENTER, // titik yang dipertahankan saat gambar dipotong
  ringAccent = false, // sel di puncak cincin denyut diberi warna aksen
  palette = 'brand', // 'brand' = fg/accent, 'source' = warna asli tiap sel dari gambar sumber
  saturation = 100, // hanya untuk palette 'source'; 100 = netral
  onSource, // dipanggil dengan 'image' atau 'fallback'; harus stabil (mis. setter useState)
  cellSize = 9,
  contrast = 158, // 100 = netral
  brightness = 0, // -100..100
  density = 20, // persen sel yang jadi celah antar kotak
  coverage = 100,
  invert = false,
  animated = true,
  animSpeed = 100,
  animIntensity = 60,
  fg = IVORY,
  accent = LIME,
  className,
  style,
}) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext('2d')
    const reduce = prefersReduced()
    const mobile = window.matchMedia?.('(max-width: 719px)').matches
    let cols = 0
    let rows = 0
    let lum = null
    let lime = null
    let rgb = null
    let small = null // kanvas cols x rows untuk palette 'source'
    let smallCtx = null
    let pix = null
    let grid = null // kanvas celah antarsel, dipotong dari hasil (destination-out)
    let point = { x: 0.5, y: 0.5 }
    let raf = 0
    let visible = true
    let last = 0
    let start = performance.now()
    let disposed = false
    let img = null // null = belum dicoba, false = gagal

    const k = contrast / 100
    const bshift = brightness / 100
    const dot = Math.max(1, cellSize * (1 - density / 100))
    const off = (cellSize - dot) / 2
    const amp = (animIntensity / 100) * 0.4
    const period = 4200 / Math.max(0.1, animSpeed / 100) // ms per denyut
    const fpsGap = mobile ? 1000 / 24 : 1000 / 30

    // Sel yang tidak tercakup coverage dipilih acak tapi tetap (bukan berubah tiap frame).
    let skip = null

    async function build() {
      const w = Math.max(1, Math.round(wrap.clientWidth))
      const h = Math.max(1, Math.round(wrap.clientHeight))
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      cols = Math.ceil(w / cellSize)
      rows = Math.ceil(h / cellSize)
      const src = document.createElement('canvas')
      src.width = w
      src.height = h
      const sctx = src.getContext('2d')
      let draw = typeof source === 'function' ? source : null
      if (source && !draw) {
        if (img === null) img = await loadImage(source).catch(() => false)
        if (disposed) return
        if (img) {
          const s = fit === 'contain' ? Math.min(w / img.width, h / img.height) : Math.max(w / img.width, h / img.height)
          const dw = img.width * s
          const dh = img.height * s
          // Potong di sekitar titik fokus, tapi jangan sampai keluar tepi gambar.
          const dx = Math.min(0, Math.max(w - dw, w / 2 - focus.x * dw))
          const dy = Math.min(0, Math.max(h - dh, h / 2 - focus.y * dh))
          sctx.drawImage(img, fit === 'contain' ? (w - dw) / 2 : dx, fit === 'contain' ? (h - dh) / 2 : dy, dw, dh)
          if (pointProp) point = { x: (dx + pointProp.x * dw) / w, y: (dy + pointProp.y * dh) / h }
          onSource?.('image')
        } else {
          draw = fallback
          onSource?.('fallback')
        }
      }
      if (draw) {
        const res = draw(sctx, w, h)
        if (res?.point) point = res.point
      }
      ;({ lum, lime, rgb } = sample(src, cols, rows))
      if (palette === 'source') {
        const sat = saturation / 100
        for (let i = 0; i < cols * rows; i++) {
          const r = rgb[i * 3], g = rgb[i * 3 + 1], b = rgb[i * 3 + 2]
          const l = 0.2126 * r + 0.7152 * g + 0.0722 * b
          rgb[i * 3] = l + (r - l) * sat
          rgb[i * 3 + 1] = l + (g - l) * sat
          rgb[i * 3 + 2] = l + (b - l) * sat
        }
        small = document.createElement('canvas')
        small.width = cols
        small.height = rows
        smallCtx = small.getContext('2d')
        pix = smallCtx.createImageData(cols, rows)
        // Celah antarsel digambar sekali, lalu dipotong dari hasil tiap frame.
        grid = document.createElement('canvas')
        grid.width = canvas.width
        grid.height = canvas.height
        const g = grid.getContext('2d')
        g.setTransform(dpr, 0, 0, dpr, 0, 0)
        g.fillStyle = '#000'
        const gap = cellSize - dot
        for (let x = 0; x <= cols; x++) g.fillRect(x * cellSize - gap / 2, 0, gap, rows * cellSize)
        for (let y = 0; y <= rows; y++) g.fillRect(0, y * cellSize - gap / 2, cols * cellSize, gap)
      }
      for (let i = 0; i < lum.length; i++) {
        let v = (lum[i] - 0.5) * k + 0.5 + bshift
        if (invert) v = 1 - v
        lum[i] = v
      }
      skip = null
      if (coverage < 100) {
        skip = new Uint8Array(cols * rows)
        let seed = 7
        for (let i = 0; i < skip.length; i++) {
          seed = (seed * 16807) % 2147483647
          skip[i] = seed / 2147483647 > coverage / 100 ? 1 : 0
        }
      }
      paint(reduce || !animated ? 0 : performance.now() - start)
    }

    function paintSource(t, moving, phase, breath, px, py, ringR, ringW) {
      const d = pix.data
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          let v = lum[i]
          if (moving) {
            const dd = Math.hypot(x - px, y - py)
            v += amp * (0.35 * breath + Math.exp(-(((dd - ringR) / ringW) ** 2)) * (1 - phase))
          }
          const on = !(skip && skip[i]) && v > BAYER4[(x & 3) + ((y & 3) << 2)]
          d[i * 4] = rgb[i * 3]
          d[i * 4 + 1] = rgb[i * 3 + 1]
          d[i * 4 + 2] = rgb[i * 3 + 2]
          d[i * 4 + 3] = on ? 255 : 0
        }
      }
      smallCtx.putImageData(pix, 0, 0)
      ctx.save()
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(small, 0, 0, cols * cellSize, rows * cellSize)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.drawImage(grid, 0, 0)
      ctx.restore()
    }

    function paint(t) {
      if (!lum) return
      const w = canvas.width
      const h = canvas.height
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.restore()

      const moving = t > 0
      const phase = moving ? (t % period) / period : 0
      // Napas global: naik cepat, turun pelan.
      const breath = moving ? Math.pow(Math.sin(Math.PI * phase), 2) : 0
      // Cincin menyebar dari titik Lime, seperti koneksi yang merambat.
      const px = point.x * cols
      const py = point.y * rows
      const maxR = Math.hypot(Math.max(px, cols - px), Math.max(py, rows - py))
      const ringR = phase * maxR * 1.1
      const ringW = Math.max(3, maxR * 0.09)
      if (palette === 'source') return paintSource(t, moving, phase, breath, px, py, ringR, ringW)

      const litFg = []
      const litAccent = []
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x
          if (skip && skip[i]) continue
          let v = lum[i]
          if (moving) {
            const d = Math.hypot(x - px, (y - py) * 1.0)
            const ring = Math.exp(-(((d - ringR) / ringW) ** 2)) * (1 - phase)
            v += amp * (0.35 * breath + ring)
            if (v > BAYER4[(x & 3) + ((y & 3) << 2)]) {
              ;(lime[i] || (ringAccent && ring > 0.5) ? litAccent : litFg).push(x, y)
            }
            continue
          }
          if (v > BAYER4[(x & 3) + ((y & 3) << 2)]) (lime[i] ? litAccent : litFg).push(x, y)
        }
      }
      ctx.fillStyle = fg
      for (let j = 0; j < litFg.length; j += 2) ctx.fillRect(litFg[j] * cellSize + off, litFg[j + 1] * cellSize + off, dot, dot)
      ctx.fillStyle = accent
      for (let j = 0; j < litAccent.length; j += 2) ctx.fillRect(litAccent[j] * cellSize + off, litAccent[j + 1] * cellSize + off, dot, dot)
    }

    function loop(now) {
      raf = 0
      if (!visible || disposed) return
      if (now - last >= fpsGap) {
        last = now
        paint(now - start)
      }
      raf = requestAnimationFrame(loop)
    }
    const run = () => {
      if (reduce || !animated || raf || !visible || document.hidden) return
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
    }

    build().then(run)

    let resizeT = 0
    const ro = new ResizeObserver(() => {
      clearTimeout(resizeT)
      resizeT = setTimeout(() => build(), 120)
    })
    ro.observe(wrap)

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting
        if (visible) run()
        else stop()
      },
      { rootMargin: '80px' },
    )
    io.observe(wrap)

    const onVis = () => (document.hidden ? stop() : run())
    document.addEventListener('visibilitychange', onVis)

    return () => {
      disposed = true
      stop()
      clearTimeout(resizeT)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [source, fallback, pointProp, fit, focus, ringAccent, onSource, palette, saturation, cellSize, contrast, brightness, density, coverage, invert, animated, animSpeed, animIntensity, fg, accent])

  return (
    <div ref={wrapRef} className={className} style={{ position: 'relative', overflow: 'hidden', ...style }} aria-hidden="true">
      <canvas ref={canvasRef} style={{ display: 'block', position: 'absolute', inset: 0 }} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sumber gambar: rak buku yang disinari satu lampu, dibuat dari dataset.
// Lebar punggung buku = panjang judul, tinggi = jumlah koneksi, satu buku di rak tengah menyala Lime.
// Mengembalikan titik buku Lime (0..1) sebagai pusat denyut.

function rng(seed) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

export function makeShelfSource(spines, seed = 11) {
  return (ctx, w, h) => {
    const r = rng(seed)
    // Latar gelap dengan cahaya lampu dari atas.
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, w, h)
    const lampX = w * 0.58
    const lampY = -h * 0.05
    const glow = ctx.createRadialGradient(lampX, lampY, 0, lampX, lampY, Math.max(w, h) * 1.05)
    glow.addColorStop(0, 'rgb(105,105,105)')
    glow.addColorStop(0.5, 'rgb(40,40,40)')
    glow.addColorStop(1, 'rgb(0,0,0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)

    const shelfCount = Math.max(1, Math.round(h / 150))
    const pad = Math.max(10, w * 0.04)
    const shelfH = h / shelfCount
    const plank = Math.max(6, shelfH * 0.07)
    let k = 0
    let point = { x: 0.5, y: 0.5 }
    // Buku Lime ditaruh di rak tengah, sekitar 60% lebar, supaya selalu terlihat di semua ukuran.
    const limeShelf = Math.floor((shelfCount - 1) / 2)
    let limeDone = false

    for (let s = 0; s < shelfCount; s++) {
      const base = (s + 1) * shelfH - plank
      const room = shelfH - plank - Math.max(8, shelfH * 0.1)
      let x = pad + r() * 10
      while (x < w - pad) {
        const sp = spines[k % spines.length]
        const isLime = !limeDone && s === limeShelf && x >= w * 0.6
        if (isLime) limeDone = true
        k++
        const bw = Math.min(44, Math.max(19, 12 + sp.titleLen * 0.7))
        if (x + bw > w - pad) break
        const bh = room * Math.min(1, 0.55 + sp.degree * 0.045 + r() * 0.1)
        // Terang tiap buku: dekat lampu lebih terang, ditambah variasi.
        const dist = Math.hypot((x + bw / 2 - lampX) / w, (base - bh / 2 - lampY) / h)
        const tone = Math.max(70, Math.min(245, 250 - dist * 170 + (r() - 0.5) * 80))
        const lean = r() < 0.06 && s % 2 === 0
        ctx.save()
        if (lean) {
          ctx.translate(x, base)
          ctx.rotate(-0.12)
          ctx.translate(-x, -base)
        }
        const g = ctx.createLinearGradient(x, 0, x + bw, 0)
        if (isLime) {
          g.addColorStop(0, '#a8c450')
          g.addColorStop(0.5, LIME)
          g.addColorStop(1, '#a8c450')
          point = { x: (x + bw / 2) / w, y: (base - bh / 2) / h }
        } else {
          g.addColorStop(0, `rgb(${tone * 0.15},${tone * 0.15},${tone * 0.15})`)
          g.addColorStop(0.3, `rgb(${tone},${tone},${tone})`)
          g.addColorStop(0.75, `rgb(${tone * 0.8},${tone * 0.8},${tone * 0.8})`)
          g.addColorStop(1, `rgb(${tone * 0.1},${tone * 0.1},${tone * 0.1})`)
        }
        ctx.fillStyle = g
        ctx.fillRect(x, base - bh, bw, bh)
        // Pita gelap di punggung buku.
        if (!isLime && bh > 40) {
          ctx.fillStyle = 'rgba(0,0,0,.8)'
          ctx.fillRect(x, base - bh * (0.78 + r() * 0.08), bw, Math.max(9, bh * 0.07))
        }
        ctx.restore()
        x += bw + (r() < 0.12 ? 9 + r() * 18 : 2)
      }
      // Papan rak.
      const pg = ctx.createLinearGradient(0, base, 0, base + plank)
      pg.addColorStop(0, 'rgb(200,200,200)')
      pg.addColorStop(1, 'rgb(40,40,40)')
      ctx.fillStyle = pg
      ctx.fillRect(0, base, w, plank)
    }
    return { point }
  }
}
