const db = require('../../../lib/db')
const ExcelJS = require('exceljs')
const PDFDocument = require('pdfkit')
const { requireRole } = require('../../../lib/auth')

export default async function handler(req, res) {
  // only admin can download
  const check = requireRole(req, 'admin')
  if (!check.ok) return res.status(check.status).json({ error: check.error })

  const fmt = (req.query.format || 'excel')
  const rows = await db.all('SELECT id,nama,nik,kk,jenis_kelamin,alamat,desa,kecamatan,kabupaten,propinsi,pembuat,slogan,status,created_at FROM usulan ORDER BY id DESC')
  const pembuatGlobal = process.env.APP_PEMBUAT || 'H.DAERUBI HILMI,S.Kom'
  const sloganGlobal = process.env.APP_SLOGAN || 'Tenang Bae,Aja Risi.'

  // generate temporary file and optionally save to Google Drive
  const tmp = require('os').tmpdir()
  const path = require('path')
  const fs = require('fs')
  const { uploadBufferToDrive } = require('../../../lib/drive')
  const driveFolder = process.env.GDRIVE_FOLDER_ID

  if (fmt === 'excel') {
    const wb = new ExcelJS.Workbook()
    const ws = wb.addWorksheet('Usulan')
    // header with pembuat & slogan
    ws.addRow([`Pembuat: ${pembuatGlobal}`])
    ws.addRow([`Slogan: ${sloganGlobal}`])
    ws.addRow([])
    ws.addRow(['ID','Nama','NIK','KK','Jenis Kelamin','Alamat','Desa','Kecamatan','Kabupaten','Propinsi','Status','Created At'])
    rows.forEach(r => ws.addRow([r.id, r.nama, r.nik, r.kk, r.jenis_kelamin, r.alamat, r.desa, r.kecamatan, r.kabupaten, r.propinsi, r.status, r.created_at]))
    const tmpPath = path.join(tmp, `usulan-${Date.now()}.xlsx`)
    await wb.xlsx.writeFile(tmpPath)
    // stream to response
    res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    res.setHeader('Content-Disposition','attachment; filename="usulan.xlsx"')
    const rs = fs.createReadStream(tmpPath)
    rs.pipe(res)
    rs.on('end', async () => {
      // upload to Google Drive if configured
      if (process.env.GDRIVE_SERVICE_ACCOUNT_JSON && driveFolder) {
        const buffer = fs.readFileSync(tmpPath)
        try { await uploadBufferToDrive(`usulan-${Date.now()}.xlsx`, buffer, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', driveFolder) } catch (e) { console.error('GDrive upload failed', e) }
      }
      try { fs.unlinkSync(tmpPath) } catch(e){}
    })
    return
  }

  // PDF export
  const tmpPath = path.join(require('os').tmpdir(), `usulan-${Date.now()}.pdf`)
  await new Promise((resolve, reject) => {
    const doc = new PDFDocument({ autoFirstPage: true })
    const stream = fs.createWriteStream(tmpPath)
    doc.pipe(stream)
    doc.fontSize(14).text('Daftar Usulan', { align: 'center' })
    doc.moveDown()
    doc.fontSize(10).text(`Pembuat: ${pembuatGlobal}`)
    doc.text(`Slogan: ${sloganGlobal}`)
    doc.moveDown()
    rows.forEach(r => {
      doc.text(`${r.id} | ${r.nama} | ${r.nik} | ${r.kk} | ${r.desa} | ${r.kabupaten} | ${r.status}`)
    })
    doc.end()
    stream.on('finish', resolve)
    stream.on('error', reject)
  })
  // stream file as response and upload to drive
  res.setHeader('Content-Type','application/pdf')
  res.setHeader('Content-Disposition','attachment; filename="usulan.pdf"')
  const fs2 = require('fs')
  const rs2 = fs2.createReadStream(tmpPath)
  rs2.pipe(res)
  rs2.on('end', async () => {
    if (process.env.GDRIVE_SERVICE_ACCOUNT_JSON && driveFolder) {
      const buffer = fs2.readFileSync(tmpPath)
      try { await uploadBufferToDrive(`usulan-${Date.now()}.pdf`, buffer, 'application/pdf', driveFolder) } catch (e) { console.error('GDrive upload failed', e) }
    }
    try { fs2.unlinkSync(tmpPath) } catch(e){}
  })
}
