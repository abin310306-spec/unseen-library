# The Unseen Library — frontend v0.1

Web app statis. Tanpa backend, server, database, login, atau API saat runtime.
Data dibaca dari `public/data/discoveries.json`. Trail disimpan di `localStorage` browser.

## Jalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
npm run preview  # cek hasil build
```

## Deploy

Upload isi `dist/` ke static hosting mana pun (Netlify, Vercel, GitHub Pages, Cloudflare Pages, S3).
Routing pakai hash (`#/jelajah/...`), jadi tidak perlu aturan rewrite. `base: './'` membuat build jalan di subfolder juga.

## Ganti data

Timpa `public/data/discoveries.json` dengan versi dataset terbaru (format v0.1, lihat `discovery-sample/README.md`).
Tidak perlu build ulang kalau hanya data yang berubah: cukup ganti file di `dist/data/`.

## Struktur

| File | Isi |
|---|---|
| `src/data.js` | Muat JSON, bangun graf, pencarian lokal, pilih 5 dekat + 1 Unexpected |
| `src/trail.js` | Model trail "jalur tengah": semua cabang disimpan, satu garis utama |
| `src/router.js` | Routing hash |
| `src/components/Start.jsx` | Halaman awal, input, rak topik |
| `src/components/Results.jsx` | Topik, indeks bernomor, Jalur lain dari titik ini |
| `src/components/NetworkReveal.jsx` | Animasi jaringan menyebar (desktop lingkar, mobile kipas) |
| `src/components/DetailPanel.jsx` | Side panel desktop, sheet layar penuh di mobile |
| `src/components/TrailStrip.jsx`, `TrailPage.jsx` | Trail strip, halaman jejak, link jejak bersama |

## Rute

- `#/` Start
- `#/jelajah/<id>` Results, `?buka=<id>` membuka Detail
- `#/trail` jejak aktif dan jejak sebelumnya
- `#/trail/bagikan/<id>,<id>,...` jejak dari link bersama
