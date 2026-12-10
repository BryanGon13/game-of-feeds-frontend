import { useMutation, useQueryClient } from '@tanstack/react-query'
import { signIn, signUp } from '@/api/auth'
import type { User } from '@/api/schemas'
import { queryKeys } from '@/lib/queryKeys'

/** Creates the account, then signs straight in with the same details */
export function useSignUp() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (details: { username: string; password1: string; password2: string }) => {
      await signUp(details)
      return signIn({ username: details.username, password: details.password1 })
    },
    onSuccess: (user: User) => {
      queryClient.setQueryData(queryKeys.currentUser, user)
    },
  })
}
