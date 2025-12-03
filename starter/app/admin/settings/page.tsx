'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'

interface Village {
  desa: string
  kecamatan: string
  kabupaten: string
  propinsi: string
}

interface Config {
  village: Village
  admin: { email: string }
  createdBy: string
  createdAt?: string
}

export default function AdminSettingsPage() {
  const [config, setConfig] = useState<Config | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [downloading, setDownloading] = useState<'excel' | 'pdf' | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchConfig()
  }, [])

  const fetchConfig = async () => {
    try {
      const { data } = await axios.get('/api/admin/settings')
      setConfig(data)
      setLoading(false)
    } catch (err) {
      console.error('Failed to fetch config:', err)
      setMessage('Failed to load configuration')
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, key: string, nested?: string) => {
    if (!config) return
    const value = e.target.value

    setConfig({
      ...config,
      [nested ? nested : key]: nested
        ? { ...(config[nested as keyof Config] as any), [key]: value }
        : value,
    })
  }

  const handleSave = async () => {
    if (!config) return
    if (!config.createdBy || config.createdBy.trim() === '') {
      setMessage('Error: createdBy signature cannot be empty')
      return
    }

    setSaving(true)
    try {
      await axios.post('/api/admin/settings', config)
      setMessage('Configuration saved successfully!')
      setTimeout(() => setMessage(''), 3000)
    } catch (err: any) {
      console.error('Failed to save config:', err)
      setMessage(err.response?.data?.error || 'Failed to save configuration')
    } finally {
      setSaving(false)
    }
  }

  const handleDownload = async (format: 'excel' | 'pdf') => {
    setDownloading(format)
    try {
      const response = await axios.post(
        '/api/admin/download',
        { format },
        { responseType: 'blob' }
      )

      // Create blob link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      const desa = config?.village.desa.replace(/\s+/g, '_') || 'Desa'
      const year = new Date().getFullYear()
      link.setAttribute(
        'download',
        `DATA_USULAN_${desa}_${year}.${format === 'excel' ? 'xlsx' : 'pdf'}`
      )
      document.body.appendChild(link)
      link.click()
      link.parentNode?.removeChild(link)
      window.URL.revokeObjectURL(url)

      setMessage(`${format.toUpperCase()} file downloaded successfully!`)
      setTimeout(() => setMessage(''), 3000)
    } catch (err: any) {
      console.error('Failed to download:', err)
      setMessage(`Failed to download ${format.toUpperCase()}: ${err.message}`)
    } finally {
      setDownloading(null)
    }
  }

  if (loading) {
    return <div className="p-6">Loading...</div>
  }

  if (!config) {
    return <div className="p-6 text-red-500">Failed to load configuration</div>
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Admin Settings</h1>
        <p className="text-gray-600">Configure your village profile and footer signature</p>
      </div>

      {message && (
        <div
          className={`p-4 rounded ${
            message.startsWith('Error')
              ? 'bg-red-100 text-red-700'
              : 'bg-green-100 text-green-700'
          }`}
        >
          {message}
        </div>
      )}

      <div className="bg-white shadow rounded-lg p-6 space-y-6">
        <div>
          <h2 className="text-xl font-semibold mb-4">Village Profile</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Desa</label>
              <input
                type="text"
                value={config.village.desa}
                onChange={(e) => handleInputChange(e, 'desa', 'village')}
                className="w-full border border-gray-300 rounded px-3 py-2"
                placeholder="Nama Desa"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Kecamatan</label>
              <input
                type="text"
                value={config.village.kecamatan}
                onChange={(e) => handleInputChange(e, 'kecamatan', 'village')}
                className="w-full border border-gray-300 rounded px-3 py-2"
                placeholder="Kecamatan"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Kabupaten</label>
              <input
                type="text"
                value={config.village.kabupaten}
                onChange={(e) => handleInputChange(e, 'kabupaten', 'village')}
                className="w-full border border-gray-300 rounded px-3 py-2"
                placeholder="Kabupaten"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Propinsi</label>
              <input
                type="text"
                value={config.village.propinsi}
                onChange={(e) => handleInputChange(e, 'propinsi', 'village')}
                className="w-full border border-gray-300 rounded px-3 py-2"
                placeholder="Propinsi"
              />
            </div>
          </div>
        </div>

        <div className="border-t pt-6">
          <h2 className="text-xl font-semibold mb-4">Footer Configuration</h2>
          <div>
            <label className="block text-sm font-medium mb-1">
              Created By Signature <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={config.createdBy}
              onChange={(e) => handleInputChange(e, 'createdBy')}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="e.g., H.DAERUBI HILMI,S.Kom"
            />
            <p className="text-sm text-gray-500 mt-1">
              This signature will appear in the footer on every page and as watermark in exports
            </p>
          </div>
        </div>

        <div className="border-t pt-6">
          <h2 className="text-xl font-semibold mb-4">Admin Info</h2>
          <div>
            <label className="block text-sm font-medium mb-1">Admin Email</label>
            <input
              type="email"
              value={config.admin.email}
              onChange={(e) => handleInputChange(e, 'email', 'admin')}
              className="w-full border border-gray-300 rounded px-3 py-2"
              placeholder="admin@example.com"
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">📊 Download Usulan Data</h2>
        <p className="text-gray-600 mb-4">
          Download all usulan data dengan judul otomatis dan watermark dari pembuat
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            onClick={() => handleDownload('excel')}
            disabled={downloading !== null}
            className="px-6 py-3 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {downloading === 'excel' ? '⏳ Generating...' : '📊 Download Excel'}
          </button>
          <button
            onClick={() => handleDownload('pdf')}
            disabled={downloading !== null}
            className="px-6 py-3 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {downloading === 'pdf' ? '⏳ Generating...' : '📄 Download PDF'}
          </button>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded p-4 text-sm">
        <p className="font-semibold mb-2">📝 Document Preview:</p>
        <div className="text-gray-700 space-y-2 font-mono">
          <div>
            <strong>Judul:</strong> DATA USULAN BANTUAN DESA{' '}
            {config?.village.desa.toUpperCase()} TAHUN {new Date().getFullYear()}
          </div>
          <div>
            <strong>Watermark:</strong> {config?.createdBy}
          </div>
          <div>
            <strong>Tanggal Export:</strong> {new Date().toLocaleDateString('id-ID')}
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded p-4 text-sm">
        <p className="font-semibold mb-2">Preview:</p>
        <div className="text-gray-700 space-y-1">
          <div>
            created with love by :<strong>{config.createdBy}</strong>
          </div>
          {(config.village.desa ||
            config.village.kecamatan ||
            config.village.kabupaten ||
            config.village.propinsi) && (
            <div>
              <strong>
                {[
                  config.village.desa,
                  config.village.kecamatan,
                  config.village.kabupaten,
                  config.village.propinsi,
                ]
                  .filter((v) => v)
                  .join(', ')}
              </strong>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
