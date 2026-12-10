import { useEffect, useEffectEvent, useRef, type ReactNode } from 'react'
import { PostCard, PostCardSkeleton } from '@/components/posts/PostCard'
import { toColumns } from '@/components/posts/postLayout'
import { Button } from '@/components/ui/Button'
import { useColumnCount } from '@/hooks/useColumnCount'
import type { useInfinitePosts } from '@/hooks/usePosts'

type PostsQuery = ReturnType<typeof useInfinitePosts>

/** Masonry wall of posts that loads more as you near the bottom */
export function PostGrid({
  query,
  label,
  empty,
}: {
  query: PostsQuery
  /** Names the list for screen readers, e.g. "Latest posts" */
  label: string
  empty: ReactNode
}) {
  const columnCount = useColumnCount()
  const { posts, isPending, isError, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } =
    query

  if (isPending) {
    return (
      <output aria-label="Loading posts" className="flex gap-5">
        {Array.from({ length: columnCount }, (_, column) => (
          <div key={column} className="flex min-w-0 flex-1 flex-col gap-5">
            {[0, 1].map((row) => (
              <PostCardSkeleton key={row} index={column + row * 2} />
            ))}
          </div>
        ))}
      </output>
    )
  }

  if (isError) {
    return (
      <div role="alert" className="flex flex-col items-center gap-4 py-14 text-center">
        <p className="text-body text-fg-secondary">We couldn't load the posts.</p>
        <Button variant="ghost" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )
  }

  if (posts.length === 0) return empty

  return (
    <section aria-label={label}>
      <ul className="flex gap-5">
        {toColumns(posts, columnCount).map((column, index) => (
          // oxlint-disable-next-line no-array-index-key -- columns have no identity besides position
          <li key={index} className="min-w-0 flex-1">
            <ul className="flex flex-col gap-5">
              {column.map((post, row) => (
                <li key={post.id}>
                  <PostCard post={post} priority={row === 0} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      {hasNextPage && (
        <LoadMore loading={isFetchingNextPage} onLoadMore={() => void fetchNextPage()} />
      )}
    </section>
  )
}

/**
 * Loads the next page automatically when it scrolls into view (with some head start).
 * It's also a real button, for keyboards and as a fallback.
 */
function LoadMore({ loading, onLoadMore }: { loading: boolean; onLoadMore: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const loadMore = useEffectEvent(onLoadMore)

  useEffect(() => {
    const element = ref.current
    if (!element || loading || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) loadMore()
      },
      { rootMargin: '800px 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [loading])

  return (
    <div ref={ref} className="flex justify-center pt-8">
      <Button variant="subtle" loading={loading} onClick={onLoadMore}>
        {loading ? 'Loading more…' : 'Load more posts'}
      </Button>
    </div>
  )
}
