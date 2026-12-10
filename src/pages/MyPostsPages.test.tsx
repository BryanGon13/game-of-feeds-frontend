import { screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { makePost, servePosts } from '@/test/posts'
import { renderWithProviders } from '@/test/render'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return renderWithProviders(<RouterProvider router={router} />)
}

describe('Liked page', () => {
  it("shows the posts I've liked, with how many", async () => {
    const requests = servePosts([makePost(1), makePost(2)])
    renderAt('/liked')

    const list = await screen.findByRole('region', { name: 'Liked posts' })
    expect(within(list).getAllByRole('article')).toHaveLength(2)
    expect(screen.getByText("Posts you've liked · 2 posts")).toBeInTheDocument()
    expect(requests.at(-1)?.get('post_likes__owner__profile')).toBe('1')
  })

  it('has its own empty message', async () => {
    servePosts([])
    renderAt('/liked')
    expect(await screen.findByRole('heading', { name: 'No liked posts yet' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explore the feed' })).toHaveAttribute('href', '/')
  })
})

describe('Following page', () => {
  it('shows posts from people I follow', async () => {
    const requests = servePosts([makePost(1)])
    renderAt('/following')

    await screen.findByRole('region', { name: 'Following posts' })
    expect(requests.at(-1)?.get('owner__followed__owner__profile')).toBe('1')
  })

  it('has its own empty message', async () => {
    servePosts([])
    renderAt('/following')
    expect(
      await screen.findByRole('heading', { name: "You're not following anyone yet" }),
    ).toBeInTheDocument()
  })
})
