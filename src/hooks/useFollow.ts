import { useMutation, useQueryClient } from '@tanstack/react-query'
import { followUser, unfollowUser } from '@/api/followers'
import type { Profile, User } from '@/api/schemas'
import { queryKeys } from '@/lib/queryKeys'
import { toast } from '@/lib/toast'

/** Stands in for the real follow id until the server answers */
const PENDING_FOLLOW = -1

/**
 * Follow or unfollow someone. Their button, their follower count and my own
 * "Following" count (in the sidebar) change straight away; if the server says
 * no, everything goes back and we say so.
 */
export function useFollow() {
  const queryClient = useQueryClient()

  function changeCounts(profile: Profile, following: boolean, followId: number | null) {
    const by = following ? 1 : -1
    queryClient.setQueryData<Profile>(
      queryKeys.profile(profile.id),
      (cached) =>
        cached && {
          ...cached,
          following_id: followId,
          followers_count: Math.max(0, cached.followers_count + by),
        },
    )
    const myProfileId = queryClient.getQueryData<User | null>(queryKeys.currentUser)?.profile_id
    if (typeof myProfileId === 'number') {
      queryClient.setQueryData<Profile>(
        queryKeys.profile(myProfileId),
        (cached) =>
          cached && { ...cached, following_count: Math.max(0, cached.following_count + by) },
      )
    }
  }

  return useMutation({
    mutationFn: async (profile: Profile) => {
      if (profile.following_id !== null) {
        await unfollowUser(profile.following_id)
        return null
      }
      return followUser(profile.id)
    },

    onMutate: async (profile) => {
      await queryClient.cancelQueries({ queryKey: ['profiles'] })
      const snapshot = queryClient.getQueriesData({ queryKey: ['profiles'] })
      const following = profile.following_id === null
      changeCounts(profile, following, following ? PENDING_FOLLOW : null)
      return { snapshot }
    },

    onSuccess: (follow, profile) => {
      if (follow) {
        queryClient.setQueryData<Profile>(
          queryKeys.profile(profile.id),
          (cached) => cached && { ...cached, following_id: follow.id },
        )
      }
    },

    onError: (_error, profile, context) => {
      for (const [key, data] of context?.snapshot ?? []) queryClient.setQueryData(key, data)
      const name = profile.display_name || profile.owner
      toast(
        profile.following_id === null
          ? `Couldn't follow ${name}. Try again.`
          : `Couldn't unfollow ${name}.`,
        { tone: 'error' },
      )
    },

    // The Following feed picks up the change the next time it's opened
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: ['posts', 'list'], refetchType: 'none' }),
  })
}
