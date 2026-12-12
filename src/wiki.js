/*
 * Fallback Wikipedia: dipanggil langsung dari browser pengguna, tanpa server dan tanpa kunci API.
 * Hanya dipakai saat rak kurasi tidak punya yang cocok, atau saat pengguna membuka hasil Wikipedia.
 * Hasilnya BUKAN kurasi: koneksi = artikel yang mirip menurut mesin pencari Wikipedia, tanpa tafsiran.
 *
 * API: MediaWiki Action API dengan origin=* (CORS anonim). Hasil di-cache di localStorage 7 hari
 * supaya ketikan yang sama tidak memanggil ulang.
 */

const LANGS = ['id', 'en']
const CACHE_KEY = 'unseen-library:wiki-cache:v2'
const TTL = 7 * 24 * 3600 * 1000
const MAX_ENTRIES = 150
const TIMEOUT = 8000

export const WIKI_ENABLED = true

function api(lang, params) {
  const qs = new URLSearchParams({ format: 'json', formatversion: '2', origin: '*', ...params })
  return `https://${lang}.wikipedia.org/w/api.php?${qs}`
}

function readCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) ?? {}
  } catch {
    return {}
  }
}

function writeCache(cache) {
  try {
    const entries = Object.entries(cache).sort((a, b) => b[1].t - a[1].t).slice(0, MAX_ENTRIES)
    localStorage.setItem(CACHE_KEY, JSON.stringify(Object.fromEntries(entries)))
  } catch {
    /* storage penuh atau diblokir: jalan tanpa cache */
  }
}

async function cached(key, fn) {
  const cache = readCache()
  const hit = cache[key]
  if (hit && Date.now() - hit.t < TTL) return hit.v
  const v = await fn()
  cache[key] = { t: Date.now(), v }
  writeCache(cache)
  return v
}

async function getJSON(url, signal) {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT)
  signal?.addEventListener('abort', () => ctrl.abort())
  try {
    const res = await fetch(url, { signal: ctrl.signal })
    if (!res.ok) throw new WikiError(res.status === 429 ? 'busy' : 'http')
    return await res.json()
  } catch (e) {
    if (e instanceof WikiError) throw e
    if (signal?.aborted) throw e
    throw new WikiError(navigator.onLine === false ? 'offline' : 'network')
  } finally {
    clearTimeout(timer)
  }
}

export class WikiError extends Error {
  constructor(code) {
    super(code)
    this.code = code
  }
}

export const WIKI_ERROR_TEXT = {
  offline: 'Kamu sedang offline, jadi Wikipedia tidak bisa dicari. Topik di rak tetap bisa dibuka.',
  busy: 'Wikipedia sedang membatasi permintaan. Tunggu sebentar, lalu coba lagi.',
  network: 'Wikipedia tidak bisa dihubungi. Cek koneksimu, lalu coba lagi.',
  http: 'Wikipedia menolak permintaan ini. Coba kata lain atau ulangi nanti.',
  missing: 'Artikel ini tidak ditemukan di Wikipedia.',
}

const clean = (s) => String(s ?? '').replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#039;/g, "'")

/** Cari artikel. Coba Wikipedia bahasa Indonesia dulu, lalu Inggris kalau kosong. */
export function searchWiki(query, { signal } = {}) {
  const q = query.trim().slice(0, 200)
  return cached(`s:${q.toLowerCase()}`, async () => {
    for (const lang of LANGS) {
      const data = await getJSON(api(lang, { action: 'query', list: 'search', srsearch: q, srlimit: '6', srprop: 'snippet' }), signal)
      const hits = (data.query?.search ?? []).map((h) => ({ lang, title: h.title, snippet: clean(h.snippet) }))
      if (hits.length) return hits
    }
    return []
  })
}

// Ambil n judul yang tersebar merata dari daftar alfabetis, supaya cabang tidak semuanya berawalan "A".
function spread(list, n) {
  if (list.length <= n) return list
  const step = list.length / n
  return Array.from({ length: n }, (_, i) => list[Math.floor(i * step + step / 2)])
}

/** Satu artikel: ringkasan pembuka, artikel mirip (morelike), dan tautan di dalam artikel sebagai cabang. */
export function getWikiPage(lang, title, { signal } = {}) {
  if (!LANGS.includes(lang)) return Promise.reject(new WikiError('missing'))
  return cached(`p:${lang}:${title}`, async () => {
    const data = await getJSON(
      api(lang, {
        action: 'query',
        prop: 'extracts|info',
        exintro: '1',
        explaintext: '1',
        exchars: '900',
        inprop: 'url',
        redirects: '1',
        titles: title,
      }),
      signal,
    )
    const page = data.query?.pages?.[0]
    if (!page || page.missing) throw new WikiError('missing')
    const [related, links] = await Promise.all([
      getJSON(
        api(lang, { action: 'query', list: 'search', srsearch: `morelike:${page.title}`, srlimit: '8', srprop: 'snippet' }),
        signal,
      ).catch(() => null),
      getJSON(api(lang, { action: 'query', prop: 'links', plnamespace: '0', pllimit: 'max', titles: page.title }), signal).catch(
        () => null,
      ),
    ])
    const linkTitles = (links?.query?.pages?.[0]?.links ?? []).map((l) => l.title).filter((t) => !/^\d+$/.test(t) && !/^(Daftar|List of) /.test(t))
    return {
      lang,
      title: page.title,
      extract: page.extract ?? '',
      url: page.fullurl ?? `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
      related: (related?.query?.search ?? [])
        .filter((h) => h.title !== page.title)
        .map((h) => ({ title: h.title, snippet: clean(h.snippet) })),
      links: spread(linkTitles.filter((t) => t !== page.title && !(related?.query?.search ?? []).some((h) => h.title === t)), 8),
      fetchedOn: new Date().toISOString().slice(0, 10),
    }
  })
}
