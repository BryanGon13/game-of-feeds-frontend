import { Link } from 'react-router'
import type { Post } from '@/api/schemas'
import { postAlt } from '@/components/posts/postLayout'
import { FollowButton } from '@/components/profile/FollowButton'
import { GlassPanel } from '@/components/ui/GlassPanel'
import { Skeleton } from '@/components/ui/Skeleton'
import { useInfinitePosts } from '@/hooks/usePosts'
import { useProfile } from '@/hooks/useProfile'
import { optimizeImage } from '@/lib/cloudinary'
import { paths } from '@/lib/paths'

/** Four more posts by the same person, and a way to their profile */
export function MoreFromAuthor({ post }: { post: Post }) {
  const { posts, isPending } = useInfinitePosts({ profileId: post.profile_id })
  // The author's profile knows whether I follow them (posts don't)
  const { data: author } = useProfile(post.is_owner ? null : post.profile_id)
  const others = posts.filter((other) => other.id !== post.id).slice(0, 4)

  if (!isPending && others.length === 0) return null

  return (
    <GlassPanel className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-h3 text-fg">
          More from{' '}
          <Link
            to={paths.profile(post.profile_id)}
            className="hover:text-gold focus-visible:outline-2 focus-visible:outline-ember"
          >
            {post.owner}
          </Link>
        </h2>
        {author && <FollowButton profile={author} />}
      </div>
      <ul className="grid grid-cols-2 gap-3">
        {isPending
          ? [0, 1, 2, 3].map((key) => (
              <li key={key}>
                <Skeleton className="aspect-square rounded-xl" />
              </li>
            ))
          : others.map((other) => (
              <li key={other.id}>
                <Link
                  to={paths.post(other.id)}
                  className="block overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
                >
                  <img
                    src={optimizeImage(other.image, 200)}
                    alt={postAlt(other)}
                    loading="lazy"
                    className="aspect-square w-full object-cover transition duration-300 hover:scale-105 motion-reduce:transition-none"
                  />
                </Link>
              </li>
            ))}
      </ul>
    </GlassPanel>
  )
}
