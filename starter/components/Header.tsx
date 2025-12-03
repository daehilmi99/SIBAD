import Link from 'next/link'

export default function Header() {
  return (
    <header className="shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="font-bold text-white text-2xl tracking-tight">
          🏛️ SIBAD
        </Link>
        <nav className="flex gap-3 items-center">
          <Link href="/cek-bansos" className="text-sm hover:bg-white/20 px-3 py-2 rounded transition">
            📋 Cek Bansos
          </Link>
          <Link href="/usulan" className="text-sm hover:bg-white/20 px-3 py-2 rounded transition">
            📝 Usulan
          </Link>
          <Link href="/register" className="text-sm hover:bg-white/20 px-3 py-2 rounded transition">
            👤 Register
          </Link>
          <Link href="/admin" className="text-sm hover:bg-white/20 px-3 py-2 rounded transition">
            ⚙️ Admin
          </Link>
        </nav>
      </div>
    </header>
  )
}


