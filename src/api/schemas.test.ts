import { describe, expect, it } from 'vitest'
import {
  CommentSchema,
  paginatedSchema,
  PostSchema,
  ProfileSchema,
  UserSchema,
} from '@/api/schemas'
import { comments, currentUser, paginated, posts, profile } from '@/test/fixtures'

describe('API schemas', () => {
  it('accept data shaped like the real API', () => {
    expect(UserSchema.parse(currentUser)).toEqual(currentUser)
    expect(ProfileSchema.parse(profile)).toEqual(profile)
    expect(PostSchema.parse(posts[0])).toEqual(posts[0])
    expect(CommentSchema.parse(comments[0])).toEqual(comments[0])
    expect(paginatedSchema(PostSchema).parse(paginated(posts)).results).toHaveLength(posts.length)
  })

  it('accept a profile with no house (the API leaves house_name out)', () => {
    const { house_name: _omitted, ...noHouse } = { ...profile, house: null }
    expect(ProfileSchema.safeParse(noHouse).success).toBe(true)
  })

  it('accept a post without a title (before the backend adds titles)', () => {
    const { title: _omitted, ...noTitle } = posts[0]
    expect(PostSchema.safeParse(noTitle).success).toBe(true)
  })

  it('reject data with a missing or wrong field', () => {
    const { likes_count: _omitted, ...missing } = posts[0]
    expect(PostSchema.safeParse(missing).success).toBe(false)
    expect(PostSchema.safeParse({ ...posts[0], likes_count: '12' }).success).toBe(false)
  })
})
