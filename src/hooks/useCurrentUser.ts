import { useQuery } from '@tanstack/react-query'
import { getCurrentUser } from '@/api/auth'
import { ApiError } from '@/api/client'
import type { User } from '@/api/schemas'
import { queryKeys } from '@/lib/queryKeys'

/** Asks the API who is signed in. A 401 means nobody, so the answer is null instead of an error. */
async function fetchCurrentUser({ signal }: { signal: AbortSignal }): Promise<User | null> {
  try {
    return await getCurrentUser(signal)
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

/**
 * The signed-in user, shared by every component that needs it (one request, cached).
 * `user` is undefined while loading and null when signed out.
 */
export function useCurrentUser() {
  const query = useQuery({
    queryKey: queryKeys.currentUser,
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60_000,
  })
  return {
    user: query.data,
    isLoading: query.isPending,
    isSignedIn: Boolean(query.data),
  }
}
