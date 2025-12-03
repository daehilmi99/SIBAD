import imageCompression from 'browser-image-compression'

export async function compressImageFile(file: File, maxSizeMB = 0.3, maxWidthOrHeight = 1600) {
  const options = { maxSizeMB, maxWidthOrHeight, useWebWorker: true, fileType: 'image/jpeg' }
  return await imageCompression(file, options)
}

export function blobToFile(blob: Blob, filename: string) {
  return new File([blob], filename, { type: blob.type })
}
