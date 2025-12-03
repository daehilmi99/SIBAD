import Link from 'next/link'

export default function Home() {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <h1>SIBAD - Sistem Informasi Bantuan Desa</h1>
        <p className="text-lg text-gray-600">
          Platform terpadu untuk pengelolaan dan pendataan bantuan sosial tingkat desa dengan sistem verifikasi yang transparan dan efisien.
        </p>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Cek Bansos Card */}
        <Link href="/cek-bansos" className="group">
          <div className="card p-6 h-full hover:shadow-xl transition">
            <div className="text-3xl mb-3">📋</div>
            <h3 className="font-bold text-lg mb-2">Cek Bansos</h3>
            <p className="text-gray-600 text-sm">
              Periksa status penerima bantuan sosial dan ajukan usulan dengan verifikasi duplikat otomatis.
            </p>
            <div className="mt-4 text-brand font-semibold group-hover:translate-x-2 transition">
              Mulai →
            </div>
          </div>
        </Link>

        {/* Register Card */}
        <Link href="/register" className="group">
          <div className="card p-6 h-full hover:shadow-xl transition">
            <div className="text-3xl mb-3">👤</div>
            <h3 className="font-bold text-lg mb-2">Daftar Akun</h3>
            <p className="text-gray-600 text-sm">
              Buat akun baru dengan verifikasi captcha. Diperlukan nama, nomor telepon, dan password.
            </p>
            <div className="mt-4 text-brand font-semibold group-hover:translate-x-2 transition">
              Daftar →
            </div>
          </div>
        </Link>

        {/* Usulan Card */}
        <Link href="/usulan" className="group">
          <div className="card p-6 h-full hover:shadow-xl transition">
            <div className="text-3xl mb-3">📝</div>
            <h3 className="font-bold text-lg mb-2">Form Usulan</h3>
            <p className="text-gray-600 text-sm">
              Ajukan usulan bantuan sosial dengan upload dokumen (KTP, KK, foto rumah) dengan kompresi otomatis.
            </p>
            <div className="mt-4 text-brand font-semibold group-hover:translate-x-2 transition">
              Ajukan →
            </div>
          </div>
        </Link>

        {/* Admin Dashboard Card */}
        <Link href="/admin" className="group">
          <div className="card p-6 h-full hover:shadow-xl transition">
            <div className="text-3xl mb-3">⚙️</div>
            <h3 className="font-bold text-lg mb-2">Admin Dashboard</h3>
            <p className="text-gray-600 text-sm">
              Kelola data usulan, lihat statistik, dan download laporan dalam format Excel atau PDF.
            </p>
            <div className="mt-4 text-brand font-semibold group-hover:translate-x-2 transition">
              Dashboard →
            </div>
          </div>
        </Link>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-8 text-white text-center space-y-4">
        <h2 className="text-2xl font-bold">Siap Memulai?</h2>
        <p className="text-blue-100">
          Sistem SIBAD memudahkan proses verifikasi dan pendataan bantuan sosial dengan teknologi terkini.
        </p>
        <div className="flex flex-wrap gap-3 justify-center pt-2">
          <Link href="/cek-bansos" className="px-6 py-2 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition">
            Mulai Cek Bansos
          </Link>
          <Link href="/register" className="px-6 py-2 bg-blue-700 text-white font-semibold rounded-lg border-2 border-white hover:bg-blue-600 transition">
            Daftar Sekarang
          </Link>
        </div>
      </div>

      {/* Info Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <div className="card p-6 text-center space-y-2">
          <div className="text-3xl">🔒</div>
          <h3 className="font-bold">Aman & Terpercaya</h3>
          <p className="text-sm text-gray-600">Data tersimpan dengan enkripsi tingkat tinggi</p>
        </div>
        <div className="card p-6 text-center space-y-2">
          <div className="text-3xl">⚡</div>
          <h3 className="font-bold">Cepat & Efisien</h3>
          <p className="text-sm text-gray-600">Proses verifikasi otomatis dan real-time</p>
        </div>
        <div className="card p-6 text-center space-y-2">
          <div className="text-3xl">📱</div>
          <h3 className="font-bold">Mobile Friendly</h3>
          <p className="text-sm text-gray-600">Dapat diakses dari perangkat apa pun</p>
        </div>
      </div>
    </div>
  )
}


