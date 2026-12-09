import { apiFetch } from '@/api/client'
import { paginatedSchema, ProfileSchema, type Paginated, type Profile } from '@/api/schemas'

const ProfilePageSchema = paginatedSchema(ProfileSchema)

export type ProfileFilters = {
  page?: number
  sort?: 'newest' | 'most-followed'
  /** Only profiles that this profile follows */
  followedByProfileId?: number
}

export function getProfiles(
  filters: ProfileFilters = {},
  signal?: AbortSignal,
): Promise<Paginated<Profile>> {
  return apiFetch('profiles/', {
    query: {
      page: filters.page,
      ordering: filters.sort === 'most-followed' ? '-followers_count' : undefined,
      owner__followed__owner__profile: filters.followedByProfileId,
    },
    schema: ProfilePageSchema,
    signal,
  })
}

export function getProfile(id: number, signal?: AbortSignal): Promise<Profile> {
  return apiFetch(`profiles/${id}/`, { schema: ProfileSchema, signal })
}

export type ProfileInput = {
  display_name?: string
  bio?: string
  /** House id, or null to leave all houses */
  house?: number | null
  profile_image?: File
}

export function updateProfile(id: number, input: ProfileInput): Promise<Profile> {
  const form = new FormData()
  if (input.display_name !== undefined) form.append('display_name', input.display_name)
  if (input.bio !== undefined) form.append('bio', input.bio)
  if (input.house !== undefined)
    form.append('house', input.house === null ? '' : String(input.house))
  if (input.profile_image) form.append('profile_image', input.profile_image)
  return apiFetch(`profiles/${id}/`, { method: 'PATCH', body: form, schema: ProfileSchema })
}
