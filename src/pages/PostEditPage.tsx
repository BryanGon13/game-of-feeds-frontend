import { PageTitle } from '@/components/layout/PageTitle'
import { Link, useNavigate, useParams } from 'react-router'
import { PostEditor } from '@/components/posts/PostEditor'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { EmptyState } from '@/components/ui/EmptyState'
import { EditIcon } from '@/components/ui/icons'
import { Skeleton } from '@/components/ui/Skeleton'
import { usePost } from '@/hooks/usePost'
import { useUpdatePost } from '@/hooks/usePostMutations'
import { optimizeImage } from '@/lib/cloudinary'
import { paths } from '@/lib/paths'
import { toast } from '@/lib/toast'

export default function PostEditPage() {
  const postId = Number(useParams().postId)
  const navigate = useNavigate()
  const { data: post, isPending, isError } = usePost(postId)
  const update = useUpdatePost(postId)

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <PageTitle title="Edit post" />
      <h1 className="text-h1 text-fg">Edit post</h1>
      {isPending ? (
        <output aria-label="Loading post" className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <Skeleton className="min-h-72 rounded-panel" />
          <Skeleton className="h-64" />
        </output>
      ) : isError || !post.is_owner ? (
        <EmptyState
          icon={EditIcon}
          title="You can't edit this post"
          action={
            <Link to={paths.home} className={buttonClasses({})}>
              Back to the feed
            </Link>
          }
        >
          Only the person who posted it can make changes, or it may have been deleted.
        </EmptyState>
      ) : (
        <PostEditor
          initial={{ title: post.title ?? '', caption: post.caption }}
          currentImageUrl={optimizeImage(post.image, 900)}
          submitLabel="Save changes"
          onCancel={() => void navigate(paths.post(postId))}
          onSubmit={async (values, onProgress) => {
            await update.mutateAsync({ values, onProgress })
            toast('Changes saved')
            await navigate(paths.post(postId), { replace: true })
          }}
        />
      )}
    </div>
  )
}
