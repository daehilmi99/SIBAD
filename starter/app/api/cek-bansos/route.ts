import { NextResponse, NextRequest } from 'next/server'
import fs from 'fs'
import path from 'path'

// In-memory store for usulan entries (in production, use Supabase)
const usulanEntries: any[] = []

// Mock bansos data (simulates scraper results from cekbansos.kemensos)
const mockBansosData: Record<string, any> = {
  '1234567890123456': { nama: 'John Doe', status: 'Terima', jenis: 'PKH' },
  '9876543210987654': { nama: 'Jane Smith', status: 'Tolak', jenis: 'BLT' },
}

// Helper to get site config (village profile)
function getSiteConfig() {
  try {
    const paths = [
      path.join(process.cwd(), '.siteconfig.json'),
      path.join(process.cwd(), 'starter', '.siteconfig.json'),
    ]
    for (const p of paths) {
      if (fs.existsSync(p)) {
        const raw = fs.readFileSync(p, 'utf8')
        return JSON.parse(raw)
      }
    }
  } catch (e) {
    console.error('Failed to load site config:', e)
  }
  return null
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { action, nama, nik, kk } = body

    if (action === 'checkBansos') {
      // Check bansos status (mock scraper)
      const bansosInfo = mockBansosData[nik] || null

      if (!bansosInfo) {
        return NextResponse.json({
          found: false,
          message: 'Data tidak ditemukan di sistem bansos',
        })
      }

      // Check for duplicate in usulan queue
      const duplicate = usulanEntries.find(
        (u) => u.nik === nik || u.kk === kk
      )

      if (duplicate) {
        return NextResponse.json({
          found: true,
          status: 'duplicate',
          message: 'Usulan dengan NIK atau KK ini sudah pernah diajukan sebelumnya',
          existingEntry: {
            id: duplicate.id,
            createdAt: duplicate.createdAt,
          },
        })
      }

      return NextResponse.json({
        found: true,
        status: bansosInfo.status,
        jenis: bansosInfo.jenis,
        nama: bansosInfo.nama,
        message: `Status bansos: ${bansosInfo.status} (${bansosInfo.jenis})`,
      })
    }

    if (action === 'submitUsulan') {
      // Validate inputs
      if (!nama || !nik || !kk) {
        return NextResponse.json(
          { error: 'Missing required fields' },
          { status: 400 }
        )
      }

      // Check for duplicate
      const duplicate = usulanEntries.find(
        (u) => u.nik === nik || u.kk === kk
      )
      if (duplicate) {
        return NextResponse.json(
          {
            error: 'Usulan dengan NIK atau KK ini sudah pernah diajukan',
            existingId: duplicate.id,
          },
          { status: 409 }
        )
      }

      // Get village profile
      const config = getSiteConfig()
      const village = config?.village || {}

      // Create usulan entry
      const newEntry = {
        id: usulanEntries.length + 1,
        nama,
        nik,
        kk,
        village: village,
        status: 'pending',
        createdAt: new Date().toISOString(),
      }

      usulanEntries.push(newEntry)

      return NextResponse.json({
        success: true,
        message: 'Usulan berhasil disimpan',
        entry: {
          id: newEntry.id,
          createdAt: newEntry.createdAt,
        },
      })
    }

    if (action === 'getVillageProfile') {
      const config = getSiteConfig()
      return NextResponse.json({
        village: config?.village || {
          desa: '',
          kecamatan: '',
          kabupaten: '',
          propinsi: '',
        },
        createdBy: config?.createdBy || 'H.DAERUBI HILMI,S.Kom',
      })
    }

    if (action === 'getUsulanList') {
      return NextResponse.json({
        total: usulanEntries.length,
        entries: usulanEntries.map((u) => ({
          id: u.id,
          nama: u.nama,
          nik: u.nik,
          kk: u.kk,
          status: u.status,
          createdAt: u.createdAt,
        })),
      })
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Cek bansos error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
