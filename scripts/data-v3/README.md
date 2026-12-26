# Skrip dataset v0.3

Cara dataset v0.3 (509 item, 1.658 koneksi) dibuat. Skrip memakai path absolut sandbox lama (`/home/user/scripts/v3`, `/home/user/unseen-library`); ganti dulu sebelum dijalankan ulang.

- `items_a.py` … `items_e.py`: 347 item baru, tuple `(id, judul, kategori, tags, aliases, ringkasan, [judul Wikipedia])`.
- `conns_a.py` … `conns_f.py`: koneksi tulisan tangan `(a, b, n|u, alasan)`. Baris dengan alasan kosong atau id tak dikenal dibuang saat merge.
- `verify.py` + `wapi.py`: cek tiap judul Wikipedia lewat API (redirect, hilang, cuplikan) ke `hasil.json`. `wapi.py` memakai User-Agent generik dan jeda 1 dtk.
- `links.py`: cari pasangan artikel yang saling menaut (`prop=links` + `pltitles`) ke `links.json`.
- `merge.py`: gabungkan ke `public/data/discoveries.json` (jalankan dari data v0.2 hasil cek sumber di commit b534059, `--write` untuk menulis). Basis `sourced` hanya kalau ada tautan antarartikel dan alasannya bukan analogi.

Sejak 25 Des 2026, `public/data/discoveries.json` adalah versi yang benar. Beberapa ringkasan dan alasan diperbaiki langsung di sana, jadi menjalankan ulang skrip ini akan mengembalikan teks lama.
