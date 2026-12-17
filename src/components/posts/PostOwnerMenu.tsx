import { useState } from 'react'
import { useNavigate } from 'react-router'
import type { Post } from '@/api/schemas'
import { pillClasses } from '@/components/posts/ActionPill'
import { Button } from '@/components/ui/Button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import { DeleteIcon, EditIcon, MoreIcon } from '@/components/ui/icons'
import { useDeletePost } from '@/hooks/usePostMutations'
import { paths } from '@/lib/paths'
import { toast } from '@/lib/toast'

/** The "⋯" menu on your own post: Edit, or Delete after confirming */
export function PostOwnerMenu({ post }: { post: Post }) {
  const navigate = useNavigate()
  const remove = useDeletePost()
  const [confirming, setConfirming] = useState(false)

  if (!post.is_owner) return null

  function deleteNow() {
    remove.mutate(post.id, {
      onSuccess: async () => {
        toast('Post deleted')
        await navigate(paths.home, { replace: true })
      },
      onError: () => toast("Couldn't delete the post. Try again.", { tone: 'error' }),
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger aria-label="Post options" className={pillClasses}>
          <MoreIcon aria-hidden className="size-4.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => void navigate(paths.editPost(post.id))}>
            <EditIcon aria-hidden className="size-4" /> Edit post
          </DropdownMenuItem>
          <DropdownMenuItem danger onSelect={() => setConfirming(true)}>
            <DeleteIcon aria-hidden className="size-4" /> Delete post
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {confirming && (
        <div className="flex basis-full flex-wrap items-center gap-2 rounded-xl border border-lannister/40 bg-lannister/10 px-4 py-3">
          <p className="mr-auto text-body text-fg">Delete this post? This can't be undone.</p>
          <Button variant="subtle" size="sm" onClick={() => setConfirming(false)}>
            Keep it
          </Button>
          <Button
            size="sm"
            className="bg-none bg-lannister text-fg shadow-none"
            loading={remove.isPending}
            onClick={deleteNow}
          >
            Delete
          </Button>
        </div>
      )}
    </>
  )
}
