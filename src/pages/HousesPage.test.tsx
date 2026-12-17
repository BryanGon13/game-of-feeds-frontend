import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { houses, paginated } from '@/test/fixtures'
import { server } from '@/test/msw/server'
import { makePost, servePosts } from '@/test/posts'
import { renderWithProviders } from '@/test/render'

function renderHouses() {
  const router = createMemoryRouter(routes, { initialEntries: ['/houses'] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

describe('Houses page', () => {
  it('shows a card for every house with its description and counts', async () => {
    renderHouses()
    const stark = await screen.findByRole('link', { name: /House Stark/ })

    expect(within(stark).getByText('The north remembers the cold.')).toBeInTheDocument()
    expect(within(stark).getByText('12 members')).toBeInTheDocument()
    expect(within(stark).getByText('340 posts')).toBeInTheDocument()
    expect(
      within(screen.getByRole('link', { name: /House Lannister/ })).getByText('1 member'),
    ).toBeVisible()
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })

  it('marks my house', async () => {
    renderHouses()
    const stark = await screen.findByRole('link', { name: /House Stark/ })
    expect(await within(stark).findByText('Your house')).toBeInTheDocument()
    expect(
      within(screen.getByRole('link', { name: /House Targaryen/ })).queryByText('Your house'),
    ).toBeNull()
  })

  it('opens the feed filtered to that house', async () => {
    const requests = servePosts([makePost(1)])
    const { user, router } = renderHouses()

    await user.click(await screen.findByRole('link', { name: /House Targaryen/ }))

    await waitFor(() => expect(router.state.location.search).toBe('?house=targaryen'))
    await screen.findByRole('region', { name: 'Latest posts' })
    expect(requests.at(-1)?.get('owner__profile__house')).toBe('3')
  })

  it("leaves the counts out when the API doesn't send them yet", async () => {
    server.use(
      http.get('/api/houses/', () =>
        HttpResponse.json(
          paginated(houses.map(({ id, name, description }) => ({ id, name, description }))),
        ),
      ),
    )
    renderHouses()
    const stark = await screen.findByRole('link', { name: /House Stark/ })
    expect(within(stark).queryByText(/members?$/)).toBeNull()
  })
})
