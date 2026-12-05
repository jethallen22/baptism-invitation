// Downscales photos in the browser so phone pictures fit the storage bucket limit.
// PNG/SVG pass through untouched: QR codes and graphics must stay lossless.
export async function resizeImage(file, { maxSide = 2000, quality = 0.85 } = {}) {
  if (!['image/jpeg', 'image/webp'].includes(file.type)) return file
  const bitmap = await createImageBitmap(file) // applies EXIF rotation in current browsers
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  if (scale === 1) {
    bitmap.close()
    return file
  }
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not resize the image.'))), 'image/jpeg', quality),
  )
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' })
}
