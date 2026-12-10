import { QueryClient } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { signedOut } from '@/test/auth'
import { posts } from '@/test/fixtures'
import { server } from '@/test/msw/server'
import { makePost, servePosts } from '@/test/posts'
import { renderWithProviders } from '@/test/render'
import { updatePostEverywhere } from '@/lib/postCache'
import { queryKeys } from '@/lib/queryKeys'

function renderFeed() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

/** A promise the test resolves itself, to hold the fake server's answer */
function deferred() {
  let resolve!: () => void
  const promise = new Promise<void>((done) => (resolve = done))
  return { promise, resolve }
}

describe('Liking posts', () => {
  it('fills the heart and adds one straight away, before the server answers', async () => {
    servePosts([makePost(1, { likes_count: 9, like_id: null })])
    const answer = deferred()
    const sent: unknown[] = []
    server.use(
      http.post('/api/likes/', async ({ request }) => {
        sent.push(await request.json())
        await answer.promise
        return HttpResponse.json({ id: 77, owner: 'jon.snow', post: 1, created_at: '' })
      }),
    )
    const { user } = renderFeed()

    await user.click(await screen.findByRole('button', { name: 'Like. 9 likes' }))

    const liked = screen.getByRole('button', { name: 'Unlike. 10 likes' })
    expect(liked).toHaveAttribute('aria-pressed', 'true')
    answer.resolve()
    await waitFor(() => expect(sent).toEqual([{ post: 1 }]))
  })

  it('unlikes using the id of my like', async () => {
    servePosts([makePost(1, { likes_count: 10, like_id: 77 })])
    let deleted = ''
    server.use(
      http.delete('/api/likes/:id/', ({ params }) => {
        deleted = String(params.id)
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const { user } = renderFeed()

    await user.click(await screen.findByRole('button', { name: 'Unlike. 10 likes' }))

    expect(screen.getByRole('button', { name: 'Like. 9 likes' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    await waitFor(() => expect(deleted).toBe('77'))
  })

  it('puts everything back and says so when the server fails', async () => {
    servePosts([makePost(1, { likes_count: 9, like_id: null })])
    server.use(http.post('/api/likes/', () => new HttpResponse(null, { status: 500 })))
    const { user } = renderFeed()

    await user.click(await screen.findByRole('button', { name: 'Like. 9 likes' }))

    expect(await screen.findByText("Couldn't like that post. Try again.")).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Like. 9 likes' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
  })

  it("can't like your own post, and says why", async () => {
    servePosts([makePost(1, { is_owner: true, likes_count: 3 })])
    let called = false
    server.use(
      http.post('/api/likes/', () => {
        called = true
        return HttpResponse.json({})
      }),
    )
    const { user } = renderFeed()

    const heart = await screen.findByRole('button', {
      name: "3 likes. You can't like your own post",
    })
    expect(heart).toHaveAttribute('aria-disabled', 'true')
    await user.click(heart)
    expect(called).toBe(false)
  })

  it('sends signed-out visitors to sign in', async () => {
    signedOut()
    servePosts([makePost(1, { likes_count: 9 })])
    const { user, router } = renderFeed()

    await user.click(await screen.findByRole('button', { name: 'Like. 9 likes' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/signin'))
  })
})

describe('updatePostEverywhere', () => {
  it('changes the post in lists and on its own page, and leaves the others alone', () => {
    const queryClient = new QueryClient()
    const other = makePost(2)
    queryClient.setQueryData(queryKeys.posts(), {
      pages: [{ count: 2, next: null, previous: null, results: [posts[0], other] }],
      pageParams: [1],
    })
    queryClient.setQueryData(queryKeys.post(1), posts[0])

    updatePostEverywhere(queryClient, 1, (post) => ({ ...post, likes_count: 1 }))

    const list = queryClient.getQueryData<{ pages: { results: { likes_count: number }[] }[] }>(
      queryKeys.posts(),
    )
    expect(list?.pages[0]?.results.map((post) => post.likes_count)).toEqual([1, other.likes_count])
    expect(queryClient.getQueryData<{ likes_count: number }>(queryKeys.post(1))?.likes_count).toBe(
      1,
    )
  })
})
