import { useState } from 'react'
import { connectionBetween } from '../data.js'
import { exploreHref, navigate } from '../router.js'
import {
  activeTrail,
  clearAll,
  goToNode,
  importTrail,
  mainLine,
  otherPaths,
  setActive,
  useTrails,
} from '../trail.js'
import { BASIS_LABEL, num, shortDate } from './format.js'

export default function TrailPage({ lib, sharedIds }) {
  const s = useTrails()

  if (sharedIds != null) return <SharedTrail lib={lib} ids={sharedIds} />

  const trail = activeTrail(s)
  const line = mainLine(trail)
  const earlier = s.trails.filter((t) => t.id !== trail?.id)

  return (
    <div className="trail-page">
      <header className="trail-page__head">
        <p className="mono eyebrow">Trail</p>
        <h1 className="display trail-page__title" tabIndex={-1}>
          {line.length ? 'Jejakmu sejauh ini' : 'Belum ada jejak.'}
        </h1>
        {line.length > 0 ? (
          <p className="trail-page__lede">
            {line.length} titik{trail.query ? `, berawal dari pencarian “${trail.query}”` : ''}. Garis ini menampilkan
            jalur utama. Cabang lain tetap tersimpan dan muncul di titik tempat kamu berbelok.
          </p>
        ) : (
          <p className="trail-page__lede">
            Pilih satu topik dan ikuti koneksinya. Setiap langkah tercatat di sini, di browser kamu.
          </p>
        )}
        <div className="trail-page__actions">
          {line.length > 0 && <CopyLink ids={line.map((n) => n.itemId)} />}
          <a className="link-arrow" href="#/cari">
            {line.length ? 'Mulai jejak baru' : 'Mulai menjelajah'} <span aria-hidden="true">→</span>
          </a>
        </div>
      </header>

      {line.length > 0 && (
        <ol className="trail-line">
          {line.map((n, i) => (
            <Stop
              key={n.id}
              lib={lib}
              node={n}
              index={i}
              current={n.id === trail.current}
              branches={otherPaths(trail, n.id)}
              onOpen={() => {
                goToNode(n.id)
                navigate(exploreHref(n.itemId))
              }}
              onBranch={(b) => {
                goToNode(b.id)
                navigate(exploreHref(b.itemId))
              }}
            />
          ))}
        </ol>
      )}

      {earlier.length > 0 && (
        <section className="earlier" aria-labelledby="earlier-title">
          <h2 id="earlier-title" className="mono earlier__label">
            Jejak sebelumnya
          </h2>
          <ul>
            {earlier.map((t) => {
              const l = mainLine(t)
              const first = lib.items.get(l[0]?.itemId)
              const lastItem = lib.items.get(l[l.length - 1]?.itemId)
              return (
                <li key={t.id}>
                  <button
                    className="earlier__item"
                    onClick={() => {
                      setActive(t.id)
                      navigate(exploreHref(t.nodes[t.current].itemId))
                    }}
                  >
                    <span className="serif-inline">{first?.title}</span>
                    {l.length > 1 && (
                      <>
                        {' '}
                        <span aria-hidden="true">→</span>
                        <span className="visually-hidden">sampai</span> <span className="serif-inline">{lastItem?.title}</span>
                      </>
                    )}
                    <span className="mono earlier__meta">
                      {l.length} titik · {shortDate(new Date(t.createdAt).toISOString().slice(0, 10))}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {s.trails.length > 0 && <ClearAll />}
    </div>
  )
}

function Stop({ lib, node, index, current, branches, onOpen, onBranch }) {
  const it = lib.items.get(node.itemId)
  const link = node.link
  const via = link?.via ? lib.items.get(link.via) : null
  return (
    <li className={`trail-stop ${current ? 'is-current' : ''}`}>
      {link && (
        <p className="trail-stop__because">
          {via && <span className="trail-stop__via">↳ lewat {via.title}</span>}
          <span className="mono">karena</span> {link.reason}
          {link.basis && <span className={`basis basis--${link.basis}`}>{BASIS_LABEL[link.basis]}</span>}
        </p>
      )}
      <div className="trail-stop__row">
        <span className="trail-stop__no mono">{num(index + 1)}</span>
        <button className="trail-stop__title" onClick={onOpen} aria-current={current ? 'step' : undefined}>
          {it?.title ?? node.itemId}
        </button>
        <span className="trail-stop__cat mono">{it?.category}</span>
        {current && <span className="tag-lime mono">Kamu di sini</span>}
      </div>
      {branches.length > 0 && (
        <div className="trail-stop__branches">
          <span className="mono">Jalur lain dari titik ini:</span>
          {branches.map((b) => (
            <button key={b.id} className="inline-link" onClick={() => onBranch(b)}>
              {lib.items.get(b.itemId)?.title}
            </button>
          ))}
        </div>
      )}
    </li>
  )
}

function CopyLink({ ids }) {
  const [status, setStatus] = useState('')
  const url = `${window.location.origin}${window.location.pathname}#/trail/bagikan/${ids.map(encodeURIComponent).join(',')}`
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setStatus('Link jejak disalin.')
    } catch {
      setStatus('Browser menolak menyalin. Salin manual dari kolom ini.')
    }
  }
  return (
    <div className="copy">
      <button className="btn btn--accent" onClick={copy}>
        Salin link jejak
      </button>
      <span className="copy__status mono" role="status">
        {status}
      </span>
      {status.startsWith('Browser') && (
        <input className="copy__field" readOnly value={url} onFocus={(e) => e.target.select()} aria-label="Link jejak" />
      )}
    </div>
  )
}

function ClearAll() {
  const [confirm, setConfirm] = useState(false)
  return (
    <div className="clear">
      {confirm ? (
        <p role="alert">
          Hapus semua jejak dari browser ini?{' '}
          <button
            className="inline-link"
            onClick={() => {
              clearAll()
              setConfirm(false)
            }}
          >
            Ya, hapus
          </button>{' '}
          <button className="inline-link" onClick={() => setConfirm(false)}>
            Batal
          </button>
        </p>
      ) : (
        <button className="inline-link mono" onClick={() => setConfirm(true)}>
          Hapus semua jejak
        </button>
      )}
    </div>
  )
}

function SharedTrail({ lib, ids }) {
  const list = ids
    .split(',')
    .map((x) => decodeURIComponent(x))
    .filter((id) => lib.items.has(id))
    .slice(0, 50)

  if (!list.length) {
    return (
      <div className="state">
        <h1 className="display state__title" tabIndex={-1}>
          Link jejak ini kosong atau rusak.
        </h1>
        <a className="btn btn--accent" href="#/cari">
          Mulai menjelajah
        </a>
      </div>
    )
  }

  const linkFor = (a, b) => {
    const c = connectionBetween(lib, a, b)
    return c ? { from: a, reason: c.reason, kind: c.kind, basis: c.basis, sourceUrl: c.source_url ?? null } : null
  }

  return (
    <div className="trail-page">
      <header className="trail-page__head">
        <p className="mono eyebrow">Trail bersama</p>
        <h1 className="display trail-page__title" tabIndex={-1}>
          Seseorang berjalan lewat {list.length} titik ini.
        </h1>
        <p className="trail-page__lede">Baca jejaknya, lalu lanjutkan dari titik terakhir dengan langkahmu sendiri.</p>
        <div className="trail-page__actions">
          <button
            className="btn btn--accent"
            onClick={() => {
              importTrail(list, linkFor)
              navigate(exploreHref(list[list.length - 1]))
            }}
          >
            Lanjutkan jejak ini
          </button>
        </div>
      </header>
      <ol className="trail-line">
        {list.map((id, i) => (
          <Stop
            key={`${id}-${i}`}
            lib={lib}
            node={{ id: `${i}`, itemId: id, link: i ? linkFor(list[i - 1], id) : null }}
            index={i}
            current={false}
            branches={[]}
            onOpen={() => {
              importTrail(list.slice(0, i + 1), linkFor)
              navigate(exploreHref(id))
            }}
            onBranch={() => {}}
          />
        ))}
      </ol>
    </div>
  )
}
