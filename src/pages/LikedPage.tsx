import { MyPostsPage } from '@/components/posts/MyPostsPage'
import { HeartIcon } from '@/components/ui/icons'

export default function LikedPage() {
  return (
    <MyPostsPage
      title="Liked"
      description="Posts you've liked"
      filters={(profileId) => ({ likedByProfileId: profileId })}
      empty={{
        icon: HeartIcon,
        title: 'No liked posts yet',
        text: 'Tap the heart on any post and it will be kept here.',
      }}
    />
  )
}
