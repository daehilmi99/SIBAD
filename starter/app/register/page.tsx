'use client'
import React, { useState, useEffect } from 'react'

interface Captcha {
  sessionId: string
  question: string
  num1: number
  num2: number
}

export default function RegisterPage() {
  const [nama, setNama] = useState('')
  const [nomor_telepon, setNomorTelepon] = useState('')
  const [password, setPassword] = useState('')
  const [captchaAnswer, setCaptchaAnswer] = useState('')
  const [captcha, setCaptcha] = useState<Captcha | null>(null)
  const [msg, setMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    fetchCaptcha()
  }, [])

  async function fetchCaptcha() {
    try {
      const res = await fetch('/api/captcha')
      const data = await res.json()
      setCaptcha(data)
      setCaptchaAnswer('')
    } catch (err) {
      setMsg('Error loading captcha')
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!captcha) {
      setMsg('Captcha tidak tersedia')
      return
    }

    if (!nama || !nomor_telepon || !password) {
      setMsg('Semua field harus diisi')
      return
    }

    if (captchaAnswer === '') {
      setMsg('Jawab captcha terlebih dahulu')
      return
    }

    setLoading(true)
    setMsg('')

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nama,
          nomor_telepon,
          password,
          captchaSessionId: captcha.sessionId,
          captchaAnswer: parseInt(captchaAnswer, 10),
        }),
      })

      const data = await res.json()

      if (res.ok) {
        setMsg(`✅ Akun berhasil dibuat! User ID: ${data.user.id}`)
        setNama('')
        setNomorTelepon('')
        setPassword('')
        await fetchCaptcha()
      } else {
        setMsg(`❌ Error: ${data.error}`)
        if (data.error.includes('Captcha')) {
          await fetchCaptcha()
        }
      }
    } catch (err) {
      setMsg('❌ Error: Gagal register')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Daftar Akun</h2>
        <p className="text-gray-600 text-sm">Isi form berikut untuk membuat akun baru</p>
      </div>

      <form onSubmit={submit} className="bg-white shadow rounded-lg p-6 space-y-4">
        {/* Nama */}
        <div>
          <label className="block text-sm font-medium mb-1">Nama Lengkap</label>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Masukkan nama lengkap"
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Nomor Telepon */}
        <div>
          <label className="block text-sm font-medium mb-1">Nomor Telepon</label>
          <input
            type="tel"
            value={nomor_telepon}
            onChange={(e) => setNomorTelepon(e.target.value)}
            placeholder="08xx-xxxx-xxxx"
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm"
            >
              {showPassword ? '👁️' : '👁️‍🗨️'}
            </button>
          </div>
        </div>

        {/* Captcha */}
        {captcha && (
          <div className="bg-blue-50 border border-blue-200 rounded p-4 space-y-3">
            <div className="font-semibold text-blue-900">{captcha.question}</div>
            <input
              type="number"
              value={captchaAnswer}
              onChange={(e) => setCaptchaAnswer(e.target.value)}
              placeholder="Jawaban"
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="button"
              onClick={fetchCaptcha}
              className="text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              🔄 Ganti Captcha
            </button>
          </div>
        )}

        {/* Message */}
        {msg && (
          <div
            className={`p-3 rounded text-sm ${
              msg.includes('✅')
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}
          >
            {msg}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Mendaftar...' : 'Daftar'}
        </button>
      </form>

      <div className="text-sm text-gray-600 text-center">
        Sudah punya akun? <a href="/login" className="text-blue-600 hover:underline">Masuk di sini</a>
      </div>
    </div>
  )
}

