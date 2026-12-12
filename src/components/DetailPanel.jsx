import { useEffect, useRef } from 'react'
import { useMedia } from './useMedia.js'
import { BASIS_HINT, BASIS_LABEL, KIND_LABEL, num, shortDate } from './format.js'

const KIND_SOURCE = { encyclopedia: 'Ensiklopedia', paper: 'Makalah', official: 'Halaman resmi' }

export default function DetailPanel({ lib, row, topic, onClose, onFollow }) {
  const mobile = useMedia('(max-width: 899px)')
  const closeRef = useRef(null)
  const panelRef = useRef(null)
  const it = row.item
  const via = row.via ? lib.items.get(row.via) : null

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true })
    panelRef.current?.scrollTo?.(0, 0)
  }, [row.id])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Di mobile panel jadi sheet layar penuh (modal): konten di belakangnya dibuat inert.
  useEffect(() => {
    if (!mobile) return
    const behind = document.querySelectorAll('.site-header, .site-footer, .results__body, .trail-strip, .skip')
    behind.forEach((el) => el.setAttribute('inert', ''))
    document.body.classList.add('no-scroll')
    return () => {
      behind.forEach((el) => el.removeAttribute('inert'))
      document.body.classList.remove('no-scroll')
    }
  }, [mobile])

  return (
    <aside
      ref={panelRef}
      className={`detail ${mobile ? 'detail--sheet' : 'detail--side'}`}
      role="dialog"
      aria-modal={mobile ? 'true' : undefined}
      aria-labelledby="detail-title"
    >
      <div className="detail__bar">
        <span className="mono">
          No. {num(it.number)} · {it.category}
        </span>
        <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="Tutup detail">
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <div className="detail__body">
        {!row.self && row.conn.kind === 'unexpected' && <p className="tag-lime tag-lime--ink mono">Unexpected Discovery</p>}
        <h2 id="detail-title" className="display detail__title">
          {it.title}
        </h2>

        {!row.self && (
          <section className="why" aria-labelledby="why-title">
            <h3 id="why-title" className="mono why__label">
              Kenapa muncul dari “{topic.title}”
            </h3>
            {via && <p className="why__via">Lewat {via.title}.</p>}
            <p className="why__reason">{row.conn.reason}</p>
            <p className="why__basis">
              <span className={`basis basis--${row.conn.basis}`}>{BASIS_LABEL[row.conn.basis]}</span>
              <span className="why__kind mono">{KIND_LABEL[row.conn.kind]}</span>
              <span className="why__hint">
                {row.conn.provenance?.evidence === 'wikipedia-link'
                  ? `${row.conn.provenance.evidence_note}`
                  : BASIS_HINT[row.conn.basis]}
                {row.conn.provenance?.source_checked === false &&
                  row.conn.provenance?.evidence !== 'wikipedia-link' &&
                  ' Tautan sumbernya belum dibuka kurator.'}
              </span>
              {row.conn.source_url && (
                <a href={row.conn.source_url} target="_blank" rel="noopener noreferrer" className="link-arrow">
                  Lihat sumber hubungan <span aria-hidden="true">↗</span>
                </a>
              )}
            </p>
          </section>
        )}

        <p className="detail__summary">{it.summary}</p>
        {it.provenance?.review_status === 'needs_human_review' && (
          <p className="detail__prov mono">Ringkasan ditulis AI dari sumber di bawah. Belum ditinjau kurator.</p>
        )}

        <section aria-labelledby="src-title" className="sources">
          <h3 id="src-title" className="mono sources__label">
            Sumber ({it.sources.length})
          </h3>
          <ul className="sources__list">
            {it.sources.map((src, i) => (
              <li key={src.url} className="slip" style={{ '--r': `${(i % 2 ? 1 : -1) * 0.6}deg` }}>
                <p className="slip__meta mono">
                  {src.publisher} · {KIND_SOURCE[src.kind] ?? src.kind}
                  {src.year ? ` · ${src.year}` : ''}
                </p>
                <p className="slip__title">
                  <a href={src.url} target="_blank" rel="noopener noreferrer">
                    {src.title}
                    <span className="visually-hidden"> (buka di tab baru)</span> <span aria-hidden="true">↗</span>
                  </a>
                </p>
                {src.authors && <p className="slip__authors">{src.authors}</p>}
                <p className="slip__checked mono">
                  {src.checked_on ? `Dibuka ${shortDate(src.checked_on)}` : 'Tautan belum dibuka kurator'}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {it.tags?.length > 0 && (
          <p className="detail__tags mono">
            {it.tags.map((t) => (
              <span key={t}>#{t}</span>
            ))}
          </p>
        )}
      </div>

      {onFollow && (
        <div className="detail__actions">
          <button className="btn btn--accent btn--block" onClick={onFollow}>
            Ikuti koneksi ini <span aria-hidden="true">→</span>
          </button>
          <p className="detail__actions-hint mono">Jadi titik baru di trail kamu</p>
        </div>
      )}
    </aside>
  )
}
