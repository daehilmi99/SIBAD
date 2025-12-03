'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'

interface FileItem {
  filename: string
  photoType: string
  metadata: string
  size: number
  sizeKB: string
  url: string
  createdAt: string
  modifiedAt: string
}

interface FileBrowserProps {
  usulanId: string
}

const photoTypeIcons: Record<string, string> = {
  ktp: '🪪',
  kk: '👨‍👩‍👧',
  ft_depan: '🏠',
  ft_samping: '🏘️',
  ft_dalam: '🏡',
  unknown: '📄',
}

export default function FileBrowser({ usulanId }: FileBrowserProps) {
  const [files, setFiles] = useState<FileItem[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [documentDownloading, setDocumentDownloading] = useState<'excel' | 'pdf' | null>(null)

  useEffect(() => {
    loadFiles()
  }, [usulanId])

  const loadFiles = async () => {
    try {
      setLoading(true)
      const response = await axios.get('/api/usulan/files', {
        params: { usulanId },
      })
      setFiles(response.data.files || [])
    } catch (error: any) {
      console.error('Error loading files:', error)
      setMessage(`❌ Error loading files: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (filename: string) => {
    if (!confirm(`Hapus file ${filename}?`)) return

    setDeleting(filename)
    try {
      await axios.delete('/api/usulan/files', {
        params: { usulanId, filename },
      })
      setMessage('✅ File deleted successfully')
      loadFiles()
      setTimeout(() => setMessage(''), 3000)
    } catch (error: any) {
      setMessage(`❌ Error: ${error.response?.data?.error || error.message}`)
    } finally {
      setDeleting(null)
    }
  }

  const handleDownloadDocument = async (format: 'excel' | 'pdf') => {
    setDocumentDownloading(format)
    try {
      const response = await axios.post(
        '/api/usulan/document',
        { usulanId, format },
        { responseType: 'blob' }
      )

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `INVENTARIS_FOTO_${usulanId}_${new Date().getFullYear()}.${format === 'excel' ? 'xlsx' : 'pdf'}`)
      document.body.appendChild(link)
      link.click()
      link.parentNode?.removeChild(link)
      window.URL.revokeObjectURL(url)

      setMessage(`✅ Document downloaded successfully`)
      setTimeout(() => setMessage(''), 3000)
    } catch (error: any) {
      setMessage(`❌ Error downloading: ${error.message}`)
    } finally {
      setDocumentDownloading(null)
    }
  }

  if (loading) {
    return <div className="p-6 text-center text-gray-500">⏳ Loading files...</div>
  }

  return (
    <div className="space-y-4">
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

      {files.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>📁 No photos uploaded yet for this usulan</p>
          <p className="text-sm mt-2">Upload photos through the usulan form</p>
        </div>
      ) : (
        <>
          <div className="bg-blue-50 border border-blue-200 rounded p-4">
            <p className="text-sm text-blue-800">
              <strong>{files.length}</strong> photo(s) found - Total size: <strong>{files.reduce((sum, f) => sum + parseFloat(f.sizeKB), 0).toFixed(2)} KB</strong>
            </p>
          </div>

          {/* File list */}
          <div className="space-y-2">
            {files.map((file) => (
              <div key={file.filename} className="border border-gray-200 rounded p-3 flex items-center justify-between hover:bg-gray-50 transition">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="text-2xl flex-shrink-0">{photoTypeIcons[file.photoType] || photoTypeIcons.unknown}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{file.filename}</p>
                    <div className="flex gap-4 text-xs text-gray-500">
                      <span>📊 {file.sizeKB} KB</span>
                      <span>📋 {file.photoType.replace(/_/g, ' ').toUpperCase()}</span>
                      <span>📝 {file.metadata}</span>
                      <span>📅 {new Date(file.createdAt).toLocaleDateString('id-ID')}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 flex-shrink-0 ml-2">
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition"
                  >
                    👁️ View
                  </a>
                  <a
                    href={file.url}
                    download
                    className="px-3 py-1 text-sm bg-green-500 text-white rounded hover:bg-green-600 transition"
                  >
                    ⬇️ Download
                  </a>
                  <button
                    onClick={() => handleDelete(file.filename)}
                    disabled={deleting === file.filename}
                    className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50 transition"
                  >
                    {deleting === file.filename ? '⏳' : '🗑️'} Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Document download section */}
          <div className="border-t pt-4 mt-4">
            <h4 className="font-semibold mb-3">📄 Download Inventory Document</h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleDownloadDocument('excel')}
                disabled={documentDownloading !== null}
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 transition text-sm font-semibold"
              >
                {documentDownloading === 'excel' ? '⏳ Generating...' : '📊 Excel'} Inventory
              </button>
              <button
                onClick={() => handleDownloadDocument('pdf')}
                disabled={documentDownloading !== null}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 transition text-sm font-semibold"
              >
                {documentDownloading === 'pdf' ? '⏳ Generating...' : '📄 PDF'} Inventory
              </button>
            </div>
          </div>
        </>
      )}

      {/* Refresh button */}
      <button
        onClick={loadFiles}
        className="w-full px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition text-sm"
      >
        🔄 Refresh
      </button>
    </div>
  )
}
