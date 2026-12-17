import { z } from 'zod'

/**
 * What each piece of data from the Django API looks like.
 * Every response is checked against these, and the TypeScript types
 * below are generated from them, so the two can never drift apart.
 */

/** Django REST Framework wraps lists like this */
export function paginatedSchema<T extends z.ZodType>(item: T) {
  return z.object({
    count: z.number(),
    next: z.string().nullable(),
    previous: z.string().nullable(),
    results: z.array(item),
  })
}
export type Paginated<T> = {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}

export const UserSchema = z.object({
  pk: z.number(),
  username: z.string(),
  email: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  profile_id: z.number().nullable(),
  profile_image: z.string(),
})
export type User = z.infer<typeof UserSchema>

/** /dj-rest-auth/login/ also returns tokens, but they live in cookies; we only need the user */
export const SignInResponseSchema = z.object({ user: UserSchema })

export const HouseSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  /** Added by the backend "house counts" change; missing on older deploys */
  members_count: z.number().nullish(),
  posts_count: z.number().nullish(),
})
export type House = z.infer<typeof HouseSchema>

export const ProfileSchema = z.object({
  id: z.number(),
  owner: z.string(),
  username: z.string(),
  display_name: z.string(),
  bio: z.string(),
  house: z.number().nullable(),
  /** Missing when the user hasn't picked a house */
  house_name: z.string().nullish(),
  profile_image: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  is_owner: z.boolean(),
  /** The id of my "follow" of this user, or null if I don't follow them */
  following_id: z.number().nullable(),
  posts_count: z.number(),
  followers_count: z.number(),
  following_count: z.number(),
})
export type Profile = z.infer<typeof ProfileSchema>

export const PostSchema = z.object({
  id: z.number(),
  owner: z.string(),
  is_owner: z.boolean(),
  profile_id: z.number(),
  profile_image: z.string(),
  /** The author's house; null/missing when they haven't picked one */
  house_name: z.string().nullish(),
  image: z.string(),
  /** Optional; empty string when the author didn't give one */
  title: z.string().optional(),
  caption: z.string(),
  likes: z.array(z.number()),
  /** The id of my like on this post, or null if I haven't liked it */
  like_id: z.number().nullable(),
  likes_count: z.number(),
  comments_count: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
})
export type Post = z.infer<typeof PostSchema>

export const CommentSchema = z.object({
  id: z.number(),
  owner: z.string(),
  is_owner: z.boolean(),
  profile_id: z.number(),
  profile_image: z.string(),
  post: z.number(),
  content: z.string(),
  /** Already human-friendly, e.g. "2 hours ago" */
  created_at: z.string(),
  updated_at: z.string(),
})
export type Comment = z.infer<typeof CommentSchema>

export const LikeSchema = z.object({
  id: z.number(),
  owner: z.string(),
  post: z.number(),
  created_at: z.string(),
})
export type Like = z.infer<typeof LikeSchema>

export const FollowerSchema = z.object({
  id: z.number(),
  owner: z.string(),
  followed: z.number(),
  followed_name: z.string(),
  created_at: z.string(),
})
export type Follower = z.infer<typeof FollowerSchema>
