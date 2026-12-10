import { useMutation, useQueryClient } from '@tanstack/react-query'
import { signIn } from '@/api/auth'
import type { User } from '@/api/schemas'
import { queryKeys } from '@/lib/queryKeys'

/**
 * Signs in and stores the user. We don't navigate here: as soon as the user
 * is known, the sign-in page's RedirectIfSignedIn guard sends them on to the
 * page they were trying to open (or the feed).
 */
export function useSignIn() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: signIn,
    onSuccess: (user: User) => {
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'auth' })
      queryClient.setQueryData(queryKeys.currentUser, user)
    },
  })
}
