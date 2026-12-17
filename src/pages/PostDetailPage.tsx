import { PageTitle } from '@/components/layout/PageTitle'
import { Link, useParams } from 'react-router'
import { ApiError } from '@/api/client'
import type { Post } from '@/api/schemas'
import { pillClasses } from '@/components/posts/ActionPill'
import { CommentsSection } from '@/components/comments/CommentsSection'
import { LikeButton } from '@/components/posts/LikeButton'
import { MoreFromAuthor } from '@/components/posts/MoreFromAuthor'
import { PostOwnerMenu } from '@/components/posts/PostOwnerMenu'
import { postAlt } from '@/components/posts/postLayout'
import { ShareButton } from '@/components/posts/ShareButton'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { EmptyState } from '@/components/ui/EmptyState'
import { ChevronLeftIcon, CommentIcon, ImageIcon } from '@/components/ui/icons'
import { Skeleton } from '@/components/ui/Skeleton'
import { usePost } from '@/hooks/usePost'
import { optimizeImage } from '@/lib/cloudinary'
import { formatCount } from '@/lib/formatCount'
import { paths } from '@/lib/paths'

export default function PostDetailPage() {
  const postId = Number(useParams().postId)
  const { data: post, isPending, error, refetch } = usePost(postId)

  const isMissing = !Number.isInteger(postId) || (error instanceof ApiError && error.status === 404)

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <Link
        to={paths.home}
        className="flex w-fit items-center gap-1 rounded-lg text-body-medium text-fg-secondary hover:text-fg focus-visible:outline-2 focus-visible:outline-ember"
      >
        <ChevronLeftIcon aria-hidden className="size-5" />
        Back to feed
      </Link>

      <PageTitle
        title={
          isMissing
            ? 'Post not found'
            : post
              ? post.title?.trim() || `A post by ${post.owner}`
              : undefined
        }
      />
      {isMissing ? (
        <EmptyState
          icon={ImageIcon}
          title="This post is gone"
          action={
            <Link to={paths.home} className={buttonClasses({})}>
              Explore the feed
            </Link>
          }
        >
          It may have been deleted by its author, or the link is wrong.
        </EmptyState>
      ) : error ? (
        <div role="alert" className="flex flex-col items-center gap-4 py-14 text-center">
          <p className="text-body text-fg-secondary">We couldn't load this post.</p>
          <Button variant="ghost" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : isPending ? (
        <PostDetailSkeleton />
      ) : (
        <PostDetail post={post} />
      )}
    </div>
  )
}

function PostDetail({ post }: { post: Post }) {
  const heading = post.title?.trim() || `A post by ${post.owner}`
  const url = `${window.location.origin}${paths.post(post.id)}`

  return (
    <article className="flex flex-col gap-8">
      {/* Cinematic hero: the image, a dark fade, and the title over it */}
      <header className="relative overflow-hidden rounded-panel border border-border-subtle bg-surface">
        <img
          src={optimizeImage(post.image, 1200)}
          alt={postAlt(post)}
          className="max-h-[78vh] min-h-80 w-full object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-base via-base/45 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-5 sm:p-8">
          <h1 className="max-w-3xl text-h1 text-balance text-fg drop-shadow-lg sm:text-display-xl">
            {heading}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-body text-fg-secondary">
            <Avatar src={post.profile_image} name={post.owner} size="sm" />
            <Link
              to={paths.profile(post.profile_id)}
              className="text-body-medium text-fg hover:text-gold focus-visible:outline-2 focus-visible:outline-ember"
            >
              {post.owner}
            </Link>
            {post.house_name && (
              <span className="rounded-full border border-gold/40 px-2.5 py-0.5 text-caption text-gold">
                House {post.house_name}
              </span>
            )}
            <span className="flex items-center gap-3">
              <span aria-hidden>·</span>
              {post.created_at}
            </span>
          </div>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-wrap gap-2.5">
            <LikeButton post={post} variant="pill" />
            <a href="#comments" className={pillClasses}>
              <CommentIcon aria-hidden strokeWidth={1.8} className="size-4.5" />
              {formatCount(post.comments_count)}
              <span className="sr-only">comments</span>
            </a>
            <ShareButton title={heading} url={url} />
            <PostOwnerMenu post={post} />
          </div>

          {post.caption.trim() && (
            <p className="max-w-2xl text-body whitespace-pre-line text-fg-secondary">
              {post.caption}
            </p>
          )}

          <CommentsSection postId={post.id} />
        </div>

        <aside aria-label={`More from ${post.owner}`}>
          <MoreFromAuthor post={post} />
        </aside>
      </div>
    </article>
  )
}

function PostDetailSkeleton() {
  return (
    <output aria-label="Loading post" className="flex flex-col gap-8">
      <Skeleton className="h-[60vh] min-h-80 rounded-panel" />
      <div className="flex gap-2.5">
        <Skeleton className="h-11 w-20 rounded-full" />
        <Skeleton className="h-11 w-20 rounded-full" />
        <Skeleton className="h-11 w-24 rounded-full" />
      </div>
      <Skeleton className="h-4 w-2/3" />
    </output>
  )
}
