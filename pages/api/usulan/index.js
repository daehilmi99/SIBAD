export const config = { api: { bodyParser: false } }

const fs = require('fs')
const path = require('path')
const upload = require('../../../lib/upload')
const { compressImage } = require('../../../lib/image')
const { imageToPdf } = require('../../../lib/pdf')
const db = require('../../../lib/db')

function runMiddleware(req, res, fn) {
  return new Promise((resolve, reject) => {
    fn(req, res, (result) => {
      if (result instanceof Error) return reject(result)
      return resolve(result)
    })
  })
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()
  try {
    await runMiddleware(req, res, upload.fields([
      { name: 'ktp' }, { name: 'kk_img' }, { name: 'rumah_front' }, { name: 'rumah_side' }, { name: 'rumah_inside' }
    ]))

    const body = req.body || {}
    const files = req.files || {}
    const { nama, nik, kk, jenis_kelamin, alamat, desa, kecamatan, kabupaten, propinsi } = body
    if (!nama || !nik || !kk) return res.status(400).json({ error: 'missing fields' })

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    const safeBase = `${nama.replace(/\s+/g,'_')}_${nik}_${kk}`

    // KTP
    const ktpFile = files.ktp && files.ktp[0]
    const ktpDest = path.join(uploadsDir, `${safeBase}_ktp.jpg`)
    await compressImage(ktpFile.path, ktpDest)

    // KK convert to PDF
    const kkFile = files.kk_img && files.kk_img[0]
    const kkPdfDest = path.join(uploadsDir, `${safeBase}_kk.pdf`)
    await imageToPdf(kkFile.path, kkPdfDest)

    // rumah images
    const front = files.rumah_front && files.rumah_front[0]
    const side = files.rumah_side && files.rumah_side[0]
    const inside = files.rumah_inside && files.rumah_inside[0]
    const frontDest = path.join(uploadsDir, `${safeBase}_rumah_front.jpg`)
    const sideDest = path.join(uploadsDir, `${safeBase}_rumah_side.jpg`)
    const insideDest = path.join(uploadsDir, `${safeBase}_rumah_inside.jpg`)
    await compressImage(front.path, frontDest)
    await compressImage(side.path, sideDest)
    await compressImage(inside.path, insideDest)

    const created_at = new Date().toISOString()

    // if S3 configured, upload files and use S3 URLs
    let ktpUrl = `/uploads/${path.basename(ktpDest)}`
    let kkPdfUrl = `/uploads/${path.basename(kkPdfDest)}`
    let frontUrl = `/uploads/${path.basename(frontDest)}`
    let sideUrl = `/uploads/${path.basename(sideDest)}`
    let insideUrl = `/uploads/${path.basename(insideDest)}`

    // If Cloudinary configured, upload files there (free tier available)
    if (process.env.CLOUDINARY_URL || process.env.CLOUDINARY_CLOUD_NAME) {
      const { uploadLocalFile } = require('../../../lib/cloudinary')
      const ktpKey = `${safeBase}_ktp`
      const kkKey = `${safeBase}_kk`
      const frontKey = `${safeBase}_rumah_front`
      const sideKey = `${safeBase}_rumah_side`
      const insideKey = `${safeBase}_rumah_inside`
      try {
        ktpUrl = await uploadLocalFile(ktpDest, ktpKey)
        kkPdfUrl = await uploadLocalFile(kkPdfDest, kkKey)
        frontUrl = await uploadLocalFile(frontDest, frontKey)
        sideUrl = await uploadLocalFile(sideDest, sideKey)
        insideUrl = await uploadLocalFile(insideDest, insideKey)
      } catch (e) {
        console.error('Cloudinary upload failed', e)
      }
      // remove local copies
      try { fs.unlinkSync(ktpDest) } catch(e){}
      try { fs.unlinkSync(kkPdfDest) } catch(e){}
      try { fs.unlinkSync(frontDest) } catch(e){}
      try { fs.unlinkSync(sideDest) } catch(e){}
      try { fs.unlinkSync(insideDest) } catch(e){}
    }

    const pembuat = process.env.APP_PEMBUAT || 'H.DAERUBI HILMI,S.Kom'
    const slogan = process.env.APP_SLOGAN || 'Tenang Bae,Aja Risi.'
    await db.run('INSERT INTO usulan (nama, nik, kk, jenis_kelamin, alamat, file_ktp, file_kk_pdf, file_rumah_front, file_rumah_side, file_rumah_inside, desa, kecamatan, kabupaten, propinsi, pembuat, slogan, status, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', [nama, nik, kk, jenis_kelamin, alamat, ktpUrl, kkPdfUrl, frontUrl, sideUrl, insideUrl, desa||'', kecamatan||'', kabupaten||'', propinsi||'', pembuat, slogan, 'pending', created_at])

    res.json({ message: 'Usulan diterima' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'internal' })
  }
}
