import jsPDF from 'jspdf'

/**
 * Add watermark to PDF
 */
function addWatermark(pdf: jsPDF, text: string) {
  const pageCount = pdf.getNumberOfPages()
  const pageSize = pdf.internal.pageSize
  const width = pageSize.getWidth()
  const height = pageSize.getHeight()

  for (let i = 1; i <= pageCount; i++) {
    pdf.setPage(i)
    
    // Save current state
    pdf.setGState(new (pdf as any).GState({ opacity: 0.15 }))
    
    // Set font properties for watermark
    pdf.setFontSize(48)
    pdf.setTextColor(128, 128, 128)
    
    // Draw watermark diagonally
    pdf.setFont('helvetica', 'bold')
    const text_width = pdf.getTextWidth(text)
    const angle = 45
    
    // Calculate center position
    const centerX = width / 2
    const centerY = height / 2
    
    // Save graphics state and rotate
    pdf.saveGraphicsState()
    pdf.setDrawColor(200, 200, 200)
    
    // Add text at angle
    pdf.text(text, centerX - text_width / 2, centerY, { angle })
    pdf.restoreGraphicsState()
  }
}

export async function imageFileToPdfBlob(file: File, watermark?: string) {
  return new Promise<Blob>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const pdf = new jsPDF({ unit: 'px', format: [img.width, img.height] })
        pdf.addImage(img, 'JPEG', 0, 0, img.width, img.height)
        
        // Add watermark if provided
        if (watermark) {
          addWatermark(pdf, watermark)
        }
        
        const out = pdf.output('blob')
        resolve(out)
      }
      if (typeof reader.result === 'string') img.src = reader.result
      else reject(new Error('read error'))
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/**
 * Create a PDF with title, table data, and watermark
 */
export function createUsulanPdf(
  title: string,
  watermark: string,
  data: Array<Record<string, any>>
) {
  const pdf = new jsPDF()
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()
  const margin = 15
  let yPosition = margin

  // Set font for title
  pdf.setFontSize(14)
  pdf.setFont('helvetica', 'bold')
  pdf.text(title, margin, yPosition)
  yPosition += 10

  // Add date
  pdf.setFontSize(10)
  pdf.setFont('helvetica', 'normal')
  const now = new Date()
  pdf.text(`Tanggal: ${now.toLocaleDateString('id-ID')}`, margin, yPosition)
  yPosition += 8

  // Add table
  const columns = Object.keys(data[0] || {})
  const rows = data.map((item) => columns.map((col) => item[col]?.toString() || ''))

  const colWidth = (pageWidth - margin * 2) / columns.length
  const rowHeight = 8

  // Table header
  pdf.setFontSize(10)
  pdf.setFont('helvetica', 'bold')
  pdf.setFillColor(200, 200, 200)
  columns.forEach((col, i) => {
    pdf.rect(margin + i * colWidth, yPosition, colWidth, rowHeight, 'F')
    pdf.text(col, margin + i * colWidth + 2, yPosition + rowHeight - 2)
  })
  yPosition += rowHeight

  // Table data
  pdf.setFont('helvetica', 'normal')
  rows.forEach((row) => {
    if (yPosition + rowHeight > pageHeight - margin) {
      pdf.addPage()
      yPosition = margin
    }
    row.forEach((cell, i) => {
      pdf.rect(margin + i * colWidth, yPosition, colWidth, rowHeight)
      pdf.text(cell, margin + i * colWidth + 2, yPosition + rowHeight - 2)
    })
    yPosition += rowHeight
  })

  // Add watermark
  addWatermark(pdf, watermark)

  return pdf
}
