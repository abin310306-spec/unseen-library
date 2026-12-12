import { useEffect, useState } from 'react'

// Routing berbasis hash supaya jalan di static hosting mana pun tanpa aturan rewrite.
function parse() {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  const [path, qs = ''] = raw.split('?')
  const parts = path.split('/').filter(Boolean).map(decodeURIComponent)
  return { parts, params: new URLSearchParams(qs), raw }
}

export function useRoute() {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const on = () => setRoute(parse())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export function href(path, params) {
  const qs = params ? new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '')).toString() : ''
  return `#${path}${qs ? `?${qs}` : ''}`
}

export function navigate(hash) {
  window.location.hash = hash.replace(/^#/, '')
}

export const exploreHref = (id, params) => href(`/jelajah/${encodeURIComponent(id)}`, params)

export const wikiHref = (lang, title, q, trail) =>
  href(`/wiki/${lang}/${encodeURIComponent(title)}`, { q: q || null, jejak: trail?.length ? trail.slice(-8).join('|') : null })
