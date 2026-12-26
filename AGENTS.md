# AGENTS.md — The Unseen Library (frontend v0.6)

Baca file ini sebelum mengubah apa pun. Aturan rinci ada di `.agent/rules/`.

## Produk

The Unseen Library adalah web app untuk menjelajahi ide yang saling terhubung, lengkap dengan sumber.
Tagline: "Perpustakaan untuk hal-hal yang tak kamu sadari sedang kamu cari."

Alur inti:
1. **Start**: pengguna mengetik kata/pertanyaan atau memilih topik dari rak.
2. **Results**: 1 Unexpected Discovery (tampil pertama) + 5 ide dekat, berupa indeks bernomor editorial. Indentasi bertingkat = jarak dari topik.
3. **Detail**: side panel di desktop, sheet layar penuh di mobile. Menampilkan alasan koneksi, label basis (Bersumber / Tafsiran), ringkasan, sumber.
4. **Ikuti koneksi**: jadi titik baru di trail dan membuka Results baru.

Trail memakai model "jalur tengah": semua cabang disimpan, hanya satu garis utama yang tampil. Cabang lain muncul sebagai "Jalur lain dari titik ini" saat pengguna kembali ke persimpangan. Jangan menggambarnya sebagai pohon. Trail strip selalu terlihat di atas Results dan Detail.

## Batasan keras (keputusan final pemilik produk)

- **Tanpa backend, server, database, login, atau layanan berbayar.** Hasil build harus bisa di-host sebagai file statis. Pemilik produk tidak mau membayar apa pun selain hosting.
- Satu-satunya panggilan ke luar saat runtime: fallback Wikipedia (`src/wiki.js`, API publik gratis tanpa kunci, dipanggil dari browser) saat rak kurasi tidak punya yang cocok. Hasilnya selalu diberi label "Dari Wikipedia · bukan kurasi" dan tidak masuk trail. Matikan dengan `WIKI_ENABLED = false`.
- Data hanya dari `public/data/discoveries.json`. Trail hanya di `localStorage`.
- Berbagi hanya lewat "Salin link jejak" (`#/trail/bagikan/<id>,<id>`). Tanpa galeri publik.
- Discovery Map ditunda (post-MVP). Jangan dibangun tanpa diminta.
- Bahasa UI dan konten: Indonesia, sapaan "kamu", nada santai. Nama produk dan fitur tetap Inggris (The Unseen Library, Explore, Trail, Unexpected Discovery, Discovery Map).

Kalau sebuah permintaan bertabrakan dengan daftar ini, tanyakan dulu ke pemilik produk.

## Stack

- Vite + React 19, JavaScript (tanpa TypeScript), CSS biasa di `src/styles.css`.
- Font self-hosted lewat `@fontsource` (Instrument Serif, Inter Variable, IBM Plex Mono). Jangan memuat font dari CDN.
- Routing hash (`src/router.js`) supaya jalan di static hosting tanpa rewrite. `vite.config.js` memakai `base: './'`.
- Tanpa library state, router, atau UI kit. Tambah dependensi hanya kalau benar-benar perlu, dan sebutkan alasannya.

