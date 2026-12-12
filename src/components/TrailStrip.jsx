import { useEffect, useRef } from 'react'
import { exploreHref, navigate } from '../router.js'
import { activeTrail, branchCount, goToNode, mainLine, useTrails } from '../trail.js'
import { num, shorten } from './format.js'

export default function TrailStrip({ lib }) {
  const s = useTrails()
  const trail = activeTrail(s)
  const line = mainLine(trail)
  const listRef = useRef(null)
  const currentIdx = line.findIndex((n) => n.id === trail?.current)

  useEffect(() => {
    const list = listRef.current
    const el = list?.querySelector('[aria-current="step"]')
    if (el) list.scrollLeft = el.offsetLeft - list.clientWidth / 2 + el.offsetWidth / 2
  }, [trail?.current])

  if (!trail) return null

  return (
    <nav className="trail-strip" aria-label="Trail kamu">
      <span className="trail-strip__label mono">Trail</span>
      <ol className="trail-strip__list" ref={listRef}>
        {line.map((n, i) => {
          const it = lib.items.get(n.itemId)
          const extra = branchCount(trail, n.id)
          const isCurrent = n.id === trail.current
          return (
            <li key={n.id} className={`stop ${i > currentIdx ? 'stop--ahead' : ''}`}>
              {i > 0 && <span className="stop__sep" aria-hidden="true" />}
              <a
                href={exploreHref(n.itemId)}
                className="stop__link"
                aria-current={isCurrent ? 'step' : undefined}
                onClick={(e) => {
                  e.preventDefault()
                  goToNode(n.id)
                  navigate(exploreHref(n.itemId))
                }}
              >
                <span className="stop__no mono">{num(i + 1)}</span>
                <span className="stop__title">{shorten(it?.title ?? n.itemId, 30)}</span>
              </a>
              {extra > 0 && (
                <span className="stop__branch mono" title="Ada jalur lain dari titik ini">
                  +{extra} jalur
                </span>
              )}
            </li>
          )
        })}
      </ol>
      <a className="trail-strip__all link-arrow mono" href="#/trail">
        Lihat jejak <span aria-hidden="true">→</span>
      </a>
    </nav>
  )
}
