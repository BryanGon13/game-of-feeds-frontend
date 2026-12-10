import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query'
import { createComment, deleteComment, getComments, updateComment } from '@/api/comments'
import type { Comment, Paginated } from '@/api/schemas'
import { nextPageFrom } from '@/hooks/usePosts'
import { updatePostEverywhere } from '@/lib/postCache'
import { queryKeys } from '@/lib/queryKeys'
import { toast } from '@/lib/toast'

type CommentPages = InfiniteData<Paginated<Comment>>

/** A post's comments, newest first, loading more as you scroll */
export function useComments(postId: number) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.comments(postId),
    queryFn: ({ pageParam, signal }) => getComments(postId, pageParam, signal),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPageFrom(lastPage.next),
  })
  return {
    ...query,
    comments: query.data?.pages.flatMap((page) => page.results) ?? [],
    total: query.data?.pages[0]?.count ?? 0,
  }
}

function editComments(
  queryClient: QueryClient,
  postId: number,
  edit: (pages: CommentPages) => CommentPages,
) {
  queryClient.setQueryData<CommentPages>(queryKeys.comments(postId), (data) =>
    data ? edit(data) : data,
  )
}

function changeCount(queryClient: QueryClient, postId: number, by: number) {
  updatePostEverywhere(queryClient, postId, (post) => ({
    ...post,
    comments_count: Math.max(0, post.comments_count + by),
  }))
  editComments(queryClient, postId, (data) => ({
    ...data,
    pages: data.pages.map((page) => ({ ...page, count: Math.max(0, page.count + by) })),
  }))
}

export function useAddComment(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (content: string) => createComment(postId, content),
    onSuccess: (comment) => {
      // Newest first, so it goes at the top
      editComments(queryClient, postId, (data) => ({
        ...data,
        pages: data.pages.map((page, index) =>
          index === 0 ? { ...page, results: [comment, ...page.results] } : page,
        ),
      }))
      changeCount(queryClient, postId, +1)
    },
  })
}

export function useEditComment(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, content }: { id: number; content: string }) => updateComment(id, content),
    onSuccess: (updated) =>
      editComments(queryClient, postId, (data) => ({
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          results: page.results.map((comment) => (comment.id === updated.id ? updated : comment)),
        })),
      })),
  })
}

export function useDeleteComment(postId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteComment(id),
    onSuccess: (_, id) => {
      editComments(queryClient, postId, (data) => ({
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          results: page.results.filter((comment) => comment.id !== id),
        })),
      }))
      changeCount(queryClient, postId, -1)
      toast('Comment deleted')
    },
    onError: () => toast("Couldn't delete that comment. Try again.", { tone: 'error' }),
  })
}
