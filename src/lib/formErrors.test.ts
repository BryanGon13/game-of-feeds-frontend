import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api/client'
import { applyApiErrors } from '@/lib/formErrors'

describe('applyApiErrors', () => {
  it('puts field errors on their boxes and the rest in the banner', () => {
    const setError = vi.fn<() => void>()
    const error = new ApiError(400, {
      username: ['Taken.'],
      non_field_errors: ['Something else.'],
    })

    expect(applyApiErrors(error, ['username'], setError)).toBe('Something else.')
    expect(setError).toHaveBeenCalledWith('username', { type: 'server', message: 'Taken.' })
  })

  it('returns no banner when every error has a box', () => {
    expect(
      applyApiErrors(
        new ApiError(400, { username: ['Taken.'] }),
        ['username'],
        vi.fn<() => void>(),
      ),
    ).toBe(null)
  })

  it('explains server and network problems', () => {
    expect(applyApiErrors(new ApiError(503, null), [], vi.fn<() => void>())).toMatch(
      /server is having/,
    )
    expect(applyApiErrors(new TypeError('Failed to fetch'), [], vi.fn<() => void>())).toMatch(
      /went wrong/,
    )
  })
})
