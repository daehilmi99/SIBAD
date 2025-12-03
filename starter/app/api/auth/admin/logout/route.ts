import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

/**
 * POST /api/auth/admin/logout
 * Logout admin user
 */
export async function POST() {
  try {
    const cookieStore = cookies()
    cookieStore.delete('admin_token')

    return NextResponse.json({
      success: true,
      message: 'Logout berhasil',
    })
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json({ error: 'Logout gagal' }, { status: 500 })
  }
}
