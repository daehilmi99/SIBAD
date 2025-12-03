import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { writeFile, mkdir } from 'fs/promises'

/**
 * Photo type definitions
 */
export type PhotoType = 'ktp' | 'kk' | 'ft_depan' | 'ft_samping' | 'ft_dalam'

/**
 * Auto-generate filename based on photo type and metadata
 * Format: {type}_{metadata}.{ext}
 * Examples: ktp_nama.jpg, ft_depan_nik.jpg
 */
function generateFilename(photoType: PhotoType, metadata: string, originalName: string): string {
  const ext = path.extname(originalName).toLowerCase()
  const sanitizedMeta = metadata.replace(/[^a-zA-Z0-9_-]/g, '_')
  return `${photoType}_${sanitizedMeta}${ext}`
}

/**
 * POST /api/usulan/upload
 * Upload foto dengan auto-naming dan folder organization
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const usulanId = formData.get('usulanId') as string
    const photoType = formData.get('photoType') as PhotoType
    const metadata = formData.get('metadata') as string // nama or nik
    const file = formData.get('file') as File

    // Validation
    if (!usulanId || !photoType || !metadata || !file) {
      return NextResponse.json(
        { error: 'Missing required fields: usulanId, photoType, metadata, file' },
        { status: 400 }
      )
    }

    if (!['ktp', 'kk', 'ft_depan', 'ft_samping', 'ft_dalam'].includes(photoType)) {
      return NextResponse.json(
        { error: 'Invalid photoType. Must be: ktp, kk, ft_depan, ft_samping, ft_dalam' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowedMimes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, and WebP allowed' },
        { status: 400 }
      )
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File too large. Maximum 5MB allowed' },
        { status: 400 }
      )
    }

    // Create folder structure: public/uploads/usulan/{usulanId}/
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'usulan', usulanId)
    await mkdir(uploadDir, { recursive: true })

    // Generate filename
    const filename = generateFilename(photoType, metadata, file.name)
    const filepath = path.join(uploadDir, filename)

    // Convert file to buffer and write
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filepath, buffer)

    // Return success with file info
    const fileUrl = `/uploads/usulan/${usulanId}/${filename}`
    return NextResponse.json(
      {
        success: true,
        message: 'File uploaded successfully',
        file: {
          filename,
          size: file.size,
          url: fileUrl,
          usulanId,
          photoType,
          uploadedAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload file', details: (error as any).message },
      { status: 500 }
    )
  }
}
