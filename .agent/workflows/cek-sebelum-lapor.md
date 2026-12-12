---
description: Build dan cek visual sebelum melapor pekerjaan selesai
---

1. Jalankan `npm run build`. Hentikan dan perbaiki kalau gagal.
2. Jalankan `npm run preview` (port 4173).
3. Buka di browser 1440×900, lalu 390×844. Cek berurutan:
   - Landing `#/`: gulir sampai kisi, klik satu kartu (Results terbuka). "Mulai cari" menggulir ke kolom cari. Reduced motion: tanpa pita, hanya fade.
   - Start (`#/cari`): kirim input kosong (pesan error muncul). Ketik "gunung": saran muncul, panah bawah + Enter membuka Results. Kirim "kucing oren": topik terdekat + blok "Dari Wikipedia" muncul (atau pesan galat yang jelas kalau offline). Kirim "kereta" (Results terbuka).
   - Results: Unexpected di urutan pertama, animasi jaringan selesai sekitar 1,6 dtk, tidak ada label terpotong.
   - Detail: buka dari judul, Esc menutup, fokus kembali ke judul.
   - Ikuti koneksi dua kali, kembali ke titik 01 lewat trail strip, ikuti koneksi lain. Pastikan "+1 jalur" dan "Jalur lain dari titik ini" muncul.
   - Halaman Trail: "Salin link jejak" jalan, link bersama terbuka.
4. Ulangi Results dengan `prefers-reduced-motion: reduce`. Tidak boleh ada gerak.
5. Pastikan console bersih dari error.
6. Laporkan ringkas apa yang berubah, apa yang dicek, dan apa yang belum.
