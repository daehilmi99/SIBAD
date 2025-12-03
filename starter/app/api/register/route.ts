import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { verifyCaptcha } from '../../../lib/captcha'

// For now, use a simple in-memory store (in production, use Supabase or a real DB)
// Structure: { id, nama, nomor_telepon, password_hash, created_at }
const users: any[] = []

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { nama, nomor_telepon, password, captchaSessionId, captchaAnswer } = body

    // Validate inputs
    if (!nama || !nomor_telepon || !password) {
      return NextResponse.json(
        { error: 'Missing required fields: nama, nomor_telepon, password' },
        { status: 400 }
      )
    }

    if (!captchaSessionId || captchaAnswer === undefined) {
      return NextResponse.json(
        { error: 'Captcha validation required' },
        { status: 400 }
      )
    }

    // Verify captcha
    if (!verifyCaptcha(captchaSessionId, parseInt(captchaAnswer, 10))) {
      return NextResponse.json(
        { error: 'Captcha verification failed' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = users.find((u) => u.nomor_telepon === nomor_telepon)
    if (existingUser) {
      return NextResponse.json(
        { error: 'Nomor telepon sudah terdaftar' },
        { status: 409 }
      )
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)

    // Create user
    const newUser = {
      id: users.length + 1,
      nama,
      nomor_telepon,
      password_hash: passwordHash,
      created_at: new Date().toISOString(),
    }

    users.push(newUser)

    console.log(`User registered: ${nama} (${nomor_telepon})`)

    return NextResponse.json({
      success: true,
      message: 'Akun berhasil dibuat',
      user: {
        id: newUser.id,
        nama: newUser.nama,
        nomor_telepon: newUser.nomor_telepon,
      },
    })
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

