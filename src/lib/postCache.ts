import type { InfiniteData, QueryClient } from '@tanstack/react-query'
import type { Paginated, Post } from '@/api/schemas'

type PostCacheEntry = Post | InfiniteData<Paginated<Post>> | Paginated<Post>

function isInfinite(data: PostCacheEntry): data is InfiniteData<Paginated<Post>> {
  return 'pages' in data
}
function isPage(data: PostCacheEntry): data is Paginated<Post> {
  return 'results' in data
}

/**
 * Changes one post everywhere it's cached at once: the feed, Liked, Following,
 * profile lists and the post page. Used for instant likes and comment counts.
 */
export function updatePostEverywhere(
  queryClient: QueryClient,
  postId: number,
  update: (post: Post) => Post,
) {
  const apply = (post: Post) => (post.id === postId ? update(post) : post)
  queryClient.setQueriesData<PostCacheEntry>({ queryKey: ['posts'] }, (data) => {
    if (!data) return data
    if (isInfinite(data)) {
      return {
        ...data,
        pages: data.pages.map((page) => ({ ...page, results: page.results.map(apply) })),
      }
    }
    if (isPage(data)) return { ...data, results: data.results.map(apply) }
    return apply(data)
  })
}
