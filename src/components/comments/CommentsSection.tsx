import { Link, useLocation } from 'react-router'
import { CommentForm } from '@/components/comments/CommentForm'
import { CommentItem } from '@/components/comments/CommentItem'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { useAddComment, useComments } from '@/hooks/useComments'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { formatCount } from '@/lib/formatCount'
import { paths } from '@/lib/paths'
import type { FromState } from '@/lib/redirect'

export function CommentsSection({ postId }: { postId: number }) {
  const { isSignedIn } = useCurrentUser()
  const location = useLocation()
  const {
    comments,
    total,
    isPending,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useComments(postId)
  const add = useAddComment(postId)
  const from: FromState = {
    from: { pathname: location.pathname, search: location.search, hash: '#comments' },
  }

  return (
    <section
      id="comments"
      aria-labelledby="comments-heading"
      className="flex scroll-mt-24 flex-col gap-5"
    >
      <h2 id="comments-heading" className="text-h2 text-fg">
        Comments{total > 0 && ' '}
        {total > 0 && <span className="text-fg-muted">· {formatCount(total)}</span>}
      </h2>

      {isSignedIn ? (
        <CommentForm label="Add a comment" submitLabel="Post" onSubmit={add.mutateAsync} />
      ) : (
        <p className="rounded-card border border-border-subtle bg-surface px-4 py-3 text-body text-fg-secondary">
          <Link
            to={paths.signIn}
            state={from}
            className="text-gold underline underline-offset-4 hover:text-fg"
          >
            Sign in
          </Link>{' '}
          to join the conversation.
        </p>
      )}

      {isPending ? (
        <output aria-label="Loading comments" className="flex flex-col gap-4">
          {[0, 1].map((key) => (
            <div key={key} className="flex gap-3">
              <Skeleton className="size-8 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3.5 w-32" />
                <Skeleton className="h-3.5 w-3/4" />
              </div>
            </div>
          ))}
        </output>
      ) : isError ? (
        <div role="alert" className="flex items-center gap-3 text-body text-fg-secondary">
          We couldn't load the comments.
          <Button variant="ghost" size="sm" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : comments.length === 0 ? (
        <p className="text-body text-fg-muted">No comments yet. Start the conversation.</p>
      ) : (
        <>
          <ul className="flex flex-col gap-5">
            {comments.map((comment) => (
              <CommentItem key={comment.id} comment={comment} />
            ))}
          </ul>
          {hasNextPage && (
            <Button
              variant="subtle"
              className="self-start"
              loading={isFetchingNextPage}
              onClick={() => void fetchNextPage()}
            >
              {isFetchingNextPage ? 'Loading…' : 'Show more comments'}
            </Button>
          )}
        </>
      )}
    </section>
  )
}
