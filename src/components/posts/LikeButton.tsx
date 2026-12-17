import { useLocation, useNavigate } from 'react-router'
import type { Post } from '@/api/schemas'
import { pillClasses } from '@/components/posts/ActionPill'
import { HeartIcon } from '@/components/ui/icons'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useLikePost } from '@/hooks/useLikePost'
import { cn } from '@/lib/cn'
import { formatCount } from '@/lib/formatCount'
import { paths } from '@/lib/paths'
import type { FromState } from '@/lib/redirect'

type Variant = 'pill' | 'compact'

const variants: Record<Variant, string> = {
  pill: pillClasses,
  compact:
    'relative z-10 -my-1 -ml-1.5 inline-flex items-center gap-1 rounded-full px-1.5 py-1 pointer-coarse:-my-3 pointer-coarse:px-3 pointer-coarse:py-3 text-caption text-fg-secondary transition hover:text-fg focus-visible:outline-2 focus-visible:outline-ember aria-disabled:cursor-not-allowed',
}

/**
 * The heart. Signed-out visitors are sent to sign in (and back here afterwards).
 * You can't like your own post; the button stays visible and says why.
 */
export function LikeButton({ post, variant = 'compact' }: { post: Post; variant?: Variant }) {
  const { isSignedIn } = useCurrentUser()
  const like = useLikePost()
  const navigate = useNavigate()
  const location = useLocation()

  const liked = post.like_id !== null
  const ownPost = post.is_owner
  const label = ownPost
    ? `${formatCount(post.likes_count)} likes. You can't like your own post`
    : liked
      ? `Unlike. ${formatCount(post.likes_count)} likes`
      : `Like. ${formatCount(post.likes_count)} likes`

  function onClick() {
    if (ownPost || like.isPending) return
    if (!isSignedIn) {
      const state: FromState = {
        from: { pathname: location.pathname, search: location.search, hash: location.hash },
      }
      void navigate(paths.signIn, { state })
      return
    }
    like.mutate(post)
  }

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={ownPost ? undefined : liked}
      aria-disabled={ownPost || undefined}
      title={ownPost ? "You can't like your own post" : undefined}
      onClick={onClick}
      className={variants[variant]}
    >
      <HeartIcon
        // A new key restarts the little "pop" each time you like
        key={liked ? 'liked' : 'not-liked'}
        aria-hidden
        strokeWidth={1.8}
        className={cn(
          variant === 'pill' ? 'size-4.5' : 'size-4',
          liked && 'fill-ember text-ember motion-safe:animate-[like-pop_320ms_ease-out]',
        )}
      />
      <span aria-hidden>{formatCount(post.likes_count)}</span>
    </button>
  )
}
