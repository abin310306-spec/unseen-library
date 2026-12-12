// Semua data dimuat dari satu file JSON statis. Tidak ada API saat runtime.

const DATA_URL = `${import.meta.env.BASE_URL}data/discoveries.json`

export async function loadLibrary() {
  const res = await fetch(DATA_URL)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const raw = await res.json()
  return buildLibrary(raw)
}

export function buildLibrary(raw) {
  const items = new Map(raw.items.map((it, i) => [it.id, { ...it, number: i + 1 }]))
  const edges = new Map() // id -> [{ other, conn }]
  for (const id of items.keys()) edges.set(id, [])
  for (const c of raw.connections) {
    if (!items.has(c.from) || !items.has(c.to)) continue
    edges.get(c.from).push({ other: c.to, conn: c })
    edges.get(c.to).push({ other: c.from, conn: c })
  }
  const index = [...items.values()].map(indexEntry)
  return { items, edges, index, meta: { generatedOn: raw.generated_on } }
}

export function connectionBetween(lib, a, b) {
  return lib.edges.get(a)?.find((e) => e.other === b)?.conn ?? null
}

/*
 * Hasil untuk satu topik: 1 Unexpected + sampai 5 ide dekat.
 * Jarak dihitung lewat BFS di graf koneksi. Jarak 1 = terhubung langsung,
 * jarak 2 = lewat satu ide perantara. Jarak menentukan indentasi di indeks.
 */
export function discover(lib, topicId, { near = 5 } = {}) {
  const seen = new Map([[topicId, { distance: 0, via: null, conn: null }]])
  const queue = [topicId]
  while (queue.length) {
    const cur = queue.shift()
    const d = seen.get(cur).distance
    if (d >= 3) continue
    const neighbours = [...lib.edges.get(cur)].sort(edgeOrder)
    for (const { other, conn } of neighbours) {
      if (seen.has(other)) continue
      seen.set(other, { distance: d + 1, via: d === 0 ? null : cur, conn })
      queue.push(other)
    }
  }
  seen.delete(topicId)
  const all = [...seen.entries()].map(([id, info]) => ({ id, ...info, item: lib.items.get(id) }))

  const unexpected =
    all.find((r) => r.distance === 1 && r.conn.kind === 'unexpected') ??
    all.find((r) => r.conn.kind === 'unexpected') ??
    null

  const nearList = all
    .filter((r) => r !== unexpected)
    .sort((a, b) => a.distance - b.distance || kindRank(a) - kindRank(b))
    .slice(0, near)

  return { unexpected, near: nearList }
}

function kindRank(r) {
  return r.conn.kind === 'near' ? 0 : 1
}
function edgeOrder(a, b) {
  // near dulu, lalu yang bersumber dulu, supaya urutan stabil dan bisa dipertanggungjawabkan
  const k = (e) => (e.conn.kind === 'near' ? 0 : 1) * 2 + (e.conn.basis === 'sourced' ? 0 : 1)
  return k(a) - k(b) || a.conn.id.localeCompare(b.conn.id)
}

/* ---------- Pencarian lokal ----------
 * Toleran: huruf besar/kecil, aksen, imbuhan Indonesia sederhana, awalan kata,
 * salah ketik ringan, dan sinonim Inggris-Indonesia. Field yang dicari: judul,
 * tag, kategori, alias (opsional, termasuk kata Inggris), ringkasan, judul sumber.
 */

const STOP = new Set(
  (
    'yang dan di ke dari untuk dengan atau ini itu apa apakah bagaimana kenapa mengapa siapa adalah pada dalam sebuah seorang satu tentang aku saya kamu gue gua gw ingin mau pengen tahu cari ada bisa juga jadi lebih sangat oleh akan sudah belum tidak tak ga gak nggak dong sih aja saja nya kok yg dgn utk ' +
    'the of a an and or to in on at for with from by is are was were be what why how who which about i me my want find'
  ).split(' '),
)

