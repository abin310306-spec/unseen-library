import { activeTrail, mainLine, useTrails } from '../trail.js'

export default function Header({ page }) {
  const s = useTrails()
  const count = mainLine(activeTrail(s)).length
  return (
    <header className="site-header">
      <a className="wordmark" href="#/" aria-label="The Unseen Library, ke halaman awal">
        <span className="wordmark__dot" aria-hidden="true" />
        The Unseen Library
      </a>
      <nav aria-label="Navigasi utama">
        <ul className="nav">
          <li>
            <a href="#/cari" aria-current={page === 'start' ? 'page' : undefined}>
              Explore
            </a>
          </li>
          <li>
            <a href="#/trail" aria-current={page === 'trail' ? 'page' : undefined}>
              Trail
              {count > 0 && (
                <span className="nav__count">
                  <span className="visually-hidden">, </span>
                  {String(count).padStart(2, '0')}
                  <span className="visually-hidden"> titik</span>
                </span>
              )}
            </a>
          </li>
        </ul>
      </nav>
    </header>
  )
}
