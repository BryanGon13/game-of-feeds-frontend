import { Link } from 'react-router'
import type { Post } from '@/api/schemas'
import { Avatar } from '@/components/ui/Avatar'
import { CommentIcon, HeartIcon } from '@/components/ui/icons'
import { Skeleton } from '@/components/ui/Skeleton'
import { optimizeImage } from '@/lib/cloudinary'
import { cn } from '@/lib/cn'
import { formatCount } from '@/lib/formatCount'
import { paths } from '@/lib/paths'
import { postAlt, postShape } from '@/components/posts/postLayout'

/**
 * One post in the feed: the picture, then the author and the like/comment counts.
 * The whole card opens the post; the author's name opens their profile.
 */
export function PostCard({ post, priority = false }: { post: Post; priority?: boolean }) {
  const shape = postShape(post.id)
  return (
    <article className="group relative overflow-hidden rounded-card border border-border-subtle bg-surface transition hover:-translate-y-0.5 hover:border-ember/40 hover:shadow-[0_16px_40px_rgb(0_0_0/0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className={cn('overflow-hidden bg-elevated', shape.className)}>
        <img
          src={optimizeImage(post.image, 480)}
          alt={postAlt(post)}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="size-full object-cover transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      </div>

      <div className="flex items-center gap-2 px-3.5 py-3">
        <Avatar src={post.profile_image} name={post.owner} size="xs" />
        <Link
          to={paths.profile(post.profile_id)}
          className="relative z-10 min-w-0 truncate text-caption text-fg-secondary hover:text-fg focus-visible:outline-2 focus-visible:outline-ember"
        >
          {post.owner}
        </Link>
        <dl className="ml-auto flex shrink-0 items-center gap-3 text-caption text-fg-secondary">
          <div className="flex items-center gap-1">
            <dt className="sr-only">Likes</dt>
            <HeartIcon
              aria-hidden
              strokeWidth={1.8}
              className={cn('size-4', post.like_id !== null && 'fill-ember text-ember')}
            />
            <dd>{formatCount(post.likes_count)}</dd>
          </div>
          <div className="flex items-center gap-1">
            <dt className="sr-only">Comments</dt>
            <CommentIcon aria-hidden strokeWidth={1.8} className="size-4" />
            <dd>{formatCount(post.comments_count)}</dd>
          </div>
        </dl>
      </div>

      {/* Covers the whole card so it's all clickable; the author link sits above it */}
      <Link
        to={paths.post(post.id)}
        aria-label={`Open post: ${postAlt(post)}`}
        className="absolute inset-0 rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
      />
    </article>
  )
}

export function PostCardSkeleton({ index }: { index: number }) {
  return (
    <div className="overflow-hidden rounded-card border border-border-subtle bg-surface">
      <Skeleton className={cn('rounded-none', postShape(index).className)} />
      <div className="flex items-center gap-2 px-3.5 py-3">
        <Skeleton className="size-6 rounded-full" />
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="ml-auto h-3.5 w-16" />
      </div>
    </div>
  )
}
