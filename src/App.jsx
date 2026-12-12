import { useCallback, useEffect, useState } from 'react'
import { loadLibrary } from './data.js'
import { useRoute } from './router.js'
import Header from './components/Header.jsx'
import Start from './components/Start.jsx'
import Results from './components/Results.jsx'
import TrailPage from './components/TrailPage.jsx'
import WikiPage from './components/WikiPage.jsx'
import Footer from './components/Footer.jsx'
import Landing from './components/Landing.jsx'
import Backdrop from './components/Backdrop.jsx'

export default function App() {
  const route = useRoute()
  const [lib, setLib] = useState(null)
  const [error, setError] = useState(null)

  const load = useCallback(() => {
    setError(null)
    loadLibrary()
      .then(setLib)
      .catch((e) => setError(e))
  }, [])
  useEffect(load, [load])

  const [section, ...rest] = route.parts
  const page =
    section === 'jelajah' ? 'results' : section === 'trail' ? 'trail' : section === 'wiki' ? 'wiki' : section === 'cari' ? 'start' : 'landing'

  // Pindah halaman: gulir ke atas dan pindahkan fokus ke judul utama (pembaca layar ikut berpindah).
  const pageKey = `${page}/${rest.join('/')}`
  useEffect(() => {
    window.scrollTo(0, 0)
    const h = document.querySelector('main h1')
    if (h && document.activeElement !== h && page !== 'start' && page !== 'landing') h.focus({ preventScroll: true })
  }, [pageKey, page])

  let body
  if (error) body = <LoadError onRetry={load} />
  else if (!lib) body = <Loading />
  else if (page === 'results') body = <Results lib={lib} itemId={rest[0]} params={route.params} />
  else if (page === 'wiki') body = <WikiPage lib={lib} lang={rest[0]} title={rest.slice(1).join('/')} params={route.params} />
  else if (page === 'trail') body = <TrailPage lib={lib} sharedIds={rest[0] === 'bagikan' ? rest[1] : null} />
  else if (page === 'start') body = <Start lib={lib} params={route.params} />
  else body = <Landing lib={lib} />

  return (
    <div className={`app app--${page}`}>
      <Backdrop />
      <a className="skip" href="#konten" onClick={(e) => { e.preventDefault(); document.getElementById('konten')?.focus() }}>
        Langsung ke konten
      </a>
      {page !== 'landing' && <Header page={page} />}
      <main id="konten" tabIndex={-1}>
        {body}
      </main>
      <Footer lib={lib} />
    </div>
  )
}

function Loading() {
  return (
    <div className="state" role="status">
      <span className="spinner-dot" aria-hidden="true" />
      <p className="mono">Membuka rak…</p>
    </div>
  )
}

function LoadError({ onRetry }) {
  return (
    <div className="state" role="alert">
      <h1 className="display state__title" tabIndex={-1}>Rak belum bisa dibuka.</h1>
      <p>File data gagal dimuat. Cek koneksimu, lalu coba lagi.</p>
      <button className="btn btn--accent" onClick={onRetry}>
        Coba lagi
      </button>
    </div>
  )
}
