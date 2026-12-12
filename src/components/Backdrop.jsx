import AsciiDither from './ui/ascii-dither.jsx'

// Latar seluruh situs: etsa Leiden 1610 (domain publik) dirender sebagai dither dengan warna asli gambarnya.
// Sumber dan lisensi: public/dither/SUMBER.md. Kalau file gagal dimuat, latar tetap Ink polos.
const SRC = `${import.meta.env.BASE_URL}dither/leiden-1610-warna.webp`
const FOCUS = { x: 0.5, y: 0.45 }
const POINT = { x: 0.5, y: 0.3 } // ujung lorong tengah, pusat denyut

export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <AsciiDither
        className="backdrop__art"
        source={SRC}
        focus={FOCUS}
        point={POINT}
        palette="source"
        saturation={115}
        cellSize={9}
        contrast={158}
        density={20}
        animIntensity={35}
        animSpeed={60}
      />
      <div className="backdrop__scrim" />
    </div>
  )
}
