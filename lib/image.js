const sharp = require('sharp')
const fs = require('fs')

async function compressImage(srcPath, destPath) {
  await sharp(srcPath)
    .resize({ width: 1600, withoutEnlargement: true })
    .jpeg({ quality: 70 })
    .toFile(destPath)
  // remove original if different
  if (srcPath !== destPath) fs.unlinkSync(srcPath)
}

module.exports = { compressImage }
