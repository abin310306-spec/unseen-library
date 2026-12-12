export const num = (n) => String(n).padStart(2, '0')

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
export function shortDate(iso) {
  const [y, m, d] = String(iso).split('-').map(Number)
  if (!y || !m || !d) return iso
  return `${d} ${MONTHS[m - 1]} ${y}`
}

export function shorten(text, max = 34) {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  return `${cut.slice(0, cut.lastIndexOf(' ') > 12 ? cut.lastIndexOf(' ') : max).replace(/[,:;]$/, '')}…`
}

export const KIND_LABEL = { near: 'Dekat', unexpected: 'Unexpected Discovery' }
export const BASIS_LABEL = { sourced: 'Bersumber', interpretive: 'Tafsiran' }
export const BASIS_HINT = {
  sourced: 'Sumber menyebut hubungan ini secara langsung.',
  interpretive: 'Analogi editorial. Sumbernya tidak menyebut hubungan ini secara langsung.',
}