## Perintah

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # hasil di dist/
npm run preview  # http://localhost:4173, cek hasil build
```

## Struktur

| Path | Isi |
|---|---|
| `public/data/discoveries.json` | Dataset v0.3: 509 item, 1658 koneksi. v0.1 dibuka kurator; v0.2 dibuka Claude 2026-12-12 (`sources_checked_by: "claude"`); v0.3 (347 item) judul Wikipedia dicek otomatis lewat API |
| `scripts/data-v3/` | Skrip pembuat data v0.3 (item, koneksi, cek judul, peta tautan antarartikel, merge) |
| `docs/cek-sumber-2026-12-12.md` | Laporan cek sumber v0.2: URL yang diperbaiki, ringkasan dengan klaim yang tidak didukung artikel, koneksi yang sumbernya tidak cocok |
| `src/data.js` | Muat JSON, bangun graf, `discover()` memilih 1 Unexpected + 5 dekat lewat BFS. Pencarian lokal: `search()` (toleran aksen, imbuhan, awalan, salah ketik, sinonim ID/EN, field `aliases`), `suggest()` untuk saran saat mengetik, `nearest()` yang selalu mengembalikan topik |
| `src/wiki.js` | Fallback Wikipedia (id lalu en), cache localStorage 7 hari (`unseen-library:wiki-cache:v2`), pesan galat offline/sibuk/jaringan |
| `src/components/WikiPage.jsx` | Rute `#/wiki/<lang>/<judul>`: kutipan pembuka artikel, sumber, artikel mirip (morelike), topik kurasi terdekat |
| `src/trail.js` | Store trail (localStorage, `useSyncExternalStore`), model jalur tengah |
| `src/router.js` | Hash routing: `#/` (landing), `#/cari` (Start), `#/jelajah/<id>?q=&buka=<id>`, `#/trail`, `#/trail/bagikan/<ids>` |
| `src/components/Landing.jsx` | Landing di `#/`: hero helix ribbon (12 topik, 6 jadi kisi yang bisa diklik) lalu Start di bawahnya (`titleAs="h2"`) |
| `src/components/ui/helix-ribbon-hero.jsx` | Hero scroll-pinned 3D, diadaptasi dari helix-ribbon-hero: JSX, font app, tanpa CDN, reduced motion = fade di tempat |
| `src/components/ui/ascii-dither.jsx` | Efek dither "ASCII" Canvas2D (diturunkan dari preset Ink Garden: dither, cell 9, contrast 158, density 20, pulse). `palette="source"` = warna asli tiap sel dari gambar (render lewat ImageData kecil + kisi celah, murah per frame); `palette="brand"` = Ivory/Lime. Berhenti saat offscreen/tab tersembunyi, statis saat reduced motion |
| `src/components/Backdrop.jsx` | Latar seluruh situs (dipasang di `App.jsx`): etsa Leiden 1610 berwarna (`public/dither/leiden-1610-warna.webp`, domain publik, lihat `public/dither/SUMBER.md`), opasitas 0,42 di landing/cari dan 0,2 di halaman baca, plus tirai gelap. Kredit di footer |
| `public/landing/*.webp` | Kartu pita, dibuat dari dataset lewat `scripts/landing-cards.py` (bukan foto stok) |
| `src/App.jsx` | Muat data, state loading/error, pilih halaman, pindahkan fokus ke `h1` saat ganti halaman |
| `src/components/Start.jsx` | Halaman `#/cari` dan bagian bawah landing. Hero, input combobox dengan saran (panah atas/bawah, Enter, Esc), nol hasil = topik terdekat + hasil Wikipedia, rak topik |
| `src/components/Results.jsx` | Topik, "Cocok juga", "Jalur lain dari titik ini", indeks bernomor |
| `src/components/NetworkReveal.jsx` | Animasi jaringan menyebar (SVG dekoratif, `aria-hidden`) |
| `src/components/DetailPanel.jsx` | Side panel / sheet, Esc menutup, fokus kembali ke pemicu |
| `src/components/TrailStrip.jsx` | Trail strip sticky, tanda "+N jalur" |
| `src/components/TrailPage.jsx` | Halaman jejak, salin link, jejak sebelumnya, jejak bersama |
| `src/components/format.js` | Label dan format bersama (nomor, tanggal, label basis) |

## Definisi selesai

Sebelum melapor selesai, jalankan workflow `/cek-sebelum-lapor`:
- `npm run build` lulus tanpa warning baru.
- Tidak ada error di console pada Start, Results, Detail, Trail.
- Cek visual di 1440×900 dan 390×844.
- Navigasi keyboard jalan, fokus terlihat, Esc menutup Detail.
- `prefers-reduced-motion: reduce` mematikan animasi (fade statis saja).

## Masalah data yang sudah diketahui

- Setiap item punya minimal 4 koneksi langsung (rata-rata sekitar 6,5) dan minimal 1 koneksi Unexpected langsung.
- 122 item v0.2: URL Wikipedia sudah dibuka Claude pada 2026-12-12 (3 diperbaiki). Kurator manusia belum membukanya. 18 ringkasan yang bertentangan atau usang ditulis ulang 2026-12-25 (`summary_revised_on`). 43 lainnya masih punya klaim yang tidak disebut artikel: lihat `docs/cek-sumber-2026-12-12.md`.
- 347 item v0.3: judul Wikipedia dicek ada lewat API (`provenance.link_check`), isi ringkasan belum dicocokkan dengan artikel oleh siapa pun.
- Koneksi v0.3 berlabel Bersumber berasal dari bukti tautan: artikel Wikipedia salah satu topik menautkan ke artikel pasangannya (`provenance.evidence: "wikipedia-link"`, `evidence_note` tampil di Detail). Alasan yang berupa analogi tetap Tafsiran walau ada tautan.
- 5 koneksi bersumber v0.2 yang dulu tidak didukung artikelnya diberi alasan baru 2026-12-25 (`reason_revised_on`). Untuk koneksi yang `provenance.source_checked: false`, UI menampilkan "Tautan sumbernya belum dibuka kurator" untuk koneksi itu.
- Field `sources[].supports` masih berbahasa Inggris, jadi sengaja tidak ditampilkan.
- Kategori masih teks bebas (sekitar 54 label untuk 509 item). Usulan daftar tetap ~8 kategori belum disetujui.
- Semua ringkasan dan alasan koneksi ditulis AI dan berstatus `needs_human_review`. UI wajib menampilkan status ini.
