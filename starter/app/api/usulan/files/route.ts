import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { readdir, stat } from 'fs/promises'

/**
 * GET /api/usulan/files
 * List all photos in a usulan folder
 * Query params: usulanId
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const usulanId = searchParams.get('usulanId')

    if (!usulanId) {
      return NextResponse.json(
        { error: 'Missing usulanId parameter' },
        { status: 400 }
      )
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'usulan', usulanId)

    // Check if folder exists
    if (!fs.existsSync(uploadDir)) {
      return NextResponse.json({
        usulanId,
        files: [],
        totalSize: 0,
        message: 'No photos uploaded yet',
      })
    }

    // List all files in folder
    const files = await readdir(uploadDir)
    const fileDetails: any[] = []
    let totalSize = 0

    for (const file of files) {
      const filepath = path.join(uploadDir, file)
      const stats = await stat(filepath)

      if (stats.isFile()) {
        // Parse photo type from filename
        const match = file.match(/^(ktp|kk|ft_depan|ft_samping|ft_dalam)_(.+)\./)
        const photoType = match ? match[1] : 'unknown'
        const metadata = match ? match[2] : 'unknown'

        fileDetails.push({
          filename: file,
          photoType,
          metadata,
          size: stats.size,
          sizeKB: (stats.size / 1024).toFixed(2),
          url: `/uploads/usulan/${usulanId}/${file}`,
          createdAt: stats.birthtime,
          modifiedAt: stats.mtime,
        })

        totalSize += stats.size
      }
    }

    // Sort by photo type order
    const typeOrder = {
      ktp: 1,
      kk: 2,
      ft_depan: 3,
      ft_samping: 4,
      ft_dalam: 5,
      unknown: 99,
    }
    fileDetails.sort((a, b) => (typeOrder[a.photoType as keyof typeof typeOrder] || 99) - (typeOrder[b.photoType as keyof typeof typeOrder] || 99))

    return NextResponse.json({
      usulanId,
      files: fileDetails,
      totalFiles: files.length,
      totalSize,
      totalSizeMB: (totalSize / (1024 * 1024)).toFixed(2),
    })
  } catch (error) {
    console.error('File browse error:', error)
    return NextResponse.json(
      { error: 'Failed to list files', details: (error as any).message },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/usulan/files
 * Delete a specific file
 * Query params: usulanId, filename
 */
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const usulanId = searchParams.get('usulanId')
    const filename = searchParams.get('filename')

    if (!usulanId || !filename) {
      return NextResponse.json(
        { error: 'Missing usulanId or filename parameter' },
        { status: 400 }
      )
    }

    const filepath = path.join(process.cwd(), 'public', 'uploads', 'usulan', usulanId, filename)

    // Security: prevent path traversal
    const normalizedPath = path.normalize(filepath)
    const uploadDir = path.normalize(path.join(process.cwd(), 'public', 'uploads', 'usulan', usulanId))
    if (!normalizedPath.startsWith(uploadDir)) {
      return NextResponse.json(
        { error: 'Invalid file path' },
        { status: 400 }
      )
    }

    // Check if file exists
    if (!fs.existsSync(filepath)) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

    // Delete file
    fs.unlinkSync(filepath)

    return NextResponse.json({
      success: true,
      message: 'File deleted successfully',
      filename,
    })
  } catch (error) {
    console.error('File delete error:', error)
    return NextResponse.json(
      { error: 'Failed to delete file', details: (error as any).message },
      { status: 500 }
    )
  }
}
