const AWS = require('aws-sdk')
const fs = require('fs')
const path = require('path')

const bucket = process.env.S3_BUCKET
const region = process.env.S3_REGION || 'us-east-1'

let s3 = null
if (bucket) {
  AWS.config.update({
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    region
  })
  s3 = new AWS.S3()
}

async function uploadFileToS3(localPath, key) {
  if (!s3) throw new Error('S3 not configured')
  const Body = fs.createReadStream(localPath)
  const params = { Bucket: bucket, Key: key, Body, ACL: 'private' }
  return new Promise((resolve, reject) => {
    s3.upload(params, (err, data) => {
      if (err) return reject(err)
      resolve(data.Location)
    })
  })
}

module.exports = { uploadFileToS3 }
