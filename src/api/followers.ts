import { apiFetch } from '@/api/client'
import { FollowerSchema, type Follower } from '@/api/schemas'

/**
 * Follow a user. The API expects the *user* id; in this app every profile
 * is created together with its user, so a profile's id is its user's id.
 */
export function followUser(userId: number): Promise<Follower> {
  return apiFetch('followers/', {
    method: 'POST',
    body: { followed: userId },
    schema: FollowerSchema,
  })
}

/** `followingId` is the profile's `following_id` */
export function unfollowUser(followingId: number): Promise<void> {
  return apiFetch(`followers/${followingId}/`, { method: 'DELETE' })
}
