import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query'
import { createPost, deletePost, updatePost } from '@/api/posts'
import type { Paginated, Post } from '@/api/schemas'
import { updatePostEverywhere } from '@/lib/postCache'
import { queryKeys } from '@/lib/queryKeys'

type Input = { title: string; caption: string; image: File | null }
type WithProgress = { values: Input; onProgress: (fraction: number) => void }

export function useCreatePost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ values, onProgress }: WithProgress) =>
      createPost(
        { title: values.title, caption: values.caption, image: values.image as File },
        { onUploadProgress: onProgress },
      ),
    onSuccess: async (post) => {
      queryClient.setQueryData(queryKeys.post(post.id), post)
      // Lists (feed, profile…) fetch again so the new post shows at the top
      await queryClient.invalidateQueries({ queryKey: ['posts', 'list'] })
      await queryClient.invalidateQueries({ queryKey: ['profiles'] })
    },
  })
}

export function useUpdatePost(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ values, onProgress }: WithProgress) =>
      updatePost(
        id,
        { title: values.title, caption: values.caption, image: values.image ?? undefined },
        { onUploadProgress: onProgress },
      ),
    onSuccess: (post) => updatePostEverywhere(queryClient, id, () => post),
  })
}

export function useDeletePost() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deletePost(id),
    onSuccess: async (_, id) => {
      queryClient.setQueriesData<InfiniteData<Paginated<Post>>>(
        { queryKey: ['posts', 'list'] },
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              count: page.results.some((post) => post.id === id) ? page.count - 1 : page.count,
              results: page.results.filter((post) => post.id !== id),
            })),
          },
      )
      queryClient.removeQueries({ queryKey: queryKeys.post(id) })
      await queryClient.invalidateQueries({ queryKey: ['profiles'] })
    },
  })
}
