import { describe, expect, it } from 'vitest'
import { checkImage } from '@/lib/imageFile'

const size = (width: number, height: number) => () => Promise.resolve({ width, height })
const broken = () => Promise.reject(new Error('nope'))
const file = (type: string, bytes = 1000) => new File([new Uint8Array(bytes)], 'x', { type })

describe('checkImage', () => {
  it('accepts a normal photo', async () => {
    expect(await checkImage(file('image/jpeg'), size(1200, 800))).toBeNull()
  })

  it('refuses files that are not images', async () => {
    expect(await checkImage(file('application/pdf'), size(1, 1))).toMatch(/Choose an image/)
  })

  it('refuses images over 2MB, saying how big they are', async () => {
    expect(await checkImage(file('image/png', 3 * 1024 * 1024), size(1, 1))).toMatch(
      /That image is 3.0MB/,
    )
  })

  it('refuses images wider or taller than 4096px', async () => {
    expect(await checkImage(file('image/png'), size(5000, 3000))).toMatch(/5000×3000px/)
  })

  it('explains when the image cannot be read', async () => {
    expect(await checkImage(file('image/png'), broken)).toMatch(/couldn't read/)
  })
})
