import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { profile } from '@/test/fixtures'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

const arya = {
  ...profile,
  id: 4,
  owner: 'arya',
  username: 'arya',
  display_name: 'Arya Stark',
  bio: 'A girl has no name.',
  is_owner: false,
  followers_count: 310,
  following_count: 12,
  posts_count: 9,
}

function renderProfile(id = 1) {
  const router = createMemoryRouter(routes, { initialEntries: [`/profiles/${id}`] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

describe('Profile header', () => {
  it('shows the name, house, username, bio and counts', async () => {
    renderProfile()
    expect(await screen.findByRole('heading', { level: 1, name: 'Jon Snow' })).toBeInTheDocument()
    const top = screen.getByRole('heading', { level: 1 }).closest('section')!
    expect(within(top).getByText('House Stark')).toBeInTheDocument()
    expect(within(top).getByText('@jon.snow')).toBeInTheDocument()
    expect(within(top).getByText('I know nothing.')).toBeInTheDocument()
    expect(within(top).getByText('46')).toBeInTheDocument()
    expect(within(top).getByText('2.8k')).toBeInTheDocument()
    expect(within(top).getByText('526')).toBeInTheDocument()
  })

  it('offers "Edit profile" on my own profile', async () => {
    renderProfile()
    expect(await screen.findByRole('link', { name: 'Edit profile' })).toHaveAttribute(
      'href',
      '/profiles/1/edit',
    )
  })

  it("doesn't offer editing on someone else's profile", async () => {
    server.use(http.get('/api/profiles/4/', () => HttpResponse.json(arya)))
    renderProfile(4)
    await screen.findByRole('heading', { level: 1, name: 'Arya Stark' })
    expect(screen.queryByRole('link', { name: 'Edit profile' })).toBeNull()
  })

  it('leaves out the house badge when they have no house, and uses the username without a name', async () => {
    server.use(
      http.get('/api/profiles/4/', () =>
        HttpResponse.json({ ...arya, display_name: '', house: null, house_name: null }),
      ),
    )
    renderProfile(4)
    expect(await screen.findByRole('heading', { level: 1, name: 'arya' })).toBeInTheDocument()
    expect(screen.queryByText(/^House /)).toBeNull()
  })

  it("says when the profile doesn't exist", async () => {
    server.use(
      http.get('/api/profiles/:id/', () =>
        HttpResponse.json({ detail: 'Not found.' }, { status: 404 }),
      ),
    )
    renderProfile(999)
    expect(
      await screen.findByRole('heading', { name: "This profile doesn't exist" }),
    ).toBeInTheDocument()
  })
})
