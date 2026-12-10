/** The same limits the Django API checks, so we can say no before a slow upload */
export const IMAGE_LIMITS = { maxBytes: 2 * 1024 * 1024, maxSide: 4096 }

/** Reads a picture's width and height in the browser (nothing is uploaded) */
export function readImageSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.addEventListener('load', () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight })
      URL.revokeObjectURL(url)
    })
    image.addEventListener('error', () => {
      reject(new Error('unreadable'))
      URL.revokeObjectURL(url)
    })
    image.src = url
  })
}

function megabytes(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`
}

/** Returns why the file can't be posted, or null if it's fine */
export async function checkImage(
  file: File,
  readSize: typeof readImageSize = readImageSize,
): Promise<string | null> {
  if (!file.type.startsWith('image/')) return 'Choose an image file (JPG, PNG, WebP or GIF).'
  if (file.size > IMAGE_LIMITS.maxBytes) {
    return `That image is ${megabytes(file.size)}. The limit is 2MB, so try a smaller or compressed version.`
  }
  try {
    const { width, height } = await readSize(file)
    if (width > IMAGE_LIMITS.maxSide || height > IMAGE_LIMITS.maxSide) {
      return `That image is ${width}×${height}px. Each side can be at most 4096px.`
    }
  } catch {
    return "We couldn't read that image. Try another one."
  }
  return null
}