// Sinonim dua arah (Inggris <-> Indonesia, dan sebutan sehari-hari). Kata pertama = bentuk utama.
const SYNONYMS = [
  ['biru', 'blue'], ['merah', 'red'], ['hijau', 'green'], ['kuning', 'yellow'], ['hitam', 'black'], ['putih', 'white'], ['ungu', 'purple', 'violet'],
  ['warna', 'color', 'colour', 'pigmen', 'pigment'], ['peta', 'map', 'maps', 'kartografi'], ['jamur', 'fungi', 'fungus', 'mushroom', 'cendawan'],
  ['semut', 'ant', 'ants'], ['rayap', 'termite', 'termites'], ['burung', 'bird', 'birds'], ['laut', 'sea', 'ocean', 'samudra', 'lautan'],
  ['kereta', 'train', 'rail', 'railway', 'sepur'], ['waktu', 'time', 'jam', 'clock'], ['bahasa', 'language', 'languages', 'linguistik'],
  ['musik', 'music', 'lagu', 'song', 'nada'], ['bunyi', 'sound', 'suara', 'audio'], ['buku', 'book', 'books', 'kitab'],
  ['perpustakaan', 'library', 'pustaka'], ['naskah', 'manuscript', 'manuskrip'], ['otak', 'brain', 'neuron', 'saraf'],
  ['ingatan', 'memory', 'memori', 'ingat'], ['mimpi', 'dream', 'dreams'], ['tidur', 'sleep'], ['cahaya', 'light', 'sinar'],
  ['bintang', 'star', 'stars'], ['bulan', 'moon'], ['matahari', 'sun', 'surya'], ['langit', 'sky'], ['angkasa', 'space', 'antariksa', 'kosmos', 'cosmos'],
  ['pola', 'pattern', 'patterns'], ['ubin', 'tile', 'tiles', 'tegel'], ['matematika', 'math', 'maths', 'mathematics'],
  ['kota', 'city', 'cities', 'urban'], ['bangunan', 'building', 'arsitektur', 'architecture'], ['penyakit', 'disease', 'wabah', 'epidemic', 'pandemi', 'pandemic'],
  ['air', 'water'], ['api', 'fire'], ['tanah', 'soil', 'earth'], ['pohon', 'tree', 'trees', 'hutan', 'forest'], ['tumbuhan', 'plant', 'plants', 'tanaman'],
  ['hewan', 'animal', 'animals', 'binatang', 'satwa'], ['ikan', 'fish'], ['kucing', 'cats', 'kitten'], ['anjing', 'dog', 'dogs'],
  ['makanan', 'food', 'makan', 'kuliner'], ['kopi', 'coffee'], ['teh', 'tea'], ['rempah', 'spice', 'spices', 'cengkeh', 'pala'],
  ['kertas', 'paper'], ['tinta', 'ink'], ['huruf', 'letter', 'alphabet', 'aksara', 'script', 'tulisan', 'writing'],
  ['rahasia', 'secret', 'sandi', 'cipher', 'kode', 'code', 'kriptografi'], ['misteri', 'mystery', 'mysteries', 'aneh', 'weird', 'strange'],
  ['ilusi', 'illusion', 'optical', 'optik'], ['seni', 'art', 'arts', 'lukisan', 'painting', 'lukis'], ['patung', 'sculpture'],
  ['sejarah', 'history', 'historis'], ['kuno', 'ancient', 'purba', 'kuna'], ['mesin', 'machine', 'machines'], ['komputer', 'computer', 'computing'],
  ['robot', 'robots', 'otomaton', 'automaton'], ['kecerdasan', 'intelligence', 'ai'], ['jaringan', 'network', 'networks'],
  ['pulau', 'island', 'islands'], ['gunung', 'mountain', 'volcano', 'vulkanik', 'gunungapi'], ['gempa', 'earthquake'],
  ['cuaca', 'weather', 'iklim', 'climate'], ['es', 'ice', 'glacier', 'gletser'], ['gurun', 'desert'], ['gua', 'cave', 'caves', 'goa'],
  ['kapal', 'ship', 'boat', 'perahu', 'navigasi', 'navigation', 'pelayaran'], ['uang', 'money', 'koin', 'coin', 'currency'],
  ['obat', 'medicine', 'kedokteran', 'medis', 'medical'], ['racun', 'poison', 'toxin'], ['tubuh', 'body'], ['mata', 'eye', 'eyes', 'penglihatan', 'vision'],
  ['telinga', 'ear', 'pendengaran', 'hearing'], ['bau', 'smell', 'aroma', 'penciuman'], ['rasa', 'taste'], ['kain', 'textile', 'tekstil', 'fabric', 'tenun', 'weaving', 'batik'],
  ['kaca', 'glass'], ['logam', 'metal', 'besi', 'iron', 'baja', 'steel'], ['emas', 'gold'], ['garam', 'salt'], ['gula', 'sugar'],
  ['permainan', 'game', 'games', 'main', 'catur', 'chess'], ['angka', 'number', 'numbers', 'bilangan'], ['tak', 'infinite', 'infinity', 'takhingga'],
  ['jalan', 'road', 'route', 'rute', 'path', 'jalur'], ['perang', 'war'], ['raja', 'king', 'kerajaan', 'kingdom'], ['dewa', 'god', 'gods', 'mitologi', 'mythology', 'mitos', 'myth'],
  ['hantu', 'ghost'], ['takut', 'fear'], ['sepi', 'silence', 'hening', 'sunyi'], ['tikus', 'mouse', 'rat'], ['lebah', 'bee', 'bees'], ['kupu', 'butterfly'],
  ['cumi', 'squid', 'gurita', 'octopus'], ['paus', 'whale'], ['virus', 'viruses'], ['bakteri', 'bacteria', 'mikroba', 'microbe'],
  ['indonesia', 'nusantara', 'jawa', 'java'], ['jepang', 'japan', 'japanese'], ['cina', 'china', 'tiongkok', 'chinese'], ['mesir', 'egypt', 'egyptian'],
  ['yunani', 'greece', 'greek'], ['romawi', 'rome', 'roman'], ['arab', 'arabic', 'islam', 'islamic'],
]
const SYN = new Map()
for (const group of SYNONYMS) {
  const g = group.map((w) => normalize(w))
  for (const w of g) SYN.set(w, [...new Set([...(SYN.get(w) ?? []), ...g])])
}

