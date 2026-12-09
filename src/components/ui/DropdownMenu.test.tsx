import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu'
import { renderWithProviders } from '@/test/render'

function PostMenu({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>Post options</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onSelect={onEdit}>Edit</DropdownMenuItem>
        <DropdownMenuItem danger onSelect={onDelete}>
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

describe('DropdownMenu', () => {
  it('is closed until the trigger is clicked', async () => {
    const { user } = renderWithProviders(
      <PostMenu onEdit={vi.fn<() => void>()} onDelete={vi.fn<() => void>()} />,
    )
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Post options' }))

    expect(screen.getByRole('menu')).toBeInTheDocument()
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      'Edit',
      'Delete',
    ])
  })

  it('runs the chosen action and closes', async () => {
    const onDelete = vi.fn<() => void>()
    const { user } = renderWithProviders(
      <PostMenu onEdit={vi.fn<() => void>()} onDelete={onDelete} />,
    )

    await user.click(screen.getByRole('button', { name: 'Post options' }))
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }))

    expect(onDelete).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('closes with the Escape key', async () => {
    const { user } = renderWithProviders(
      <PostMenu onEdit={vi.fn<() => void>()} onDelete={vi.fn<() => void>()} />,
    )

    await user.click(screen.getByRole('button', { name: 'Post options' }))
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})
