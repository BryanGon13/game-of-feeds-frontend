import { apiFetch } from '@/api/client'
import { LikeSchema, type Like } from '@/api/schemas'

export function likePost(postId: number): Promise<Like> {
  return apiFetch('likes/', { method: 'POST', body: { post: postId }, schema: LikeSchema })
}

/** `likeId` is the post's `like_id` */
export function unlikePost(likeId: number): Promise<void> {
  return apiFetch(`likes/${likeId}/`, { method: 'DELETE' })
}
