---
trigger: glob
globs: src/**/*.css, src/**/*.jsx
description: Sistem visual dari Visual Direction v1.0
---

# Visual

Warna (hanya empat ini untuk UI, abaikan biru/kuning/merah dari referensi 01):
- Ink `#171816`: kanvas utama, navigasi, footer.
- Warm Ivory `#F1EEE6`: permukaan baca (Detail panel).
- Stone `#A6A49C`: teks sekunder **di atas Ink saja**. Di atas Ivory pakai `#5E5C55` demi kontras.
- Acid Lime `#C6E36A`: aksen hemat untuk Unexpected, titik aktif, fokus, aksi utama. Jangan pakai Lime sebagai warna teks di atas Ivory.

Pengecualian (keputusan pemilik produk, 2026-12-12): latar dither seluruh situs (`src/components/Backdrop.jsx`) memakai warna asli etsa Leiden 1610. Pengecualian ini hanya untuk latar itu. Jaga latar tetap redup (opasitas + tirai) dan cek keterbacaan teks di atasnya.

Tipografi: Instrument Serif (display, judul ide), Inter (UI dan isi), IBM Plex Mono (nomor, metadata, label kecil). Maksimal tiga keluarga ini.

Pola:
- Results berupa indeks bernomor editorial dengan garis pemisah, bukan grid kartu. Indentasi bertingkat menunjukkan jarak dari topik.
- Hero: tepat satu kata berwarna Lime.
- Dilarang: preloader, latar gradient berbintik (grain), dinding mosaik, blok biru, heading sans raksasa, kartu dashboard generik.
- Jangan pakai warna sebagai satu-satunya penanda. Basis koneksi dibedakan juga dengan garis putus-putus dan teks.

Gerak:
- Animasi jaringan menyebar sekitar 1,6 dtk di desktop (lingkar dalam = langsung, lingkar luar = lebih jauh, Unexpected menyala Lime terakhir). Mobile: kipas ke bawah, maks 6 node, sekitar 1 dtk.
- Animasi tidak boleh menghalangi interaksi.
- `prefers-reduced-motion: reduce`: tanpa gerak, fade statis.

Aksesibilitas:
- Fokus keyboard selalu terlihat (outline Lime di Ink, Ink di Ivory).
- Target sentuh minimal 44px.
- Detail di mobile adalah dialog modal: konten di belakangnya `inert`, Esc menutup, fokus kembali ke pemicu.
- SVG jaringan `aria-hidden`; indeks bernomor adalah alternatif teksnya.
