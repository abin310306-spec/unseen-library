export default function Footer({ lib }) {
  return (
    <footer className="site-footer mono">
      <span>Sampel v0.2{lib ? ` · ${lib.items.size} topik` : ''}</span>
      <span>Ringkasan ditulis AI dan masih ditinjau kurator. Cek sumbernya.</span>
      <span>Jejakmu tersimpan di browser ini saja.</span>
      <span>
        Latar:{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Leiden_1610.jpg" target="_blank" rel="noreferrer">
          Perpustakaan Universitas Leiden, 1610
        </a>{' '}
        (etsa, domain publik)
      </span>
    </footer>
  )
}
