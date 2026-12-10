import { useMutation, useQueryClient } from '@tanstack/react-query'
import { likePost, unlikePost } from '@/api/likes'
import type { Post } from '@/api/schemas'
import { updatePostEverywhere } from '@/lib/postCache'
import { toast } from '@/lib/toast'

/** Stands in for the real like id until the server answers */
const PENDING_LIKE = -1

/**
 * Like or unlike a post. The heart and the count change everywhere straight away
 * (optimistic update); if the server says no, everything goes back and we say so.
 */
export function useLikePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (post: Post) => {
      if (post.like_id !== null) {
        await unlikePost(post.like_id)
        return null
      }
      return likePost(post.id)
    },

    onMutate: async (post) => {
      await queryClient.cancelQueries({ queryKey: ['posts'] })
      const snapshot = queryClient.getQueriesData({ queryKey: ['posts'] })
      const liking = post.like_id === null
      updatePostEverywhere(queryClient, post.id, (cached) => ({
        ...cached,
        like_id: liking ? PENDING_LIKE : null,
        likes_count: Math.max(0, cached.likes_count + (liking ? 1 : -1)),
      }))
      return { snapshot }
    },

    onSuccess: (like, post) => {
      if (like)
        updatePostEverywhere(queryClient, post.id, (cached) => ({ ...cached, like_id: like.id }))
    },

    onError: (_error, post, context) => {
      for (const [key, data] of context?.snapshot ?? []) queryClient.setQueryData(key, data)
      toast(
        post.like_id === null
          ? "Couldn't like that post. Try again."
          : "Couldn't remove your like.",
        { tone: 'error' },
      )
    },

    // Other lists (e.g. Liked) refresh next time they're opened, not under your finger
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['posts'], refetchType: 'none' }),
  })
}
