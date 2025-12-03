import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'

// Mock data for testing
const mockUsulanData = [
  { id: 1, nama: 'John Doe', nik: '1234567890123456', kk: '1234567890123456', status: 'pending', created_at: new Date().toISOString() },
  { id: 2, nama: 'Jane Smith', nik: '9876543210987654', kk: '9876543210987654', status: 'approved', created_at: new Date().toISOString() },
  { id: 3, nama: 'Budi Santoso', nik: '5555555555555555', kk: '5555555555555555', status: 'pending', created_at: new Date().toISOString() },
]

/**
 * Generate title for usulan documents
 */
function generateTitle(desa: string): string {
  const year = new Date().getFullYear()
  return `DATA USULAN BANTUAN DESA ${desa.toUpperCase()} TAHUN ${year}`
}

/**
 * Add watermark to PDF
 */
function addWatermarkToPdf(pdf: jsPDF, watermarkText: string) {
  const pageCount = pdf.getNumberOfPages()
  const pageSize = pdf.internal.pageSize
  const width = pageSize.getWidth()
  const height = pageSize.getHeight()

  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i)

    // Set transparency
    pdf.setGState(new (pdf as any).GState({ opacity: 0.12 }))

    // Set font
    pdf.setFontSize(55)
    pdf.setFont('helvetica', 'bold')
    pdf.setTextColor(128, 128, 128)

    // Draw diagonal watermark
    const centerX = width / 2
    const centerY = height / 2

    pdf.saveGraphicsState()
    pdf.text(watermarkText, centerX, centerY, { angle: 45, align: 'center' })
    pdf.restoreGraphicsState()

    // Reset opacity
    pdf.setGState(new (pdf as any).GState({ opacity: 1 }))
  }
}

/**
 * POST /api/admin/download
 * Download usulan data as Excel or PDF
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { format } = body // 'excel' or 'pdf'

    if (!format || (format !== 'excel' && format !== 'pdf')) {
      return NextResponse.json(
        { error: 'Invalid format. Use "excel" or "pdf"' },
        { status: 400 }
      )
    }

    // Get site config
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
    const title = generateTitle(desa)

    // Prepare data for export
    const exportData = mockUsulanData.map((item) => ({
      'No': item.id,
      'Nama': item.nama,
      'NIK': item.nik,
      'No. KK': item.kk,
      'Status': item.status,
      'Tanggal': new Date(item.created_at).toLocaleDateString('id-ID'),
    }))

    if (format === 'excel') {
      // Create Excel workbook with title sheet
      const wb = XLSX.utils.book_new()

      // Title sheet
      const titleSheet = XLSX.utils.aoa_to_sheet([
        [title],
        [''],
        ['Tanggal Export:', new Date().toLocaleDateString('id-ID')],
        ['Dibuat oleh:', createdBy],
        [''],
      ])
      XLSX.utils.book_append_sheet(wb, titleSheet, 'Judul')

      // Data sheet
      const dataSheet = XLSX.utils.json_to_sheet(exportData)
      XLSX.utils.book_append_sheet(wb, dataSheet, 'Usulan')

      // Generate file buffer
      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

      // Return file
      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'Content-Disposition': `attachment; filename="DATA_USULAN_${desa.replace(/\s+/g, '_')}_${new Date().getFullYear()}.xlsx"`,
        },
      })
    }

    if (format === 'pdf') {
      // Create PDF
      const doc = new jsPDF()
      const pageWidth = doc.internal.pageSize.getWidth()
      const margin = 15
      let y = margin

      // Add title
      doc.setFontSize(14)
      doc.setFont('helvetica', 'bold')
      doc.text(title, margin, y)
      y += 10

      // Add metadata
      doc.setFontSize(10)
      doc.setFont('helvetica', 'normal')
      doc.text(`Tanggal: ${new Date().toLocaleDateString('id-ID')}`, margin, y)
      y += 6
      doc.text(`Dibuat oleh: ${createdBy}`, margin, y)
      y += 10

      // Add table
      const columns = ['No', 'Nama', 'NIK', 'No. KK', 'Status', 'Tanggal']
      const colWidth = (pageWidth - margin * 2) / columns.length
      const rowHeight = 8

      // Table header
      doc.setFontSize(9)
      doc.setFont('helvetica', 'bold')
      doc.setFillColor(66, 139, 202)
      doc.setTextColor(255, 255, 255)
      columns.forEach((col, i) => {
        const x = margin + i * colWidth
        doc.rect(x, y, colWidth, rowHeight, 'F')
        doc.text(col, x + 2, y + rowHeight - 2, { maxWidth: colWidth - 4 })
      })
      y += rowHeight

      // Table data
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.setTextColor(0, 0, 0)
      exportData.forEach((row, rowIndex) => {
        // Alternate row colors
        if (rowIndex % 2 === 0) {
          doc.setFillColor(240, 240, 240)
          columns.forEach((col, i) => {
            const x = margin + i * colWidth
            doc.rect(x, y, colWidth, rowHeight, 'F')
          })
        }

        columns.forEach((col, i) => {
          const x = margin + i * colWidth
          doc.rect(x, y, colWidth, rowHeight)
          const value = (row[col as keyof typeof row] || '').toString()
          doc.text(value, x + 2, y + rowHeight - 2, { maxWidth: colWidth - 4 })
        })
        y += rowHeight

        // Add new page if needed
        if (y > 270) {
          doc.addPage()
          y = margin
        }
      })

      // Add watermark
      addWatermarkToPdf(doc, createdBy)

      // Generate PDF buffer
      const buffer = Buffer.from(doc.output('arraybuffer'))

      // Return PDF
      return new NextResponse(buffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="DATA_USULAN_${desa.replace(/\s+/g, '_')}_${new Date().getFullYear()}.pdf"`,
        },
      })
    }

    return NextResponse.json({ error: 'Invalid format' }, { status: 400 })
  } catch (error) {
    console.error('Error downloading usulan:', error)
    return NextResponse.json(
      { error: 'Failed to download usulan', details: (error as any).message },
      { status: 500 }
    )
  }
}
