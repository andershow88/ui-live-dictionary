import { createId } from '@/lib/storage'
import { LIMITS } from './protocol'
import type { ImageMediaType, StoredImage } from './types'

/**
 * Turns a pasted, dropped or chosen picture into what the API accepts: PNG, JPEG, WebP or GIF, within the
 * size limits. A picture that is already fine is sent as it is; a larger one is scaled down in the browser.
 */
const ACCEPTED: readonly ImageMediaType[] = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
export const ACCEPTED_IMAGES = ACCEPTED.join(',')
/**
 * Longest edge after scaling: what the newer models look at without scaling it down again. The API takes more than 20
 * images in one request only while none is larger than 3,000 px, and a conversation can hold more than 20.
 */
const MAX_EDGE = 2576

export type ImageProblem = 'type' | 'unreadable' | 'too-large'

export class ImageError extends Error {
  readonly problem: ImageProblem

  constructor(problem: ImageProblem) {
    super(problem)
    this.problem = problem
  }
}

const base64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ''))
    reader.onerror = () => reject(new ImageError('unreadable'))
    reader.readAsDataURL(blob)
  })

async function decode(blob: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; release: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob)
      return { source: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() }
    } catch {
      /* fall back to an <img> element */
    }
  }
  const url = URL.createObjectURL(blob)
  try {
    const image = new Image()
    image.decoding = 'async'
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve()
      image.onerror = () => reject(new ImageError('unreadable'))
      image.src = url
    })
    return { source: image, width: image.naturalWidth, height: image.naturalHeight, release: () => URL.revokeObjectURL(url) }
  } catch (error) {
    URL.revokeObjectURL(url)
    throw error instanceof ImageError ? error : new ImageError('unreadable')
  }
}

const encode = (canvas: HTMLCanvasElement, type: ImageMediaType, quality?: number) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))

export async function prepareImage(file: Blob, name = ''): Promise<StoredImage> {
  const type = file.type as ImageMediaType
  if (!ACCEPTED.includes(type)) throw new ImageError('type')
  const picture = await decode(file)
  try {
    if (!picture.width || !picture.height) throw new ImageError('unreadable')
    const fits = Math.max(picture.width, picture.height) <= MAX_EDGE && file.size <= LIMITS.imageBytes
    if (fits) return { id: createId('image'), mediaType: type, data: await base64(file), name, width: picture.width, height: picture.height }

    let scale = Math.min(1, MAX_EDGE / Math.max(picture.width, picture.height))
    for (let attempt = 0; attempt < 6; attempt++) {
      const width = Math.max(1, Math.round(picture.width * scale))
      const height = Math.max(1, Math.round(picture.height * scale))
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const context = canvas.getContext('2d')
      if (!context) throw new ImageError('unreadable')
      context.imageSmoothingQuality = 'high'
      context.drawImage(picture.source, 0, 0, width, height)
      // PNG keeps interface text sharp; JPEG is the fallback when the PNG is still too large.
      for (const [format, quality] of [['image/png', undefined], ['image/jpeg', 0.9]] as const) {
        const blob = await encode(canvas, format, quality)
        if (blob && blob.type === format && blob.size <= LIMITS.imageBytes) return { id: createId('image'), mediaType: format, data: await base64(blob), name, width, height }
      }
      scale *= 0.75
    }
    throw new ImageError('too-large')
  } finally {
    picture.release()
  }
}

export const imageUrl = (image: Pick<StoredImage, 'mediaType' | 'data'>) => `data:${image.mediaType};base64,${image.data}`
