import { PostGrid } from '@/components/posts/PostGrid'
import { EmptyState } from '@/components/ui/EmptyState'
import { ImageIcon } from '@/components/ui/icons'
import { useInfinitePosts } from '@/hooks/usePosts'

export default function FeedPage() {
  const query = useInfinitePosts()

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <h1 className="text-h1 text-fg">Feed</h1>
      <PostGrid
        query={query}
        label="Latest posts"
        empty={
          <EmptyState icon={ImageIcon} title="No posts yet">
            Be the first to raise your banner.
          </EmptyState>
        }
      />
    </div>
  )
}
