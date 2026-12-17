import { PageTitle } from '@/components/layout/PageTitle'
import { useNavigate } from 'react-router'
import { PostEditor } from '@/components/posts/PostEditor'
import { useCreatePost } from '@/hooks/usePostMutations'
import { paths } from '@/lib/paths'
import { toast } from '@/lib/toast'

export default function PostCreatePage() {
  const navigate = useNavigate()
  const create = useCreatePost()

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <PageTitle title="New post" />
      <div className="flex flex-col gap-1.5">
        <h1 className="text-h1 text-fg">New post</h1>
        <p className="text-body text-fg-secondary">
          Raise your banner: share a picture with the realm.
        </p>
      </div>
      <PostEditor
        submitLabel="Publish"
        onCancel={() => void navigate(-1)}
        onSubmit={async (values, onProgress) => {
          const post = await create.mutateAsync({ values, onProgress })
          toast('Posted')
          await navigate(paths.post(post.id), { replace: true })
        }}
      />
    </div>
  )
}
