const { google } = require('googleapis')
const { Readable } = require('stream')

function getAuthClient() {
  const json = process.env.GDRIVE_SERVICE_ACCOUNT_JSON
  if (!json) return null
  let creds
  try {
    creds = JSON.parse(json)
  } catch (e) {
    try { creds = require(process.env.GDRIVE_CREDENTIALS_PATH) } catch (e2) { return null }
  }
  const jwtClient = new google.auth.JWT(
    creds.client_email,
    null,
    creds.private_key,
    ['https://www.googleapis.com/auth/drive.file']
  )
  return jwtClient
}

async function uploadBufferToDrive(filename, buffer, mimeType, folderId) {
  const auth = getAuthClient()
  if (!auth) throw new Error('GDrive credentials not provided')
  const drive = google.drive({ version: 'v3', auth })
  const stream = Readable.from(buffer)
  const res = await drive.files.create({
    requestBody: {
      name: filename,
      mimeType,
      parents: folderId ? [folderId] : undefined
    },
    media: { mimeType, body: stream }
  })
  return res.data
}

module.exports = { uploadBufferToDrive }
