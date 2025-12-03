'use client'

import { useState } from 'react'
import PhotoUploadForm from '../../components/PhotoUploadForm'
import FileBrowser from '../../components/FileBrowser'

export default function UsulanPage() {
  const [usulanId, setUsulanId] = useState('')
  const [showUpload, setShowUpload] = useState(false)
  const [refreshBrowser, setRefreshBrowser] = useState(false)

  const handleSubmitUsulanId = (e: React.FormEvent) => {
    e.preventDefault()
    if (usulanId.trim()) {
      setShowUpload(true)
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-4xl font-bold mb-2">📝 Usulan Bantuan Desa</h1>
        <p className="text-gray-600">Lengkapi form dan upload dokumentasi yang diperlukan</p>
      </div>

      {/* Step 1: Enter Usulan ID */}
      {!showUpload ? (
        <div className="bg-white shadow rounded-lg p-8 max-w-md">
          <h2 className="text-2xl font-semibold mb-6">Step 1: Masukkan ID Usulan</h2>
          <form onSubmit={handleSubmitUsulanId} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Usulan ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={usulanId}
                onChange={(e) => setUsulanId(e.target.value)}
                placeholder="Contoh: USL-2025-001"
                className="w-full border border-gray-300 rounded px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Dapatkan ID ini setelah melakukan check bantuan sosial</p>
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition font-semibold"
            >
              Lanjutkan →
            </button>
          </form>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Back button */}
          <button
            onClick={() => {
              setShowUpload(false)
              setUsulanId('')
            }}
            className="text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-2"
          >
            ← Kembali
          </button>

          {/* Step 2: Upload Photos */}
          <div className="bg-white shadow rounded-lg p-8">
            <h2 className="text-2xl font-semibold mb-6">Step 2: Upload Dokumentasi</h2>
            <PhotoUploadForm
              usulanId={usulanId}
              onUploadComplete={() => {
                setRefreshBrowser(!refreshBrowser)
              }}
            />
          </div>

          {/* Step 3: View Uploaded Files */}
          <div className="bg-white shadow rounded-lg p-8">
            <h2 className="text-2xl font-semibold mb-6">Step 3: Lihat & Kelola File</h2>
            <FileBrowser key={refreshBrowser ? 'refresh' : 'normal'} usulanId={usulanId} />
          </div>

          {/* Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-blue-50 border border-blue-200 rounded p-4">
              <h4 className="font-semibold text-blue-900 mb-2">📋 Persyaratan File</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>✓ Format: JPEG, PNG, atau WebP</li>
                <li>✓ Ukuran maksimal: 5 MB per file</li>
                <li>✓ Pastikan foto jelas dan terbaca</li>
                <li>✓ Setiap file akan diberi nama otomatis</li>
              </ul>
            </div>
            <div className="bg-green-50 border border-green-200 rounded p-4">
              <h4 className="font-semibold text-green-900 mb-2">✅ Tata Cara Penamaan</h4>
              <ul className="text-sm text-green-800 space-y-1">
                <li>🪪 KTP: ktp_[nama].jpg</li>
                <li>👨‍👩‍👧 KK: kk_[nama].jpg</li>
                <li>🏠 Foto Depan: ft_depan_[nik].jpg</li>
                <li>🏘️ Foto Samping: ft_samping_[nik].jpg</li>
                <li>🏡 Foto Dalam: ft_dalam_[nik].jpg</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
