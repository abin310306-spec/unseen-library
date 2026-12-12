import { useSyncExternalStore } from 'react'

/*
 * Trail disimpan di localStorage browser. Tidak ada akun, tidak ada server.
 *
 * Model "jalur tengah":
 * - Setiap titik (node) punya parent. Semua cabang disimpan.
 * - Garis utama = jalur dari root ke head (cabang yang terakhir diikuti).
 * - Cabang lain hanya muncul sebagai "Jalur lain dari titik ini" saat
 *   pengguna kembali ke titik persimpangan.
 */

const KEY = 'unseen-library:trails:v1'
const MAX_TRAILS = 20

let state = read()
const listeners = new Set()

function read() {
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY))
    if (parsed && Array.isArray(parsed.trails)) return parsed
  } catch {
    /* data rusak atau storage diblokir: mulai kosong */
  }
  return { trails: [], active: null, seq: 0 }
}

function commit(next) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* mode privat atau kuota penuh: jejak tetap jalan selama tab terbuka */
  }
  listeners.forEach((l) => l())
}

window.addEventListener('storage', (e) => {
  if (e.key === KEY) {
    state = read()
    listeners.forEach((l) => l())
  }
})

export function useTrails() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

export function activeTrail(s = state) {
  return s.trails.find((t) => t.id === s.active) ?? null
}

/* ---------- Bacaan ---------- */

export function mainLine(trail) {
  if (!trail) return []
  const line = []
  let n = trail.nodes[trail.head]
  while (n) {
    line.unshift(n)
    n = n.parent ? trail.nodes[n.parent] : null
  }
  return line
}

export function childrenOf(trail, nodeId) {
  return Object.values(trail.nodes)
    .filter((n) => n.parent === nodeId)
    .sort((a, b) => a.seq - b.seq)
}

/** Cabang yang tidak ada di garis utama, berangkat dari node ini. */
export function otherPaths(trail, nodeId) {
  const onLine = new Set(mainLine(trail).map((n) => n.id))
  return childrenOf(trail, nodeId).filter((c) => !onLine.has(c.id))
}

/** Jumlah cabang tersembunyi per node di garis utama, untuk tanda "+1 jalur". */
export function branchCount(trail, nodeId) {
  return otherPaths(trail, nodeId).length
}

function latestLeaf(trail, nodeId) {
  let best = trail.nodes[nodeId]
  const walk = (id) => {
    for (const c of childrenOf(trail, id)) {
      if (c.seq > best.seq) best = c
      walk(c.id)
    }
  }
  walk(nodeId)
  // turunkan ke daun terdalam dari node dengan seq terbaru
  let leaf = best
  for (;;) {
    const kids = childrenOf(trail, leaf.id)
    if (!kids.length) return leaf
    leaf = kids[kids.length - 1]
  }
}

/* ---------- Tulisan ---------- */

function makeNode(s, itemId, parent, link) {
  const seq = s.seq + 1
  return {
    node: { id: `n${seq}`, seq, itemId, parent, link: link ?? null, at: Date.now() },
    seq,
  }
}

export function startTrail(itemId, { query } = {}) {
  const { node, seq } = makeNode(state, itemId, null, null)
  const trail = {
    id: `t${seq}`,
    query: query ?? null,
    createdAt: Date.now(),
    nodes: { [node.id]: node },
    head: node.id,
    current: node.id,
  }
  // Ganti titik awal dari pencarian yang sama (misalnya memilih "cocok juga") tanpa menumpuk jejak kosong.
  const prev = activeTrail()
  const drop = prev && Object.keys(prev.nodes).length === 1 && prev.query && prev.query === query
  const trails = [trail, ...state.trails.filter((t) => !(drop && t.id === prev.id))].slice(0, MAX_TRAILS)
  commit({ trails, active: trail.id, seq })
  return trail
}

/**
 * Dipanggil setiap kali Results untuk sebuah item dibuka.
 * link = { reason, kind, basis, via } dari koneksi yang diikuti (kalau ada).
 */
export function visit(itemId, link) {
  const trail = activeTrail()
  if (!trail) return startTrail(itemId)
  const cur = trail.nodes[trail.current]
  if (cur?.itemId === itemId) return trail

  const line = mainLine(trail)
  if (!link) {
    // navigasi mundur/maju browser: pindah ke titik yang sudah ada di garis utama
    const onLine = line.find((n) => n.itemId === itemId)
    if (onLine) return update(trail, { current: onLine.id })
  }

  const existingChild = childrenOf(trail, trail.current).find((c) => c.itemId === itemId)
  if (existingChild) {
    const onLine = line.some((n) => n.id === existingChild.id)
    return update(trail, {
      current: existingChild.id,
      head: onLine ? trail.head : latestLeaf(trail, existingChild.id).id,
    })
  }

  const { node, seq } = makeNode(state, itemId, trail.current, link)
  return update(trail, { nodes: { ...trail.nodes, [node.id]: node }, head: node.id, current: node.id }, seq)
}

export function goToNode(nodeId) {
  const trail = activeTrail()
  if (!trail?.nodes[nodeId]) return
  const onLine = mainLine(trail).some((n) => n.id === nodeId)
  update(trail, { current: nodeId, head: onLine ? trail.head : latestLeaf(trail, nodeId).id })
}

export function setActive(trailId) {
  if (state.trails.some((t) => t.id === trailId)) commit({ ...state, active: trailId })
}

export function clearAll() {
  commit({ trails: [], active: null, seq: state.seq })
}

/** Impor jejak dari link bersama: daftar id item berurutan. */
export function importTrail(itemIds, linkFor) {
  let s = state
  let parent = null
  const nodes = {}
  let seq = s.seq
  for (let i = 0; i < itemIds.length; i++) {
    seq += 1
    const id = `n${seq}`
    nodes[id] = {
      id,
      seq,
      itemId: itemIds[i],
      parent,
      link: i === 0 ? null : linkFor(itemIds[i - 1], itemIds[i]),
      at: Date.now(),
    }
    parent = id
  }
  const trail = {
    id: `t${seq}`,
    query: null,
    shared: true,
    createdAt: Date.now(),
    nodes,
    head: parent,
    current: parent,
  }
  commit({ trails: [trail, ...s.trails].slice(0, MAX_TRAILS), active: trail.id, seq })
  return trail
}

function update(trail, patch, seq = state.seq) {
  const next = { ...trail, ...patch }
  commit({ ...state, seq, trails: state.trails.map((t) => (t.id === trail.id ? next : t)) })
  return next
}
