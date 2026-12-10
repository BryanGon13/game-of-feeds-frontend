import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { PageLoader } from '@/components/layout/PageLoader'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { paths } from '@/lib/paths'
import { redirectTarget, type FromState } from '@/lib/redirect'

/**
 * Wraps pages that need an account. Signed-out visitors go to sign in,
 * and we remember where they were going so we can send them back afterwards.
 */
export function RequireAuth() {
  const { isLoading, isSignedIn } = useCurrentUser()
  const location = useLocation()
  // Remember if they were signed in on this page (React's "adjust state while rendering" pattern)
  const [wasSignedIn, setWasSignedIn] = useState(isSignedIn)
  if (isSignedIn && !wasSignedIn) setWasSignedIn(true)

  if (isLoading) return <PageLoader />
  // They just logged out here: go to the feed, not the sign-in page
  if (!isSignedIn && wasSignedIn) return <Navigate to={paths.home} replace />
  if (!isSignedIn) {
    const state: FromState = {
      from: { pathname: location.pathname, search: location.search, hash: location.hash },
    }
    return <Navigate to={paths.signIn} replace state={state} />
  }
  return <Outlet />
}

/** Wraps sign in and sign up. If you're already signed in, there's nothing to do there. */
export function RedirectIfSignedIn() {
  const { isLoading, isSignedIn } = useCurrentUser()
  const location = useLocation()

  if (isLoading) return <PageLoader />
  if (isSignedIn) return <Navigate to={redirectTarget(location.state)} replace />
  return <Outlet />
}
