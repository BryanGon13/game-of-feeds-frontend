import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from '@/api/client'

const GENERIC = 'Something went wrong. Please try again.'

/**
 * Puts Django's error messages where they belong: next to the matching box,
 * or (for errors not tied to a box, like wrong password) in the form's banner.
 * Returns the banner message, or null if every error found a box.
 */
export function applyApiErrors<T extends FieldValues>(
  error: unknown,
  fields: readonly Path<T>[],
  setError: UseFormSetError<T>,
): string | null {
  if (!(error instanceof ApiError)) return GENERIC
  if (error.status >= 500) return 'The server is having a problem. Please try again in a minute.'

  const leftovers: string[] = []
  for (const [field, messages] of Object.entries(error.fieldErrors)) {
    const message = messages.join(' ')
    if ((fields as readonly string[]).includes(field)) {
      setError(field as Path<T>, { type: 'server', message })
    } else {
      leftovers.push(message)
    }
  }
  if (leftovers.length > 0) return leftovers.join(' ')
  return Object.keys(error.fieldErrors).length > 0 ? null : error.message || GENERIC
}
