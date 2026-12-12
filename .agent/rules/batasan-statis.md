---
trigger: always_on
description: Larangan backend, server, database, login; app harus statis
---

# Statis saja

- Jangan menambah backend, server, API route, serverless function, database, auth, atau analytics.
- Jangan memanggil layanan eksternal saat runtime (CDN font/skrip, embed pihak ketiga, API berbayar atau yang butuh kunci). Fetch yang diizinkan: `data/discoveries.json` milik app sendiri dan API publik Wikipedia di `src/wiki.js` (fallback, bisa dimatikan dengan `WIKI_ENABLED = false`).
- Jangan memanggil Wikipedia saat mengetik. Panggil hanya setelah pengguna menekan Telusuri dan rak kurasi tidak punya hasil, atau saat membuka halaman Wikipedia. Hasilnya di-cache di localStorage.
- Simpan state pengguna hanya di `localStorage` lewat `src/trail.js`. Bungkus akses storage dengan try/catch; app harus tetap jalan kalau storage diblokir.
- Pakai routing hash. Jangan beralih ke history routing yang butuh rewrite di server.
- Kalau sebuah fitur tidak mungkin tanpa server, berhenti dan jelaskan ke pemilik produk. Jangan memalsukannya.