function normalize(text) {
  return String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
}

export function tokens(text) {
  return normalize(text)
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
}

// Stemmer Indonesia ringan: cukup untuk "lukisan" -> "lukis", "berwarna" -> "warna".
export function stem(w) {
  let s = w
  if (s.length > 5) s = s.replace(/(nya|lah|kah|pun)$/, '')
  if (s.length > 5) s = s.replace(/(kan|an|i)$/, '')
  if (s.length > 5) s = s.replace(/^(mem|men|meng|meny|me|ber|be|ter|per|pe|pen|pem|peng|di|ke|se)/, '')
  // Inggris: plural sederhana
  if (s.length > 4 && /[^s]s$/.test(s)) s = s.slice(0, -1)
  return s
}

const FIELDS = [
  ['title', 5],
  ['aliases', 4],
  ['tags', 3.5],
  ['category', 2],
  ['sources', 1.5],
  ['summary', 1],
]

function indexEntry(it) {
  const f = {
    title: tokens(it.title),
    aliases: tokens((it.aliases ?? []).join(' ')),
    tags: tokens((it.tags ?? []).join(' ')),
    category: tokens(it.category),
    sources: tokens((it.sources ?? []).map((s) => s.title).join(' ')),
    summary: tokens(it.summary),
  }
  const words = {}
  for (const [name] of FIELDS) words[name] = f[name].map((w) => ({ w, s: stem(w) }))
  return { id: it.id, words, titleNorm: normalize(it.title), grams: trigrams(Object.values(f).flat().join(' ')) }
}

// 1 = sama persis, makin kecil makin longgar, 0 = tidak cocok.
function wordScore(qw, qs, w, fuzzy = true) {
  if (w.w === qw) return 1
  if (w.s === qs && qs.length >= 3) return 0.85
  if (qw.length >= 3 && w.w.startsWith(qw)) return 0.7 // sedang mengetik / awalan
  if (w.w.length >= 4 && qw.startsWith(w.w)) return 0.6
  if (qw.length >= 5 && w.w.includes(qw)) return 0.5
  if (fuzzy && qw.length >= 5 && w.w.length >= 5) {
    const d = editDistance(qw, w.w, qw.length >= 8 ? 2 : 1)
    if (d === 1) return 0.55
    if (d === 2) return 0.4
  }
  return 0
}

function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return Infinity
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let rowMin = i
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      rowMin = Math.min(rowMin, cur[j])
    }
    if (rowMin > max) return Infinity
    prev = cur
  }
  return prev[b.length]
}

