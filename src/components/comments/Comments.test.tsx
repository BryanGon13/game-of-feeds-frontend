import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import type { Comment } from '@/api/schemas'
import { signedOut } from '@/test/auth'
import { comments, posts } from '@/test/fixtures'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

const mine: Comment = {
  ...comments[0]!,
  id: 2,
  owner: 'jon.snow',
  is_owner: true,
  profile_id: 1,
  content: 'Winter is near.',
}

function renderPost(list: Comment[] = [comments[0]!, mine]) {
  server.use(
    http.get('/api/posts/:id/', () =>
      HttpResponse.json({ ...posts[0], comments_count: list.length }),
    ),
    http.get('/api/comments/', () =>
      HttpResponse.json({ count: list.length, next: null, previous: null, results: list }),
    ),
  )
  const router = createMemoryRouter(routes, { initialEntries: ['/posts/1'] })
  return renderWithProviders(<RouterProvider router={router} />)
}

async function commentsSection() {
  return screen.findByRole('region', { name: /Comments/ })
}

/** The comment-count pill at the top of the post */
function countPill() {
  return screen.getByRole('link', { name: /comments$/ })
}

describe('Comments', () => {
  it('lists comments with author, time and text', async () => {
    renderPost()
    const section = await commentsSection()
    const items = await within(section).findAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(within(items[0]!).getByRole('link', { name: 'tyrion' })).toHaveAttribute(
      'href',
      '/profiles/3',
    )
    expect(within(items[0]!).getByText('1 hour ago')).toBeInTheDocument()
    expect(within(items[0]!).getByText('Wine first, then wisdom.')).toBeInTheDocument()
    expect(within(section).getByRole('heading', { name: 'Comments · 2' })).toBeInTheDocument()
  })

  it('adds a comment at the top and updates the counts', async () => {
    let sent: unknown
    const { user } = renderPost()
    server.use(
      http.post('/api/comments/', async ({ request }) => {
        sent = await request.json()
        return HttpResponse.json({ ...mine, id: 3, content: 'Well said.', created_at: 'now' })
      }),
    )
    const section = await commentsSection()
    await within(section).findAllByRole('listitem')

    await user.type(within(section).getByRole('textbox', { name: 'Add a comment' }), ' Well said. ')
    await user.click(within(section).getByRole('button', { name: 'Post' }))

    const items = await within(section).findAllByRole('listitem')
    expect(items[0]).toHaveTextContent('Well said.')
    expect(sent).toEqual({ post: 1, content: 'Well said.' })
    expect(within(section).getByRole('textbox', { name: 'Add a comment' })).toHaveValue('')
    expect(within(section).getByRole('heading', { name: 'Comments · 3' })).toBeInTheDocument()
    expect(countPill()).toHaveTextContent('3')
  })

  it("doesn't send an empty comment", async () => {
    renderPost()
    const section = await commentsSection()
    expect(within(section).getByRole('button', { name: 'Post' })).toBeDisabled()
  })

  it('only shows the menu on my own comments, and edits them', async () => {
    const { user } = renderPost()
    server.use(
      http.patch('/api/comments/:id/', async ({ request }) =>
        HttpResponse.json({ ...mine, ...((await request.json()) as object) }),
      ),
    )
    const section = await commentsSection()
    const [theirs, own] = await within(section).findAllByRole('listitem')
    expect(within(theirs!).queryByRole('button', { name: 'Comment options' })).toBeNull()

    await user.click(within(own!).getByRole('button', { name: 'Comment options' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Edit' }))
    const box = within(own!).getByRole('textbox', { name: 'Edit your comment' })
    expect(box).toHaveValue('Winter is near.')
    await user.clear(box)
    await user.type(box, 'Winter is here.')
    await user.click(within(own!).getByRole('button', { name: 'Save' }))

    expect(await within(own!).findByText('Winter is here.')).toBeInTheDocument()
  })

  it('deletes my comment after I confirm, and lowers the count', async () => {
    const { user } = renderPost()
    let deleted = ''
    server.use(
      http.delete('/api/comments/:id/', ({ params }) => {
        deleted = String(params.id)
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const section = await commentsSection()
    const own = (await within(section).findAllByRole('listitem'))[1]!

    await user.click(within(own).getByRole('button', { name: 'Comment options' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }))
    await user.click(within(own).getByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(within(section).getAllByRole('listitem')).toHaveLength(1))
    expect(deleted).toBe('2')
    expect(within(section).getByRole('heading', { name: 'Comments · 1' })).toBeInTheDocument()
    expect(countPill()).toHaveTextContent('1')
    expect(await screen.findByText('Comment deleted')).toBeInTheDocument()
  })

  it('asks signed-out visitors to sign in instead of showing the box', async () => {
    signedOut()
    renderPost()
    const section = await commentsSection()
    expect(within(section).getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/signin',
    )
    expect(within(section).queryByRole('textbox')).toBeNull()
  })

  it('has a friendly message when there are no comments', async () => {
    renderPost([])
    const section = await commentsSection()
    expect(
      await within(section).findByText('No comments yet. Start the conversation.'),
    ).toBeInTheDocument()
  })
})
