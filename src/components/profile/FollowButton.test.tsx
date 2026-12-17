import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { signedOut } from '@/test/auth'
import { posts, profile } from '@/test/fixtures'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

const arya = {
  ...profile,
  id: 4,
  owner: 'arya',
  username: 'arya',
  display_name: 'Arya',
  is_owner: false,
  following_id: null,
  followers_count: 310,
}

function renderAt(path: string) {
  server.use(http.get('/api/profiles/4/', () => HttpResponse.json(arya)))
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

/** Arya's header on her profile page */
async function aryaHeader() {
  return screen.findByRole('region', { name: "Arya's profile" })
}

describe('Follow button', () => {
  it('follows straight away, raising her follower count and my Following count', async () => {
    let sent: unknown
    server.use(
      http.post('/api/followers/', async ({ request }) => {
        sent = await request.json()
        return HttpResponse.json({
          id: 50,
          owner: 'jon.snow',
          followed: 4,
          followed_name: 'arya',
          created_at: '',
        })
      }),
    )
    const { user } = renderAt('/profiles/4')
    const header = await aryaHeader()
    const sidebar = screen.getByRole('complementary', { name: 'Sidebar' })
    await within(sidebar).findByText('526')

    await user.click(within(header).getByRole('button', { name: 'Follow Arya' }))

    expect(
      within(header).getByRole('button', { name: 'Following Arya. Unfollow' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(within(header).getByText('311')).toBeInTheDocument()
    expect(within(sidebar).getByText('527')).toBeInTheDocument()
    await waitFor(() => expect(sent).toEqual({ followed: 4 }))
  })

  it('unfollows using the id of my follow', async () => {
    server.use(http.get('/api/profiles/4/', () => HttpResponse.json({ ...arya, following_id: 50 })))
    let deleted = ''
    server.use(
      http.delete('/api/followers/:id/', ({ params }) => {
        deleted = String(params.id)
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const router = createMemoryRouter(routes, { initialEntries: ['/profiles/4'] })
    const { user } = renderWithProviders(<RouterProvider router={router} />)
    const header = await aryaHeader()

    await user.click(within(header).getByRole('button', { name: 'Following Arya. Unfollow' }))

    expect(within(header).getByRole('button', { name: 'Follow Arya' })).toBeInTheDocument()
    expect(within(header).getByText('309')).toBeInTheDocument()
    await waitFor(() => expect(deleted).toBe('50'))
  })

  it('puts everything back and says so when the server fails', async () => {
    server.use(http.post('/api/followers/', () => new HttpResponse(null, { status: 500 })))
    const { user } = renderAt('/profiles/4')
    const header = await aryaHeader()

    await user.click(within(header).getByRole('button', { name: 'Follow Arya' }))

    expect(await screen.findByText("Couldn't follow Arya. Try again.")).toBeInTheDocument()
    expect(within(header).getByRole('button', { name: 'Follow Arya' })).toBeInTheDocument()
    expect(within(header).getByText('310')).toBeInTheDocument()
  })

  it('sends signed-out visitors to sign in', async () => {
    signedOut()
    const { user, router } = renderAt('/profiles/4')
    const header = await aryaHeader()
    await user.click(within(header).getByRole('button', { name: 'Follow Arya' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/signin'))
  })

  it('is on the post page too, in "More from …"', async () => {
    server.use(
      http.get('/api/posts/1/', () =>
        HttpResponse.json({ ...posts[0], profile_id: 4, owner: 'arya' }),
      ),
    )
    server.use(
      http.get('/api/posts/', () =>
        HttpResponse.json({
          count: 2,
          next: null,
          previous: null,
          results: [posts[0], { ...posts[0], id: 2 }],
        }),
      ),
    )
    renderAt('/posts/1')
    const panel = await screen.findByRole('complementary', { name: 'More from arya' })
    expect(await within(panel).findByRole('button', { name: 'Follow Arya' })).toBeInTheDocument()
  })
})
