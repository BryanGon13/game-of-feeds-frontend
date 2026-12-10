import type { PostFilters } from '@/api/posts'

/**
 * The names the data cache stores things under, in one place,
 * so a page that changes data can refresh exactly the right parts.
 */
export const queryKeys = {
  currentUser: ['auth', 'user'] as const,
  profile: (id: number) => ['profiles', id] as const,
  /** Every list of posts starts with 'posts', so they can all be refreshed together */
  posts: (filters: Omit<PostFilters, 'page'> = {}) => ['posts', 'list', filters] as const,
  post: (id: number) => ['posts', 'detail', id] as const,
  comments: (postId: number) => ['comments', postId] as const,
}
