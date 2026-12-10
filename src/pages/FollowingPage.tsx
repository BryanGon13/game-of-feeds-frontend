import { MyPostsPage } from '@/components/posts/MyPostsPage'
import { UsersIcon } from '@/components/ui/icons'

export default function FollowingPage() {
  return (
    <MyPostsPage
      title="Following"
      description="Latest posts from people you follow"
      filters={(profileId) => ({ followedByProfileId: profileId })}
      empty={{
        icon: UsersIcon,
        title: "You're not following anyone yet",
        text: 'Follow people from their profile and their posts will show up here.',
      }}
    />
  )
}
