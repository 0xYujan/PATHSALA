const LONGEST_SIDE = 2000

// Photos from a phone are several MB, and can contain the place where they were taken.
// Drawing the picture again makes it small and leaves that out.
export default async function shrink(file) {
  const photo = file.type === 'image/jpeg'
  if (!photo && file.type !== 'image/png') return file
  try {
    const picture = await createImageBitmap(file)
    const scale = Math.min(1, LONGEST_SIDE / Math.max(picture.width, picture.height))
    if (!photo && scale === 1 && file.size < 1024 * 1024) return file
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(picture.width * scale)
    canvas.height = Math.round(picture.height * scale)
    const context = canvas.getContext('2d')
    context.imageSmoothingQuality = 'high'
    context.drawImage(picture, 0, 0, canvas.width, canvas.height)
    // WebP keeps clear backgrounds. A browser that cannot make it gives a PNG instead.
    const blob = await new Promise((done) => canvas.toBlob(done, photo ? 'image/jpeg' : 'image/webp', 0.86))
    if (!blob || (!photo && blob.size > file.size)) return file
    const name = blob.type === 'image/webp' ? file.name.replace(/\.png$/i, '.webp') : file.name
    return new File([blob], name, { type: blob.type })
  } catch {
    return file // The server explains what is wrong with it.
  }
}
