import { apiFetch } from '@/api/client'
import { CommentSchema, paginatedSchema, type Comment, type Paginated } from '@/api/schemas'

const CommentPageSchema = paginatedSchema(CommentSchema)

export function getComments(
  postId: number,
  page = 1,
  signal?: AbortSignal,
): Promise<Paginated<Comment>> {
  return apiFetch('comments/', { query: { post: postId, page }, schema: CommentPageSchema, signal })
}

export function createComment(postId: number, content: string): Promise<Comment> {
  return apiFetch('comments/', {
    method: 'POST',
    body: { post: postId, content },
    schema: CommentSchema,
  })
}

export function updateComment(id: number, content: string): Promise<Comment> {
  return apiFetch(`comments/${id}/`, { method: 'PATCH', body: { content }, schema: CommentSchema })
}

export function deleteComment(id: number): Promise<void> {
  return apiFetch(`comments/${id}/`, { method: 'DELETE' })
}
