type Translate = (english: string, indonesian: string) => string

export const imageAccept = 'image/jpeg,image/png,image/webp,image/gif,image/avif'
export class InvalidImageError extends Error {}

export async function readImage(file: File, t: Translate): Promise<HTMLImageElement> {
  if (!imageAccept.split(',').includes(file.type)) {
    throw new InvalidImageError(t('Choose a JPG, PNG, WebP, GIF, or AVIF image.', 'Pilih gambar JPG, PNG, WebP, GIF, atau AVIF.'))
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new InvalidImageError(t('Choose an image up to 20 MB.', 'Pilih gambar maksimal 20 MB.'))
  }
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    if (!image.naturalWidth || !image.naturalHeight) throw new Error()
    return image
  } catch {
    throw new InvalidImageError(t('This image could not be opened.', 'Gambar ini tidak dapat dibuka.'))
  } finally {
    URL.revokeObjectURL(url)
  }
}

export type Crop = { zoom: number; x: number; y: number }

export function drawImage(image: HTMLImageElement, canvas: HTMLCanvasElement, crop?: Crop) {
  const { naturalWidth: width, naturalHeight: height } = image
  const scale = Math.min(1, 1600 / Math.max(width, height))
  canvas.width = crop ? 320 : Math.max(1, Math.round(width * scale))
  canvas.height = crop ? 320 : Math.max(1, Math.round(height * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas unavailable')
  context.imageSmoothingQuality = 'high'
  if (crop) {
    const size = Math.min(width, height) / crop.zoom
    const left = (width - size) * crop.x / 100
    const top = (height - size) * crop.y / 100
    context.drawImage(image, left, top, size, size, 0, 0, canvas.width, canvas.height)
  } else {
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
  }
}

export async function compressImage(image: HTMLImageElement, crop?: Crop) {
  const canvas = document.createElement('canvas')
  drawImage(image, canvas, crop)
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image conversion failed')), 'image/webp', 0.84)
  })
}
