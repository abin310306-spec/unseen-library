import { useEffect, useMemo, useState } from 'react'
import { search } from '../data.js'
import { exploreHref, navigate, wikiHref } from '../router.js'
import { startTrail } from '../trail.js'
import { WIKI_ERROR_TEXT, getWikiPage } from '../wiki.js'
import { num, shortDate } from './format.js'

// Halaman hasil Wikipedia: bukan kurasi. Tidak masuk trail (trail hanya untuk topik kurasi).
export default function WikiPage({ lib, lang, title, params }) {
  const q = params.get('q')
  const [state, setState] = useState({ status: 'loading' })
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    const ctrl = new AbortController()
    setState({ status: 'loading' })
    getWikiPage(lang, title, { signal: ctrl.signal })
      .then((page) => setState({ status: 'done', page }))
      .catch((e) => {
        if (!ctrl.signal.aborted) setState({ status: 'error', code: e.code ?? 'network' })
      })
    return () => ctrl.abort()
  }, [lang, title, retry])

  const curated = useMemo(() => {
    const t = state.page?.title ?? title
    return search(lib, `${t} ${q ?? ''}`, { limit: 4 })
  }, [lib, state.page, title, q])

  function openCurated(id) {
    startTrail(id, { query: q ?? title })
    navigate(exploreHref(id, { q: q ?? title }))
  }

  return (
    <div className="wiki">
      <div className="wiki__body">
        <p className="mono wiki__badge">Dari Wikipedia · bukan kurasi</p>
        <h1 className="display topic__title" tabIndex={-1}>
          {state.page?.title ?? title}
        </h1>

        {state.status === 'loading' && (
          <p className="mono wiki__note" role="status">
            Membuka artikel…
          </p>
        )}
        {state.status === 'error' && (
          <div className="wiki__note" role="alert">
            <p>{WIKI_ERROR_TEXT[state.code] ?? WIKI_ERROR_TEXT.network}</p>
            <button className="btn btn--accent" onClick={() => setRetry((r) => r + 1)}>
              Coba lagi
            </button>
          </div>
        )}

        {state.status === 'done' && (
          <>
            <p className="topic__summary">{state.page.extract || 'Artikel ini tidak punya paragraf pembuka.'}</p>
            <p className="wiki__disclaimer">
              Teks di atas adalah kutipan pembuka artikel Wikipedia apa adanya. Kurator kami belum membaca atau
              memeriksanya.
            </p>
            <div className="slip wiki__slip">
              <p className="slip__meta mono">Wikipedia {lang.toUpperCase()} · Ensiklopedia</p>
              <p className="slip__title">
                <a href={state.page.url} target="_blank" rel="noopener noreferrer">
                  {state.page.title}
                  <span className="visually-hidden"> (buka di tab baru)</span> <span aria-hidden="true">↗</span>
                </a>
              </p>
              <p className="slip__checked mono">Diambil {shortDate(state.page.fetchedOn)}</p>
            </div>
          </>
        )}
      </div>

      <div className="wiki__side">
        {curated.length > 0 && (
          <section aria-labelledby="wiki-cur" className="wiki__group">
            <h2 id="wiki-cur" className="mono index__label">
              Di rak kurasi yang dekat
            </h2>
            <ol className="wiki__list">
              {curated.map((it) => (
                <li key={it.id}>
                  <button className="wiki__row" onClick={() => openCurated(it.id)}>
                    <span className="mono wiki__no">{num(it.number)}</span>
                    <span className="wiki__title">{it.title}</span>
                    <span className="mono wiki__cat">{it.category}</span>
                  </button>
                </li>
              ))}
            </ol>
          </section>
        )}

        {state.status === 'done' && (
          <section aria-labelledby="wiki-rel" className="wiki__group">
            <h2 id="wiki-rel" className="mono index__label">
              Artikel mirip di Wikipedia
            </h2>
            <p className="wiki__hint mono">Dipilih otomatis oleh pencarian Wikipedia, tanpa alasan koneksi.</p>
            {state.page.related.length ? (
              <ol className="wiki__list">
                {state.page.related.map((r) => (
                  <li key={r.title}>
                    <a className="wiki__row" href={wikiHref(lang, r.title, q)}>
                      <span className="wiki__title">{r.title}</span>
                      {r.snippet && <span className="wiki__snippet">{r.snippet}</span>}
                    </a>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="index__empty">Wikipedia tidak memberi artikel mirip untuk judul ini.</p>
            )}
          </section>
        )}

        <p>
          <a className="link-arrow" href="#/cari">
            Kembali ke rak <span aria-hidden="true">→</span>
          </a>
        </p>
      </div>
    </div>
  )
}
