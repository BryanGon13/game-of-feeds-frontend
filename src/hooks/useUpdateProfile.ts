import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateProfile, type ProfileInput } from '@/api/profiles'
import { queryKeys } from '@/lib/queryKeys'

/** Saves profile changes and shows them everywhere at once (profile page, sidebar…) */
export function useUpdateProfile(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: ProfileInput) => updateProfile(id, input),
    onSuccess: async (profile) => {
      queryClient.setQueryData(queryKeys.profile(id), profile)
      // The signed-in user's picture, and the author details on posts, refresh too
      await queryClient.invalidateQueries({ queryKey: queryKeys.currentUser })
      await queryClient.invalidateQueries({ queryKey: ['posts'], refetchType: 'none' })
    },
  })
}
