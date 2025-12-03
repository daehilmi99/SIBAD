const cloudinary = require('cloudinary').v2

// Configure from CLOUDINARY_URL or individual env vars
if (process.env.CLOUDINARY_URL) {
  cloudinary.config({ cloudinary_url: process.env.CLOUDINARY_URL })
} else if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  })
}

async function uploadFile(localPath, folder = 'sibad/uploads') {
  if (!cloudinary.config().cloud_name) throw new Error('Cloudinary not configured')
  const res = await cloudinary.uploader.upload(localPath, { folder, use_filename: true, unique_filename: false })
  return res.secure_url
}

module.exports = { uploadFile }
const cloudinary = require('cloudinary').v2

if (process.env.CLOUDINARY_URL) {
  cloudinary.config({ secure: true })
} else if (process.env.CLOUDINARY_CLOUD_NAME) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  })
}

async function uploadLocalFile(localPath, publicId) {
  if (!cloudinary.config().cloud_name) throw new Error('Cloudinary not configured')
  const opts = { resource_type: 'auto' }
  if (publicId) opts.public_id = publicId
  const res = await cloudinary.uploader.upload(localPath, opts)
  return res.secure_url
}

module.exports = { uploadLocalFile }
