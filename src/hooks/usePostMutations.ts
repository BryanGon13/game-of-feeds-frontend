import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPost } from '@/api/posts'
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
