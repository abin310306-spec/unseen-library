import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { MAX_QUERY, nearest, searchConfidence, suggest, validateQuery } from '../data.js'
import { exploreHref, navigate, wikiHref } from '../router.js'
import { WIKI_ENABLED, WIKI_ERROR_TEXT, searchWiki } from '../wiki.js'
import { activeTrail, startTrail, useTrails } from '../trail.js'
import { num } from './format.js'

const SHELF_SIZE = 7

export default function Start({ lib, titleAs: Title = 'h1' }) {
  const [query, setQuery] = useState('')
  const [error, setError] = useState(null)
  const [empty, setEmpty] = useState(null)
  const [seed, setSeed] = useState(0)
  const inputRef = useRef(null)
  const errId = useId()
  const listId = useId()
  const [active, setActive] = useState(-1)
  const [listOpen, setListOpen] = useState(false)
  const suggestions = useMemo(() => suggest(lib, query, 6), [lib, query])
  const showList = listOpen && suggestions.length > 0
  const s = useTrails()
  const trail = activeTrail(s)
  const last = trail ? lib.items.get(trail.nodes[trail.current]?.itemId) : null

  const all = useMemo(() => [...lib.items.values()], [lib])
  const shelf = useMemo(() => pickShelf(all, seed), [all, seed])
  function submit(e) {
    e.preventDefault()
    const problem = validateQuery(query)
    setError(problem)
    setEmpty(null)
    if (problem) {
      inputRef.current?.focus()
      return
    }
    if (showList && active >= 0 && suggestions[active]) {
      open(suggestions[active].id, query.trim())
      return
    }
    const { items: matches, strong } = searchConfidence(lib, query)
    if (!strong) {
      // Rak kurasi tidak punya yang benar-benar cocok: tampilkan kandidat kurasi + Wikipedia, jangan lompat ke topik yang meleset.
      setListOpen(false)
      setEmpty(query.trim())
      return
    }
    open(matches[0].id, query.trim())
  }

  function onKeyDown(e) {
    if (!suggestions.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setListOpen(true)
      setActive((a) => (a + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setListOpen(true)
      setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1))
    } else if (e.key === 'Escape' && showList) {
      e.preventDefault()
      setListOpen(false)
      setActive(-1)
    }
  }

  function open(id, q) {
    startTrail(id, { query: q ?? null })
    navigate(exploreHref(id, q ? { q } : null))
  }

  return (
    <div className="start">
      <section className="hero" aria-labelledby="hero-title">
        <p className="eyebrow mono">Perpustakaan untuk hal-hal yang tak kamu sadari sedang kamu cari.</p>
        <Title id="hero-title" className="display hero__title">
          Ikuti yang tak pernah kamu <em className="lime">cari</em>.
        </Title>

        <form className="prompt" onSubmit={submit} noValidate role="search">
          <label htmlFor="q" className="visually-hidden">
            Kata, pertanyaan, atau topik
          </label>
          <input
            id="q"
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
            onKeyDown={onKeyDown}
            onFocus={() => setListOpen(true)}
            onBlur={() => setTimeout(() => setListOpen(false), 150)}
            className="prompt__input"
            placeholder="Mulai dari satu kata, pertanyaan, atau rasa penasaran"
            value={query}
            maxLength={MAX_QUERY + 20}
            autoComplete="off"
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={error ? errId : undefined}
            onChange={(e) => {
              setQuery(e.target.value)
              setListOpen(true)
              setActive(-1)
              setEmpty(null)
              if (error) setError(null)
            }}
          />
          <button type="submit" className="btn btn--accent prompt__go">
            Telusuri <span aria-hidden="true">→</span>
          </button>
          <ul id={listId} role="listbox" aria-label="Saran topik" className="suggest" hidden={!showList}>
            {suggestions.map((it, i) => (
              <li
                key={it.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                className={`suggest__item ${i === active ? 'is-active' : ''}`}
                onMouseDown={(e) => {
                  e.preventDefault()
                  open(it.id, query.trim())
                }}
                onMouseEnter={() => setActive(i)}
              >
                <span className="suggest__title">{it.title}</span>
                <span className="suggest__cat mono">{it.category}</span>
              </li>
            ))}
          </ul>
        </form>
        <div className="prompt__meta mono" aria-live="polite">
          {error ? (
            <span id={errId} className="field-error">
              {error}
            </span>
          ) : (
            <span className={query.length > MAX_QUERY ? 'field-error' : ''}>
              {query.length}/{MAX_QUERY}
            </span>
          )}
        </div>

        {empty && <NoMatch lib={lib} query={empty} onOpen={open} />}

        {last && (
          <p className="resume">
            <a className="link-arrow" href={exploreHref(last.id)}>
              Lanjutkan jejakmu di <span className="serif-inline">{last.title}</span> <span aria-hidden="true">→</span>
            </a>
          </p>
        )}
      </section>


      <section className="shelf" aria-labelledby="shelf-title">
        <div className="shelf__head">
          <h2 id="shelf-title" className="mono shelf__label">
            Atau ambil dari rak
          </h2>
          <button className="link-arrow mono" onClick={() => setSeed((x) => x + 1)}>
            Acak rak <span aria-hidden="true">↻</span>
          </button>
        </div>
        <ol className="shelf__list" style={{ '--n': shelf.length }}>
          {shelf.map((it, i) => (
            <li key={it.id} style={{ '--i': i, '--arc': arc(i, shelf.length) }}>
              <button className="shelf__item" onClick={() => open(it.id)}>
                <span className="shelf__no mono">{num(it.number)}</span>
                <span className="shelf__title">{it.title}</span>
                <span className="shelf__cat mono">{it.category}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="scroll-cue mono" aria-hidden="true">
          ↓ {lib.items.size} topik, {countConnections(lib)} koneksi
        </p>
      </section>
    </div>
  )
}

function arc(i, n) {
  const x = n > 1 ? (i / (n - 1)) * 2 - 1 : 0
  return (x * x).toFixed(3)
}

function countConnections(lib) {
  let n = 0
  for (const list of lib.edges.values()) n += list.length
  return n / 2
}

// Rak: satu item per kategori, diacak dengan seed supaya "Acak rak" memberi isi baru.
function pickShelf(all, seed) {
  const rng = mulberry(seed + 11)
  const shuffled = [...all].sort(() => rng() - 0.5)
  const seen = new Set()
  const out = []
  for (const it of shuffled) {
    const key = it.category.split(/[ &]/)[0]
    if (seen.has(key)) continue
    seen.add(key)
    out.push(it)
    if (out.length === SHELF_SIZE) break
  }
  return out
}

function mulberry(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Nol hasil persis: tampilkan topik kurasi terdekat, lalu hasil Wikipedia (bukan kurasi).
function NoMatch({ lib, query, onOpen }) {
  const near = useMemo(() => {
    const weak = searchConfidence(lib, query).items.slice(0, 4)
    return weak.length ? { items: weak, fuzzy: true } : nearest(lib, query, 4)
  }, [lib, query])
  const [wiki, setWiki] = useState({ state: WIKI_ENABLED ? 'loading' : 'off', hits: [] })
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    if (!WIKI_ENABLED) return
    const ctrl = new AbortController()
    setWiki({ state: 'loading', hits: [] })
    searchWiki(query, { signal: ctrl.signal })
      .then((hits) => setWiki({ state: 'done', hits }))
      .catch((e) => {
        if (!ctrl.signal.aborted) setWiki({ state: 'error', code: e.code ?? 'network', hits: [] })
      })
    return () => ctrl.abort()
  }, [query, retry])

  return (
    <div className="empty" role="status">
      <p>Rak kurasi belum punya topik persis tentang “{query}”.</p>
      {wiki.state !== 'off' && (
        <div className="wiki-hits">
          <p className="mono wiki-hits__label">Dari Wikipedia · bukan kurasi</p>
          {wiki.state === 'loading' && <p className="mono wiki-hits__note">Mencari di Wikipedia…</p>}
          {wiki.state === 'error' && (
            <p className="wiki-hits__note">
              {WIKI_ERROR_TEXT[wiki.code] ?? WIKI_ERROR_TEXT.network}{' '}
              <button className="link-arrow" onClick={() => setRetry((r) => r + 1)}>
                Coba lagi
              </button>
            </p>
          )}
          {wiki.state === 'done' && !wiki.hits.length && (
            <p className="wiki-hits__note">Wikipedia juga tidak menemukan “{query}”. Coba kata yang lebih umum.</p>
          )}
          {wiki.hits.length > 0 && (
            <ul className="empty__list">
              {wiki.hits.slice(0, 6).map((h) => (
                <li key={h.lang + h.title}>
                  <a className="link-arrow" href={wikiHref(h.lang, h.title, query)}>
                    {h.title} <span className="mono wiki-hits__lang">{h.lang.toUpperCase()}</span> <span aria-hidden="true">→</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <p className="mono wiki-hits__label empty__rack">{near.fuzzy ? 'Dari rak kurasi, yang paling dekat' : 'Atau mulai dari rak kurasi'}</p>
      <ul className="empty__list">
        {near.items.map((it) => (
          <li key={it.id}>
            <button className="link-arrow" onClick={() => onOpen(it.id, query)}>
              {it.title} <span aria-hidden="true">→</span>
            </button>
          </li>
        ))}
      </ul>

    </div>
  )
}
