'use client'
import React, { useState, useEffect } from 'react'

interface Village {
  desa: string
  kecamatan: string
  kabupaten: string
  propinsi: string
}

interface BansosResult {
  found: boolean
  status?: string
  jenis?: string
  nama?: string
  message: string
  existingEntry?: {
    createdAt: string
    [key: string]: any
  }
}

export default function CekBansosPage() {
  const [nama, setNama] = useState('')
  const [nik, setNik] = useState('')
  const [kk, setKk] = useState('')
  const [village, setVillage] = useState<Village | null>(null)
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<BansosResult | null>(null)
  const [msg, setMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchVillageProfile()
  }, [])

  async function fetchVillageProfile() {
    try {
      const res = await fetch('/api/cek-bansos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'getVillageProfile' }),
      })
      const data = await res.json()
      setVillage(data.village)
    } catch (err) {
      console.error('Error fetching village profile:', err)
    }
  }

  async function handleCheckBansos(e: React.FormEvent) {
    e.preventDefault()

    if (!nama || !nik || !kk) {
      setMsg('Semua field harus diisi')
      return
    }

    setChecking(true)
    setResult(null)
    setMsg('')

    try {
      const res = await fetch('/api/cek-bansos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'checkBansos',
          nama,
          nik,
          kk,
        }),
      })

      const data = await res.json()
      setResult(data)

      if (data.status === 'duplicate') {
        setMsg('❌ Usulan duplikat - sudah pernah diajukan sebelumnya')
      } else if (data.found) {
        setMsg(`✅ Data ditemukan - Status: ${data.status}`)
      } else {
        setMsg('⚠️ Data tidak ditemukan di sistem bansos')
      }
    } catch (err) {
      setMsg('❌ Error saat cek bansos')
      console.error(err)
    } finally {
      setChecking(false)
    }
  }

  async function handleSubmitUsulan(e: React.FormEvent) {
    e.preventDefault()

    if (!result || !result.found || result.status === 'duplicate') {
      setMsg('❌ Tidak dapat submit - cek bansos terlebih dahulu')
      return
    }

    setSubmitting(true)

    try {
      const res = await fetch('/api/cek-bansos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submitUsulan',
          nama,
          nik,
          kk,
        }),
      })

      const data = await res.json()

      if (res.ok) {
        setMsg(`✅ Usulan berhasil disimpan (ID: ${data.entry.id})`)
        setNama('')
        setNik('')
        setKk('')
        setResult(null)
      } else {
        setMsg(`❌ Error: ${data.error}`)
      }
    } catch (err) {
      setMsg('❌ Error saat submit usulan')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Village Header */}
      {village && (
        <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
          <h1 className="text-2xl font-bold text-blue-900 mb-2">CEK BANSOS</h1>
          <div className="text-sm text-blue-800 space-y-1">
            <div>
              <strong>Desa:</strong> {village.desa || '-'}
            </div>
            <div>
              <strong>Kecamatan:</strong> {village.kecamatan || '-'}
            </div>
            <div>
              <strong>Kabupaten:</strong> {village.kabupaten || '-'}
            </div>
            <div>
              <strong>Provinsi:</strong> {village.propinsi || '-'}
            </div>
          </div>
        </div>
      )}

      {/* Main Form */}
      <div className="bg-white shadow rounded-lg p-6 space-y-4">
        <div>
          <h2 className="text-xl font-semibold mb-4">Masukkan Data Peserta</h2>
          <form onSubmit={handleCheckBansos} className="space-y-4">
            {/* Nama */}
            <div>
              <label className="block text-sm font-medium mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama lengkap peserta"
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* NIK */}
            <div>
              <label className="block text-sm font-medium mb-1">Nomor Identitas Kependudukan (NIK)</label>
              <input
                type="text"
                value={nik}
                onChange={(e) => setNik(e.target.value)}
                placeholder="16 digit NIK"
                maxLength={16}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* KK */}
            <div>
              <label className="block text-sm font-medium mb-1">Nomor Kartu Keluarga (KK)</label>
              <input
                type="text"
                value={kk}
                onChange={(e) => setKk(e.target.value)}
                placeholder="16 digit KK"
                maxLength={16}
                className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Check Button */}
            <button
              type="submit"
              disabled={checking}
              className="w-full bg-green-600 text-white py-2 rounded font-medium hover:bg-green-700 disabled:opacity-50"
            >
              {checking ? 'Mengecek...' : 'Cek Status Bansos'}
            </button>
          </form>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div
          className={`p-4 rounded-lg border-l-4 ${
            result.status === 'duplicate'
              ? 'bg-red-50 border-red-500 text-red-800'
              : result.found
              ? 'bg-green-50 border-green-500 text-green-800'
              : 'bg-yellow-50 border-yellow-500 text-yellow-800'
          }`}
        >
          <h3 className="font-semibold mb-2">Hasil Cek:</h3>
          <p className="mb-3">{result.message}</p>

          {result.found && result.status !== 'duplicate' && (
            <div className="text-sm space-y-1">
              {result.jenis && <div>Jenis Bansos: {result.jenis}</div>}
              {result.status && <div>Status: {result.status}</div>}
            </div>
          )}

          {result.status === 'duplicate' && result.existingEntry && (
            <div className="text-sm bg-red-100 p-2 rounded">
              <div>Usulan sebelumnya: {result.existingEntry.createdAt}</div>
            </div>
          )}
        </div>
      )}

      {/* Submit Usulan Button */}
      {result && result.found && result.status !== 'duplicate' && (
        <div className="bg-white shadow rounded-lg p-6">
          <button
            onClick={handleSubmitUsulan}
            disabled={submitting}
            className="w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? 'Menyimpan...' : '✅ Simpan Usulan'}
          </button>
        </div>
      )}

      {/* Message */}
      {msg && (
        <div
          className={`p-4 rounded ${
            msg.includes('✅')
              ? 'bg-green-100 text-green-800'
              : msg.includes('⚠️')
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {msg}
        </div>
      )}

      {/* Info Box */}
      <div className="bg-gray-50 border border-gray-300 rounded p-4 text-sm text-gray-700">
        <p className="font-semibold mb-2">ℹ️ Cara Kerja:</p>
        <ol className="list-decimal list-inside space-y-1">
          <li>Masukkan data nama, NIK, dan KK peserta</li>
          <li>Sistem akan mengecek status bansos dan memeriksa duplikat usulan</li>
          <li>Jika tidak ada duplikat dan ada di database bansos, usulan dapat disimpan</li>
          <li>Jika ada duplikat, usulan akan ditolak</li>
        </ol>
      </div>
    </div>
  )
}
