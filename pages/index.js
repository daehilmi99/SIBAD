import Link from 'next/link'

export default function Home() {
  return (
    <div>
      <h1 style={{marginTop:0}}>SIBAD — Pendataan Bantuan Sosial</h1>
      <p className="muted">Aplikasi sederhana untuk mencatat usulan bantuan sosial. Gunakan form untuk mendaftarkan usulan.</p>

      <div style={{marginTop:18, display:'flex', gap:12, flexWrap:'wrap'}}>
        <Link href="/usulan"><button>Isi Form Usulan</button></Link>
        <Link href="/admin"><button className="secondary">Lihat Daftar Usulan</button></Link>
      </div>
    </div>
  )
}
