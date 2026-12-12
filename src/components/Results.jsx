import { useEffect, useMemo, useRef, useState } from 'react'
import { discover, search } from '../data.js'
import { exploreHref, navigate, wikiHref } from '../router.js'
import { WIKI_ENABLED, searchWiki } from '../wiki.js'
import { activeTrail, goToNode, mainLine, otherPaths, startTrail, useTrails, visit } from '../trail.js'
import { BASIS_HINT, BASIS_LABEL, num } from './format.js'
import TrailStrip from './TrailStrip.jsx'
import NetworkReveal from './NetworkReveal.jsx'
import DetailPanel from './DetailPanel.jsx'

export default function Results({ lib, itemId, params }) {
  const item = lib.items.get(itemId)
  const q = params.get('q')
  const openId = params.get('buka')
  const lastTrigger = useRef(null)

  useEffect(() => {
    if (item) visit(item.id)
  }, [item])

  const s = useTrails()
  const trail = activeTrail(s)
  const line = mainLine(trail)
  const stopIndex = line.findIndex((n) => n.id === trail?.current)
  const result = useMemo(() => (item ? discover(lib, item.id) : null), [lib, item])

  if (!item) return <NotFound />

  const rows = [result.unexpected, ...result.near].filter(Boolean)
  const open = rows.find((r) => r.id === openId) ?? (openId === item.id ? { id: item.id, item, self: true } : null)
  const branches = trail && stopIndex >= 0 ? otherPaths(trail, trail.current) : []
  const alternatives = q ? search(lib, q).filter((x) => x.id !== item.id).slice(0, 3) : []
  const isRoot = stopIndex === 0

  function openDetail(id, e) {
    lastTrigger.current = e?.currentTarget ?? null
    navigate(exploreHref(item.id, { q, buka: id }))
  }
  function closeDetail() {
    navigate(exploreHref(item.id, { q }))
    requestAnimationFrame(() => lastTrigger.current?.focus())
  }
  function follow(r) {
    visit(r.id, {
      from: item.id,
      via: r.via,
      reason: r.conn.reason,
      kind: r.conn.kind,
      basis: r.conn.basis,
      sourceUrl: r.conn.source_url ?? null,
    })
    navigate(exploreHref(r.id))
  }

  return (
    <div className={`results ${open ? 'results--panel' : ''}`}>
      <TrailStrip lib={lib} />

      <div className="results__body">
        <div className="results__lead">
        <section className="topic" aria-labelledby="topic-title">
          <p className="mono topic__eyebrow">
            {stopIndex >= 0 ? `Titik ${num(stopIndex + 1)}` : 'Topik'} · {item.category}
          </p>
          <h1 id="topic-title" className="display topic__title" tabIndex={-1}>
            {item.title}
          </h1>
          <p className="topic__summary">{item.summary}</p>
          <button className="link-arrow" onClick={(e) => openDetail(item.id, e)} aria-haspopup="dialog">
            Sumber dan detail <span aria-hidden="true">→</span>
          </button>

          {q && isRoot && (
            <p className="topic__query">
              Kamu mencari “{q}”. Kami mulai dari topik yang paling dekat.
              {alternatives.length > 0 && (
                <>
                  {' '}Cocok juga:{' '}
                  {alternatives.map((alt, i) => (
                    <span key={alt.id}>
                      <button
                        className="inline-link"
                        onClick={() => {
                          startTrail(alt.id, { query: q })
                          navigate(exploreHref(alt.id, { q }))
                        }}
                      >
                        {alt.title}
                      </button>
                      {i < alternatives.length - 1 ? ', ' : '.'}
                    </span>
                  ))}
                </>
              )}
            </p>
          )}

          {q && isRoot && <WikiAlso q={q} />}

          {branches.length > 0 && (
            <div className="branches">
              <h2 className="mono branches__label">Jalur lain dari titik ini</h2>
              <ul>
                {branches.map((b) => {
                  const it = lib.items.get(b.itemId)
                  return (
                    <li key={b.id}>
                      <button
                        className="link-arrow"
                        onClick={() => {
                          goToNode(b.id)
                          navigate(exploreHref(b.itemId))
                        }}
                      >
                        {it?.title} <span aria-hidden="true">→</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </section>

        <NetworkReveal key={item.id} lib={lib} topic={item} rows={rows} onPick={(id) => openDetail(id)} />
        </div>

        <section className="index" aria-labelledby="index-title">
          <h2 id="index-title" className="mono index__label">
            {rows.length} ide dari titik ini
          </h2>
          {rows.length === 0 ? (
            <p className="index__empty">Topik ini belum punya koneksi. Coba topik lain dari rak.</p>
          ) : (
            <ol className="index__list">
              {rows.map((r, i) => (
                <Entry
                  key={r.id}
                  n={i + 1}
                  r={r}
                  lib={lib}
                  unexpected={r === result.unexpected}
                  active={openId === r.id}
                  onOpen={(e) => openDetail(r.id, e)}
                  onFollow={() => follow(r)}
                />
              ))}
            </ol>
          )}
        </section>
      </div>

      {open && (
        <DetailPanel
          lib={lib}
          row={open}
          topic={item}
          onClose={closeDetail}
          onFollow={open.self ? null : () => follow(open)}
        />
      )}
    </div>
  )
}

function Entry({ n, r, lib, unexpected, active, onOpen, onFollow }) {
  const via = r.via ? lib.items.get(r.via) : null
  const depth = Math.min(r.distance, 3)
  return (
    <li
      className={`entry entry--d${depth} ${unexpected ? 'entry--unexpected' : ''} ${active ? 'is-active' : ''}`}
      style={{ '--i': n - 1 }}
    >
      <span className="entry__no mono" aria-hidden="true">
        {num(n)}
      </span>
      <div className="entry__main">
        {unexpected && <p className="tag-lime mono">Unexpected Discovery</p>}
        <h3 className="entry__heading">
          <button className="entry__title" onClick={onOpen} aria-haspopup="dialog" aria-expanded={active}>
            {r.item.title}
          </button>
        </h3>
        {via && (
          <p className="entry__via mono">
            <span aria-hidden="true">↳ </span>lewat {via.title}
          </p>
        )}
        <p className="entry__reason">{r.conn.reason}</p>
        <p className="entry__meta mono">
          <span>{r.item.category}</span>
          <span>{r.distance === 1 ? 'Terhubung langsung' : `${r.distance} langkah`}</span>
          <span className={`basis basis--${r.conn.basis}`} title={BASIS_HINT[r.conn.basis]}>
            {BASIS_LABEL[r.conn.basis]}
          </span>
        </p>
        <button className="link-arrow entry__follow" onClick={onFollow}>
          Ikuti <span className="visually-hidden">koneksi ke {r.item.title}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </li>
  )
}

function NotFound() {
  return (
    <div className="state">
      <h1 className="display state__title" tabIndex={-1}>
        Topik ini tidak ada di rak.
      </h1>
      <p>Mungkin link-nya terpotong, atau topiknya sudah dipindah.</p>
      <a className="btn btn--accent" href="#/cari">
        Kembali ke awal
      </a>
    </div>
  )
}


// Di bawah topik kurasi: hasil Wikipedia untuk kata yang sama, supaya selalu ada jalan keluar dari rak.
function WikiAlso({ q }) {
  const [hits, setHits] = useState(null)
  useEffect(() => {
    if (!WIKI_ENABLED) return
    const ctrl = new AbortController()
    searchWiki(q, { signal: ctrl.signal })
      .then(setHits)
      .catch(() => setHits(null))
    return () => ctrl.abort()
  }, [q])
  if (!hits?.length) return null
  return (
    <div className="wiki-hits wiki-hits--results">
      <p className="mono wiki-hits__label">Juga di Wikipedia · bukan kurasi</p>
      <ul className="empty__list">
        {hits.slice(0, 4).map((h) => (
          <li key={h.lang + h.title}>
            <a className="link-arrow" href={wikiHref(h.lang, h.title, q)}>
              {h.title} <span className="mono wiki-hits__lang">{h.lang.toUpperCase()}</span> <span aria-hidden="true">→</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
