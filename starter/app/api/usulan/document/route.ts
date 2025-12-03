import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import { readdir, stat } from 'fs/promises'

/**
 * Get folder info for a usulan
 */
async function getFolderInfo(usulanId: string) {
  const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'usulan', usulanId)

  if (!fs.existsSync(uploadDir)) {
    return { files: [], totalSize: 0 }
  }

  const files = await readdir(uploadDir)
  const fileDetails: any[] = []
  let totalSize = 0

  for (const file of files) {
    const filepath = path.join(uploadDir, file)
    const stats = await stat(filepath)

    if (stats.isFile()) {
      const match = file.match(/^(ktp|kk|ft_depan|ft_samping|ft_dalam)_(.+)\./)
      const photoType = match ? match[1] : 'unknown'
      const metadata = match ? match[2] : 'unknown'

      fileDetails.push({
        filename: file,
        photoType,
        metadata,
        size: stats.size,
        sizeKB: (stats.size / 1024).toFixed(2),
        createdAt: stats.birthtime,
      })

      totalSize += stats.size
    }
  }

  return { files: fileDetails, totalSize }
}

/**
 * POST /api/usulan/document
 * Generate photo inventory document (Excel or PDF)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { usulanId, format = 'excel' } = body

    if (!usulanId) {
      return NextResponse.json(
        { error: 'Missing usulanId' },
        { status: 400 }
      )
    }

    if (!['excel', 'pdf'].includes(format)) {
      return NextResponse.json(
        { error: 'Invalid format. Use "excel" or "pdf"' },
        { status: 400 }
      )
    }

    // Get folder info
    const { files, totalSize } = await getFolderInfo(usulanId)

    // Get site config for branding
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

    const desa = config.village?.desa || 'Desa'
    const createdBy = config.createdBy || 'SIBAD Admin'
    const year = new Date().getFullYear()

    // Prepare data for document
    const documentTitle = `INVENTARIS FOTO - USULAN ${usulanId}`
    const documentSubtitle = `DATA USULAN BANTUAN DESA ${desa.toUpperCase()} TAHUN ${year}`

    const documentData = [
      {
        'No': '-',
        'Jenis Foto': '-',
        'Nama File': '-',
        'Ukuran (KB)': '-',
        'Keterangan': '-',
      },
      ...files.map((file, idx) => ({
        'No': idx + 1,
        'Jenis Foto': file.photoType.replace(/_/g, ' ').toUpperCase(),
        'Nama File': file.filename,
        'Ukuran (KB)': file.sizeKB,
        'Keterangan': `Data: ${file.metadata}`,
      })),
    ]

    if (format === 'excel') {
      const wb = XLSX.utils.book_new()

      // Title sheet
      const titleSheet = XLSX.utils.aoa_to_sheet([
        [documentTitle],
        [documentSubtitle],
        [''],
        ['Usulan ID:', usulanId],
        ['Total File:', files.length],
        ['Total Ukuran (MB):', (totalSize / (1024 * 1024)).toFixed(2)],
        ['Tanggal Export:', new Date().toLocaleDateString('id-ID')],
        ['Dibuat oleh:', createdBy],
        [''],
      ])
      XLSX.utils.book_append_sheet(wb, titleSheet, 'Info')

      // Detail sheet
      const detailSheet = XLSX.utils.json_to_sheet(documentData)
      XLSX.utils.book_append_sheet(wb, detailSheet, 'Foto')

      // Generate buffer
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="INVENTARIS_FOTO_${usulanId}_${new Date().getFullYear()}.xlsx"`,
        },
      })
    }

    if (format === 'pdf') {
      const doc = new jsPDF()
      const pageWidth = doc.internal.pageSize.getWidth()
      const margin = 15
      let y = margin

      // Title
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.text(documentTitle, margin, y)
      y += 8

      // Subtitle
      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      doc.text(documentSubtitle, margin, y)
      y += 10

      // Info section
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      doc.text(`Usulan ID: ${usulanId}`, margin, y)
      y += 6
      doc.text(`Total File: ${files.length}`, margin, y)
      y += 6
      doc.text(`Total Ukuran: ${(totalSize / (1024 * 1024)).toFixed(2)} MB`, margin, y)
      y += 6
      doc.text(`Tanggal: ${new Date().toLocaleDateString('id-ID')}`, margin, y)
      y += 6
      doc.text(`Dibuat oleh: ${createdBy}`, margin, y)
      y += 10

      // Table
      const columns = ['No', 'Jenis Foto', 'Nama File', 'Ukuran (KB)', 'Keterangan']
      const colWidths = [8, 30, 60, 20, 25]
      const rowHeight = 8

      // Header
      doc.setFontSize(9)
      doc.setFont('helvetica', 'bold')
      doc.setFillColor(66, 139, 202)
      doc.setTextColor(255, 255, 255)
      let xPos = margin
      columns.forEach((col, i) => {
        doc.rect(xPos, y, colWidths[i], rowHeight, 'F')
        doc.text(col, xPos + 2, y + rowHeight - 2, { maxWidth: colWidths[i] - 4 })
        xPos += colWidths[i]
      })
      y += rowHeight

      // Data rows
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(0, 0, 0)
      files.forEach((file, rowIndex) => {
        // Alternate row colors
        if (rowIndex % 2 === 0) {
          doc.setFillColor(240, 240, 240)
          xPos = margin
          columns.forEach((_, i) => {
            doc.rect(xPos, y, colWidths[i], rowHeight, 'F')
            xPos += colWidths[i]
          })
        }

        const rowData = [
          (rowIndex + 1).toString(),
          file.photoType.replace(/_/g, ' ').toUpperCase(),
          file.filename,
          file.sizeKB,
          `Data: ${file.metadata}`,
        ]

        xPos = margin
        rowData.forEach((cell, i) => {
          doc.rect(xPos, y, colWidths[i], rowHeight)
          doc.text(cell, xPos + 2, y + rowHeight - 2, { maxWidth: colWidths[i] - 4 })
          xPos += colWidths[i]
        })
        y += rowHeight

        // New page if needed
        if (y > 260) {
          doc.addPage()
          y = margin
        }
      })

      // Add watermark
      const pageCount = doc.getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)
        doc.setGState(new (doc as any).GState({ opacity: 0.12 }))
        doc.setFontSize(55)
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(128, 128, 128)
        doc.saveGraphicsState()
        doc.text(createdBy, pageWidth / 2, doc.internal.pageSize.getHeight() / 2, {
          angle: 45,
          align: 'center',
        })
        doc.restoreGraphicsState()
        doc.setGState(new (doc as any).GState({ opacity: 1 }))
      }

      const buffer = Buffer.from(doc.output('arraybuffer'))

      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="INVENTARIS_FOTO_${usulanId}_${new Date().getFullYear()}.pdf"`,
        },
      })
    }

    return NextResponse.json({ error: 'Invalid format' }, { status: 400 })
  } catch (error) {
    console.error('Document generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate document', details: (error as any).message },
      { status: 500 }
    )
  }
}
