import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { signOut } from '@/api/auth'
import { paths } from '@/lib/paths'
import { queryKeys } from '@/lib/queryKeys'

/**
 * Logs out, forgets everything loaded for this user, and goes to the home feed.
 * Even if the request fails (e.g. the session had already expired), the app
 * treats the user as signed out, so they're never stuck "half logged in".
 */
export function useSignOut() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: signOut,
    onSettled: async () => {
      // Leave first: if we were on a private page (e.g. /liked), forgetting the
      // user while still there would bounce us to sign in instead of the feed
      await navigate(paths.home, { replace: true })
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'auth' })
      queryClient.setQueryData(queryKeys.currentUser, null)
    },
  })
}
