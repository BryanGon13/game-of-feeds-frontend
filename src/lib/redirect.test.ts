import { describe, expect, it } from 'vitest'
import { redirectTarget } from '@/lib/redirect'

describe('redirectTarget', () => {
  it('returns the page they were trying to open, with its query and hash', () => {
    expect(redirectTarget({ from: { pathname: '/liked', search: '?page=2', hash: '#top' } })).toBe(
      '/liked?page=2#top',
    )
  })

  it.each([
    ['nothing saved', null],
    ['an empty state', {}],
    ['another website', { from: { pathname: '//evil.com', search: '', hash: '' } }],
    ['the sign-in page itself', { from: { pathname: '/signin', search: '', hash: '' } }],
  ])('falls back to the feed for %s', (_, state) => {
    expect(redirectTarget(state)).toBe('/')
  })
})
