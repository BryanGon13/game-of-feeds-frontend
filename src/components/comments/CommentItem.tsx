import { useState } from 'react'
import { Link } from 'react-router'
import type { Comment } from '@/api/schemas'
import { CommentForm } from '@/components/comments/CommentForm'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import { DeleteIcon, EditIcon, MoreIcon } from '@/components/ui/icons'
import { useDeleteComment, useEditComment } from '@/hooks/useComments'
import { paths } from '@/lib/paths'

type Mode = 'view' | 'edit' | 'confirm-delete'

/** One comment. Your own get a "⋯" menu to edit or delete them. */
export function CommentItem({ comment }: { comment: Comment }) {
  const [mode, setMode] = useState<Mode>('view')
  const edit = useEditComment(comment.post)
  const remove = useDeleteComment(comment.post)

  return (
    <li className="flex gap-3">
      <Avatar src={comment.profile_image} name={comment.owner} size="sm" className="mt-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <Link
            to={paths.profile(comment.profile_id)}
            className="text-body-medium text-fg hover:text-gold focus-visible:outline-2 focus-visible:outline-ember"
          >
            {comment.owner}
          </Link>
          <span className="text-caption text-fg-muted">{comment.created_at}</span>
          {comment.is_owner && mode === 'view' && (
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Comment options"
                className="ml-auto grid size-8 place-items-center pointer-coarse:size-11 rounded-full text-fg-muted hover:bg-elevated hover:text-fg focus-visible:outline-2 focus-visible:outline-ember"
              >
                <MoreIcon aria-hidden className="size-4.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onSelect={() => setMode('edit')}>
                  <EditIcon aria-hidden className="size-4" /> Edit
                </DropdownMenuItem>
                <DropdownMenuItem danger onSelect={() => setMode('confirm-delete')}>
                  <DeleteIcon aria-hidden className="size-4" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {mode === 'edit' ? (
          <CommentForm
            label="Edit your comment"
            submitLabel="Save"
            initialValue={comment.content}
            focusOnMount
            onCancel={() => setMode('view')}
            onSubmit={async (content) => {
              await edit.mutateAsync({ id: comment.id, content })
              setMode('view')
            }}
          />
        ) : (
          <p className="text-body break-words whitespace-pre-line text-fg-secondary">
            {comment.content}
          </p>
        )}

        {mode === 'confirm-delete' && (
          <div className="mt-1 flex flex-wrap items-center gap-2 rounded-xl border border-lannister/40 bg-lannister/10 px-3 py-2">
            <p className="mr-auto text-caption text-fg">Delete this comment?</p>
            <Button variant="subtle" size="sm" onClick={() => setMode('view')}>
              Keep it
            </Button>
            <Button
              size="sm"
              className="bg-none bg-lannister text-fg shadow-none"
              loading={remove.isPending}
              onClick={() => remove.mutate(comment.id, { onSettled: () => setMode('view') })}
            >
              Delete
            </Button>
          </div>
        )}
      </div>
    </li>
  )
}
