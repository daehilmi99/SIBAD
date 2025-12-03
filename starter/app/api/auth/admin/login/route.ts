import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import fs from 'fs'
import path from 'path'

// Default admin credentials
const DEFAULT_ADMIN = {
  username: 'Admin',
  password: 'Admin*7788',
  email: 'admin@sibad.local',
}

/**
 * Get admin credentials from .env or use default
 */
function getAdminCredentials() {
  const storedHash = process.env.ADMIN_PASSWORD_HASH
  const storedUsername = process.env.ADMIN_USERNAME || DEFAULT_ADMIN.username

  // If hash not set in env, return default (will be hashed on first setup)
  if (!storedHash) {
    return {
      username: DEFAULT_ADMIN.username,
      passwordHash: null,
      email: DEFAULT_ADMIN.email,
    }
  }

  return {
    username: storedUsername,
    passwordHash: storedHash,
    email: process.env.ADMIN_EMAIL || DEFAULT_ADMIN.email,
  }
}

/**
 * POST /api/auth/admin/login
 * Authenticate admin user
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username dan password diperlukan' },
        { status: 400 }
      )
    }

    const admin = getAdminCredentials()

    // First time login - hash the default password
    if (!admin.passwordHash) {
      const isMatch = username === DEFAULT_ADMIN.username && password === DEFAULT_ADMIN.password
      if (!isMatch) {
        return NextResponse.json(
          { error: 'Username atau password salah' },
          { status: 401 }
        )
      }

      // Create session token (simple JWT-like token)
      const token = Buffer.from(`${username}:${Date.now()}`).toString('base64')

      // Set cookie
      const cookieStore = cookies()
      cookieStore.set('admin_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      })

      return NextResponse.json({
        success: true,
        message: 'Login berhasil',
        user: { username: admin.username, email: admin.email },
      })
    }

    // Subsequent logins - verify hashed password
    const isMatch = await bcrypt.compare(password, admin.passwordHash)
    if (!isMatch) {
      return NextResponse.json(
        { error: 'Username atau password salah' },
        { status: 401 }
      )
    }

    // Create session token
    const token = Buffer.from(`${username}:${Date.now()}`).toString('base64')

    // Set cookie
    const cookieStore = cookies()
    cookieStore.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })

    return NextResponse.json({
      success: true,
      message: 'Login berhasil',
      user: { username: admin.username, email: admin.email },
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ error: 'Login gagal' }, { status: 500 })
  }
}
