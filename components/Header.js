import Link from 'next/link'

export default function Header(){
  const pembuat = process.env.NEXT_PUBLIC_APP_PEMBUAT || 'H.DAERUBI HILMI,S.Kom'
  const slogan = process.env.NEXT_PUBLIC_APP_SLOGAN || 'Tenang Bae,Aja Risi.'
  return (
    <header className="header">
      <div className="wrap">
        <div className="brand">
          <div className="logo">S</div>
          <div>
            <div style={{fontWeight:800}}>SIBAD</div>
            <div className="slogan">{pembuat} • {slogan}</div>
          </div>
        </div>
        <nav className="nav">
          <Link href="/">Home</Link>
          <Link href="/usulan">Usulan</Link>
          <Link href="/admin">Admin</Link>
          <Link href="/login">Login</Link>
        </nav>
      </div>
    </header>
  )
}
