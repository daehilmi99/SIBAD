'use client'

import { useState, useRef } from 'react'
import axios from 'axios'

interface PhotoFile {
  photoType: 'ktp' | 'kk' | 'ft_depan' | 'ft_samping' | 'ft_dalam'
  metadata: string
  file: File | null
  preview: string | null
  uploaded: boolean
  error: string | null
}

interface UploadFormProps {
  usulanId: string
  onUploadComplete?: () => void
}

const photoTypes = [
  { id: 'ktp', label: 'Kartu Tanda Penduduk (KTP)', icon: '🪪', hint: 'Upload foto KTP, nama akan digunakan sebagai nama file' },
  { id: 'kk', label: 'Kartu Keluarga (KK)', icon: '👨‍👩‍👧', hint: 'Upload foto Kartu Keluarga, nama akan digunakan sebagai nama file' },
  {
    id: 'ft_depan',
    label: 'Foto Depan Rumah',
    icon: '🏠',
    hint: 'Foto depan rumah dari NIK pemilik, NIK akan digunakan sebagai nama file',
  },
  {
    id: 'ft_samping',
    label: 'Foto Samping Rumah',
    icon: '🏘️',
    hint: 'Foto samping rumah dari NIK pemilik, NIK akan digunakan sebagai nama file',
  },
  {
    id: 'ft_dalam',
    label: 'Foto Dalam Rumah',
    icon: '🏡',
    hint: 'Foto dalam rumah dari NIK pemilik, NIK akan digunakan sebagai nama file',
  },
]

export default function PhotoUploadForm({ usulanId, onUploadComplete }: UploadFormProps) {
  const [photos, setPhotos] = useState<PhotoFile[]>(
    photoTypes.map((pt) => ({
      photoType: pt.id as any,
      metadata: '',
      file: null,
      preview: null,
      uploaded: false,
      error: null,
    }))
  )
  const [uploading, setUploading] = useState(false)
  const [message, setMessage] = useState('')
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([])

  const handleFileChange = (index: number, file: File | null) => {
    if (!file) {
      setPhotos((prev) => {
        const updated = [...prev]
        updated[index] = { ...updated[index], file: null, preview: null, error: null }
        return updated
      })
      return
    }

    // Validate file
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPhotos((prev) => {
        const updated = [...prev]
        updated[index] = { ...updated[index], error: 'Hanya JPEG, PNG, atau WebP yang diizinkan' }
        return updated
      })
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotos((prev) => {
        const updated = [...prev]
        updated[index] = { ...updated[index], error: 'File maksimal 5MB' }
        return updated
      })
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setPhotos((prev) => {
        const updated = [...prev]
        updated[index] = { ...updated[index], file, preview: e.target?.result as string, error: null }
        return updated
      })
    }
    reader.readAsDataURL(file)
  }

  const handleMetadataChange = (index: number, value: string) => {
    setPhotos((prev) => {
      const updated = [...prev]
      updated[index] = { ...updated[index], metadata: value }
      return updated
    })
  }

  const handleUpload = async () => {
    // Validate all required fields
    const incomplete = photos.filter((p) => !p.file || !p.metadata)
    if (incomplete.length > 0) {
      setMessage(`❌ Semua foto harus diisi dengan file dan metadata`)
      return
    }

    setUploading(true)
    setMessage('')

    try {
      let successCount = 0
      let failCount = 0

      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i]
        if (!photo.file) continue

        const formData = new FormData()
        formData.append('usulanId', usulanId)
        formData.append('photoType', photo.photoType)
        formData.append('metadata', photo.metadata)
        formData.append('file', photo.file)

        try {
          const response = await axios.post('/api/usulan/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          })

          setPhotos((prev) => {
            const updated = [...prev]
            updated[i] = { ...updated[i], uploaded: true, error: null }
            return updated
          })
          successCount++
        } catch (err: any) {
          const errorMsg = err.response?.data?.error || err.message
          setPhotos((prev) => {
            const updated = [...prev]
            updated[i] = { ...updated[i], error: errorMsg }
            return updated
          })
          failCount++
        }
      }

      if (failCount === 0) {
        setMessage(`✅ Semua ${successCount} foto berhasil diupload!`)
        setTimeout(() => {
          onUploadComplete?.()
        }, 1500)
      } else {
        setMessage(`⚠️ ${successCount} berhasil, ${failCount} gagal`)
      }
    } catch (error: any) {
      setMessage(`❌ Terjadi kesalahan: ${error.message}`)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="bg-blue-50 border border-blue-200 rounded p-4">
        <h3 className="font-semibold text-blue-900 mb-2">📸 Upload Foto Usulan</h3>
        <p className="text-sm text-blue-800">
          Usulan ID: <strong>{usulanId}</strong> - Silakan upload 5 foto dengan ketentuan di bawah
        </p>
      </div>

      {message && (
        <div
          className={`p-4 rounded ${
            message.startsWith('✅')
              ? 'bg-green-100 text-green-700'
              : message.startsWith('⚠️')
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-red-100 text-red-700'
          }`}
        >
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {photos.map((photo, idx) => {
          const photoType = photoTypes.find((pt) => pt.id === photo.photoType)!
          return (
            <div key={idx} className="border border-gray-200 rounded-lg p-4 space-y-3 bg-white hover:shadow-md transition">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{photoType.icon}</span>
                <div>
                  <h4 className="font-semibold text-gray-900">{photoType.label}</h4>
                  <p className="text-xs text-gray-500">{photoType.hint}</p>
                </div>
              </div>

              {/* Metadata input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {photo.photoType.includes('ft') ? 'NIK Pemilik' : 'Nama'}
                </label>
                <input
                  type="text"
                  value={photo.metadata}
                  onChange={(e) => handleMetadataChange(idx, e.target.value)}
                  placeholder={photo.photoType.includes('ft') ? 'Contoh: 1234567890123456' : 'Contoh: John Doe'}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={photo.uploaded}
                />
              </div>

              {/* File input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Upload Foto</label>
                <input
                  ref={(el) => {
                    fileInputRefs.current[idx] = el
                  }}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileChange(idx, e.target.files?.[0] || null)}
                  disabled={photo.uploaded}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                />
              </div>

              {/* Preview */}
              {photo.preview && (
                <div className="relative">
                  <img
                    src={photo.preview}
                    alt="Preview"
                    className="w-full h-40 object-cover rounded border border-gray-200"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 rounded-b text-center truncate">
                    {photo.file?.name}
                  </div>
                </div>
              )}

              {/* Status */}
              {photo.uploaded && <div className="text-green-600 text-sm font-semibold">✅ Berhasil diupload</div>}
              {photo.error && <div className="text-red-600 text-sm">{photo.error}</div>}
            </div>
          )
        })}
      </div>

      <button
        onClick={handleUpload}
        disabled={uploading || photos.every((p) => p.uploaded)}
        className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {uploading ? '⏳ Mengupload...' : photos.every((p) => p.uploaded) ? '✅ Semua Selesai' : '📤 Upload Semua Foto'}
      </button>
    </div>
  )
}
