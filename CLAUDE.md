# CLAUDE.md — The Unseen Library (frontend)

Aturan proyek ini sama dengan untuk Antigravity. Baca dan ikuti semuanya:

@AGENTS.md
@.agent/rules/batasan-statis.md
@.agent/rules/visual.md
@.agent/rules/copy-indonesia.md
@.agent/rules/data.md

## Skill yang dipakai

- **ui-ux-pro-max**: untuk audit dan perbaikan UI/UX (layout, hierarki, aksesibilitas, state kosong/error, responsif).
  Batas: skill ini suka mengusulkan palet, font, dan gaya sendiri. **Abaikan usulan itu.** Palet 4 warna, 3 font, dan pola di `.agent/rules/visual.md` adalah keputusan final. Pakai skill ini untuk cara kerja dan checklist UX, bukan untuk ganti identitas visual.
- **stop-slop**: untuk semua teks UI, pesan error, empty state, dan laporan akhir. Aturan turunannya ada di `.agent/rules/copy-indonesia.md`.
- **impeccable** (opsional, kalau terpasang): `/audit` sebelum mulai, `/polish` sebelum lapor. Jangan pakai `/colorize`, `/bolder`, atau `/delight` karena bisa melanggar palet dan larangan visual.

## Definisi selesai

Ikuti `.agent/workflows/cek-sebelum-lapor.md`: build lulus, console bersih, cek 1440×900 dan 390×844, keyboard + Esc, reduced motion.
