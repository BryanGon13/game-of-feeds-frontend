import { useQuery } from '@tanstack/react-query'
import { getProfile } from '@/api/profiles'
import { queryKeys } from '@/lib/queryKeys'

/** One profile by id. Pass null/undefined to wait (e.g. until we know who's signed in). */
export function useProfile(id: number | null | undefined) {
  const hasId = typeof id === 'number'
  return useQuery({
    queryKey: queryKeys.profile(hasId ? id : 0),
    queryFn: ({ signal }) => (hasId ? getProfile(id, signal) : Promise.reject(new Error('No id'))),
    enabled: hasId,
  })
}
