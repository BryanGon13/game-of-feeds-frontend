import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { profile } from '@/test/fixtures'
import { server } from '@/test/msw/server'
import { makePost, servePosts } from '@/test/posts'
import { renderWithProviders } from '@/test/render'

function renderProfile(id = 1) {
  const router = createMemoryRouter(routes, { initialEntries: [`/profiles/${id}`] })
  return renderWithProviders(<RouterProvider router={router} />)
}

async function grid() {
  return screen.findByRole('region', { name: /All posts/ })
}

describe('Profile posts grid', () => {
  it("shows all of the person's posts, with the count", async () => {
    const requests = servePosts([1, 2, 3].map((id) => makePost(id, { likes_count: 1200 })))
    renderProfile()
    const section = await grid()

    expect(await within(section).findByRole('heading', { name: 'All posts (3)' })).toBeVisible()
    const links = within(section).getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/posts/1',
      '/posts/2',
      '/posts/3',
    ])
    expect(within(links[0]!).getByText('1.2k')).toBeInTheDocument()
    expect(requests.some((p) => p.get('owner__profile') === '1' && !p.get('ordering'))).toBe(true)
  })

  it('loads more as you scroll', async () => {
    servePosts(
      Array.from({ length: 12 }, (_, i) => makePost(i + 1)),
      10,
    )
    const { user } = renderProfile()
    const section = await grid()
    await within(section).findAllByRole('listitem')

    await user.click(within(section).getByRole('button', { name: 'Load more posts' }))
    expect(await within(section).findByRole('link', { name: /Post 12/ })).toBeInTheDocument()
  })

  it('has its own message when I have no posts yet', async () => {
    servePosts([])
    renderProfile()
    const section = await grid()
    expect(
      await within(section).findByRole('heading', { name: 'You haven’t posted yet' }),
    ).toBeVisible()
  })

  it("names the person when it's someone else", async () => {
    servePosts([])
    server.use(
      http.get('/api/profiles/4/', () =>
        HttpResponse.json({
          ...profile,
          id: 4,
          owner: 'arya',
          display_name: 'Arya',
          is_owner: false,
        }),
      ),
    )
    renderProfile(4)
    const section = await grid()
    expect(
      await within(section).findByRole('heading', { name: 'Arya hasn’t posted yet' }),
    ).toBeVisible()
  })
})
