import { apiFetch } from '@/api/client'
import { paginatedSchema, PostSchema, type Paginated, type Post } from '@/api/schemas'

const PostPageSchema = paginatedSchema(PostSchema)

export type PostFilters = {
  page?: number
  /** "latest" (default) or "popular" (most liked first) */
  sort?: 'latest' | 'popular'
  /** Matches usernames, titles and captions */
  search?: string
  /** Only posts by this profile */
  profileId?: number
  /** Only posts by people this profile follows */
  followedByProfileId?: number
  /** Only posts this profile has liked */
  likedByProfileId?: number
  /** Only posts by members of this house */
  houseId?: number
}

/** Turns friendly filter names into the Django query parameters */
export function postFiltersToQuery(filters: PostFilters) {
  return {
    page: filters.page,
    ordering: filters.sort === 'popular' ? '-likes_count' : undefined,
    search: filters.search,
    owner__profile: filters.profileId,
    owner__followed__owner__profile: filters.followedByProfileId,
    post_likes__owner__profile: filters.likedByProfileId,
    owner__profile__house: filters.houseId,
  }
}

export function getPosts(
  filters: PostFilters = {},
  signal?: AbortSignal,
): Promise<Paginated<Post>> {
  return apiFetch('posts/', { query: postFiltersToQuery(filters), schema: PostPageSchema, signal })
}

export function getPost(id: number, signal?: AbortSignal): Promise<Post> {
  return apiFetch(`posts/${id}/`, { schema: PostSchema, signal })
}

export type PostInput = { image?: File; caption: string; title?: string }

function toFormData(input: PostInput): FormData {
  const form = new FormData()
  form.append('caption', input.caption)
  if (input.title !== undefined) form.append('title', input.title)
  if (input.image) form.append('image', input.image)
  return form
}

type Progress = { onUploadProgress?: (fraction: number) => void }

export function createPost(
  input: PostInput & { image: File },
  { onUploadProgress }: Progress = {},
): Promise<Post> {
  return apiFetch('posts/', {
    method: 'POST',
    body: toFormData(input),
    schema: PostSchema,
    onUploadProgress,
  })
}

export function updatePost(
  id: number,
  input: PostInput,
  { onUploadProgress }: Progress = {},
): Promise<Post> {
  return apiFetch(`posts/${id}/`, {
    method: 'PUT',
    body: toFormData(input),
    schema: PostSchema,
    onUploadProgress,
  })
}

export function deletePost(id: number): Promise<void> {
  return apiFetch(`posts/${id}/`, { method: 'DELETE' })
}
