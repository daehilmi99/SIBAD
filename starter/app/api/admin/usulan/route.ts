import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

// Mock data for testing (in production, use Supabase)
const mockUsulanData = [
  { id: 1, nama: 'John Doe', nik: '1234567890123456', kk: '1234567890123456', status: 'pending', created_at: new Date().toISOString() },
  { id: 2, nama: 'Jane Smith', nik: '9876543210987654', kk: '9876543210987654', status: 'approved', created_at: new Date().toISOString() },
]

/**
 * GET /api/admin/usulan
 * Fetch all usulan data (supports download as Excel/PDF)
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format') // 'json', 'excel', 'pdf'

    // Get village profile and creator info from .siteconfig.json
    const configPath = path.join(process.cwd(), '.siteconfig.json')
    let config = {
      village: { desa: 'Desa' },
      createdBy: 'SIBAD Admin',
    }

    if (fs.existsSync(configPath)) {
      try {
        const configContent = fs.readFileSync(configPath, 'utf-8')
        config = JSON.parse(configContent)
      } catch (e) {
        console.error('Error reading config:', e)
      }
    }

    // Default format: JSON
    if (!format || format === 'json') {
      return NextResponse.json({ items: mockUsulanData })
    }

    // For Excel/PDF, we need to handle binary responses
    // These should be handled by the client using library exports
    if (format === 'excel' || format === 'pdf') {
      return NextResponse.json(
        {
          items: mockUsulanData,
          config: {
            desa: config.village?.desa || 'Desa',
            createdBy: config.createdBy || 'SIBAD Admin',
            year: new Date().getFullYear(),
          },
        },
        {
          headers: {
            'X-Export-Format': format,
          },
        }
      )
    }

    return NextResponse.json({ error: 'Invalid format' }, { status: 400 })
  } catch (error) {
    console.error('Error fetching usulan:', error)
    return NextResponse.json({ error: 'Failed to fetch usulan' }, { status: 500 })
  }
}

