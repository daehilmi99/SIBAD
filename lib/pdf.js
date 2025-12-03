const PDFDocument = require('pdfkit')
const fs = require('fs')

function imageToPdf(imagePath, destPdfPath) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ autoFirstPage: false })
    const stream = fs.createWriteStream(destPdfPath)
    doc.pipe(stream)
    const img = doc.openImage(imagePath)
    doc.addPage({ size: [img.width, img.height] })
    doc.image(imagePath, 0, 0)
    doc.end()
    stream.on('finish', () => resolve(destPdfPath))
    stream.on('error', reject)
  })
}

module.exports = { imageToPdf }