function expand(t) {
  const out = new Map([[t, 1]])
  for (const s of SYN.get(t) ?? SYN.get(stem(t)) ?? []) if (!out.has(s)) out.set(s, 0.9)
  return [...out.entries()]
}

function scoreEntry(entry, qTokens, rawNorm) {
  let total = 0
  let matched = 0
  for (const t of qTokens) {
    let best = 0
    for (const [variant, weight] of expand(t)) {
      const vs = stem(variant)
      for (const [name, fw] of FIELDS) {
        for (const w of entry.words[name]) {
          const sc = wordScore(variant, vs, w, weight === 1) * weight * fw
          if (sc > best) best = sc
        }
      }
    }
    if (best > 0) matched++
    total += best
  }
  if (!matched) return 0
  // Semua kata cocok lebih baik daripada satu kata cocok banyak kali.
  total *= 0.5 + 0.5 * (matched / qTokens.length)
  if (rawNorm.length >= 3 && entry.titleNorm.includes(rawNorm)) total += 6
  return total
}

export const MAX_QUERY = 200

export function validateQuery(q) {
  const trimmed = q.trim()
  if (!trimmed) return 'Tulis satu kata atau pertanyaan dulu.'
  if (trimmed.length > MAX_QUERY) return `Maksimal ${MAX_QUERY} karakter. Coba persingkat.`
  return null
}

/** Hasil yang benar-benar cocok, urut skor. Bisa kosong. */
export function search(lib, query, { limit = Infinity } = {}) {
  const q = tokens(query)
  if (!q.length) return []
  const rawNorm = normalize(query).trim()
  return lib.index
    .map((e) => ({ id: e.id, score: scoreEntry(e, q, rawNorm) }))
    .filter((r) => r.score >= 0.8)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => lib.items.get(r.id))
}

/**
 * Seberapa yakin hasil teratas memang tentang yang diketik.
 * Kuat = kata yang diketik cocok persis/akar kata dengan judul, alias, atau tag.
 */
export function searchConfidence(lib, query) {
  const q = tokens(query)
  if (!q.length) return { items: [], strong: false }
  const rawNorm = normalize(query).trim()
  const scored = lib.index
    .map((e) => ({ id: e.id, score: scoreEntry(e, q, rawNorm) }))
    .filter((r) => r.score >= 0.8)
    .sort((a, b) => b.score - a.score)
  const top = scored[0]?.score ?? 0
  // judul 5, alias 4, tag 3,5 per kata; dikali cakupan kata
  return { items: scored.slice(0, 6).map((r) => lib.items.get(r.id)), strong: top >= 3.4 * Math.min(q.length, 2) * 0.75 }
}

/** Saran saat mengetik: sama dengan search, ditambah pencocokan awalan untuk kata yang belum selesai. */
export function suggest(lib, query, limit = 6) {
  if (normalize(query).trim().length < 2) return []
  return search(lib, query, { limit })
}

/**
 * Selalu mengembalikan sesuatu. Dipakai saat search() kosong:
 * kemiripan trigram dengan seluruh teks item, lalu topik paling terhubung sebagai cadangan terakhir.
 */
export function nearest(lib, query, limit = 4) {
  const qg = trigrams(tokens(query).join(' '))
  const scored = qg.size
    ? lib.index
        .map((e) => ({ id: e.id, score: overlap(qg, e.grams) }))
        .filter((r) => r.score >= 0.34)
        .sort((a, b) => b.score - a.score)
    : []
  const out = scored.slice(0, limit).map((r) => lib.items.get(r.id))
  if (out.length < limit) {
    const hubs = [...lib.items.values()].sort((a, b) => lib.edges.get(b.id).length - lib.edges.get(a.id).length)
    for (const it of hubs) {
      if (out.length >= limit) break
      if (!out.includes(it)) out.push(it)
    }
  }
  return { items: out, fuzzy: scored.length > 0 }
}

function trigrams(text) {
  const g = new Set()
  for (const w of normalize(text).split(/\s+/)) {
    if (w.length < 3) continue
    const p = ` ${w} `
    for (let i = 0; i < p.length - 2; i++) g.add(p.slice(i, i + 3))
  }
  return g
}

function overlap(q, doc) {
  let n = 0
  for (const g of q) if (doc.has(g)) n++
  return n / q.size
}
