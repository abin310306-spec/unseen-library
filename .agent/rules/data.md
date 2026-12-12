---
trigger: glob
globs: public/data/**, src/data.js, src/trail.js
description: Skema dataset dan model trail
---

# Data

Skema `discoveries.json` (v0.3-draft, tetap membaca v0.1 dan v0.2):
- `items[]`: `id` (slug stabil), `title`, `summary`, `category`, `tags[]`, `aliases[]?` (kata kunci tambahan untuk pencarian, boleh Inggris), `sources[]` (`title`, `url`, `publisher`, `kind`, `authors?`, `year?`, `supports`, `checked_on` atau `null` kalau tautan belum dibuka), `related_items[]`, `provenance` (`sources_checked: false` untuk item yang sumbernya belum dibuka).
- `connections[]`: `id`, `from`, `to` (dibaca dua arah), `kind` (`near` | `unexpected`), `basis` (`sourced` | `interpretive`), `reason`, `source_url?` (wajib kalau sourced), `provenance` (`source_checked: false` kalau tautan sumber belum dibuka; `evidence: "wikipedia-link"` + `evidence_note` kalau basis sourced berasal dari tautan antarartikel Wikipedia, bukan dari kalimat sumber).
- Alasan koneksi ada di record connection, bukan di item.

Aturan:
- Jangan mengubah `id` item yang sudah ada: id dipakai di link jejak dan localStorage pengguna.
- Kalau skema berubah, perbarui `buildLibrary()` di `src/data.js` dan jaga agar data lama tetap terbaca.
- Kunci localStorage `unseen-library:trails:v1`. Kalau bentuk trail berubah, buat kunci baru dan konversi data lama; jangan hapus jejak pengguna.
- Jangan menulis `checked_on` kalau tautan belum benar-benar dibuka. Isi `null`.
- Saat kurator membuka sumber item v0.2: isi `checked_on`, ubah `sources_checked`/`source_checked` jadi `true`, perbaiki URL yang salah.
