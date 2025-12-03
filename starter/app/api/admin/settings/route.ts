import { writeFileSync, readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { NextRequest, NextResponse } from 'next/server'

const getConfigPath = () => {
  // Try process.cwd() first (production), then fallback to relative path
  const paths = [
    join(process.cwd(), '.siteconfig.json'),
    join(process.cwd(), 'starter', '.siteconfig.json'),
  ]
  for (const p of paths) {
    if (existsSync(p)) return p
  }
  // Default to first path if none exist
  return paths[0]
}

export async function GET() {
  try {
    const configPath = getConfigPath()
    if (existsSync(configPath)) {
      const raw = readFileSync(configPath, 'utf8')
      const config = JSON.parse(raw)
      return NextResponse.json(config)
    }
    // Return defaults if no config exists
    return NextResponse.json({
      village: { desa: '', kecamatan: '', kabupaten: '', propinsi: '' },
      admin: { email: '' },
      createdBy: 'H.DAERUBI HILMI,S.Kom',
      createdAt: new Date().toISOString(),
    })
  } catch (err) {
    console.error('Failed to read config:', err)
    return NextResponse.json(
      { error: 'Failed to read config' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    // Validate createdBy is not empty
    if (!body.createdBy || body.createdBy.trim() === '') {
      return NextResponse.json(
        { error: 'createdBy signature is required' },
        { status: 400 }
      )
    }

    const config = {
      village: {
        desa: body.village?.desa || '',
        kecamatan: body.village?.kecamatan || '',
        kabupaten: body.village?.kabupaten || '',
        propinsi: body.village?.propinsi || '',
      },
      admin: {
        email: body.admin?.email || '',
      },
      createdBy: body.createdBy.trim(),
      createdAt: new Date().toISOString(),
    }

    const configPath = getConfigPath()
    writeFileSync(configPath, JSON.stringify(config, null, 2), 'utf8')
    return NextResponse.json({ success: true, config })
  } catch (err) {
    console.error('Failed to save config:', err)
    return NextResponse.json(
      { error: 'Failed to save config' },
      { status: 500 }
    )
  }
}
