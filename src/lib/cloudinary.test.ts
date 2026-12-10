import { describe, expect, it } from 'vitest'
import { optimizeImage } from '@/lib/cloudinary'

describe('optimizeImage', () => {
  it('adds format, quality and a width limit to Cloudinary images', () => {
    expect(optimizeImage('https://res.cloudinary.com/x/image/upload/v1/a.jpg', 400)).toBe(
      'https://res.cloudinary.com/x/image/upload/f_auto,q_auto,c_limit,w_800/v1/a.jpg',
    )
  })

  it('leaves other images and already-transformed ones alone', () => {
    expect(optimizeImage('https://example.com/a.jpg', 400)).toBe('https://example.com/a.jpg')
    const done = 'https://res.cloudinary.com/x/image/upload/w_100/v1/a.jpg'
    expect(optimizeImage(done, 400)).toBe(done)
  })
})
