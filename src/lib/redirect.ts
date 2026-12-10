import type { Location } from 'react-router'
import { paths } from '@/lib/paths'

/** What we remember in the router state when sending someone to sign in */
export type FromState = { from?: Pick<Location, 'pathname' | 'search' | 'hash'> }

/**
 * Where to go after signing in: the page they were trying to open, or the feed.
 * Only addresses inside this site are allowed ("/liked" yes, "//evil.com" no).
 */
export function redirectTarget(state: unknown): string {
  const from = (state as FromState | null)?.from
  if (!from || typeof from.pathname !== 'string') return paths.home
  const target = `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`
  const isInternal = target.startsWith('/') && !target.startsWith('//')
  const isAuthPage = from.pathname === paths.signIn || from.pathname === paths.signUp
  return isInternal && !isAuthPage ? target : paths.home
}
