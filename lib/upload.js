const multer = require('multer')
const fs = require('fs')
const path = require('path')

const uploadDir = path.join(process.cwd(), 'public', 'uploads')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    // we'll set final names in handler; keep unique temp name
    const ext = file.originalname.split('.').pop()
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`)
  }
})

const upload = multer({ storage })

module.exports = upload
