import { useLocation, useNavigate } from 'react-router'
import type { Profile } from '@/api/schemas'
import { Button } from '@/components/ui/Button'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useFollow } from '@/hooks/useFollow'
import { paths } from '@/lib/paths'
import type { FromState } from '@/lib/redirect'

/**
 * Follow / Following. Hidden on your own profile; signed-out visitors are sent
 * to sign in and brought back.
 */
export function FollowButton({ profile, size = 'sm' }: { profile: Profile; size?: 'sm' | 'md' }) {
  const { isSignedIn } = useCurrentUser()
  const follow = useFollow()
  const navigate = useNavigate()
  const location = useLocation()

  if (profile.is_owner) return null
  const following = profile.following_id !== null
  const name = profile.display_name || profile.owner

  function onClick() {
    if (follow.isPending) return
    if (!isSignedIn) {
      const state: FromState = {
        from: { pathname: location.pathname, search: location.search, hash: location.hash },
      }
      void navigate(paths.signIn, { state })
      return
    }
    follow.mutate(profile)
  }

  return (
    <Button
      variant={following ? 'ghost' : 'primary'}
      size={size}
      aria-pressed={following}
      aria-label={following ? `Following ${name}. Unfollow` : `Follow ${name}`}
      onClick={onClick}
      className="group min-w-28"
    >
      {following ? (
        <>
          <span className="group-hover:hidden">Following</span>
          <span className="hidden group-hover:inline">Unfollow</span>
        </>
      ) : (
        'Follow'
      )}
    </Button>
  )
}
