import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'

/**
 * Generate title for usulan documents
 * Format: DATA USULAN BANTUAN DESA {desa} TAHUN {year}
 */
export function generateTitle(desa: string): string {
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
    
    // Set transparency for watermark
    pdf.setGState(new (pdf as any).GState({ opacity: 0.1 }))
    
    // Set font properties
    pdf.setFontSize(60)
    pdf.setFont('helvetica', 'bold')
    pdf.setTextColor(128, 128, 128)
    
    // Draw diagonal watermark
    const centerX = width / 2
    const centerY = height / 2
    
    // Save state and rotate
    pdf.saveGraphicsState()
    
    // Calculate angle and position for diagonal text
    pdf.text(watermarkText, centerX, centerY, { angle: 45, align: 'center' })
    
    pdf.restoreGraphicsState()
    
    // Reset opacity
    pdf.setGState(new (pdf as any).GState({ opacity: 1 }))
  }
}

export interface ExportOptions {
  title?: string
  watermark?: string
  desa?: string
  pembuat?: string
  slogan?: string
}

export function exportToXlsx(
  rows: any[],
  filename = 'usulan.xlsx',
  options: ExportOptions = {}
) {
  const { title, desa } = options
  
  // Create workbook with title sheet if provided
  const wb = XLSX.utils.book_new()
  
  // If title provided, add title sheet
  if (title || desa) {
    const titleSheet = XLSX.utils.aoa_to_sheet([
      [title || generateTitle(desa || '')],
      [''],
      ['Tanggal Export:', new Date().toLocaleDateString('id-ID')],
      [''],
    ])
    XLSX.utils.book_append_sheet(wb, titleSheet, 'Judul')
  }
  
  // Add data sheet
  const ws = XLSX.utils.json_to_sheet(rows)
  XLSX.utils.book_append_sheet(wb, ws, 'Usulan')
  
  XLSX.writeFile(wb, filename)
}

export function exportToPdf(
  rows: any[],
  filename = 'usulan.pdf',
  options: ExportOptions = {}
) {
  const {
    title,
    watermark,
    desa,
    pembuat = process.env.NEXT_PUBLIC_APP_PEMBUAT || 'SIBAD Admin',
    slogan = process.env.NEXT_PUBLIC_APP_SLOGAN || 'Sistem Informasi Bantuan Desa',
  } = options

  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 15
  let y = margin

  // Add title
  if (title || desa) {
    doc.setFontSize(14)
    doc.setFont('helvetica', 'bold')
    doc.text(title || generateTitle(desa || ''), margin, y)
    y += 10
  }

  // Add metadata
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  doc.text(`Pembuat: ${pembuat}`, margin, y)
  y += 6
  doc.text(`Tanggal: ${new Date().toLocaleDateString('id-ID')}`, margin, y)
  if (slogan) {
    y += 6
    doc.text(`${slogan}`, margin, y)
  }
  y += 10

  // Add table with columns
  const columns = rows.length > 0 ? Object.keys(rows[0]) : []
  const colWidth = (pageWidth - margin * 2) / Math.max(columns.length, 1)
  const rowHeight = 8

  // Table header
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.setFillColor(200, 200, 200)
  columns.forEach((col, i) => {
    const x = margin + i * colWidth
    doc.rect(x, y, colWidth, rowHeight, 'F')
    doc.text(col, x + 2, y + rowHeight - 2, { maxWidth: colWidth - 4 })
  })
  y += rowHeight

  // Table data
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  rows.forEach((r) => {
    columns.forEach((col, i) => {
      const x = margin + i * colWidth
      doc.rect(x, y, colWidth, rowHeight)
      const value = (r[col] || '').toString()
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
  if (watermark) {
    addWatermarkToPdf(doc, watermark)
  }

  doc.save(filename)
}
