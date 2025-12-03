'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface VillageConfig {
  village: {
    desa: string;
    kecamatan: string;
    kabupaten: string;
    propinsi: string;
  };
  createdBy: string;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [config, setConfig] = useState<VillageConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load configuration
    fetch('/api/admin/config')
      .then((res) => res.json())
      .then((data) => {
        setConfig(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading config:', err);
        setLoading(false);
      });
  }, []);

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/admin/logout', { method: 'POST' });
      if (response.ok) {
        router.push('/admin/login');
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">SIBAD Admin Dashboard</h1>
            {config && (
              <p className="text-sm text-gray-600 mt-1">
                {config.village.desa}, {config.village.kecamatan}, {config.village.kabupaten}, {config.village.propinsi}
              </p>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Village Profile Card */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">🏘️ Profil Desa</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Desa</p>
              <p className="text-lg font-semibold text-gray-900">{config?.village.desa}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Kecamatan</p>
              <p className="text-lg font-semibold text-gray-900">{config?.village.kecamatan}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Kabupaten</p>
              <p className="text-lg font-semibold text-gray-900">{config?.village.kabupaten}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Propinsi</p>
              <p className="text-lg font-semibold text-gray-900">{config?.village.propinsi}</p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-gray-600">Dibuat Oleh</p>
            <p className="text-base font-semibold text-gray-900">{config?.createdBy}</p>
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Download Data Card */}
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">📊 Download Data</h3>
              <span className="text-3xl">📥</span>
            </div>
            <p className="text-gray-600 mb-4">
              Export data usulan dalam format Excel atau PDF dengan watermark
            </p>
            <Link
              href="/admin/settings"
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Buka Export Settings
            </Link>
          </div>

          {/* Upload Photos Card */}
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">📸 Kelola Foto</h3>
              <span className="text-3xl">🖼️</span>
            </div>
            <p className="text-gray-600 mb-4">
              Upload dan kelola foto usulan dengan naming otomatis
            </p>
            <Link
              href="/usulan"
              className="inline-block px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              Kelola Foto Usulan
            </Link>
          </div>

          {/* Settings Card */}
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">⚙️ Settings</h3>
              <span className="text-3xl">🔧</span>
            </div>
            <p className="text-gray-600 mb-4">
              Konfigurasi profil desa, watermark, dan pengaturan export
            </p>
            <Link
              href="/admin/settings"
              className="inline-block px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
            >
              Buka Settings
            </Link>
          </div>

          {/* Cek Bansos Card */}
          <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">🔍 Cek Bansos</h3>
              <span className="text-3xl">🔎</span>
            </div>
            <p className="text-gray-600 mb-4">
              Periksa data penerima bantuan sosial dan deteksi duplikasi
            </p>
            <Link
              href="/cek-bansos"
              className="inline-block px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition"
            >
              Buka Cek Bansos
            </Link>
          </div>
        </div>

        {/* System Info Card */}
        <div className="bg-white rounded-lg shadow-lg p-6 mt-8">
          <h3 className="text-lg font-bold text-gray-900 mb-4">ℹ️ Informasi Sistem</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Version</p>
              <p className="font-semibold text-gray-900">1.0.0</p>
            </div>
            <div>
              <p className="text-gray-600">Status</p>
              <p className="font-semibold text-green-600">✓ Operational</p>
            </div>
            <div>
              <p className="text-gray-600">Database</p>
              <p className="font-semibold text-gray-900">Supabase</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 text-center text-sm text-gray-600">
          <p>SIBAD - Sistem Informasi Bantuan Desa | Dibuat oleh {config?.createdBy}</p>
        </div>
      </footer>
    </div>
  );
}
