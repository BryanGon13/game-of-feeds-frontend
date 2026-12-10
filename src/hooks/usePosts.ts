import { useInfiniteQuery } from '@tanstack/react-query'
import { getPosts, type PostFilters } from '@/api/posts'
import { queryKeys } from '@/lib/queryKeys'

/** Reads "?page=3" out of Django's `next` link; null when there are no more pages */
export function nextPageFrom(next: string | null): number | null {
  if (!next) return null
  const page = new URL(next, 'http://x').searchParams.get('page')
  return page ? Number(page) : null
}

/**
 * A list of posts that loads page by page as you scroll.
 * `posts` is every page joined together.
 */
export function useInfinitePosts(
  filters: Omit<PostFilters, 'page'> = {},
  { enabled = true }: { enabled?: boolean } = {},
) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.posts(filters),
    queryFn: ({ pageParam, signal }) => getPosts({ ...filters, page: pageParam }, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPageFrom(lastPage.next),
    enabled,
  })
  return {
    ...query,
    posts: query.data?.pages.flatMap((page) => page.results) ?? [],
    total: query.data?.pages[0]?.count ?? 0,
  }
}
