import { useMemo } from 'react'
import HelixRibbonHero from './ui/helix-ribbon-hero.jsx'
import Start from './Start.jsx'
import { exploreHref } from '../router.js'
import { startTrail } from '../trail.js'
import { num } from './format.js'

// Dua belas topik untuk pita. Enam pertama juga jadi kisi penutup, jadi dipilih dari kategori berbeda.
// Gambarnya kartu buatan sendiri (public/landing/<id>.webp), dibuat dari judul dan kategori di dataset.
const RIBBON_IDS = [
  'physarum',
  'voynich',
  'wallace-line',
  'penrose-tiling',
  'shepard-tone',
  'leang-tedongnge',
  'maya-blue',
  'antikythera',
  'songlines',
  'mobius-strip',
  'kintsugi',
  'whistled-languages',
]

const asset = (name) => `${import.meta.env.BASE_URL}landing/${name}.webp`

export default function Landing({ lib }) {
  const projects = useMemo(
    () =>
      RIBBON_IDS.map((id) => lib.items.get(id))
        .filter(Boolean)
        .map((it) => ({
          src: asset(it.id),
          title: it.title,
          caption: it.category,
          meta: `No. ${num(it.number)}`,
          href: exploreHref(it.id),
          onSelect: () => startTrail(it.id, { query: null }),
        })),
    [lib],
  )
  const connections = useMemo(() => {
    let n = 0
    for (const list of lib.edges.values()) n += list.length
    return n / 2
  }, [lib])

  function toSearch(e) {
    const el = document.getElementById('cari')
    if (!el) return
    e.preventDefault()
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    window.setTimeout(() => document.getElementById('q')?.focus({ preventScroll: true }), reduce ? 0 : 700)
  }

  return (
    <div className="landing">
      <HelixRibbonHero
        greeting="The Unseen"
        name="Library"
        accent="Unseen"
        portrait={asset('plate')}
        portraitAlt=""
        projects={projects}
        brand="The Unseen Library"
        brandHref="#/"
        links={[
          { label: 'Explore', href: '#/cari' },
          { label: 'Trail', href: '#/trail' },
        ]}
        cta={{ label: 'Mulai cari', href: '#/cari' }}
        onCta={toSearch}
        count={`${lib.items.size} ide · ${connections} koneksi`}
        bio="Ketik satu kata. Kamu dapat lima ide yang dekat, satu yang tak terduga, dan sumber untuk masing-masing."
        scrollHint="Gulir pelan-pelan ↓"
        screens={3}
        background="transparent"
      />
      <div id="cari" className="landing__search">
        <Start lib={lib} titleAs="h2" />
      </div>
    </div>
  )
}
