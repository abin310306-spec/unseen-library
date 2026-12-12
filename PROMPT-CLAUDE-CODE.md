# Prompt frontend untuk Claude Code

## 1. Pasang skill (sekali saja, di komputer kamu)

Perintah di bawah diambil dari dokumentasi masing-masing skill per Desember 2026. Belum dicoba di komputer kamu.

**UI/UX Pro Max** (ketik di dalam Claude Code):
```
/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
/plugin install ui-ux-pro-max@ui-ux-pro-max-skill
```

**Stop Slop** (di terminal, dari folder `app/`):
```bash
mkdir -p .claude/skills
git clone https://github.com/hardikpandya/stop-slop.git .claude/skills/stop-slop
```

**Impeccable** (opsional): unduh bundle Claude Code dari impeccable.style, lalu salin folder `.claude/` dari bundle itu ke folder `app/`. Cek dengan mengetik `/audit`.

Setelah pasang, tutup dan buka lagi Claude Code, lalu ketik `/skills` untuk memastikan ketiganya muncul.

## 2. Jalankan Claude Code di folder `app/`

```bash
cd app
npm install
claude
```

`CLAUDE.md` di folder ini otomatis dibaca dan memuat semua aturan proyek.

## 3. Tempel prompt ini

```
Pakai skill ui-ux-pro-max dan stop-slop untuk tugas ini. Kalau impeccable terpasang, jalankan /audit di awal dan /polish di akhir.

Konteks: ini frontend v0.1 The Unseen Library, web app statis untuk menjelajahi ide yang saling terhubung beserta sumbernya. Kodenya sudah jalan. Tugasmu menyempurnakan UI/UX-nya, bukan menulis ulang dari nol.

Sebelum mengubah apa pun:
1. Baca CLAUDE.md, AGENTS.md, dan semua file di .agent/rules/.
2. Jalankan npm run dev, buka Start, Results, Detail, dan Trail di 1440×900 dan 390×844.
3. Tulis daftar masalah UI/UX yang kamu temukan, urut dari yang paling mengganggu pengguna. Tiap masalah: layar, apa yang salah, usulan perbaikan. Tunggu persetujuanku sebelum mengerjakan.

Batasan yang tidak boleh dilanggar:
- Statis saja. Tanpa backend, server, database, login, analytics, atau fetch ke domain lain. Data hanya dari public/data/discoveries.json, trail hanya di localStorage.
- Visual: hanya Ink #171816, Warm Ivory #F1EEE6, Stone #A6A49C, Acid Lime #C6E36A (teks sekunder di Ivory #5E5C55). Font hanya Instrument Serif, Inter, IBM Plex Mono. Kalau ui-ux-pro-max mengusulkan palet, font, atau gaya lain, abaikan.
- Results tetap indeks bernomor editorial dengan indentasi bertingkat, bukan grid kartu. Detail tetap side panel di desktop dan sheet layar penuh di mobile. Trail tetap model jalur tengah, bukan pohon.
- Dilarang: preloader, latar grain/gradient, dinding mosaik, blok biru, heading sans raksasa, kartu dashboard generik, emoji sebagai ikon.
- Jangan ubah id item di dataset, kunci localStorage, atau format link jejak.
- Discovery Map belum dibangun. Jangan dibuat.

Copy:
- Bahasa Indonesia, sapaan "kamu", santai tapi jelas. Nama produk/fitur tetap Inggris.
- Ikuti stop-slop: tanpa em dash, tanpa pola "bukan X, melainkan Y", tanpa pembuka basa-basi atau kalimat slogan.
- Label "Tafsiran" dan catatan "ringkasan ditulis AI, belum ditinjau kurator" wajib tetap tampil.

Aksesibilitas: fokus keyboard selalu terlihat, target sentuh minimal 44px, Esc menutup Detail dan fokus kembali ke pemicu, prefers-reduced-motion mematikan semua gerak.

Selesai berarti: jalankan langkah di .agent/workflows/cek-sebelum-lapor.md, lalu laporkan singkat apa yang berubah, apa yang sudah dicek, dan apa yang belum.
```

## Catatan

- Prompt ini sengaja meminta daftar masalah dulu, supaya Claude Code tidak langsung merombak tampilan.
- Thread lain sedang memperbaiki pencarian dan data di folder yang sama. Ambil versi terbaru folder `app/` sebelum mulai.
